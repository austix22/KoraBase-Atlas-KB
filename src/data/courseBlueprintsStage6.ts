import { CourseBlueprint } from '../types/atlas';

export const COURSE_BLUEPRINTS_STAGE_6: Record<string, CourseBlueprint> = {
  'etapa-6-comunicacion-feedback': {
    moduleId: 'etapa-6-comunicacion-feedback',
    estimatedHours: 14,
    recommendedWeeks: '1–2 semanas',
    hoursBreakdown: {
      theory: 4,
      guidedPractice: 4,
      projectsAndLabs: 6,
    },
    prerequisites: [
      'Experiencia básica escribiendo código o colaborando con Git (Etapas 1–2 recomendadas)',
    ],
    learningOutcomes: [
      'Formular solicitudes de ayuda técnica claras en 4 bloques sin generar interrupciones innecesarias.',
      'Dar y recibir Code Reviews objetivos enfocados en el código, distinguiendo bloqueantes de sugerencias menores.',
      'Traducir riesgos técnicos, bugs y plazos a impacto comprensible y opciones concretas para negocio.',
      'Redactar mensajes asíncronos autocontenidos con propuestas por defecto y plazos claros.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'La mayor parte de los retrasos y frustraciones en equipos de software no nacen de algoritmos complejos, sino de mensajes ambiguos, revisiones tensas y expectativas mal alineadas.',
      commonPitfalls: [
        'Enviar "hola" suelto o pedir llamadas urgentes sin compartir el error textual exacto.',
        'Atacar a la persona en un Code Review o defender código propio por orgullo en lugar de evidencia.',
        'Explicar retrasos a clientes con siglas internas sin proponer opciones concretas.',
      ],
      industryStandard:
        'Guías públicas de revisión de código (Google Engineering Practices) y cultura de comunicación escrita asíncrona.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Consultas técnicas accionables y Code Reviews sin ego',
        hoursTarget: 7,
        objectives: [
          'Practicar la estructura de 4 bloques para pedir ayuda en 1 solo mensaje.',
          'Revisar un PR real o propio aplicando prefijos [Bloqueante], [Pregunta] y [Nit].',
        ],
        practiceDeliverable:
          'Guía personal de revisión de PRs y 3 ejemplos reescritos de consultas técnicas.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Traducción técnico-negocio y comunicación asíncrona',
        hoursTarget: 7,
        objectives: [
          'Traducir 3 riesgos técnicos a impacto en usuarios y 2 opciones con plazo.',
          'Convertir una reunión de estatus en un mensaje asíncrono con propuesta por defecto.',
        ],
        practiceDeliverable:
          'Carpeta de plantillas listas para tu equipo: reporte de riesgo, aviso de retraso y hilo de decisión asíncrona.',
      },
    ],
    practiceProjects: [
      {
        id: 'p61-pr-review-clinic',
        level: 'Práctica guiada',
        estimatedHours: '2 h',
        title: 'Clínica de Code Review: reescribir 6 comentarios difíciles',
        scenario:
          'Recibes 6 comentarios reales con tono agresivo o ambiguo en un Pull Request de backend y debes convertirlos en feedback técnico constructivo.',
        requirements: [
          'Separar claramente comentarios [Bloqueante], [Pregunta] y [Nit / Opcional].',
          'Explicar el motivo técnico (bug, borde, legibilidad o seguridad) en cada comentario.',
          'Incluir al menos 1 respuesta modelo recibiendo una corrección sin ponerse a la defensiva.',
        ],
        edgeCases: [
          'Cuando el autor del PR discrepa de una sugerencia de estilo.',
          'Cuando el PR tiene más de 15 errores y conviene proponer una charla breve de 10 minutos.',
        ],
        evaluationRubric: [
          'Cero ataques personales o segunda persona acusatoria.',
          'Cada bloqueo tiene una razón técnica verificable y una sugerencia accionable.',
        ],
      },
      {
        id: 'p61-traductor-negocio',
        level: 'Problema intermedio',
        estimatedHours: '2 h',
        title: 'Traductor de 3 incidentes técnicos para liderazgo no técnico',
        scenario:
          'Debes comunicar a dirección: 1) un retraso de 3 días por fallo de concurrencia, 2) una deuda técnica que ralentiza reportes y 3) una vulnerabilidad corregida a tiempo.',
        requirements: [
          'Traducir cada caso sin acrónimos sin explicar.',
          'Incluir impacto visible, 2 opciones con trade-offs y una recomendación clara.',
        ],
        edgeCases: [
          'Comunicar incertidumbre real sin inventar una fecha que no puedes garantizar.',
        ],
        evaluationRubric: [
          'Un lector sin perfil técnico entiende el riesgo y la decisión requerida en menos de 60 segundos.',
        ],
      },
      {
        id: 'p61-kit-asincrono',
        level: 'Proyecto integrador',
        estimatedHours: '2 h',
        title: 'Kit de comunicación asíncrona para un proyecto real',
        scenario:
          'Diseña 4 plantillas reutilizables para tu repositorio o equipo: pedir ayuda, abrir PR, proponer decisión asíncrona y avisar bloqueos.',
        requirements: [
          'Incluir ejemplos reales de "Qué decir vs Qué evitar" en cada plantilla.',
          'Agregar una plantilla `.github/pull_request_template.md` lista para copiar.',
        ],
        edgeCases: [
          'Equipos en distintas zonas horarias donde el hilo debe quedar claro sin ida y vuelta inmediato.',
        ],
        evaluationRubric: [
          'Cada plantilla cabe en media pantalla y fuerza claridad sobre contexto, acción y plazo.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Google Engineering Practices — Code Review Guidelines',
        author: 'Google Engineering Practices',
        license: 'CC BY 3.0',
        url: 'https://google.github.io/eng-practices/review/',
        note: 'Estándar abierto sobre revisiones de código constructivas, respetuosas y útiles.',
        type: 'Guía técnica',
      },
    ],
  },

  'etapa-6-relaciones-equipo': {
    moduleId: 'etapa-6-relaciones-equipo',
    estimatedHours: 14,
    recommendedWeeks: '1–2 semanas',
    hoursBreakdown: {
      theory: 4,
      guidedPractice: 4,
      projectsAndLabs: 6,
    },
    prerequisites: [
      'Módulo 6.1 recomendado (Comunicación Técnica y Feedback sin Ego)',
    ],
    learningOutcomes: [
      'Fomentar seguridad psicológica y postmortems sin culpables (blameless) ante errores técnicos.',
      'Destrabar desacuerdos técnicos mediante criterios medibles, prototipos cortos y compromiso tras decidir.',
      'Negociar cambios de alcance y frenar el scope creep haciendo visibles los intercambios reales.',
      'Conducir y participar en dailies enfocados en bloqueos y acuerdos escritos en modalidad remota o híbrida.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'El software real se construye en equipo. La capacidad de discrepar con respeto, proteger el alcance y cuidar el tiempo ajeno diferencia a un colaborador confiable de alguien difícil de trabajar.',
      commonPitfalls: [
        'Ocultar errores por miedo al regaño hasta que afectan a usuarios reales.',
        'Aceptar "cambios pequeños" fuera de alcance en silencio y entregar tarde o con bugs.',
        'Convertir el daily de 15 minutos en una sesión de debate técnico de 45 minutos.',
      ],
      industryStandard:
        'Scrum Guide (transparencia, inspección y adaptación) y dinámicas abiertas de Atlassian Team Playbook.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Seguridad psicológica y resolución de desacuerdos con datos',
        hoursTarget: 7,
        objectives: [
          'Redactar un postmortem blameless enfocado en barreras del sistema.',
          'Construir una tabla de trade-offs para resolver una decisión técnica real.',
        ],
        practiceDeliverable:
          'Documento de postmortem sin culpables + matriz de decisión técnica.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Negociación de alcance y acuerdos de reuniones remotas',
        hoursTarget: 7,
        objectives: [
          'Practicar 3 respuestas profesionales ante scope creep de último minuto.',
          'Definir un acuerdo breve de trabajo para equipo remoto/híbrido (dailies, minutas y horarios).',
        ],
        practiceDeliverable:
          'Acuerdo de equipo (Working Agreement) de 1 página listo para cualquier proyecto.',
      },
    ],
    practiceProjects: [
      {
        id: 'p62-postmortem-blameless',
        level: 'Práctica guiada',
        estimatedHours: '2 h',
        title: 'Postmortem sin culpables de un incidente simulado',
        scenario:
          'Un despliegue rompió el formulario de registro durante 40 minutos porque faltaba una variable de entorno en producción.',
        requirements: [
          'Documentar línea de tiempo, causa raíz técnica y 3 barreras preventivas automáticas.',
          'Evitar señalar personas culpables y centrar las acciones en procesos verificables.',
        ],
        edgeCases: [
          'Separar corrección inmediata (mitigación) de mejora estructural a mediano plazo.',
        ],
        evaluationRubric: [
          'Tono constructivo, hechos medibles y acciones preventivas con responsable y fecha.',
        ],
      },
      {
        id: 'p62-negociacion-alcance',
        level: 'Problema intermedio',
        estimatedHours: '2 h',
        title: 'Simulación de 3 escenarios de scope creep',
        scenario:
          'A mitad de semana llegan 3 pedidos no planificados: un reporte urgente, un rediseño visual y una integración extra.',
        requirements: [
          'Responder a cada escenario validando el valor, estimando el esfuerzo y proponiendo 2 opciones claras.',
          'Proteger calidad y pruebas automatizadas como requisito no negociable.',
        ],
        edgeCases: [
          'Cuando el solicitante insiste en que "solo toma 10 minutos".',
        ],
        evaluationRubric: [
          'Respuestas firmes y colaborativas sin pasividad ni confrontación innecesaria.',
        ],
      },
      {
        id: 'p62-working-agreement',
        level: 'Proyecto integrador',
        estimatedHours: '2 h',
        title: 'Working Agreement de 1 página para equipo remoto/híbrido',
        scenario:
          'Crea un documento de acuerdos claros para un equipo de 5 personas distribuidas en dos zonas horarias.',
        requirements: [
          'Incluir reglas de daily (< 15 min), parking lot, minutas escritas y tiempos esperados de respuesta.',
          'Definir cómo se resuelven desacuerdos técnicos y cuándo se documenta un ADR.',
        ],
        edgeCases: [
          'Participación equitativa cuando 3 personas están en oficina y 2 en remoto.',
        ],
        evaluationRubric: [
          'Concreto, realista y aplicable desde el día 1 sin burocracia excesiva.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'The Scrum Guide',
        author: 'Ken Schwaber & Jeff Sutherland',
        license: 'CC BY-SA 4.0',
        url: 'https://scrumguides.org/',
        note: 'Guía oficial sobre inspección, transparencia y eventos ágiles enfocados.',
        type: 'Documentación oficial',
      },
      {
        title: 'Atlassian Team Playbook',
        author: 'Atlassian',
        license: 'Recurso público gratuito',
        url: 'https://www.atlassian.com/team-playbook',
        note: 'Guías prácticas abiertas para acuerdos de equipo, decisiones y colaboración.',
        type: 'Guía técnica',
      },
    ],
  },

  'etapa-6-autogestion-bienestar': {
    moduleId: 'etapa-6-autogestion-bienestar',
    estimatedHours: 12,
    recommendedWeeks: '1–2 semanas',
    hoursBreakdown: {
      theory: 4,
      guidedPractice: 4,
      projectsAndLabs: 4,
    },
    prerequisites: [
      'Aplicable desde cualquier etapa de tu autoaprendizaje o práctica en equipo',
    ],
    learningOutcomes: [
      'Aplicar el protocolo de los 30 minutos y el patito de goma para destrabarte sin quedarte aislado.',
      'Mantener una bitácora semanal de avances para contrarrestar la autocrítica y el síndrome del impostor.',
      'Estructurar bloques de enfoque profundo con pausas reales lejos de pantallas.',
      'Reconocer hábitos de sobrecarga temprana y comunicar capacidad real y límites de horario.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Aprender ingeniería y sostener una trayectoria saludable toma años, no semanas. Hábitos claros de desbloqueo, foco y descanso previenen el agotamiento y mejoran la calidad de tu código. (Contenido informativo sobre hábitos laborales; no sustituye apoyo médico ni psicológico profesional.)',
      commonPitfalls: [
        'Quedarse atascado 5 horas en silencio por vergüenza a preguntar.',
        'Medir el día por horas conectado al chat en lugar de bloques de foco sostenible.',
        'Absorber sobrecarga semanal sin visibilizar capacidad ni descansar.',
      ],
      industryStandard:
        'Buenas prácticas de trabajo sostenible en ingeniería y referencias públicas de salud ocupacional (OMS/WHO).',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Protocolo de desbloqueo y bitácora de avances',
        hoursTarget: 6,
        objectives: [
          'Aplicar el temporizador de 30 min + patito de goma en al menos 2 errores reales.',
          'Iniciar tu bitácora semanal de logros concretos (brag doc).',
        ],
        practiceDeliverable:
          'Registro de 2 bloqueos resueltos + primera entrada de tu bitácora semanal.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Bloques de enfoque profundo y límites saludables',
        hoursTarget: 6,
        objectives: [
          'Probar 3 bloques de 50 min con notificaciones silenciadas y pausas reales de 10 min.',
          'Definir tu ritual de cierre de jornada y guion para renegociar carga semanal.',
        ],
        practiceDeliverable:
          'Plan personal de ritmo sostenible y checklist de cierre diario.',
      },
    ],
    practiceProjects: [
      {
        id: 'p63-diario-desbloqueo',
        level: 'Práctica guiada',
        estimatedHours: '1.5 h',
        title: 'Registro práctico de 3 bloqueos con protocolo de 30 minutos',
        scenario:
          'Aplica el protocolo de 30 minutos en tus próximos 3 errores reales de código o configuración.',
        requirements: [
          'Anotar el error textual, tu explicación en voz alta (patito de goma) y 2 hipótesis probadas.',
          'Registrar si lo resolviste en los 30 min o el mensaje limpio que preparaste para pedir ayuda.',
        ],
        edgeCases: [
          'Errores de entorno o dependencias donde conviene pedir apoyo antes si es infraestructura compartida.',
        ],
        evaluationRubric: [
          'Demuestra método ordenado de depuración y cero bloqueos silenciosos prolongados.',
        ],
      },
      {
        id: 'p63-bitacora-logros',
        level: 'Problema intermedio',
        estimatedHours: '1.5 h',
        title: 'Tu Bitácora de Avances (Brag Doc) de 4 semanas',
        scenario:
          'Crea un documento local ligero para registrar cada viernes problemas resueltos, aprendizajes nuevos y colaboraciones.',
        requirements: [
          'Documentar hechos concretos en vez de adjetivos vagos.',
          'Incluir un apartado de "qué antes me parecía imposible y hoy manejo mejor".',
        ],
        edgeCases: [
          'Semanas donde el logro principal fue investigar un fallo complejo o evitar una mala decisión.',
        ],
        evaluationRubric: [
          'Claro, honesto y reutilizable para evaluaciones de desempeño o entrevistas futuras.',
        ],
      },
      {
        id: 'p63-sistema-ritmo',
        level: 'Proyecto integrador',
        estimatedHours: '1 h',
        title: 'Diseño de tu horario sostenible y límites de desconexión',
        scenario:
          'Diseña tu esquema semanal de bloques de foco, ventanas de mensajes, pausas reales y cierre de jornada.',
        requirements: [
          'Incluir 2 bloques diarios protegidos de concentración y una nota de aterrizaje de cierre.',
          'Redactar tu mensaje modelo para alinear prioridades si tu carga excede tu capacidad semanal.',
        ],
        edgeCases: [
          'Semanas con entregas intensas donde hay que pactar recuperación posterior.',
        ],
        evaluationRubric: [
          'Realista para tu rutina actual y sostenible durante meses sin agotamiento.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Organización Mundial de la Salud (OMS / WHO) — Portal en Español',
        author: 'Organización Mundial de la Salud',
        license: 'Información pública oficial',
        url: 'https://www.who.int/es',
        note: 'Información pública oficial sobre salud laboral y prevención del desgaste ocupacional.',
        type: 'Documentación oficial',
      },
    ],
  },

  'etapa-6-etica-empleabilidad': {
    moduleId: 'etapa-6-etica-empleabilidad',
    estimatedHours: 16,
    recommendedWeeks: '2 semanas',
    hoursBreakdown: {
      theory: 4,
      guidedPractice: 5,
      projectsAndLabs: 7,
    },
    prerequisites: [
      'Al menos 1 o 2 proyectos prácticos propios (Etapas 1–5 recomendadas)',
    ],
    learningOutcomes: [
      'Conectar decisiones técnicas con el problema real del usuario y la sostenibilidad del negocio.',
      'Aplicar ética profesional, privacidad y verificación OWASP al usar herramientas de IA para programar.',
      'Construir un CV técnico honesto de 1 página y un resumen de portafolio verificable en GitHub.',
      'Responder entrevistas técnicas y conductuales con claridad usando el Método STAR y razonamiento en voz alta.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Un perfil técnico confiable combina código verificable, ética con los datos de los usuarios, criterio de negocio y honestidad al comunicar lo que sabes y lo que estás aprendiendo.',
      commonPitfalls: [
        'Pegar secretos o datos de usuarios en herramientas externas de IA sin autorización.',
        'Inflar el CV con 25 herramientas y barras de porcentaje que no resisten 2 preguntas técnicas.',
        'Improvisar respuestas largas sin estructura en entrevistas conductuales o codear en silencio total.',
      ],
      industryStandard:
        'Código de Ética de ACM, criterios de seguridad OWASP Top Ten y entrevistas estructuradas con Método STAR.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Criterio de negocio y uso ético y seguro de IA',
        hoursTarget: 7,
        objectives: [
          'Evaluar un proyecto propio con las 3 preguntas de valor de usuario y simplicidad.',
          'Auditar código asistido por IA con checklist de privacidad y OWASP Top Ten.',
        ],
        practiceDeliverable:
          'Checklist personal de ética y seguridad IA + análisis de valor de 1 proyecto.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'CV honesto, portafolio verificable y práctica de entrevistas STAR',
        hoursTarget: 9,
        objectives: [
          'Pulir 2 repositorios de GitHub con README verificable, capturas y commits limpios.',
          'Redactar y ensayar en voz alta 4 historias reales en formato STAR.',
        ],
        practiceDeliverable:
          'CV técnico de 1 página + portafolio verificable + banco de 4 historias STAR.',
      },
    ],
    practiceProjects: [
      {
        id: 'p64-auditoria-ia-owasp',
        level: 'Práctica guiada',
        estimatedHours: '2 h',
        title: 'Auditoría ética y de seguridad de código generado con IA',
        scenario:
          'Toma un fragmento de endpoint o formulario generado con asistente de código y aplica los 4 filtros obligatorios.',
        requirements: [
          'Confirmar ausencia de secretos/datos reales y consultas SQL concatenadas.',
          'Validar bordes, manejo de errores y escribir al menos 3 pruebas unitarias que verifiquen su comportamiento.',
        ],
        edgeCases: [
          'Dependencias sugeridas inexistentes o permisos faltantes en rutas privadas.',
        ],
        evaluationRubric: [
          'Puedes explicar cada línea sin dudar y demostrar con tests que maneja entradas inválidas.',
        ],
      },
      {
        id: 'p64-cv-portafolio-verificable',
        level: 'Problema intermedio',
        estimatedHours: '2.5 h',
        title: 'CV técnico honesto (1 página) + 2 READMEs verificables',
        scenario:
          'Prepara tu resumen de portafolio eliminando barras de porcentaje y respaldando cada habilidad con evidencia real en código.',
        requirements: [
          'Agrupar habilidades en "Uso habitual en proyectos" y "Familiaridad / Práctica guiada".',
          'Cada proyecto debe indicar: problema real, tu implementación concreta, decisión técnica y enlace verificable.',
        ],
        edgeCases: [
          'Si aún no tienes experiencia laboral formal, destacar proyectos propios completos, colaboraciones abiertas o prácticas documentadas.',
        ],
        evaluationRubric: [
          'Claro, escaneable en 30 segundos y 100% honesto en cada tecnología listada.',
        ],
      },
      {
        id: 'p64-banco-star',
        level: 'Proyecto integrador',
        estimatedHours: '2.5 h',
        title: 'Banco personal de 4 historias STAR listas para entrevista',
        scenario:
          'Documenta y ensaya en voz alta 4 experiencias reales: 1) bug complejo, 2) desacuerdo técnico sano, 3) error del que aprendiste y 4) proyecto del que estás orgulloso.',
        requirements: [
          'Cada historia debe durar entre 90 y 120 segundos y dedicar ~50% a tu Acción específica.',
          'Incluir 3 preguntas inteligentes para hacerle al equipo entrevistador.',
        ],
        edgeCases: [
          'Cómo responder con calma y honestidad cuando en la entrevista técnica no recuerdas una sintaxis exacta.',
        ],
        evaluationRubric: [
          'Historias concretas, medibles, sin rodeos y respaldadas por hechos reales.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'ACM Code of Ethics and Professional Conduct',
        author: 'Association for Computing Machinery (ACM)',
        license: 'Recurso público oficial',
        url: 'https://www.acm.org/code-of-ethics',
        note: 'Principios internacionales de ética profesional, privacidad y responsabilidad en computación.',
        type: 'Documentación oficial',
      },
      {
        title: 'OWASP Top Ten',
        author: 'OWASP Foundation',
        license: 'CC BY-SA 4.0',
        url: 'https://owasp.org/www-project-top-ten/',
        note: 'Guía oficial de los 10 riesgos más críticos de seguridad en aplicaciones web.',
        type: 'Documentación oficial',
      },
    ],
  },
};
