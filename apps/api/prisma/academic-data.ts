import { createHash } from 'node:crypto';

import {
  ELECTIVE_BLOCK,
  OTHER_CAREERS,
  type RoomKind,
  SYSTEMS_CAREER,
  SYSTEMS_FIXED,
  SYSTEMS_PLANNED
} from './curriculum.js';
import {
  BLOCK_MINUTES,
  type Meeting,
  Occupancy,
  parseSlots,
  placeBlocks,
  placeFixed,
  type SeedDay
} from './timetable.js';

export type SeedTeacher = {
  employeeNumber: string;
  departmentCode: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  employmentStatus: 'Activo' | 'Licencia' | 'Inactivo';
};
export type SeedGroup = { code: string; name: string; departmentCode: string; semester: number };
export type SeedStudent = {
  enrollmentNumber: string;
  groupCode: string;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
};
export type SeedSubject = {
  code: string;
  name: string;
  departmentCode: string;
  description: string;
  roomType: string;
  weeklyBlocks: number;
};
export type SeedRoom = {
  code: string;
  name: string;
  capacity: number;
  location: string;
  building: string;
  type: string;
  equipment: string[];
  status: string;
};
export type SeedMeeting = {
  id: string;
  groupCode: string;
  subjectCode: string;
  employeeNumber: string;
  classroomCode: string;
  dayOfWeek: SeedDay;
  startTime: Date;
  endTime: Date;
  status: 'Active' | 'Pending';
};

export const ACADEMIC_PERIOD_NAME = 'Agosto - Diciembre 2026';
export const ACADEMIC_SCHEDULE_NAME = 'Horario escolar agosto - diciembre 2026';
export const SEED_STUDY_PLAN = { year: 2024, name: 'Plan 2024' } as const;
/** The room code students read as "this class is online". */
export const ONLINE_ROOM = '666';

export const DEPARTMENTS = [
  SYSTEMS_CAREER,
  ...OTHER_CAREERS.map(({ code, name }) => ({ code, name }))
];

const TEACHER_NAMES = [
  ['Ricardo', 'Mendoza Torres', 'Dr.'],
  ['Gabriela', 'Flores Ortiz', 'Mtra.'],
  ['Andrés', 'Salazar Méndez', 'Mtro.'],
  ['Lucía', 'Vázquez Ríos', 'Dra.'],
  ['Daniel', 'Herrera Castillo', 'Ing.'],
  ['Mariana', 'Cortés Aguilar', 'Mtra.'],
  ['Fernando', 'López Castillo', 'Ing.'],
  ['Sofía', 'Ramírez Medina', 'Mtra.'],
  ['Jorge', 'Navarro Treviño', 'Dr.'],
  ['Paola', 'Gutiérrez Valdés', 'Ing.'],
  ['Eduardo', 'Santos Villalobos', 'Mtro.'],
  ['Verónica', 'Reyes Acosta', 'Dra.'],
  ['Carmen', 'Ruiz Delgado', 'Mtra.'],
  ['Luis', 'Domínguez Peña', 'Arq.'],
  ['Alejandra', 'Fuentes Vargas', 'Arq.'],
  ['Héctor', 'Morales Cruz', 'Mtro.'],
  ['Claudia', 'Paredes Luna', 'Arq.'],
  ['Raúl', 'Benítez Rosales', 'Dr.'],
  ['Patricia', 'Navarro Soto', 'Lic.'],
  ['Miguel', 'Álvarez Cabrera', 'Dr.'],
  ['Teresa', 'Ponce Márquez', 'Mtra.'],
  ['Rodrigo', 'Silva Ochoa', 'Lic.'],
  ['Diana', 'Cervantes Molina', 'Dra.'],
  ['Francisco', 'Ortega Salinas', 'Lic.'],
  ['Alejandro', 'Vargas Mora', 'Dr.'],
  ['Isabel', 'Estrada Campos', 'Dra.'],
  ['Sergio', 'Castañeda Rangel', 'Dr.'],
  ['Beatriz', 'Padilla Solís', 'Dra.'],
  ['Arturo', 'Espinosa León', 'Dr.'],
  ['Rocío', 'Lara Zamora', 'Dra.'],
  ['Mónica', 'Robles Serrano', 'Mtra.'],
  ['Carlos', 'Valdez Ibarra', 'Mtro.'],
  ['Adriana', 'Montes Rivas', 'Dra.'],
  ['Óscar', 'Carrillo Vega', 'Mtro.'],
  ['Natalia', 'Delgado Palacios', 'Mtra.'],
  ['Enrique', 'Mejía Rosas', 'Dr.'],
  ['Elena', 'Aguilar Cárdenas', 'Mtra.'],
  ['Diego', 'Núñez Escobar', 'Ing.'],
  // Extra Sistemas teachers: nine groups take classes in the same period.
  ['Iván', 'Quintero Sada', 'Ing.'],
  ['Karla', 'Benavides Lugo', 'Mtra.'],
  ['Omar', 'Treviño Garza', 'Mtro.'],
  ['Liliana', 'Barrera Cantú', 'Ing.'],
  ['Hugo', 'Elizondo Pérez', 'Dr.'],
  ['Marisol', 'Cavazos Nieto', 'Mtra.'],
  ['Joel', 'Saldaña Ruiz', 'Ing.'],
  ['Brenda', 'Olivares Tamez', 'Dra.'],
  ['Gerardo', 'Villarreal Soto', 'Mtro.'],
  ['Nadia', 'Rentería Lozano', 'Ing.'],
  ['Pablo', 'Zúñiga Marroquín', 'Mtro.'],
  ['Alma', 'Figueroa Del Río', 'Dra.']
] as const;

const STUDENT_FIRST_NAMES = [
  'María',
  'Carlos',
  'Ana',
  'Roberto',
  'Laura',
  'Pedro',
  'Valeria',
  'Diego',
  'Camila',
  'José Luis',
  'Sofía',
  'Daniel',
  'Fernanda',
  'Alejandro',
  'Daniela',
  'Luis Ángel',
  'Regina',
  'Emiliano',
  'Renata',
  'Javier',
  'Ximena',
  'Andrés',
  'Mariana',
  'Santiago',
  'Paola',
  'Sebastián',
  'Lucía',
  'Miguel Ángel',
  'Natalia',
  'Rodrigo'
];
const STUDENT_SURNAMES = [
  'González',
  'Hernández',
  'Martínez',
  'Díaz',
  'Torres',
  'Ramírez',
  'López',
  'Pérez',
  'García',
  'Flores',
  'Sánchez',
  'Vargas',
  'Castillo',
  'Romero',
  'Morales',
  'Reyes',
  'Ortega',
  'Jiménez',
  'Medina',
  'Castro',
  'Ramos',
  'Mendoza',
  'Ruiz',
  'Aguilar',
  'Navarro',
  'Vega',
  'Silva',
  'Cruz',
  'Rojas',
  'Cabrera',
  'Campos'
];

function item<T>(items: readonly T[], index: number): T {
  const value = items[index];
  if (value === undefined) throw new Error(`Academic seed item ${index} does not exist.`);
  return value;
}

export function academicSeedId(key: string): string {
  const bytes = createHash('sha256').update(`school-controller:academic:2026:${key}`).digest();
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x50;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = bytes.toString('hex').slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function room(
  code: string,
  name: string,
  type: string,
  building: string,
  capacity: number,
  equipment: string[],
  status = 'available'
): SeedRoom {
  return { code, name, type, building, location: building, capacity, equipment, status };
}

function rooms(): SeedRoom[] {
  const standard = Array.from({ length: 20 }, (_, index) => {
    const building = index < 10 ? 'Edificio A' : 'Edificio B';
    const code = `${index < 10 ? 'A' : 'B'}-${101 + (index % 10)}`;
    return room(
      code,
      `Aula ${code}`,
      'standard',
      building,
      [30, 32, 35, 40][index % 4] ?? 30,
      ['Proyector', 'Pizarrón', 'Aire acondicionado'],
      index === 19 ? 'maintenance' : 'available'
    );
  });
  const series = (
    prefix: string,
    count: number,
    name: string,
    type: string,
    building: string,
    equipment: string[]
  ) =>
    Array.from({ length: count }, (_, index) =>
      room(`${prefix}-0${index + 1}`, `${name} ${index + 1}`, type, building, 30, equipment)
    );
  return [
    ...standard,
    ...series('LC', 6, 'Laboratorio de cómputo', 'laboratory', 'Edificio C', [
      '30 computadoras',
      'Proyector',
      'Red de datos'
    ]),
    ...series('LM', 2, 'Laboratorio de ciencias médicas', 'laboratory', 'Edificio D', [
      'Microscopios',
      'Modelos anatómicos',
      'Mesas de trabajo'
    ]),
    ...series('TA', 3, 'Taller de arquitectura', 'workshop', 'Edificio E', [
      'Restiradores',
      'Mesas de corte',
      'Proyector'
    ]),
    room('TI-01', 'Taller de procesos industriales', 'workshop', 'Edificio E', 30, [
      'Bancos de trabajo',
      'Herramientas'
    ]),
    room('AU-01', 'Auditorio principal', 'auditorium', 'Edificio F', 150, [
      'Sistema de sonido',
      'Proyector',
      'Escenario'
    ]),
    // Capacity is irrelevant online; the high value keeps the shared capacity checks happy.
    room(ONLINE_ROOM, 'En línea', 'virtual', 'En línea', 1000, ['Plataforma virtual'])
  ];
}

/** Rooms that fit a subject of a career. */
function roomsFor(classrooms: SeedRoom[], departmentCode: string, kind: RoomKind): string[] {
  const usable = classrooms.filter((value) => value.status === 'available');
  if (kind === 'online') return [ONLINE_ROOM];
  const prefix = ({ ISC: 'LC', MED: 'LM', ARQ: 'TA' } as Record<string, string>)[departmentCode];
  return usable
    .filter((value) =>
      kind === 'lab' && prefix ? value.code.startsWith(prefix) : value.type === 'standard'
    )
    .map((value) => value.code);
}

const clock = (minutes: number) => new Date(Date.UTC(1970, 0, 1, 0, minutes));
/** First class of the day by semester: 07:00, 08:30 or 13:00. */
const firstStart = (semester: number) =>
  semester <= 2 ? 7 * 60 : semester <= 4 ? 8 * 60 + 30 : 13 * 60;

export function buildAcademicSeedData() {
  const classrooms = rooms();
  const teachers: SeedTeacher[] = TEACHER_NAMES.map(([firstName, lastName, title], index) => {
    // 001-036: six per career; 037 and 038 reinforce the first two; the rest are Sistemas.
    const department = item(
      DEPARTMENTS,
      index < 36 ? Math.floor(index / 6) : index < 38 ? index - 36 : 0
    );
    const employmentStatus =
      index < 36 && index % 6 === 5
        ? Math.floor(index / 6) % 2 === 0
          ? 'Licencia'
          : 'Inactivo'
        : 'Activo';
    return {
      employeeNumber: `EMP-${String(index + 1).padStart(3, '0')}`,
      departmentCode: department.code,
      firstName,
      lastName,
      displayName: `${title} ${firstName} ${lastName}`,
      email: `docente.${String(index + 1).padStart(3, '0')}@iest.example`,
      employmentStatus
    };
  });
  const pool = (departmentCode: string) =>
    teachers
      .filter(
        (teacher) =>
          teacher.departmentCode === departmentCode && teacher.employmentStatus === 'Activo'
      )
      .map((teacher) => teacher.employeeNumber);

  const groups: SeedGroup[] = [];
  const students: SeedStudent[] = [];
  for (const department of DEPARTMENTS) {
    const semesters =
      department.code === SYSTEMS_CAREER.code
        ? [...SYSTEMS_FIXED, ...SYSTEMS_PLANNED].map((value) => value.semester)
        : [1, 3, 5, 7];
    for (const semester of semesters) {
      const groupCode = `${department.code}-${semester}A`;
      groups.push({
        code: groupCode,
        name: `${department.name} · ${semester}.º A`,
        departmentCode: department.code,
        semester
      });
      for (let ordinal = 0; ordinal < 25; ordinal += 1) {
        const studentIndex = students.length;
        const year = 2026 - Math.floor((semester - 1) / 2);
        const enrollmentNumber = `A${year}-${String(studentIndex + 1).padStart(3, '0')}`;
        const firstName = item(STUDENT_FIRST_NAMES, studentIndex % STUDENT_FIRST_NAMES.length);
        const lastName = `${item(STUDENT_SURNAMES, Math.floor(studentIndex / STUDENT_FIRST_NAMES.length) % STUDENT_SURNAMES.length)} ${item(STUDENT_SURNAMES, (studentIndex * 7 + 7) % STUDENT_SURNAMES.length)}`;
        students.push({
          enrollmentNumber,
          groupCode,
          firstName,
          lastName,
          email: `${enrollmentNumber.toLowerCase().replace('-', '.')}@alumnos.iest.example`,
          isActive: !(semester === 7 && ordinal === 24)
        });
      }
    }
  }

  const subjects: SeedSubject[] = [];
  const meetings: SeedMeeting[] = [];
  const entries: {
    departmentCode: string;
    subjectCode: string;
    semester: number;
    block: string | undefined;
  }[] = [];
  const occupancy = new Occupancy();

  /** Registers a subject of a group's semester together with its weekly classes. */
  const add = (
    departmentCode: string,
    semester: number,
    subject: { code: string; name: string; room: RoomKind },
    place: (request: Parameters<typeof placeFixed>[1]) => Meeting[],
    block?: string
  ) => {
    const groupCode = `${departmentCode}-${semester}A`;
    const placed = place({
      group: groupCode,
      teachers: pool(departmentCode),
      rooms: roomsFor(classrooms, departmentCode, subject.room),
      shared: subject.room === 'online'
    });
    const minutes = placed.reduce((sum, meeting) => sum + meeting.end - meeting.start, 0);
    subjects.push({
      code: subject.code,
      name: subject.name,
      departmentCode,
      description: block ? `Opción del bloque ${block}.` : `Materia de ${semester}.º semestre.`,
      roomType: subject.room,
      weeklyBlocks: minutes / BLOCK_MINUTES
    });
    entries.push({ departmentCode, subjectCode: subject.code, semester, block });
    placed.forEach((meeting, index) =>
      meetings.push({
        id: academicSeedId(`meeting:${groupCode}:${subject.code}:${index}`),
        groupCode,
        subjectCode: subject.code,
        employeeNumber: meeting.teacher,
        classroomCode: meeting.room,
        dayOfWeek: meeting.day,
        startTime: clock(meeting.start),
        endTime: clock(meeting.end),
        status: 'Active'
      })
    );
  };

  // Known timetables first, so the generated ones work around them.
  for (const { semester, subjects: list } of SYSTEMS_FIXED)
    for (const subject of list)
      add(SYSTEMS_CAREER.code, semester, subject, (request) =>
        placeFixed(occupancy, request, parseSlots(subject.at))
      );
  const generated = [
    ...SYSTEMS_PLANNED.map((value) => ({ ...value, code: SYSTEMS_CAREER.code })),
    ...OTHER_CAREERS.flatMap((career) =>
      career.semesters.map((value) => ({ ...value, code: career.code }))
    )
  ];
  for (const { code, semester, subjects: list } of generated) {
    // Longest subjects first: they are the hardest to fit without holes.
    for (const subject of [...list].sort((a, b) => b.blocks - a.blocks))
      add(code, semester, subject, (request) =>
        placeBlocks(occupancy, request, subject.blocks, firstStart(semester))
      );
    if (code !== SYSTEMS_CAREER.code && semester === ELECTIVE_BLOCK.semester)
      ELECTIVE_BLOCK.options.forEach((option, index) =>
        add(
          code,
          semester,
          {
            code: `${code}-E0${index + 1}`,
            name: `${ELECTIVE_BLOCK.name}: ${option}`,
            room: 'standard'
          },
          (request) => placeBlocks(occupancy, request, 1, firstStart(semester)),
          ELECTIVE_BLOCK.name
        )
      );
  }

  const studyPlans = DEPARTMENTS.map((department) => ({
    departmentCode: department.code,
    ...SEED_STUDY_PLAN,
    entries: entries.filter((entry) => entry.departmentCode === department.code)
  }));

  // Teachers allowed to teach each subject: the one the seed assigned, plus a second teacher of the
  // career for every other subject. A single entry means "only that teacher".
  const assigned = new Map(
    meetings.map((meeting) => [meeting.subjectCode, meeting.employeeNumber])
  );
  const subjectTeachers = [...assigned].flatMap(([subjectCode, employeeNumber], index) => {
    const subject = subjects.find((value) => value.code === subjectCode);
    const colleagues = pool(subject?.departmentCode ?? '');
    const next = item(colleagues, (colleagues.indexOf(employeeNumber) + 1) % colleagues.length);
    return [
      { subjectCode, employeeNumber },
      ...(index % 2 === 0 && next !== employeeNumber ? [{ subjectCode, employeeNumber: next }] : [])
    ];
  });

  return {
    departments: DEPARTMENTS,
    teachers,
    groups,
    students,
    subjects,
    classrooms,
    meetings,
    studyPlans,
    subjectTeachers
  };
}
