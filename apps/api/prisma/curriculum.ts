// Curriculum used by the academic seed. Sistemas semesters 1 to 7 follow a real student's weekly
// timetable; semesters 8 and 9 and the other careers only list subjects and weekly blocks, and
// `timetable.ts` places them.

export type RoomKind = 'standard' | 'lab' | 'online';

/** `at` is the weekly timetable: "L 07:00, V 17:30-20:30" (L M X J V; a block lasts 90 minutes). */
export type FixedSubject = { code: string; name: string; room: RoomKind; at: string };
export type PlannedSubject = { code: string; name: string; room: RoomKind; blocks: number };

const fixed = (
  code: string,
  name: string,
  at: string,
  room: RoomKind = 'standard'
): FixedSubject => ({ code, name, at, room });
const planned = (
  code: string,
  name: string,
  blocks: number,
  room: RoomKind = 'standard'
): PlannedSubject => ({ code, name, blocks, room });

export const SYSTEMS_FIXED: { semester: number; subjects: FixedSubject[] }[] = [
  {
    semester: 1,
    subjects: [
      fixed('SIS-101', 'Algoritmos y programación', 'L 07:00, X 07:00, V 07:00', 'lab'),
      fixed(
        'MAT-101',
        'Introducción a las matemáticas superiores',
        'L 08:30, M 08:30, X 08:30, J 08:30, V 08:30'
      ),
      fixed('ADM-101', 'Introducción a la empresa', 'L 10:00, X 10:00, V 10:00'),
      fixed('HUM-101', 'Ser universitario', 'M 07:00, J 07:00'),
      fixed('SIS-102', 'Introducción a los sistemas y negocios', 'M 10:00, J 10:00'),
      fixed('SIS-103', 'Materia en línea', 'L 13:00, X 13:00', 'online')
    ]
  },
  {
    semester: 2,
    subjects: [
      fixed('SIS-201', 'Lenguajes orientados a objetos', 'L 07:00, X 07:00, V 07:00', 'lab'),
      fixed('MAT-201', 'Cálculo diferencial', 'L 08:30, X 08:30, V 08:30'),
      fixed('MAT-202', 'Álgebra lineal', 'L 10:00, X 10:00, V 10:00'),
      fixed('HUM-201', 'Antropología fundamental', 'M 07:00, J 07:00'),
      fixed('ADM-201', 'Gestión de negocios digitales', 'M 10:00, J 10:00'),
      fixed('SIS-202', 'Temas de vanguardia en tecnologías de sistemas', 'M 11:30, J 11:30'),
      fixed('DEP-201', 'Taller de deportes I', 'M 13:00, J 13:00')
    ]
  },
  {
    semester: 3,
    subjects: [
      fixed('SIS-301', 'Realidad virtual', 'L 08:30, X 08:30, V 10:00', 'lab'),
      fixed('ADM-301', 'Mercadotecnia', 'L 10:00, X 10:00'),
      fixed('HUM-301', 'Ética', 'L 13:00, X 13:00, V 13:00'),
      fixed('INT-301', 'Temas interdisciplinarios', 'L 14:30, X 14:30', 'online'),
      fixed('MAT-301', 'Cálculo integral', 'L 16:00, X 16:00, V 16:00'),
      fixed('SIS-302', 'Estructura de datos', 'M 13:00, J 13:00, V 14:30', 'lab'),
      fixed('MAT-302', 'Matemáticas de la computación', 'M 14:30, J 14:30')
    ]
  },
  {
    semester: 4,
    subjects: [
      fixed('DER-401', 'Legislación informática', 'L 08:30, X 08:30', 'online'),
      fixed('SIS-401', 'Bases de datos I', 'L 10:00, X 10:00, V 11:30', 'lab'),
      fixed('SIS-402', 'Desarrollo de aplicaciones web I', 'L 11:30, X 11:30, V 13:00', 'lab'),
      fixed('SIS-403', 'Ingeniería de software', 'L 13:00, X 13:00'),
      fixed('HUM-401', 'Liderazgo y desarrollo personal', 'M 10:00, J 10:00'),
      fixed('HUM-402', 'Persona y trascendencia', 'M 11:30, J 11:30'),
      fixed('HUM-403', 'La persona frente a la crisis ecológica', 'M 13:00, J 13:00')
    ]
  },
  {
    semester: 5,
    subjects: [
      fixed('SIS-501', 'Redes I', 'L 13:00, M 13:00, J 13:00', 'lab'),
      fixed('MAT-501', 'Probabilidad y estadística', 'L 14:30, X 14:30, V 14:30'),
      fixed('ADM-501', 'Contabilidad para la ingeniería', 'L 16:00, X 16:00, V 16:00'),
      fixed('ADM-502', 'Habilidades del emprendimiento', 'L 17:30'),
      fixed('SIS-502', 'Bases de datos avanzadas', 'M 14:30, M 17:30, J 14:30', 'lab'),
      fixed('SIS-503', 'Calidad de software', 'M 16:00, J 16:00'),
      fixed('HUM-501', 'Humanismo', 'X 13:00, V 13:00'),
      fixed('SIS-504', 'Nuevas tecnologías', 'X 19:00, V 17:30', 'lab')
    ]
  },
  {
    semester: 6,
    subjects: [
      fixed('MAT-601', 'Tratamiento estadístico de la información', 'L 13:00, M 17:30, X 19:00'),
      fixed('SIS-601', 'Sistemas operativos I', 'L 14:30, M 14:30, J 14:30', 'lab'),
      fixed('SIS-602', 'Redes avanzadas', 'L 16:00, X 13:00, V 14:30', 'lab'),
      fixed('SIS-603', 'Implementación de sistemas integrados', 'L 17:30, X 17:30, V 17:30', 'lab'),
      fixed('HUM-601', 'Responsabilidad social', 'M 13:00, J 13:00', 'online'),
      fixed('SIS-604', 'Desarrollo de software', 'M 16:00', 'lab'),
      fixed('HUM-602', 'Liderazgo y equipos de alto desempeño', 'X 14:30'),
      fixed('SIS-605', 'Desarrollo de aplicaciones web II', 'X 16:00, J 16:00, V 16:00', 'lab')
    ]
  },
  {
    semester: 7,
    subjects: [
      fixed('DEP-701', 'Taller de deportes II', 'L 11:00, X 11:00'),
      fixed('SIS-701', 'Temas de vanguardia en tecnologías de la información', 'L 14:30, X 14:30'),
      fixed('SIS-702', 'Sistemas operativos II', 'L 16:00, X 16:00', 'lab'),
      fixed('SIS-703', 'Seguridad informática y redes forenses', 'L 17:30-20:30, X 19:00', 'lab'),
      fixed('HUM-701', 'Noviazgo, matrimonio y compromiso', 'M 14:30, J 14:30'),
      fixed('SIS-704', 'Administración de proyectos de software', 'M 17:30, J 17:30'),
      fixed('ECO-701', 'Ingeniería económica', 'M 19:00, J 19:00'),
      fixed('ADM-701', 'Emprendimiento e innovación', 'X 17:30, V 17:30', 'online')
    ]
  }
];

// Credits from the 2024 plan: 6 and 7 credits take 3 blocks, 9 credits take 4.
export const SYSTEMS_PLANNED: { semester: number; subjects: PlannedSubject[] }[] = [
  {
    semester: 8,
    subjects: [
      planned('SIS4404', 'Infraestructura y cómputo en la nube', 3, 'lab'),
      planned('SIS4305', 'Programación de dispositivos móviles I', 3, 'lab'),
      planned('INT-ASIG3', 'Asignatura interdisciplinaria III', 3),
      planned('SIS4401', 'Inteligencia artificial', 3, 'lab'),
      planned('INT3312', 'Practicum I proyectos', 4),
      planned('SIS4309', 'Aprendizaje máquina', 3, 'lab'),
      planned('ELEC-PRO3', 'Electiva profesional III', 3)
    ]
  },
  {
    semester: 9,
    subjects: [
      planned('SIS3409', 'Inteligencia de negocios y analítica de datos', 3, 'lab'),
      planned('SIS4306', 'Programación de dispositivos móviles II', 3, 'lab'),
      planned('MAT3402', 'Métodos numéricos', 3),
      planned('SIS4410', 'Procesamiento inteligente de datos', 3, 'lab'),
      planned('INT4328', 'Practicum II proyectos', 4),
      planned('IIND4409', 'Planeación estratégica', 3),
      planned('ELEC-PRO4', 'Electiva profesional IV', 3)
    ]
  }
];

export const SYSTEMS_CAREER = { code: 'ISC', name: 'Ingeniería en Sistemas Computacionales' };

// The other careers: six subjects per odd semester, 18 blocks (27 hours) a week.
const OTHER_BLOCKS = [5, 3, 3, 3, 2, 2];
/** `special` is the kind of room the second subject of every semester needs. */
const career = (code: string, name: string, special: RoomKind, semesters: string[][]) => ({
  code,
  name,
  semesters: semesters.map((names, index) => {
    const semester = index * 2 + 1;
    return {
      semester,
      subjects: names.map((subject, position) =>
        planned(
          `${code}-${semester}0${position + 1}`,
          subject,
          OTHER_BLOCKS[position] ?? 2,
          position === 1 ? special : 'standard'
        )
      )
    };
  })
});

export const OTHER_CAREERS = [
  career('IIN', 'Ingeniería Industrial', 'standard', [
    [
      'Introducción a la ingeniería industrial',
      'Dibujo industrial',
      'Matemáticas básicas',
      'Química general',
      'Comunicación efectiva',
      'Desarrollo humano'
    ],
    [
      'Estadística aplicada',
      'Procesos de manufactura',
      'Cálculo vectorial',
      'Física de materiales',
      'Metrología',
      'Ética profesional'
    ],
    [
      'Investigación de operaciones',
      'Ingeniería de métodos',
      'Control estadístico',
      'Ergonomía',
      'Costos industriales',
      'Seguridad e higiene'
    ],
    [
      'Planeación de la producción',
      'Logística y cadena de suministro',
      'Gestión de la calidad',
      'Simulación de procesos',
      'Evaluación de proyectos industriales',
      'Manufactura esbelta'
    ]
  ]),
  career('ARQ', 'Arquitectura', 'lab', [
    [
      'Fundamentos del diseño',
      'Geometría descriptiva',
      'Dibujo arquitectónico',
      'Matemáticas para arquitectos',
      'Historia del arte',
      'Persona y entorno'
    ],
    [
      'Diseño arquitectónico I',
      'Expresión arquitectónica',
      'Historia de la arquitectura',
      'Materiales de construcción',
      'Topografía',
      'Ética del entorno'
    ],
    [
      'Diseño arquitectónico III',
      'Modelado digital',
      'Estructuras arquitectónicas',
      'Instalaciones en edificios',
      'Sistemas constructivos',
      'Sustentabilidad'
    ],
    [
      'Proyecto arquitectónico integral',
      'Representación avanzada',
      'Urbanismo',
      'Administración de obra',
      'Costos y presupuestos',
      'Legislación urbana'
    ]
  ]),
  career('DER', 'Derecho', 'standard', [
    [
      'Introducción al estudio del derecho',
      'Derecho romano',
      'Teoría del Estado',
      'Redacción jurídica',
      'Sociología jurídica',
      'Persona y sociedad'
    ],
    [
      'Derecho constitucional',
      'Derecho civil I',
      'Derecho penal I',
      'Teoría del proceso',
      'Argumentación jurídica',
      'Ética jurídica'
    ],
    [
      'Derecho administrativo',
      'Derecho civil III',
      'Derecho laboral',
      'Derecho mercantil',
      'Derecho procesal civil',
      'Derechos humanos'
    ],
    [
      'Derecho fiscal',
      'Amparo',
      'Derecho internacional',
      'Derecho procesal penal',
      'Práctica forense',
      'Filosofía del derecho'
    ]
  ]),
  career('MED', 'Medicina', 'lab', [
    [
      'Anatomía humana',
      'Biología celular',
      'Embriología',
      'Histología',
      'Historia de la medicina',
      'Antropología médica'
    ],
    [
      'Fisiología humana',
      'Microbiología médica',
      'Bioquímica médica',
      'Inmunología',
      'Genética',
      'Bioética'
    ],
    [
      'Patología general',
      'Propedéutica clínica',
      'Farmacología',
      'Fisiopatología',
      'Imagenología',
      'Epidemiología'
    ],
    [
      'Medicina interna',
      'Técnicas quirúrgicas',
      'Pediatría',
      'Ginecología y obstetricia',
      'Salud pública',
      'Medicina legal'
    ]
  ]),
  career('LAE', 'Administración de Empresas', 'standard', [
    [
      'Fundamentos de administración',
      'Contabilidad básica',
      'Matemáticas para negocios',
      'Microeconomía',
      'Comunicación empresarial',
      'Desarrollo personal'
    ],
    [
      'Comportamiento organizacional',
      'Contabilidad financiera',
      'Matemáticas financieras',
      'Macroeconomía',
      'Derecho empresarial',
      'Ética en los negocios'
    ],
    [
      'Mercadotecnia estratégica',
      'Finanzas corporativas',
      'Gestión del talento humano',
      'Investigación de mercados',
      'Operaciones',
      'Responsabilidad empresarial'
    ],
    [
      'Dirección estratégica',
      'Desarrollo de negocios',
      'Comercio internacional',
      'Plan de negocios',
      'Consultoría',
      'Liderazgo directivo'
    ]
  ])
];

// Elective block of the 5th semester in the other careers: each option has its own teacher and slot.
export const ELECTIVE_BLOCK = {
  name: 'Taller deportivo',
  semester: 5,
  options: ['Voleibol', 'Fútbol', 'Ajedrez']
} as const;
