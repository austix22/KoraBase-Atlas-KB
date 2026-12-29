import {
  CurriculumArea,
  CurriculumModule,
  CurriculumStage,
  LessonContent,
  LessonUnit,
  OpenReadingReference,
} from '../types/atlas';
import {
  getModuleEstimatedHours,
  getModuleRecommendedWeeks,
} from './courseBlueprints';
import {
  MODULE_1_1_LESSONS,
  MODULE_1_1_OPEN_READINGS,
} from './module11Lessons';
import {
  MODULE_1_2_LESSONS,
  MODULE_1_2_OPEN_READINGS,
} from './module12Lessons';
import {
  MODULE_1_3_LESSONS,
  MODULE_1_3_OPEN_READINGS,
} from './module13Lessons';
import {
  MODULE_2_1_LESSONS,
  MODULE_2_2_LESSONS,
  MODULE_2_3_LESSONS,
  MODULE_2_4_LESSONS,
} from './stage2Lessons';
import {
  MODULE_3_1_LESSONS,
  MODULE_3_2_LESSONS,
  MODULE_3_3_LESSONS,
  MODULE_3_4_LESSONS,
} from './stage3Lessons';
import {
  MODULE_4_1_LESSONS,
  MODULE_4_2_LESSONS,
  MODULE_4_3_LESSONS,
  MODULE_4_4_LESSONS,
} from './stage4Lessons';
import { MODULE_4_5_LESSONS } from './stage4NetworkLessons';
import { MODULE_3_5_LESSONS, MODULE_4_6_LESSONS } from './newTechModulesPart1';
import { MODULE_4_7_LESSONS, MODULE_4_8_LESSONS } from './newTechModulesPart2';
import { MODULE_5_7_LESSONS, MODULE_6_5_LESSONS } from './newBusinessModules';
import {
  MODULE_5_1_LESSONS,
  MODULE_5_2_LESSONS,
  MODULE_5_3_LESSONS,
  MODULE_5_4_LESSONS,
  MODULE_5_5_LESSONS,
  MODULE_5_6_LESSONS,
} from './stage5Lessons';
import {
  MODULE_6_1_LESSONS,
  MODULE_6_1_OPEN_READINGS,
  MODULE_6_2_LESSONS,
  MODULE_6_2_OPEN_READINGS,
  MODULE_6_3_LESSONS,
  MODULE_6_3_OPEN_READINGS,
  MODULE_6_3_WELLBEING_NOTICE,
  MODULE_6_4_LESSONS,
  MODULE_6_4_OPEN_READINGS,
} from './stage6Lessons';

interface RawModule extends Omit<CurriculumModule, 'lessons'> {
  lesson?: LessonContent;
  lessons?: LessonUnit[];
  openReadings?: {
    disclaimer: string;
    references: OpenReadingReference[];
  };
}

interface RawStage {
  number: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  subtitle: string;
  modules: RawModule[];
  openReadings?: {
    disclaimer: string;
    references: OpenReadingReference[];
  };
}

function sumMinutes(lessons: LessonUnit[]): number {
  return lessons.reduce((acc, item) => acc + item.durationMin, 0);
}

const RAW_CURRICULUM_STAGES: RawStage[] = [
  {
    number: 1,
    title: 'Fundamentos (Empezar desde cero)',
    subtitle: 'Piensa como ingeniero antes de memorizar sintaxis: lógica, variables y tus primeras consultas SQL.',
    modules: [
      {
        id: 'etapa-1-logica-pseudocodigo',
        stageNumber: 1,
        orderInStage: 1,
        title: 'Lógica y Pseudocódigo',
        shortDescription:
          'Módulo guiado de 8 lecciones: desde Entrada → Proceso → Salida y variables hasta ciclos, funciones y prueba de escritorio.',
        area: 'Código',
        track: 'core',
        durationMin: 101,
        levelLabel: 'Inicial',
        tags: ['Pseudocódigo', 'Lógica', '8 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_1_1_LESSONS,
        openReadings: MODULE_1_1_OPEN_READINGS,
      },
      {
        id: 'etapa-1-fundamentos-programacion',
        stageNumber: 1,
        orderInStage: 2,
        title: 'Fundamentos de Programación',
        shortDescription:
          'Módulo guiado de 8 lecciones: sintaxis real, conversión de tipos, funciones con return, listas, diccionarios, scope y mini-proyecto.',
        area: 'Código',
        track: 'core',
        durationMin: 101,
        levelLabel: 'Inicial',
        tags: ['Funciones', 'Listas', '8 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_1_2_LESSONS,
        openReadings: MODULE_1_2_OPEN_READINGS,
      },
      {
        id: 'etapa-1-bases-datos-sql',
        stageNumber: 1,
        orderInStage: 3,
        title: 'Fundamentos de Bases de Datos (SQL básico)',
        shortDescription:
          'Módulo guiado de 8 lecciones: tablas y llaves (PK/FK), SELECT/WHERE, ORDER BY/LIMIT, INSERT/UPDATE/DELETE, GROUP BY y JOINs.',
        area: 'Bases de Datos',
        track: 'core',
        durationMin: sumMinutes(MODULE_1_3_LESSONS),
        levelLabel: 'Inicial',
        tags: ['SQL', 'Tablas', '8 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_1_3_LESSONS,
        openReadings: MODULE_1_3_OPEN_READINGS,
      },
    ],
    openReadings: {
      disclaimer:
        'Contenido original de KoraBase Atlas. Para complementar con lecturas y ejercicios públicos de licencia abierta:',
      references: [
        {
          title: 'CS50x — Introduction to Computer Science',
          author: 'CS50 Open Material',
          license: 'CC BY-NC-SA 4.0',
          url: 'https://cs50.harvard.edu/x/',
          note: 'Pensamiento algorítmico, memoria y fundamentos de programación.',
        },
        {
          title: 'Python Programming MOOC',
          author: 'MOOC.fi',
          license: 'CC BY-NC-SA 4.0',
          url: 'https://programming-24.mooc.fi/',
          note: 'Cientos de ejercicios graduados de programación práctica desde cero.',
        },
        {
          title: 'OpenStax — Introduction to Python Programming',
          author: 'OpenStax',
          license: 'CC BY 4.0',
          url: 'https://openstax.org/details/books/introduction-python-programming',
          note: 'Libro técnico abierto y revisado por pares para practicar desde cero.',
        },
        {
          title: 'Database Design (2nd Ed.)',
          author: 'Adrienne Watt (BCcampus)',
          license: 'CC BY 4.0',
          url: 'https://opentextbc.ca/dbdesign01/',
          note: 'Modelado relacional, normalización y fundamentos sólidos de SQL.',
        },
      ],
    },
  },
  {
    number: 2,
    title: 'Profundización en Código y Datos',
    subtitle: 'Organiza sistemas más grandes con objetos, bases NoSQL, administración DBA y control de versiones profesional.',
    modules: [
      {
        id: 'etapa-2-lenguajes-poo',
        stageNumber: 2,
        orderInStage: 1,
        title: 'Lenguajes y POO',
        shortDescription:
          'Módulo guiado de 6 lecciones: tipos y memoria, clases y objetos, encapsulación, herencia/composición, try/catch con archivos y organización de proyectos.',
        area: 'Código',
        track: 'core',
        durationMin: sumMinutes(MODULE_2_1_LESSONS),
        levelLabel: 'Intermedio',
        tags: ['POO', 'Clases', '6 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_2_1_LESSONS,
      },
      {
        id: 'etapa-2-bases-datos-nosql',
        stageNumber: 2,
        orderInStage: 2,
        title: 'Bases de Datos NoSQL',
        shortDescription:
          'Módulo guiado de 5 lecciones: NoSQL vs SQL, documentos MongoDB, caché clave-valor Redis, modelado embebido/referenciado y consistencia eventual.',
        area: 'Bases de Datos',
        track: 'core',
        durationMin: sumMinutes(MODULE_2_2_LESSONS),
        levelLabel: 'Intermedio',
        tags: ['MongoDB', 'Redis', '5 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_2_2_LESSONS,
      },
      {
        id: 'etapa-2-dba',
        stageNumber: 2,
        orderInStage: 3,
        title: 'Administración de Bases de Datos (DBA)',
        shortDescription:
          'Módulo guiado de 5 lecciones: roles y mínimo privilegio, backups y restauración, índices, transacciones ACID y mantenimiento/migraciones.',
        area: 'Bases de Datos',
        track: 'core',
        durationMin: sumMinutes(MODULE_2_3_LESSONS),
        levelLabel: 'Intermedio',
        tags: ['Índices', 'ACID', '5 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_2_3_LESSONS,
      },
      {
        id: 'etapa-2-git-terminal',
        stageNumber: 2,
        orderInStage: 4,
        title: 'Git y Terminal básica',
        shortDescription:
          'Módulo guiado de 6 lecciones: terminal sin miedo, primer commit, ramas y merge, resolución de conflictos, Pull Requests y flujo limpio en equipo.',
        area: 'Infraestructura',
        track: 'core',
        durationMin: sumMinutes(MODULE_2_4_LESSONS),
        levelLabel: 'Intermedio',
        tags: ['Git', 'Bash', '6 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_2_4_LESSONS,
      },
    ],
    openReadings: {
      disclaimer:
        'Lecturas abiertas y guías públicas para profundizar en POO, administración de bases de datos y Git:',
      references: [
        {
          title: 'Pro Git (2nd Edition)',
          author: 'Scott Chacon & Ben Straub',
          license: 'CC BY-NC-SA 3.0',
          url: 'https://git-scm.com/book/es/v2',
          note: 'La guía abierta definitiva sobre ramas, merges y flujo de trabajo.',
        },
        {
          title: 'The Missing Semester of Your CS Education',
          author: 'MIT CSAIL',
          license: 'CC BY-NC-SA 4.0',
          url: 'https://missing.csail.mit.edu/',
          note: 'Guía abierta del MIT sobre terminal, Git, depuración y herramientas de ingeniería.',
        },
        {
          title: 'PostgreSQL Official Documentation',
          author: 'PostgreSQL Global Development Group',
          license: 'PostgreSQL License',
          url: 'https://www.postgresql.org/docs/',
          note: 'Índices B-Tree, transacciones ACID, EXPLAIN y administración.',
        },
      ],
    },
  },
  {
    number: 3,
    title: 'Estructuras, Arquitectura y Desarrollo Web',
    subtitle: 'Domina estructuras de datos, diseño limpio de sistemas, interfaces modernas y APIs REST listas para escalar.',
    modules: [
      {
        id: 'etapa-3-estructuras-datos',
        stageNumber: 3,
        orderInStage: 1,
        title: 'Estructuras de Datos',
        shortDescription:
          'Módulo guiado de 6 lecciones: pilas (LIFO), colas (FIFO), listas enlazadas, tablas hash, árboles básicos, grafos y noción de rendimiento Big-O.',
        area: 'Código',
        track: 'core',
        durationMin: sumMinutes(MODULE_3_1_LESSONS),
        levelLabel: 'Intermedio',
        tags: ['Big-O', 'Hash/Grafos', '6 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_3_1_LESSONS,
      },
      {
        id: 'etapa-3-analisis-diseno',
        stageNumber: 3,
        orderInStage: 2,
        title: 'Análisis y Diseño de Sistemas',
        shortDescription:
          'Módulo guiado de 5 lecciones: requerimientos (RF/RNF), historias de usuario, diagramas de flujo y casos de uso, arquitectura en capas y elección de stack.',
        area: 'Gestión y Calidad',
        track: 'core',
        durationMin: sumMinutes(MODULE_3_2_LESSONS),
        levelLabel: 'Intermedio',
        tags: ['Arquitectura', 'Capas', '5 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_3_2_LESSONS,
      },
      {
        id: 'etapa-3-frontend',
        stageNumber: 3,
        orderInStage: 3,
        title: 'Desarrollo Frontend',
        shortDescription:
          'Módulo guiado de 6 lecciones: HTML semántico y accesibilidad, Flexbox/Grid, JS/TS interactivo, estado y componentes, formularios y diseño responsive.',
        area: 'Web',
        track: 'core',
        durationMin: sumMinutes(MODULE_3_3_LESSONS),
        levelLabel: 'Intermedio',
        tags: ['HTML/CSS', 'React', '6 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_3_3_LESSONS,
      },
      {
        id: 'etapa-3-backend-apis',
        stageNumber: 3,
        orderInStage: 4,
        title: 'Desarrollo Backend y APIs',
        shortDescription:
          'Módulo guiado de 6 lecciones: cliente-servidor y HTTP, rutas REST, JSON y códigos de estado, autenticación, conexión a BD y manejo centralizado de errores.',
        area: 'Web',
        track: 'core',
        durationMin: sumMinutes(MODULE_3_4_LESSONS),
        levelLabel: 'Intermedio',
        tags: ['REST', 'HTTP', '6 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_3_4_LESSONS,
      },
      {
        id: 'etapa-3-movil-multiplataforma',
        stageNumber: 3,
        orderInStage: 5,
        title: 'Desarrollo Móvil y Multiplataforma',
        shortDescription:
          'Módulo guiado de 5 lecciones: Nativo vs Flutter/RN vs PWA, modo offline y red inestable, permisos y Keychain/Keystore, rendimiento 60 FPS y publicación en tiendas.',
        area: 'Web',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_3_5_LESSONS),
        levelLabel: 'Intermedio',
        tags: ['Móvil', 'PWA/App', '5 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_3_5_LESSONS,
      },
    ],
    openReadings: {
      disclaimer:
        'Material abierto recomendado para estructuras de datos, arquitectura, estándares web y APIs:',
      references: [
        {
          title: 'Open Data Structures',
          author: 'Pat Morin',
          license: 'CC BY 4.0',
          url: 'https://opendatastructures.org/',
          note: 'Explicación rigurosa y abierta de listas, pilas, tablas hash, árboles y grafos.',
        },
        {
          title: 'Full Stack Open',
          author: 'Full Stack Open / MOOC.fi',
          license: 'CC BY-NC-SA 3.0',
          url: 'https://fullstackopen.com/es/',
          note: 'Guía abierta gratuita en español sobre React, Node, TypeScript y APIs.',
        },
        {
          title: 'The Odin Project + MDN Web Docs',
          author: 'Comunidad Open Source & Mozilla',
          license: 'MIT / CC BY-SA 2.5',
          url: 'https://developer.mozilla.org/es/',
          note: 'Currículo web por proyectos y referencia oficial de HTML, CSS, JS y HTTP.',
        },
      ],
    },
  },
  {
    number: 4,
    title: 'Datos Avanzados, Redes, Infraestructura y Seguridad',
    subtitle: 'Analiza datos a escala, comprende cómo viajan tus paquetes, domina Linux/Docker y blinda tus aplicaciones.',
    modules: [
      {
        id: 'etapa-4-ciencia-datos',
        stageNumber: 4,
        orderInStage: 1,
        title: 'Ciencia de Datos y SQL Analítico',
        shortDescription:
          'Módulo guiado de 5 lecciones: limpieza de datos, estadística sin tecnicismos, SQL analítico (CASE/CTEs), funciones de ventana y gráficas honestas.',
        area: 'Bases de Datos',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_4_1_LESSONS),
        levelLabel: 'Avanzado',
        tags: ['SQL Analítico', 'Datos', '5 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_4_1_LESSONS,
      },
      {
        id: 'etapa-4-redes',
        stageNumber: 4,
        orderInStage: 2,
        title: 'Redes y Telecomunicaciones',
        shortDescription:
          'Módulo guiado de 6 lecciones: direcciones IP y LAN, DNS, puertos y sockets, HTTPS/TLS, CORS explicado fácil y diagnóstico con ping, traceroute y curl.',
        area: 'Infraestructura',
        track: 'core',
        durationMin: sumMinutes(MODULE_4_2_LESSONS),
        levelLabel: 'Avanzado',
        tags: ['DNS/TLS', 'CORS/Red', '6 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_4_2_LESSONS,
      },
      {
        id: 'etapa-4-sistemas-docker',
        stageNumber: 4,
        orderInStage: 3,
        title: 'Sistemas Operativos, Servidores y Docker',
        shortDescription:
          'Módulo guiado de 6 lecciones: procesos/RAM y permisos, Bash/Linux, PowerShell/CMD, contenedores Docker, Dockerfile/docker-compose y proxies inversos.',
        area: 'Infraestructura',
        track: 'core',
        durationMin: sumMinutes(MODULE_4_3_LESSONS),
        levelLabel: 'Avanzado',
        tags: ['Linux', 'Docker', '6 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_4_3_LESSONS,
      },
      {
        id: 'etapa-4-cloud-seguridad',
        stageNumber: 4,
        orderInStage: 4,
        title: 'Cloud Computing y Seguridad (AppSec)',
        shortDescription:
          'Módulo guiado de 5 lecciones: nube (IaaS/PaaS/SaaS), variables de entorno y claves, inyección SQL, XSS/validación y principio de mínimo privilegio.',
        area: 'Infraestructura',
        track: 'core',
        durationMin: sumMinutes(MODULE_4_4_LESSONS),
        levelLabel: 'Avanzado',
        tags: ['Cloud', 'OWASP', '5 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_4_4_LESSONS,
      },
      {
        id: 'etapa-4-redes-empresariales',
        stageNumber: 4,
        orderInStage: 5,
        title: 'Redes Empresariales: Switching, Routing, Seguridad y Automatización',
        shortDescription:
          'Módulo completo de 14 lecciones (nivel CCNA 1–3): OSI/ARP/MAC, Subnetting CIDR, VLANs/802.1Q, Inter-VLAN/STP, Routing estático, DHCP/NAT/PAT, ACLs, Túneles GRE/IPsec, EtherChannel/HSRP, IPv6, WLAN, OSPF Área 0, QoS/Syslog/NTP y SDN/Ansible.',
        area: 'Infraestructura',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_4_5_LESSONS),
        levelLabel: 'Avanzado',
        tags: ['VLAN/OSPF/GRE', 'IPv6/SDN', '14 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_4_5_LESSONS,
      },
      {
        id: 'etapa-4-arquitectura-escala',
        stageNumber: 4,
        orderInStage: 6,
        title: 'Arquitectura a Escala (System Design Real)',
        shortDescription:
          'Módulo guiado de 5 lecciones: escalado horizontal y Load Balancers, caché Redis/CDN con TTL, colas y workers con DLQ, Rate Limiting/idempotencia en pagos y Monolito Modular vs Microservicios.',
        area: 'Infraestructura',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_4_6_LESSONS),
        levelLabel: 'Avanzado',
        tags: ['System Design', 'Redis/Colas', '5 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_4_6_LESSONS,
      },
      {
        id: 'etapa-4-devsecops',
        stageNumber: 4,
        orderInStage: 7,
        title: 'Ciberseguridad Práctica y DevSecOps',
        shortDescription:
          'Módulo guiado de 5 lecciones: OAuth2/OIDC/Passkeys y cookies HttpOnly, gestión de secretos y supply chain, hardening Linux/Docker, IDOR/SSRF/CSRF y respuesta a incidentes de seguridad.',
        area: 'Infraestructura',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_4_7_LESSONS),
        levelLabel: 'Avanzado',
        tags: ['DevSecOps', 'Auth/IDOR', '5 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_4_7_LESSONS,
      },
      {
        id: 'etapa-4-ia-aplicada',
        stageNumber: 4,
        orderInStage: 8,
        title: 'Ingeniería de IA Aplicada (LLMs, RAG, Agentes y Costos)',
        shortDescription:
          'Módulo guiado de 5 lecciones: salidas JSON estructuradas, RAG con búsqueda híbrida y permisos, Function Calling/MCP con límites seguros, defensa contra Prompt Injection y Evals/control de tokens.',
        area: 'Código',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_4_8_LESSONS),
        levelLabel: 'Avanzado',
        tags: ['LLMs/RAG', 'MCP/Evals', '5 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_4_8_LESSONS,
      },
    ],
    openReadings: {
      disclaimer:
        'Textos técnicos y estándares abiertos sobre redes, sistemas operativos, Docker y seguridad aplicativa:',
      references: [
        {
          title: 'Computer Networks: A Systems Approach',
          author: 'Larry L. Peterson & Bruce S. Davie',
          license: 'CC BY 4.0',
          url: 'https://book.systemsapproach.org/',
          note: 'Fundamentos completos de protocolos TCP/IP, enrutamiento y redes modernas.',
        },
        {
          title: 'Operating Systems: Three Easy Pieces (OSTEP)',
          author: 'Remzi & Andrea Arpaci-Dusseau',
          license: 'Edición gratuita oficial',
          url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/',
          note: 'Procesos, memoria, concurrencia y sistemas de archivos explicados con claridad.',
        },
        {
          title: 'OWASP Cheat Sheet Series & Docker Curriculum',
          author: 'OWASP Foundation · Prakhar Srivastav',
          license: 'CC BY-SA 4.0 / MIT',
          url: 'https://cheatsheetseries.owasp.org/',
          note: 'Defensa real contra SQLi/XSS/IDOR y práctica guiada con contenedores Docker.',
        },
      ],
    },
  },
  {
    number: 5,
    title: 'Calidad, Gestión, Producto y Producción',
    subtitle: 'Entrega software confiable: pruebas automatizadas, gestión realista, BI, comunicación técnica y tu proyecto final.',
    modules: [
      {
        id: 'etapa-5-qa-testing',
        stageNumber: 5,
        orderInStage: 1,
        title: 'QA y Testing',
        shortDescription:
          'Módulo guiado de 5 lecciones: casos de prueba y valores límite, reporte reproducible de bugs, pruebas unitarias AAA, integración/E2E y automatización CI.',
        area: 'Gestión y Calidad',
        track: 'core',
        durationMin: sumMinutes(MODULE_5_1_LESSONS),
        levelLabel: 'Producción',
        tags: ['Tests', 'CI', '5 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_5_1_LESSONS,
      },
      {
        id: 'etapa-5-gestion-proyectos',
        stageNumber: 5,
        orderInStage: 2,
        title: 'Gestión de Proyectos Informáticos',
        shortDescription:
          'Módulo guiado de 5 lecciones: alcance y scope creep, estimación realista, tableros Kanban y WIP, Scrum sin burocracia y gestión de riesgos.',
        area: 'Gestión y Calidad',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_5_2_LESSONS),
        levelLabel: 'Producción',
        tags: ['MVP', 'Kanban', '5 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_5_2_LESSONS,
      },
      {
        id: 'etapa-5-bi',
        stageNumber: 5,
        orderInStage: 3,
        title: 'Inteligencia de Negocios (BI)',
        shortDescription:
          'Módulo guiado de 4 lecciones: KPIs efectivos, métricas de vanidad vs accionables, diseño de tableros legibles y correlación vs causalidad.',
        area: 'Bases de Datos',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_5_3_LESSONS),
        levelLabel: 'Producción',
        tags: ['KPIs', 'Tableros', '4 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_5_3_LESSONS,
      },
      {
        id: 'etapa-5-comunicacion',
        stageNumber: 5,
        orderInStage: 4,
        title: 'Comunicación e Investigación',
        shortDescription:
          'Módulo guiado de 4 lecciones: buscar documentación oficial, escribir READMEs claros, decisiones cortas (ADRs) y presentaciones para audiencias no técnicas.',
        area: 'Gestión y Calidad',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_5_4_LESSONS),
        levelLabel: 'Producción',
        tags: ['README', 'ADRs', '4 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_5_4_LESSONS,
      },
      {
        id: 'etapa-5-gestion-innovacion',
        stageNumber: 5,
        orderInStage: 5,
        title: 'Gestión de la Innovación',
        shortDescription:
          'Módulo guiado de 4 lecciones: detectar problemas reales, validación rápida con prototipos, definir un MVP funcional e iterar con feedback real.',
        area: 'Gestión y Calidad',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_5_5_LESSONS),
        levelLabel: 'Producción',
        tags: ['Producto', 'Iteración', '4 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_5_5_LESSONS,
      },
      {
        id: 'etapa-5-proyecto-final',
        stageNumber: 5,
        orderInStage: 6,
        title: 'Proyecto Final Integrador',
        shortDescription:
          'Guía en 5 pasos: idea y alcance MVP, arquitectura y modelo de datos, código/UI/API, auditoría QA/AppSec y despliegue con métricas y presentación.',
        area: 'Web',
        track: 'core',
        durationMin: sumMinutes(MODULE_5_6_LESSONS),
        levelLabel: 'Producción',
        tags: ['Full-Stack', 'Deploy', '5 pasos'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_5_6_LESSONS,
      },
      {
        id: 'etapa-5-administracion-finanzas',
        stageNumber: 5,
        orderInStage: 7,
        title: 'Administración General y Finanzas de Producto / Empresa',
        shortDescription:
          'Módulo guiado de 5 lecciones: costos fijos/variables y punto de equilibrio, métricas MRR/Churn/CAC/LTV, presupuestos TI con ROI, estrategia de precios y operación con RACI, SOPs y OKRs.',
        area: 'Gestión y Calidad',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_5_7_LESSONS),
        levelLabel: 'Producción',
        tags: ['Finanzas', 'CAC/LTV/ROI', '5 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_5_7_LESSONS,
      },
    ],
    openReadings: {
      disclaimer:
        'Obras abiertas y guías públicas de ingeniería de software, confiabilidad y arquitectura en producción:',
      references: [
        {
          title: 'Software Engineering: A Modern Approach',
          author: 'Marco Tulio Valente',
          license: 'Acceso abierto gratuito',
          url: 'https://softengbook.org/',
          note: 'Ingeniería de software moderna, pruebas automatizadas, refactoring y diseño.',
        },
        {
          title: 'Google SRE Book (Site Reliability Engineering)',
          author: 'Google',
          license: 'CC BY-NC-ND 4.0',
          url: 'https://sre.google/books/',
          note: 'Operación real en producción, monitoreo, SLOs y gestión de incidentes.',
        },
        {
          title: 'The Architecture of Open Source Applications (AOSA)',
          author: 'Amy Brown & Greg Wilson (Eds.)',
          license: 'CC BY 3.0',
          url: 'https://aosabook.org/en/',
          note: 'Cómo están construidos sistemas reales open-source explicados por sus autores.',
        },
      ],
    },
  },
  {
    number: 6,
    title: 'Ingeniería en Equipo, Relaciones Humanas y Vida Laboral',
    subtitle:
      'Desarrolla criterio humano y profesional: comunicación técnica sin ego, acuerdos de equipo sanos, autogestión sostenible, ética con IA y portafolio verificable.',
    modules: [
      {
        id: 'etapa-6-comunicacion-feedback',
        stageNumber: 6,
        orderInStage: 1,
        title: 'Comunicación Técnica y Feedback sin Ego',
        shortDescription:
          'Módulo guiado de 4 lecciones: cómo pedir ayuda con contexto limpio, Code Reviews constructivos, traducir riesgos técnicos a negocio y comunicación asíncrona efectiva.',
        area: 'Gestión y Calidad',
        track: 'core',
        durationMin: sumMinutes(MODULE_6_1_LESSONS),
        levelLabel: 'Producción',
        tags: ['Code Review', 'Comunicación', '4 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_6_1_LESSONS,
        openReadings: MODULE_6_1_OPEN_READINGS,
      },
      {
        id: 'etapa-6-relaciones-equipo',
        stageNumber: 6,
        orderInStage: 2,
        title: 'Relaciones Humanas y Trabajo en Equipo',
        shortDescription:
          'Módulo guiado de 4 lecciones: seguridad psicológica, desacuerdos técnicos con datos, negociar alcances contra el scope creep y reuniones útiles en remoto/híbrido.',
        area: 'Gestión y Calidad',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_6_2_LESSONS),
        levelLabel: 'Producción',
        tags: ['Trabajo en equipo', 'Acuerdos', '4 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_6_2_LESSONS,
        openReadings: MODULE_6_2_OPEN_READINGS,
      },
      {
        id: 'etapa-6-autogestion-bienestar',
        stageNumber: 6,
        orderInStage: 3,
        title: 'Autogestión, Bloqueos y Bienestar Profesional',
        shortDescription:
          'Módulo guiado de 4 lecciones: protocolo de 30 minutos y patito de goma, frustración y síndrome del impostor, enfoque profundo y señales tempranas de desgaste laboral.',
        area: 'Gestión y Calidad',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_6_3_LESSONS),
        levelLabel: 'Producción',
        tags: ['Autogestión', 'Hábitos', '4 lecciones'],
        hasFullInteractiveLesson: true,
        moduleNotice: MODULE_6_3_WELLBEING_NOTICE,
        lessons: MODULE_6_3_LESSONS,
        openReadings: MODULE_6_3_OPEN_READINGS,
      },
      {
        id: 'etapa-6-etica-empleabilidad',
        stageNumber: 6,
        orderInStage: 4,
        title: 'Ética, Negocio y Empleabilidad Real',
        shortDescription:
          'Módulo guiado de 4 lecciones: cómo funciona una empresa de software, uso ético y seguro de la IA, CV honesto y portafolio verificable, y entrevistas con el Método STAR.',
        area: 'Gestión y Calidad',
        track: 'core',
        durationMin: sumMinutes(MODULE_6_4_LESSONS),
        levelLabel: 'Producción',
        tags: ['Ética IA', 'Portafolio', 'STAR'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_6_4_LESSONS,
        openReadings: MODULE_6_4_OPEN_READINGS,
      },
      {
        id: 'etapa-6-freelance-liderazgo',
        stageNumber: 6,
        orderInStage: 5,
        title: 'Freelance, Cotizaciones y Liderazgo Técnico (Tech Lead)',
        shortDescription:
          'Módulo guiado de 5 lecciones: levantamiento de requerimientos, cotizaciones y cobro por hitos (40/30/30), negociación con clientes exigentes, liderazgo técnico sin cuellos de botella y mentoría/plan de carrera.',
        area: 'Gestión y Calidad',
        track: 'specialty',
        durationMin: sumMinutes(MODULE_6_5_LESSONS),
        levelLabel: 'Producción',
        tags: ['Cotizaciones', 'Tech Lead', '5 lecciones'],
        hasFullInteractiveLesson: true,
        lessons: MODULE_6_5_LESSONS,
      },
    ],
    openReadings: {
      disclaimer:
        'Fuentes oficiales de ingeniería colaborativa, ética profesional, seguridad aplicativa y salud laboral (contenido estrictamente informativo):',
      references: [
        {
          title: 'Google Engineering Practices — Code Review Guidelines',
          author: 'Google Engineering Practices',
          license: 'CC BY 3.0',
          url: 'https://google.github.io/eng-practices/review/',
          note: 'Estándar público sobre revisiones de código constructivas y comunicación técnica.',
        },
        {
          title: 'The Scrum Guide & Atlassian Team Playbook',
          author: 'Scrum.org · Atlassian',
          license: 'CC BY-SA 4.0 / Público',
          url: 'https://scrumguides.org/',
          note: 'Marcos y dinámicas prácticas para acuerdos de equipo, dailies y entregas.',
        },
        {
          title: 'ACM Code of Ethics & OWASP Top Ten',
          author: 'ACM · OWASP Foundation',
          license: 'Público / CC BY-SA 4.0',
          url: 'https://www.acm.org/code-of-ethics',
          note: 'Ética profesional en computación, privacidad de datos y verificación de seguridad.',
        },
        {
          title: 'Organización Mundial de la Salud (OMS / WHO)',
          author: 'OMS / WHO',
          license: 'Información pública oficial',
          url: 'https://www.who.int/es',
          note: 'Referencia pública internacional sobre salud laboral y desgaste ocupacional.',
        },
      ],
    },
  },
];

export const CURRICULUM_STAGES: CurriculumStage[] = RAW_CURRICULUM_STAGES.map(
  (stage) => ({
    number: stage.number,
    title: stage.title,
    subtitle: stage.subtitle,
    openReadings: stage.openReadings,
    modules: stage.modules.map((raw): CurriculumModule => {
      const { lesson, lessons, ...rest } = raw;
      const normalizedLessons: LessonUnit[] =
        lessons && lessons.length > 0
          ? lessons
          : [
              {
                id: `${raw.id}-l1`,
                order: 1,
                title: raw.title,
                shortSummary: raw.shortDescription,
                durationMin: raw.durationMin,
                content: lesson!,
              },
            ];
      return {
        ...rest,
        estimatedHours: getModuleEstimatedHours(raw.id),
        recommendedWeeks: getModuleRecommendedWeeks(raw.id),
        lessons: normalizedLessons,
      };
    }),
  })
);

export const ALL_MODULES: CurriculumModule[] = CURRICULUM_STAGES.flatMap(
  (stage) => stage.modules
);

export const ALL_LESSONS: Array<{
  module: CurriculumModule;
  lesson: LessonUnit;
}> = ALL_MODULES.flatMap((module) =>
  module.lessons.map((lesson) => ({ module, lesson }))
);

export const CURRICULUM_AREAS: CurriculumArea[] = [
  'Todos',
  'Código',
  'Bases de Datos',
  'Web',
  'Infraestructura',
  'Gestión y Calidad',
];

export function findModuleById(id: string): CurriculumModule | undefined {
  return ALL_MODULES.find((m) => m.id === id);
}

export function findLessonLocation(lessonOrModuleId: string): {
  module: CurriculumModule;
  lesson: LessonUnit;
} | null {
  for (const mod of ALL_MODULES) {
    const found = mod.lessons.find((l) => l.id === lessonOrModuleId);
    if (found) {
      return { module: mod, lesson: found };
    }
    if (mod.id === lessonOrModuleId && mod.lessons[0]) {
      return { module: mod, lesson: mod.lessons[0] };
    }
  }
  return null;
}

export function getModuleCompletion(
  mod: CurriculumModule,
  completedIds: Set<string>
): { completed: number; total: number } {
  const total = mod.lessons.length;
  const completed = mod.lessons.filter(
    (l) => completedIds.has(l.id) || (total === 1 && completedIds.has(mod.id))
  ).length;
  return { completed, total };
}
