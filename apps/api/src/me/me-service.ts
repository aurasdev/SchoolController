import type { PrismaClient } from '@prisma/client';
import type { PortalData } from '@school-controller/shared';

import { classInclude, toAcademicClass } from '../academic/academic-service.js';
import type { UserRole } from '../auth/auth-types.js';
import { AppError } from '../errors/app-error.js';

const order = [{ dayOfWeek: 'asc' }, { startTime: 'asc' }] as const;
const hours = (start: Date, end: Date) => (end.getTime() - start.getTime()) / 3_600_000;

/** Read-only data for the signed-in student or teacher; nobody else's classes are reachable. */
export function createMeService(client: PrismaClient) {
  return {
    async getPortal(userId: string, role: UserRole): Promise<PortalData> {
      if (role === 'STUDENT') {
        const student = await client.student.findUnique({
          where: { userId },
          include: { user: true, group: { include: { department: true } } }
        });
        if (!student) throw new AppError(404, 'NOT_FOUND', 'No hay un perfil de alumno.');
        const assignments = student.groupId
          ? await client.scheduleAssignment.findMany({
              where: { groupId: student.groupId, academicPeriod: { isActive: true } },
              include: classInclude,
              orderBy: [...order]
            })
          : [];
        return {
          kind: 'student',
          name: `${student.user.firstName} ${student.user.lastName}`.trim(),
          details: [
            `Matrícula ${student.enrollmentNumber}`,
            student.group
              ? `${student.group.department.name} · ${student.group.semester}.º semestre`
              : 'Sin grupo asignado',
            ...(student.group ? [`Grupo ${student.group.code}`] : [])
          ],
          classes: assignments.map(toAcademicClass)
        };
      }
      if (role === 'TEACHER') {
        const teacher = await client.teacher.findUnique({
          where: { userId },
          include: { user: true, department: true }
        });
        if (!teacher) throw new AppError(404, 'NOT_FOUND', 'No hay un perfil de docente.');
        const assignments = await client.scheduleAssignment.findMany({
          where: { teacherId: teacher.id, academicPeriod: { isActive: true } },
          include: classInclude,
          orderBy: [...order]
        });
        const weekly = assignments.reduce(
          (sum, entry) => sum + hours(entry.startTime, entry.endTime),
          0
        );
        return {
          kind: 'teacher',
          name: teacher.displayName || `${teacher.user.firstName} ${teacher.user.lastName}`.trim(),
          details: [
            `Número de empleado ${teacher.employeeNumber}`,
            teacher.department.name,
            `${assignments.length} clases · ${Math.round(weekly * 100) / 100} h por semana`
          ],
          classes: assignments.map(toAcademicClass)
        };
      }
      throw new AppError(403, 'FORBIDDEN', 'Este perfil no tiene vista de portal.');
    }
  };
}

export type MeService = ReturnType<typeof createMeService>;
