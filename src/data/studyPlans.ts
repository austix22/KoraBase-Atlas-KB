import { OpenReadingReference, StudyPlanPreset } from '../types/atlas';

/**
 * Planes de estudio preestablecidos y guía de aprendizaje de ingeniería — 100% original de KoraBase Atlas.
 */
export const STUDY_PLAN_PRESETS: StudyPlanPreset[] = [
  {
    id: 'ingeniero-completo-constante',
    badge: 'Recomendado · 0 a Producción',
    title: 'Plan Ingeniero Completo (Ritmo Constante)',
    subtitle:
      'Las 5 etapas completas (~642 h reales) diseñadas para dominar fundamentos, web, datos, infraestructura y calidad mientras estudias o trabajas.',
    idealFor: 'Quien empieza desde cero o quiere cerrar vacíos profundos con disciplina sostenible.',
    hoursPerWeek: 10,
    weeklyRhythm: '5 días × 1.5 h entre semana + 1 sesión de proyecto de 2.5 h el fin de semana',
    dailySessionStructure: '25 min lectura profunda · 50 min código y problemas en tu editor · 15 min repaso SRS y notas',
    phases: [
      {
        title: 'Fase 1 · Fundamentos sólidos (Lógica, Código y SQL)',
        stageNumbers: [1],
        moduleIds: [
          'etapa-1-logica-pseudocodigo',
          'etapa-1-fundamentos-programacion',
          'etapa-1-bases-datos-sql',
        ],
        milestoneDeliverable: 'Aplicación CLI de finanzas + base de datos relacional normalizada de biblioteca.',
        focusTip: 'No avances a código real hasta poder trazar pruebas de escritorio en papel sin dudas.',
      },
      {
        title: 'Fase 2 · Ingeniería de Código, Datos y Git',
        stageNumbers: [2],
        moduleIds: [
          'etapa-2-lenguajes-poo',
          'etapa-2-git-terminal',
          'etapa-2-dba',
          'etapa-2-bases-datos-nosql',
        ],
        milestoneDeliverable: 'Sistema POO modular en Git con índices optimizados, transacciones ACID y capa caché.',
        focusTip: 'Empieza a versionar TODOS tus ejercicios diarios con commits atómicos desde la semana 10.',
      },
      {
        title: 'Fase 3 · Estructuras, Arquitectura y Desarrollo Web Full-Stack',
        stageNumbers: [3],
        moduleIds: [
          'etapa-3-estructuras-datos',
          'etapa-3-analisis-diseno',
          'etapa-3-frontend',
          'etapa-3-backend-apis',
        ],
        milestoneDeliverable: 'Aplicación Full-Stack (Frontend responsive + API REST segura + BD relacional + caché LRU).',
        focusTip: 'Construye al menos 3 proyectos medianos propios antes de pasar a infraestructura.',
      },
      {
        title: 'Fase 4 · Analítica, Redes, Linux, Docker y Seguridad',
        stageNumbers: [4],
        moduleIds: [
          'etapa-4-ciencia-datos',
          'etapa-4-redes',
          'etapa-4-sistemas-docker',
          'etapa-4-cloud-seguridad',
        ],
        milestoneDeliverable: 'Stack Full-Stack dockerizado tras Nginx, auditado con checklist OWASP y reportes SQL analíticos.',
        focusTip: 'Usa `curl -v`, `EXPLAIN` y Docker Compose localmente en lugar de memorizar comandos en frío.',
      },
      {
        title: 'Fase 5 · Calidad, Producto y Proyecto Integrador en Producción',
        stageNumbers: [5],
        moduleIds: [
          'etapa-5-qa-testing',
          'etapa-5-gestion-proyectos',
          'etapa-5-bi',
          'etapa-5-comunicacion',
          'etapa-5-gestion-innovacion',
          'etapa-5-proyecto-final',
        ],
        milestoneDeliverable: 'Producto real desplegado con HTTPS, CI en verde, pruebas automatizadas, ADRs y demo de portafolio.',
        focusTip: 'Recorta alcance agresivamente: un MVP impecable y probado vale 10x más que una app gigante a medias.',
      },
    ],
  },
  {
    id: 'bootcamp-intensivo-fullstack',
    badge: 'Intensivo · 25 h/sem',
    title: 'Plan Bootcamp Intensivo Full-Stack',
    subtitle:
      'Dedicación casi a tiempo completo enfocada en llegar a construir y desplegar productos Full-Stack sólidos en ~6 meses.',
    idealFor: 'Personas con disponibilidad diaria alta (4–5 h/día) buscando construir portafolio profesional rápido sin sacrificar fundamentos.',
    hoursPerWeek: 25,
    weeklyRhythm: 'Lunes a viernes 4.5 h/día + sábado 2.5 h de retrospectiva, depuración y SRS',
    dailySessionStructure: '1 h lectura + teoría · 2.5 h implementación guiada/proyectos · 1 h pruebas, Git y documentación',
    phases: [
      {
        title: 'Mes 1 · Lógica, Programación real y Git diario',
        stageNumbers: [1, 2],
        moduleIds: [
          'etapa-1-logica-pseudocodigo',
          'etapa-1-fundamentos-programacion',
          'etapa-2-git-terminal',
        ],
        milestoneDeliverable: '3 herramientas CLI probadas y versionadas con flujo de ramas y Pull Requests.',
        focusTip: 'Programa todos los días aunque sea 90 minutos: la continuidad vence a las maratones de fin de semana.',
      },
      {
        title: 'Mes 2 · Bases de Datos, POO y Estructuras de Datos',
        stageNumbers: [1, 2, 3],
        moduleIds: [
          'etapa-1-bases-datos-sql',
          'etapa-2-lenguajes-poo',
          'etapa-2-dba',
          'etapa-3-estructuras-datos',
        ],
        milestoneDeliverable: 'Motor de negocio en POO con esquemas SQL normalizados, índices y algoritmos en O(1)/O(n log n).',
        focusTip: 'Haz 2 ejercicios algorítmicos diarios en tu editor sin buscar la solución antes de 25 minutos.',
      },
      {
        title: 'Mes 3–4 · Arquitectura, Frontend y Backend productivo',
        stageNumbers: [3, 2],
        moduleIds: [
          'etapa-3-analisis-diseno',
          'etapa-3-frontend',
          'etapa-3-backend-apis',
          'etapa-2-bases-datos-nosql',
        ],
        milestoneDeliverable: 'Plataforma web completa con autenticación segura, caché Redis y UI responsive accesible.',
        focusTip: 'Conecta tu propio frontend con tu propio backend en vez de usar APIs falsas.',
      },
      {
        title: 'Mes 5–6 · Redes, Docker, AppSec, QA y Lanzamiento Integrador',
        stageNumbers: [4, 5],
        moduleIds: [
          'etapa-4-redes',
          'etapa-4-sistemas-docker',
          'etapa-4-cloud-seguridad',
          'etapa-5-qa-testing',
          'etapa-5-comunicacion',
          'etapa-5-proyecto-final',
        ],
        milestoneDeliverable: 'Aplicación en producción con Docker, CI/CD, auditoría OWASP y README de portafolio.',
        focusTip: 'Reserva las últimas 2 semanas exclusivamente para pruebas, seguridad, pulido y documentación.',
      },
    ],
  },
  {
    id: 'ruta-fin-de-semana',
    badge: 'Flexible · 6 h/sem',
    title: 'Plan Fin de Semana (Sin Prisa, Máxima Retención)',
    subtitle:
      'Ideal si tienes jornada laboral o universitaria exigente y prefieres avanzar con calma, entendiendo cada tema a profundidad sin quemarte.',
    idealFor: 'Profesionales en transición o estudiantes con pocas horas libres entre semana.',
    hoursPerWeek: 6,
    weeklyRhythm: 'Sábado 2.5 h + Domingo 2.5 h + 2 micro-sesiones de 30 min entre semana (SRS + 1 ejercicio)',
    dailySessionStructure: 'Fin de semana: bloques profundos sin distracciones · Entre semana: solo repaso espaciado y lectura corta',
    phases: [
      {
        title: 'Trimestre 1 · Pensamiento algorítmico y tu primer lenguaje',
        stageNumbers: [1],
        moduleIds: [
          'etapa-1-logica-pseudocodigo',
          'etapa-1-fundamentos-programacion',
        ],
        milestoneDeliverable: 'Portafolio inicial de 6 scripts y programas de consola documentados.',
        focusTip: 'Usa el repaso SRS los martes y jueves (15 min) para no olvidar lo aprendido el domingo.',
      },
      {
        title: 'Trimestre 2 · Datos relacionales, Git y POO',
        stageNumbers: [1, 2],
        moduleIds: [
          'etapa-1-bases-datos-sql',
          'etapa-2-git-terminal',
          'etapa-2-lenguajes-poo',
        ],
        milestoneDeliverable: 'Sistema modular con base de datos SQLite/PostgreSQL bajo control de versiones.',
        focusTip: 'Termina cada domingo dejando un comentario en tu cuaderno con el siguiente paso exacto del sábado.',
      },
      {
        title: 'Trimestre 3–4 · Web completa y estructuras esenciales',
        stageNumbers: [3],
        moduleIds: [
          'etapa-3-estructuras-datos',
          'etapa-3-analisis-diseno',
          'etapa-3-frontend',
          'etapa-3-backend-apis',
        ],
        milestoneDeliverable: 'Primera aplicación web real conectada de principio a fin.',
        focusTip: 'Construye proyectos útiles para tu propia vida o trabajo: multiplica tu motivación.',
      },
      {
        title: 'Trimestre 5–6 · Producción, Docker, Seguridad y Proyecto Final',
        stageNumbers: [4, 5],
        moduleIds: [
          'etapa-4-redes',
          'etapa-4-sistemas-docker',
          'etapa-4-cloud-seguridad',
          'etapa-5-qa-testing',
          'etapa-5-proyecto-final',
        ],
        milestoneDeliverable: 'Proyecto integrador desplegado con calidad profesional y pruebas automatizadas.',
        focusTip: 'Elige una sola pila tecnológica para el proyecto final y domínala en profundidad.',
      },
    ],
  },
  {
    id: 'especializacion-backend-datos-infra',
    badge: 'Especializado · 12 h/sem',
    title: 'Plan Backend, Datos e Infraestructura',
    subtitle:
      'Enfocado en ingeniería de servidores, bases de datos SQL/NoSQL, SQL analítico, redes, Linux, Docker, seguridad y confiabilidad.',
    idealFor: 'Quien prefiere arquitectura de sistemas, datos, APIs, DevOps o seguridad por encima del diseño visual frontend.',
    hoursPerWeek: 12,
    weeklyRhythm: '4 días × 2 h entre semana + 1 laboratorio largo de 4 h el fin de semana',
    dailySessionStructure: '30 min arquitectura/lectura · 60 min terminal/SQL/API · 30 min pruebas y diagnóstico de fallos',
    phases: [
      {
        title: 'Bloque 1 · Fundamentos de código, SQL y Git/Terminal',
        stageNumbers: [1, 2],
        moduleIds: [
          'etapa-1-logica-pseudocodigo',
          'etapa-1-fundamentos-programacion',
          'etapa-1-bases-datos-sql',
          'etapa-2-git-terminal',
        ],
        milestoneDeliverable: 'Automatizaciones en Python/Bash + base de datos normalizada con 20 consultas complejas.',
        focusTip: 'Haz todo desde la terminal desde el primer mes para ganar velocidad operativa.',
      },
      {
        title: 'Bloque 2 · POO, DBA, NoSQL y Estructuras de Datos',
        stageNumbers: [2, 3],
        moduleIds: [
          'etapa-2-lenguajes-poo',
          'etapa-2-dba',
          'etapa-2-bases-datos-nosql',
          'etapa-3-estructuras-datos',
        ],
        milestoneDeliverable: 'Diseño de persistencia políglota (PostgreSQL + Redis) con benchmarks de indexación y caché LRU.',
        focusTip: 'Analiza siempre el plan EXPLAIN y el Big-O antes de dar por bueno un algoritmo o consulta.',
      },
      {
        title: 'Bloque 3 · APIs REST, Redes, Linux, Docker y AppSec',
        stageNumbers: [3, 4],
        moduleIds: [
          'etapa-3-analisis-diseno',
          'etapa-3-backend-apis',
          'etapa-4-ciencia-datos',
          'etapa-4-redes',
          'etapa-4-sistemas-docker',
          'etapa-4-cloud-seguridad',
        ],
        milestoneDeliverable: 'API segura en contenedores detrás de Nginx con reportes analíticos SQL y auditoría OWASP.',
        focusTip: 'Provoca fallos a propósito (apaga Redis, llena timeouts, simula 429) y observa cómo responde tu sistema.',
      },
      {
        title: 'Bloque 4 · QA Automatizado, BI y Despliegue Productivo',
        stageNumbers: [5],
        moduleIds: [
          'etapa-5-qa-testing',
          'etapa-5-bi',
          'etapa-5-comunicacion',
          'etapa-5-proyecto-final',
        ],
        milestoneDeliverable: 'Servicio backend + capa analítica desplegado en producción con CI/CD y runbook operativo.',
        focusTip: 'Documenta tus runbooks, ADRs y diagramas de arquitectura: es lo que distingue a un ingeniero backend senior.',
      },
    ],
  },
];

export interface StudyMethodologyPillar {
  number: string;
  title: string;
  ratio?: string;
  summary: string;
  actions: string[];
}

export const STUDY_METHODOLOGY_PILLARS: StudyMethodologyPillar[] = [
  {
    number: '01',
    title: 'Regla 30 / 50 / 20 (Anti "Tutorial Hell")',
    ratio: '30% lectura · 50% práctica · 20% repaso',
    summary:
      'Ver horas de video sin programar crea ilusión de competencia. En KoraBase Atlas cada curso está diseñado para que pases la mayor parte del tiempo resolviendo problemas sin copiar.',
    actions: [
      '30% Comprensión profunda: lee la teoría, anota las reglas clave en tus propias palabras y haz el diagrama mental.',
      '50% Construcción activa: escribe código desde cero en tu editor, rompe cosas a propósito y completa los proyectos de cada módulo.',
      '20% Consolidación: ejecuta pruebas de escritorio, revisa tus bugs en tu cuaderno de errores y repasa con tarjetas SRS.',
    ],
  },
  {
    number: '02',
    title: 'Anatomía de una sesión real de 90 minutos',
    ratio: 'Bloques profundos sin multitasking',
    summary:
      'Es mucho más efectivo estudiar 90 minutos enfocados 4 días a la semana que 6 horas distraído el domingo.',
    actions: [
      'Min 0–10: Repaso activo de la sesión anterior (sin mirar apuntes, explica en voz alta qué aprendiste).',
      'Min 10–35: Lectura de fondo del capítulo + análisis de los ejemplos resueltos y sus casos borde.',
      'Min 35–75: Práctica guiada o avance de un proyecto del módulo directamente en tu editor/terminal.',
      'Min 75–90: Commit limpio en Git, anotación de 1 error que cometiste y cómo lo resolviste, y cierre.',
    ],
  },
  {
    number: '03',
    title: 'Protocolo de 25 minutos antes de ver una solución',
    ratio: 'Entrena tu criterio de ingeniería',
    summary:
      'Atascarse no significa que no sirvas para programar: es exactamente el momento en que tu cerebro forma conexiones nuevas.',
    actions: [
      'Lee el mensaje de error completo (tipo de error, archivo y número de línea) antes de cambiar código al azar.',
      'Reduce el problema a un caso diminuto (ej. lista de 2 elementos) y haz una prueba de escritorio en papel.',
      'Consulta la documentación oficial (MDN, Python, PostgreSQL) o el Atlas técnico antes de abrir una solución colapsable.',
    ],
  },
  {
    number: '04',
    title: 'Portafolio ético y fuentes abiertas verificadas',
    ratio: '100% trabajo propio y atribución clara',
    summary:
      'Todo el contenido didáctico de KoraBase Atlas es original y se complementa únicamente con cursos universitarios, libros y documentación bajo licencias públicas/abiertas.',
    actions: [
      'Nunca copies repositorios ajenos como si fueran tuyos: implementa tu propia versión y explica tus decisiones en el README.',
      'Cuando profundices con recursos abiertos (MIT OCW, CS50, Helsinki MOOC, OpenStax, MDN), cita la fuente en tus apuntes.',
      'Asegúrate de que cada proyecto de tu portafolio tenga pruebas, casos borde manejados y pasos claros para ejecutarlo.',
    ],
  },
];

export interface OpenLibraryCategory {
  category: string;
  description: string;
  resources: OpenReadingReference[];
}

export const GLOBAL_OPEN_LIBRARY: OpenLibraryCategory[] = [
  {
    category: 'Currículos Universitarios y Fundamentos CS',
    description: 'Cursos completos y hojas de ruta de universidades públicas y comunidades open-source.',
    resources: [
      {
        title: 'CS50x — Introduction to Computer Science',
        author: 'Harvard University',
        license: 'CC BY-NC-SA 4.0',
        type: 'Curso universitario',
        url: 'https://cs50.harvard.edu/x/',
        note: 'Fundamentos rigurosos de algoritmos, memoria, C, Python, SQL y web.',
      },
      {
        title: 'MIT OpenCourseWare (6.0001 / 6.006 / Missing Semester)',
        author: 'Massachusetts Institute of Technology',
        license: 'CC BY-NC-SA 4.0',
        type: 'Curso universitario',
        url: 'https://ocw.mit.edu/',
        note: 'Clases completas, apuntes y problem sets públicos de ciencias de la computación.',
      },
      {
        title: 'OSSU Computer Science Curriculum',
        author: 'Open Source Society University',
        license: 'MIT License',
        type: 'Currículo abierto',
        url: 'https://github.com/ossu/computer-science',
        note: 'Plan de estudios abierto equivalente a una carrera universitaria completa de CS.',
      },
      {
        title: 'Teach Yourself Computer Science',
        author: 'Bradfield School of CS',
        license: 'Guía educativa pública',
        type: 'Currículo abierto',
        url: 'https://teachyourselfcs.com/',
        note: 'Guía seleccionada para dominar las 9 materias troncales de ciencias de la computación.',
      },
    ],
  },
  {
    category: 'Programación, Algoritmos y Desarrollo Web',
    description: 'Libros con licencia abierta, MOOCs interactivos y estándares web públicos.',
    resources: [
      {
        title: 'Python & Java Programming MOOC + Full Stack Open',
        author: 'University of Helsinki',
        license: 'CC BY-NC-SA',
        type: 'Curso universitario',
        url: 'https://fullstackopen.com/es/',
        note: 'Cursos universitarios finlandeses con cientos de ejercicios prácticos en Python, Java y React/Node.',
      },
      {
        title: 'The Odin Project',
        author: 'The Odin Project Community',
        license: 'MIT License',
        type: 'Currículo abierto',
        url: 'https://www.theodinproject.com/',
        note: 'Currículo web 100% basado en proyectos reales con HTML, CSS, JavaScript y Node.js.',
      },
      {
        title: 'OpenStax — Introduction to Python Programming',
        author: 'Rice University / OpenStax',
        license: 'CC BY 4.0',
        type: 'Libro abierto',
        url: 'https://openstax.org/details/books/introduction-python-programming',
        note: 'Libro de texto universitario libre y revisado por pares.',
      },
      {
        title: 'Open Data Structures',
        author: 'Pat Morin',
        license: 'CC BY 4.0',
        type: 'Libro abierto',
        url: 'https://opendatastructures.org/',
        note: 'Estructuras de datos y análisis de complejidad en Python, Java y C++.',
      },
      {
        title: 'MDN Web Docs',
        author: 'Mozilla Contributors',
        license: 'CC BY-SA 2.5 / MIT',
        type: 'Documentación oficial',
        url: 'https://developer.mozilla.org/es/',
        note: 'Estándar de referencia abierto para HTML, CSS, JavaScript, HTTP y accesibilidad.',
      },
    ],
  },
  {
    category: 'Bases de Datos, Redes, Linux, Docker y Seguridad',
    description: 'Manuales oficiales y textos clásicos bajo licencias abiertas o dominio público.',
    resources: [
      {
        title: 'Database Design (2nd Ed.) & PostgreSQL Docs',
        author: 'Adrienne Watt (CC BY 4.0) · PostgreSQL Group',
        license: 'CC BY 4.0 / PostgreSQL License',
        type: 'Libro abierto',
        url: 'https://www.postgresql.org/docs/current/',
        note: 'Desde modelado Entidad-Relación hasta índices B-Tree, transacciones ACID y funciones de ventana.',
      },
      {
        title: 'Computer Networks: A Systems Approach',
        author: 'Larry L. Peterson & Bruce S. Davie',
        license: 'CC BY 4.0',
        type: 'Libro abierto',
        url: 'https://book.systemsapproach.org/',
        note: 'Texto universitario abierto sobre TCP/IP, enrutamiento y protocolos de internet.',
      },
      {
        title: 'Operating Systems: Three Easy Pieces (OSTEP)',
        author: 'Remzi & Andrea Arpaci-Dusseau',
        license: 'Edición gratuita oficial',
        type: 'Libro abierto',
        url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/',
        note: 'Virtualización de CPU y memoria, concurrencia y sistemas de archivos.',
      },
      {
        title: 'Pro Git + The Linux Command Line + Docker Curriculum',
        author: 'Chacon/Straub · William Shotts · Prakhar Srivastav',
        license: 'CC BY-NC-SA / MIT',
        type: 'Libro abierto',
        url: 'https://missing.csail.mit.edu/',
        note: 'El núcleo de herramientas diarias de ingeniería: terminal, Git y contenedores.',
      },
      {
        title: 'OWASP Cheat Sheet Series & Google SRE Book',
        author: 'OWASP Foundation · Google',
        license: 'CC BY-SA 4.0 / CC BY-NC-ND 4.0',
        type: 'Guía técnica',
        url: 'https://cheatsheetseries.owasp.org/',
        note: 'Estándares abiertos de seguridad aplicativa (AppSec) y operación confiable en producción.',
      },
      {
        title: 'Software Engineering: A Modern Approach & AOSA',
        author: 'Marco Tulio Valente · Brown & Wilson',
        license: 'Acceso abierto / CC BY 3.0',
        type: 'Libro abierto',
        url: 'https://softengbook.org/',
        note: 'Ingeniería de software moderna, arquitectura de sistemas reales, refactoring y testing.',
      },
    ],
  },
];
