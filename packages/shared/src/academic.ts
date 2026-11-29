import type { Classroom } from './classroom.js';

export type AcademicDay =
  'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
export type TeacherStatus = 'Activo' | 'Licencia' | 'Inactivo';
export type TeacherInput = {
  employeeId: string;
  name: string;
  departmentId: string;
  status: TeacherStatus;
};
export type Teacher = TeacherInput & {
  id: string;
  department: string;
  subjects: number;
  weeklyHours: number;
};
export type StudentInput = {
  enrollment: string;
  name: string;
  groupId: string;
  status: 'Activo' | 'Inactivo';
};
export type Student = StudentInput & {
  id: string;
  degree: string;
  semester: number;
  group: string;
};
export type ClassInput = {
  subjectId: string;
  teacherId: string;
  groupId: string;
  classroomId: string;
  scheduleId: string;
  dayOfWeek: AcademicDay;
  startTime: string;
  endTime: string;
  status: 'Active' | 'Pending';
};
export type AcademicClass = ClassInput & {
  id: string;
  name: string;
  department: string;
  teacher: string;
  initials: string;
  schedule: string;
  students: number;
  room: string;
  group: string;
  academicPeriodId: string;
  /** The class is taken online (virtual room). */
  online: boolean;
};
export type Department = { id: string; code: string; name: string };
export type AcademicSubject = {
  id: string;
  code: string;
  name: string;
  departmentId: string | null;
  /** Teachers allowed to teach it. Empty: any teacher of the career. One: only that teacher. */
  teacherIds: string[];
  /** Weekly 90 minute blocks, 1 to 5 (1.5 to 7.5 hours). */
  weeklyBlocks: number;
};
export type AcademicGroup = {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  degree: string;
  semester: number;
  students: number;
  academicPeriodId: string;
  studyPlanId: string | null;
};
/** What a student or a teacher sees after signing in: who they are and their own classes. */
export type PortalData = {
  kind: 'student' | 'teacher';
  name: string;
  /** Short lines under the name (enrollment, career, group, employee number…). */
  details: string[];
  classes: AcademicClass[];
};
/** How well an elective option fits the groups that take its block, best first. */
export type ElectiveFit = 'fits' | 'shift' | 'conflict' | 'unscheduled';
export type ElectiveOption = {
  subjectId: string;
  fit: ElectiveFit;
  /** Overlaps with the other classes of the groups that take the block. */
  conflicts: number;
  /** One line per scheduled class: day, time, teacher and room. */
  slots: string[];
};
export type ElectiveBlock = {
  id: string;
  name: string;
  semester: number;
  /** Ranked options: the ones that fit the groups' schedule come first. */
  options: ElectiveOption[];
};
export type StudyPlan = {
  id: string;
  departmentId: string;
  year: number;
  name: string;
  groups: number;
  subjects: { subjectId: string; semester: number; blockId: string | null }[];
  blocks: ElectiveBlock[];
};
export type StudyPlanImportInput = {
  departmentId: string;
  year: number;
  name: string;
  /** `block` groups the subjects that are options of the same elective block. */
  subjects: { code: string; name: string; semester: number; block?: string }[];
};
export type AcademicPeriod = {
  id: string;
  name: string;
  startsOn: string;
  endsOn: string;
  isActive: boolean;
};
export type AcademicSchedule = { id: string; name: string; academicPeriodId: string };
export type AcademicActivity = { id: string; title: string; createdAt: string };
export type AcademicData = {
  departments: Department[];
  subjects: AcademicSubject[];
  groups: AcademicGroup[];
  periods: AcademicPeriod[];
  schedules: AcademicSchedule[];
  classes: AcademicClass[];
  classrooms: Classroom[];
  teachers: Teacher[];
  students: Student[];
  activities: AcademicActivity[];
  settings: ShiftSettings;
  studyPlans: StudyPlan[];
};

/** Global rule: which semesters should have classes in the morning or in the afternoon. */
export type ShiftSettings = {
  enabled: boolean;
  morningSemesters: number[];
  afternoonSemesters: number[];
  /** HH:mm. Morning runs from morningStart to afternoonStart, afternoon from afternoonStart to dayEnd. */
  morningStart: string;
  afternoonStart: string;
  dayEnd: string;
};
