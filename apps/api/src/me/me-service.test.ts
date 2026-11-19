import type { PrismaClient } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';

import { createMeService } from './me-service.js';

const at = (time: string) => new Date(`1970-01-01T${time}:00.000Z`);
const assignment = (id: string, day: string, start: string, end: string) => ({
  id,
  subjectId: 'subject',
  teacherId: 'teacher',
  groupId: 'group',
  classroomId: 'room',
  scheduleId: 'schedule',
  dayOfWeek: day,
  startTime: at(start),
  endTime: at(end),
  status: 'Active',
  academicPeriodId: 'period',
  subject: { name: 'Bases de datos', department: { name: 'Sistemas' } },
  teacher: {
    displayName: 'Mtro. Andrés Salazar',
    user: { firstName: 'Andrés', lastName: 'Salazar' }
  },
  group: { code: 'ISC-3A', _count: { students: 25 } },
  classroom: { code: 'A-101' }
});

function setup() {
  const client = {
    student: {
      findUnique: vi.fn().mockResolvedValue({
        enrollmentNumber: 'A2024-001',
        groupId: 'group',
        user: { firstName: 'Luis', lastName: 'Pérez' },
        group: { code: 'ISC-3A', semester: 3, department: { name: 'Ingeniería en Sistemas' } }
      })
    },
    teacher: {
      findUnique: vi.fn().mockResolvedValue({
        id: 'teacher',
        employeeNumber: 'EMP-004',
        displayName: 'Mtro. Andrés Salazar',
        user: { firstName: 'Andrés', lastName: 'Salazar' },
        department: { name: 'Ingeniería en Sistemas' }
      })
    },
    scheduleAssignment: {
      findMany: vi
        .fn()
        .mockResolvedValue([
          assignment('a', 'MONDAY', '08:00', '09:30'),
          assignment('b', 'WEDNESDAY', '08:00', '09:30')
        ])
    }
  };
  return { client, service: createMeService(client as unknown as PrismaClient) };
}

describe('me service', () => {
  it('returns the classes of the student group in the active period', async () => {
    const { client, service } = setup();
    const portal = await service.getPortal('user-1', 'STUDENT');
    expect(portal).toMatchObject({ kind: 'student', name: 'Luis Pérez' });
    expect(portal.details).toEqual([
      'Matrícula A2024-001',
      'Ingeniería en Sistemas · 3.º semestre',
      'Grupo ISC-3A'
    ]);
    expect(portal.classes.map((item) => item.schedule)).toEqual([
      'Lun 08:00–09:30',
      'Mié 08:00–09:30'
    ]);
    expect(client.scheduleAssignment.findMany.mock.calls[0]![0].where).toEqual({
      groupId: 'group',
      academicPeriod: { isActive: true }
    });
  });

  it('returns only the classes of the teacher with their weekly hours', async () => {
    const { client, service } = setup();
    const portal = await service.getPortal('user-2', 'TEACHER');
    expect(portal).toMatchObject({ kind: 'teacher', name: 'Mtro. Andrés Salazar' });
    expect(portal.details).toContain('2 clases · 3 h por semana');
    expect(client.scheduleAssignment.findMany.mock.calls[0]![0].where).toEqual({
      teacherId: 'teacher',
      academicPeriod: { isActive: true }
    });
  });

  it('returns no classes for a student without a group', async () => {
    const { client, service } = setup();
    client.student.findUnique.mockResolvedValue({
      enrollmentNumber: 'A1',
      groupId: null,
      user: { firstName: 'Sin', lastName: 'Grupo' },
      group: null
    });
    const portal = await service.getPortal('user-3', 'STUDENT');
    expect(portal.classes).toEqual([]);
    expect(client.scheduleAssignment.findMany).not.toHaveBeenCalled();
  });

  it('rejects roles without a portal and users without a profile', async () => {
    const { client, service } = setup();
    await expect(service.getPortal('user-1', 'ADMIN')).rejects.toMatchObject({ statusCode: 403 });
    client.teacher.findUnique.mockResolvedValue(null);
    await expect(service.getPortal('user-2', 'TEACHER')).rejects.toMatchObject({
      statusCode: 404
    });
  });
});
