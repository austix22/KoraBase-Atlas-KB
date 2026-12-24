export type WorkplaceResponseTone = 'impulsive' | 'passive' | 'assertive';

export interface MetricDeltas {
  trust: number;
  project: number;
  wellbeing: number;
}

export interface WorkplaceScenarioOption {
  id: string;
  tone: WorkplaceResponseTone;
  replyText: string;
  deltas: MetricDeltas;
  oneHourLater: string;
  whyItWorksOrFails: string;
  frameworkName: string;
  frameworkNote: string;
  frameworkUrl?: string;
}

export interface WorkplaceScenario {
  id: string;
  number: number;
  moduleCode: '6.1' | '6.2' | '6.3' | '6.4';
  moduleId:
    | 'etapa-6-comunicacion-feedback'
    | 'etapa-6-relaciones-equipo'
    | 'etapa-6-autogestion-bienestar'
    | 'etapa-6-etica-empleabilidad';
  moduleTitle: string;
  shortTitle: string;
  channel: string;
  channelTopic: string;
  timestamp: string;
  senderName: string;
  senderInitials: string;
  senderRole: string;
  contextNote: string;
  incomingMessage: string;
  options: [WorkplaceScenarioOption, WorkplaceScenarioOption, WorkplaceScenarioOption];
}

export const WORKPLACE_SCENARIOS: WorkplaceScenario[] = [
  {
    id: 'esc-6-1-pr-seco',
    number: 1,
    moduleCode: '6.1',
    moduleId: 'etapa-6-comunicacion-feedback',
    moduleTitle: 'Comunicación Técnica y Feedback sin Ego',
    shortTitle: 'Code Review con comentarios secos',
    channel: '#pr-reviews',
    channelTopic: 'Revisiones de Pull Requests · Servicio de Pagos',
    timestamp: '10:18 AM',
    senderName: 'Martín Herrera',
    senderInitials: 'MH',
    senderRole: 'Staff Backend Engineer',
    contextNote:
      'Subiste tu PR #214 tras pasar toda la mañana ajustando validaciones. En 3 minutos Martín dejó 5 comentarios breves sin saludos ni emojis.',
    incomingMessage:
      'En PR #214: esto no pasa. Estás duplicando la lógica de descuento en dos helpers, faltan casos borde para montos en 0 y ese nombre `processData` no dice nada. Hay que rehacer esa parte antes de mezclar.',
    options: [
      {
        id: '6-1-a-impulsive',
        tone: 'impulsive',
        replyText:
          'Los tests pasan y la historia pedía sacar esto hoy. Si tenías una preferencia tan específica de nombres pudiste haberla dejado en el ticket en lugar de frenar el PR así.',
        deltas: { trust: -8, project: -3, wellbeing: -4 },
        oneHourLater:
          'Martín respondió con un bloque largo señalando dos bugs reales que ocurrían con montos en cero. El tono del hilo se volvió tenso y otro compañero evitó comentar en el PR para no meterse en la discusión.',
        whyItWorksOrFails:
          'Responder a un tono seco desde la defensiva convierte una observación sobre el código en un choque de egos. Aunque el estilo de Martín fue brusco, sus puntos técnicos sobre duplicación y casos borde eran válidos.',
        frameworkName: 'Google Engineering Practices (Code Review)',
        frameworkNote:
          'Separa siempre tu valor profesional del código revisado: busca el dato técnico detrás del tono antes de contestar.',
        frameworkUrl: 'https://google.github.io/eng-practices/review/',
      },
      {
        id: '6-1-a-assertive',
        tone: 'assertive',
        replyText:
          'Gracias por revisarlo rápido, Martín. Coincido en extraer un solo helper y sumar los tests de monto 0. ¿Te parece claro el nombre `calculateNetDiscount`? Lo subo en 30 min para que le des una segunda mirada.',
        deltas: { trust: 6, project: 6, wellbeing: 5 },
        oneHourLater:
          'Martín contestó con un "+1 al nombre, mucho más claro", sugirió un caso borde adicional en tono colaborador y aprobó el PR 40 minutos después. Quedó un precedente sano en el canal.',
        whyItWorksOrFails:
          'Desarmar la fricción validando el punto técnico y proponiendo un cambio concreto mantiene la conversación enfocada en la calidad del software, eleva la confianza y evita desgaste emocional.',
        frameworkName: 'Google Engineering Practices (Code Review)',
        frameworkNote:
          'Criticar y corregir el código —no a la persona— y responder con propuestas concretas acelera la revisión sin fricción.',
        frameworkUrl: 'https://google.github.io/eng-practices/review/',
      },
      {
        id: '6-1-a-passive',
        tone: 'passive',
        replyText:
          'Perdón, tienes razón, estuvo muy mal planteado de mi parte. Voy a borrar el helper y rehacer todo como prefieras, avísame exactamente cómo quieres que lo escriba.',
        deltas: { trust: -2, project: -2, wellbeing: -7 },
        oneHourLater:
          'Martín tardó en responder porque no quería microgestionar cada línea. Te quedaste bloqueado dudando de tu propio criterio y el PR se retrasó hasta el día siguiente.',
        whyItWorksOrFails:
          'Disculparte en exceso y delegar toda la decisión técnica te resta autonomía y genera desgaste personal. Un buen Code Review es una conversación entre pares, no una entrega escolar.',
        frameworkName: 'Comunicación No Violenta (CNV)',
        frameworkNote:
          'Agradecer la observación sin auto-descalificarte protege tu bienestar y mantiene una relación profesional horizontal.',
      },
    ],
  },
  {
    id: 'esc-6-1-cliente-tarea-facil',
    number: 2,
    moduleCode: '6.1',
    moduleId: 'etapa-6-comunicacion-feedback',
    moduleTitle: 'Comunicación Técnica y Feedback sin Ego',
    shortTitle: 'Cliente exige saber por qué tarda 3 días',
    channel: '#cliente-operaciones',
    channelTopic: 'Seguimiento de entregas · Portal de Facturación',
    timestamp: '11:42 AM',
    senderName: 'Laura Méndez',
    senderInitials: 'LM',
    senderRole: 'Directora de Operaciones (Cliente)',
    contextNote:
      'El cliente pidió añadir "solo un botón" para exportar facturas del último año a Excel. Estimaste 3 días porque el cálculo actual se hace al vuelo y podría saturar la base de datos en producción.',
    incomingMessage:
      'Vi la estimación de 3 días para el botón de exportar a Excel y sinceramente no entiendo. Es un botón en una tabla que ya existe. Necesito que salga mañana antes de la junta de finanzas.',
    options: [
      {
        id: '6-1-b-passive',
        tone: 'passive',
        replyText:
          'Entiendo la urgencia, Laura. Voy a ver cómo lo sacamos para mañana en la mañana y luego ajustamos cualquier detalle que salga en producción.',
        deltas: { trust: -3, project: -9, wellbeing: -8 },
        oneHourLater:
          'Para llegar a mañana conectaste la exportación directo a la tabla principal. Al probar con 12 meses de facturas durante la junta, el portal tardó 45 segundos y bloqueó cobros de otros clientes.',
        whyItWorksOrFails:
          'Decir que sí para evitar incomodidad inmediata oculta el riesgo real al cliente. Cuando el problema estalla en producción, se pierde mucha más confianza que explicando el plazo con claridad desde el inicio.',
        frameworkName: 'Comunicación Técnica hacia Negocio',
        frameworkNote:
          'Proteger la estabilidad del negocio implica hacer visibles los riesgos y opciones antes de comprometer una fecha.',
      },
      {
        id: '6-1-b-impulsive',
        tone: 'impulsive',
        replyText:
          'Desde afuera siempre parece solo un botón, pero por debajo hay queries sin índices, paginación y memoria del servidor. Sin 3 días esto va a tirar la base de datos y no me puedo hacer responsable.',
        deltas: { trust: -8, project: -2, wellbeing: -4 },
        oneHourLater:
          'Laura escaló el mensaje a tu líder diciendo que el equipo técnico "se cierra a ayudar" y usa excusas técnicas en lugar de buscar soluciones para la junta.',
        whyItWorksOrFails:
          'El tono sarcástico y la jerga sin traducir ponen al cliente a la defensiva. Aunque tu diagnóstico técnico era correcto, no le diste visibilidad de impacto ni alternativas prácticas.',
        frameworkName: 'Comunicación No Violenta (CNV)',
        frameworkNote:
          'Evita la jerga defensiva: traduce la complejidad técnica a impacto real para el usuario y ofrece opciones claras.',
      },
      {
        id: '6-1-b-assertive',
        tone: 'assertive',
        replyText:
          'Entiendo que lo necesitas para la junta de mañana, Laura. El botón en pantalla toma horas, pero exportar 12 meses completos sin frenar el portal requiere procesarlo en segundo plano y validarlo (3 días). Como opción intermedia para mañana podemos habilitar la exportación del mes actual y entregar el historial anual el jueves. ¿Cuál prefieres?',
        deltas: { trust: 7, project: 6, wellbeing: 5 },
        oneHourLater:
          'Laura respondió: "Para la junta me sirve perfecto el mes actual, vamos con esa opción y el jueves cerramos el anual". El equipo entregó sin trasnochar ni poner en riesgo el portal.',
        whyItWorksOrFails:
          'Validar la necesidad del negocio, explicar el riesgo en lenguaje humano y proponer un alcance incremental transforma una exigencia rígida en una decisión informada y compartida.',
        frameworkName: 'Comunicación Técnica hacia Negocio',
        frameworkNote:
          'Traducir restricciones técnicas a impacto + ofrecer alternativas con fechas reales construye credibilidad ejecutiva.',
      },
    ],
  },
  {
    id: 'esc-6-2-arquitectura-ultima-hora',
    number: 3,
    moduleCode: '6.2',
    moduleId: 'etapa-6-relaciones-equipo',
    moduleTitle: 'Relaciones Humanas y Trabajo en Equipo',
    shortTitle: 'Cambio de arquitectura a última hora',
    channel: '#arquitectura-core',
    channelTopic: 'Diseño técnico · Release v2.4 (sale en 4 días)',
    timestamp: '02:05 PM',
    senderName: 'Diego Salas',
    senderInitials: 'DS',
    senderRole: 'Senior Frontend Developer',
    contextNote:
      'El release v2.4 lleva dos semanas probado con REST + caché local y sale el viernes. Diego acaba de volver de una charla y quiere reescribir la capa de datos.',
    incomingMessage:
      'Estuve pensando y deberíamos migrar toda la capa de estado a GraphQL antes del release del viernes. Con REST se siente viejo y así dejamos la arquitectura más moderna de una vez.',
    options: [
      {
        id: '6-2-a-assertive',
        tone: 'assertive',
        replyText:
          'Interesante la propuesta, Diego. Para el viernes ya tenemos pruebas integradas en REST y migrar ahora añade riesgo alto al release. ¿Qué tal si cerramos v2.4 como está y armamos un RFC corto con métricas concretas (latencia, duplicación y costo de migración) para evaluarlo en el próximo ciclo?',
        deltas: { trust: 6, project: 7, wellbeing: 5 },
        oneHourLater:
          'Diego aceptó la idea del RFC y compartió dos pantallas donde sí había over-fetching. El release del viernes salió limpio y el equipo agendó una evaluación técnica basada en evidencia para la semana siguiente.',
        whyItWorksOrFails:
          'Escuchar la idea sin ridiculizarla, proteger la estabilidad de la entrega y mover el debate a un documento con datos (RFC) evita guerras de preferencias y mantiene la seguridad psicológica.',
        frameworkName: 'Decisión Técnica con Datos (RFC / ADR)',
        frameworkNote:
          'En desacuerdos de arquitectura, compara evidencia, riesgos y plazos en lugar de modas u opiniones personales.',
      },
      {
        id: '6-2-a-impulsive',
        tone: 'impulsive',
        replyText:
          'Eso no tiene ningún sentido a 4 días de salir. Siempre quieres meter la última librería de moda sin pensar en el trabajo que ya hicimos ni en QA.',
        deltas: { trust: -9, project: -2, wellbeing: -5 },
        oneHourLater:
          'Diego dejó de participar en el canal y luego comentó en privado con otro colega que "aquí nadie escucha ideas nuevas". Aunque no se migró a GraphQL, la colaboración del equipo quedó resentida.',
        whyItWorksOrFails:
          'Atacar a la persona ("siempre quieres...") destruye la confianza incluso cuando tienes razón en el fondo. El desacuerdo sano cuestiona el impacto y el momento, nunca las intenciones del compañero.',
        frameworkName: 'Proyecto Aristóteles (Seguridad Psicológica)',
        frameworkNote:
          'Un equipo con alta seguridad psicológica puede rechazar una propuesta técnica con firmeza sin atacar a quien la propone.',
      },
      {
        id: '6-2-a-passive',
        tone: 'passive',
        replyText:
          'Bueno, si crees que queda más moderno podemos intentarlo desde hoy, aunque no sé si lleguemos bien con las pruebas del viernes.',
        deltas: { trust: -3, project: -9, wellbeing: -7 },
        oneHourLater:
          'A mitad de la migración aparecieron errores de autenticación y caché que nadie había contemplado. El equipo tuvo que revertir 18 commits el jueves por la noche.',
        whyItWorksOrFails:
          'Ceder ante un cambio sin sustento solo para evitar un desacuerdo pone en peligro el proyecto entero y sobrecarga al equipo innecesariamente.',
        frameworkName: 'Proyecto Aristóteles + Scrum Guide',
        frameworkNote:
          'La colaboración real requiere expresar riesgos técnicos con claridad; el silencio complaciente cuesta caro en producción.',
        frameworkUrl: 'https://scrumguides.org/',
      },
    ],
  },
  {
    id: 'esc-6-2-scope-creep',
    number: 4,
    moduleCode: '6.2',
    moduleId: 'etapa-6-relaciones-equipo',
    moduleTitle: 'Relaciones Humanas y Trabajo en Equipo',
    shortTitle: 'Scope creep a mitad del sprint',
    channel: '#sprint-actual',
    channelTopic: 'Sprint 14 · Cierre en 4 días hábiles',
    timestamp: '03:15 PM',
    senderName: 'Sofía Vargas',
    senderInitials: 'SV',
    senderRole: 'Product Manager',
    contextNote:
      'Están al día 6 de un sprint de 10 días con el tablero al 100% de capacidad comprometida. Marketing acaba de pedir un sistema de cupones referidos con panel de métricas.',
    incomingMessage:
      'Equipo, comercial cerró una campaña y necesitamos meter el módulo completo de cupones referidos en este sprint. Ojo: no podemos mover la fecha del martes porque ya está anunciada.',
    options: [
      {
        id: '6-2-b-passive',
        tone: 'passive',
        replyText:
          'Ok Sofía, vamos a apretar el paso estos días para meter los cupones junto con lo que ya teníamos comprometido.',
        deltas: { trust: -4, project: -8, wellbeing: -9 },
        oneHourLater:
          'Al intentar hacer todo a la vez, se omitieron pruebas de regresión en el checkout. El martes llegaron tanto los cupones a medias como un fallo en pagos recurrentes.',
        whyItWorksOrFails:
          'Absorber alcance extra sin ajustar tiempo, recursos ni prioridades garantiza deuda técnica y desgaste. Aceptar lo imposible termina dañando la credibilidad del equipo.',
        frameworkName: 'Scrum Guide (Protección del Objetivo del Sprint)',
        frameworkNote:
          'El alcance puede renegociarse con Product Management si cambian prioridades, pero nunca sumando trabajo infinito a una fecha fija.',
        frameworkUrl: 'https://scrumguides.org/',
      },
      {
        id: '6-2-b-assertive',
        tone: 'assertive',
        replyText:
          'Entiendo la prioridad de la campaña, Sofía. Con nuestra capacidad actual no caben ambas cosas manteniendo calidad para el martes. Podemos: 1) priorizar un MVP de cupones simples y mover los reportes secundarios al próximo sprint, o 2) mantener el sprint actual intacto e iniciar cupones el miércoles. ¿Qué impacto prefieres priorizar?',
        deltas: { trust: 6, project: 6, wellbeing: 6 },
        oneHourLater:
          'Sofía revisó prioridades con comercial y acordó sacar un código promocional básico para el martes, moviendo el panel de métricas y dos tareas menores al siguiente sprint. Todo salió a tiempo y estable.',
        whyItWorksOrFails:
          'Hacer visible el intercambio real (alcance vs. fecha vs. calidad) permite que negocio elija con claridad en lugar de forzar horas extra silenciosas o entregas rotas.',
        frameworkName: 'Scrum Guide (Negociación de Alcance)',
        frameworkNote:
          'Cuando entra una prioridad nueva a mitad de iteración, se negocia qué sale del sprint o cómo se acota un MVP viable.',
        frameworkUrl: 'https://scrumguides.org/',
      },
      {
        id: '6-2-b-impulsive',
        tone: 'impulsive',
        replyText:
          'Imposible, el sprint ya está cerrado y la regla es que no entra nada más. Si comercial anunció algo sin preguntar, tendrán que cancelar la campaña.',
        deltas: { trust: -7, project: -4, wellbeing: -3 },
        oneHourLater:
          'La conversación se trabó en un pulso entre áreas. Sofía sintió que ingeniería no busca alternativas de negocio y escaló el bloqueo a dirección.',
        whyItWorksOrFails:
          'Usar el proceso como un muro rígido sin proponer opciones genera fricción innecesaria con producto. Decir "no" con criterio funciona mejor cuando viene acompañado de alternativas viables.',
        frameworkName: 'Scrum Guide + Colaboración Interdisciplinaria',
        frameworkNote:
          'Los marcos ágiles existen para entregar valor sostenible, no para cerrar la puerta sin dialogar sobre prioridades.',
        frameworkUrl: 'https://scrumguides.org/',
      },
    ],
  },
  {
    id: 'esc-6-3-bloqueado-40-min',
    number: 5,
    moduleCode: '6.3',
    moduleId: 'etapa-6-autogestion-bienestar',
    moduleTitle: 'Autogestión, Bloqueos y Bienestar Sostenible',
    shortTitle: '40 minutos bloqueado con pena de preguntar',
    channel: '#dev-ayuda',
    channelTopic: 'Soporte interno del equipo · Entorno de autenticación',
    timestamp: '10:55 AM',
    senderName: 'Camila Rojas',
    senderInitials: 'CR',
    senderRole: 'Tech Lead',
    contextNote:
      'Llevas 40 minutos atascado con un error `401 Invalid Signature` al validar tokens en local. Ya revisaste las variables de entorno y la documentación del repo, pero te da pena parecer lento.',
    incomingMessage:
      'Hola equipo, pasando rápido para el check-in de media mañana. ¿Alguien está bloqueado con algo antes de la daily?',
    options: [
      {
        id: '6-3-a-passive',
        tone: 'passive',
        replyText:
          'Todo bien por mi lado, Camila. Estoy terminando unos detalles del flujo de login, seguro en un rato lo saco.',
        deltas: { trust: -5, project: -7, wellbeing: -8 },
        oneHourLater:
          'Pasaste 3 horas más buscando en foros hasta descubrir en la tarde que el servidor local usaba una clave rotada ayer en el archivo `.env.example`. Perdiste medio día y terminaste agotado y frustrado.',
        whyItWorksOrFails:
          'Ocultar un bloqueo por miedo a preguntar retrasa al proyecto y aumenta la ansiedad. En equipos reales, escalar a tiempo con contexto ahorra horas colectivas.',
        frameworkName: 'Protocolo de 30 Minutos + Seguridad Psicológica',
        frameworkNote:
          'Si investigaste con método durante 20–30 minutos sin avanzar, pedir ayuda bien estructurada es señal de madurez profesional.',
      },
      {
        id: '6-3-a-impulsive',
        tone: 'impulsive',
        replyText:
          'Sí, esto de auth está roto otra vez, no me deja entrar con ningún usuario y ya perdí toda la mañana. ¿Alguien me puede ayudar ya?',
        deltas: { trust: -6, project: -4, wellbeing: -4 },
        oneHourLater:
          'Dos personas tuvieron que interrumpir su trabajo para preguntarte qué error exacto salía, en qué rama estabas y qué habías probado, generando 15 mensajes de ida y vuelta.',
        whyItWorksOrFails:
          'Pedir ayuda sin error exacto ni evidencia obliga al equipo a adivinar y genera fricción. Pedir apoyo rápido funciona cuando preparas un diagnóstico mínimo.',
        frameworkName: 'Cómo Pedir Ayuda como Ingeniero',
        frameworkNote:
          'Un buen mensaje de bloqueo incluye: qué intentas lograr, error literal, qué ya descartaste y una hipótesis breve.',
      },
      {
        id: '6-3-a-assertive',
        tone: 'assertive',
        replyText:
          'Sí, Camila, llevo 35 min bloqueado con `401 Invalid Signature` en `POST /auth/refresh` en local. Ya verifiqué `JWT_SECRET` contra `.env.example`, limpié cookies y probé en la rama `main` con el mismo error. Sospecho que cambió el formato de clave en el seed. ¿Alguien tiene 5 min para revisarlo conmigo?',
        deltas: { trust: 6, project: 6, wellbeing: 7 },
        oneHourLater:
          'En 2 minutos un compañero te confirmó que faltaba actualizar la variable `JWT_ISSUER` tras un cambio de ayer y actualizaron juntos la guía de setup para que nadie más pierda tiempo.',
        whyItWorksOrFails:
          'Aplicar el protocolo de 30 minutos con un reporte limpio demuestra autonomía, respeta el tiempo del equipo y elimina la carga mental de luchar solo contra un detalle de entorno.',
        frameworkName: 'Protocolo de 30 Minutos + Proyecto Aristóteles',
        frameworkNote:
          'Poder decir "me bloqueé aquí y ya descarté A, B y C" acelera el aprendizaje y fortalece la confianza mutua.',
      },
    ],
  },
  {
    id: 'esc-6-3-viernes-tarde',
    number: 6,
    moduleCode: '6.3',
    moduleId: 'etapa-6-autogestion-bienestar',
    moduleTitle: 'Autogestión, Bloqueos y Bienestar Sostenible',
    shortTitle: 'Viernes 4:45 PM: "ajuste rápido" nocturno',
    channel: '#dev-produccion',
    channelTopic: 'Operaciones y despliegues · Horario laboral 9:00–18:00',
    timestamp: '04:45 PM · Vie',
    senderName: 'Ricardo Peña',
    senderInitials: 'RP',
    senderRole: 'Account Manager',
    contextNote:
      'Son las 4:45 PM de un viernes. No hay caída de producción ni clientes bloqueados; es un rediseño visual de un reporte que podría revisarse el lunes, pero implicaría 6–8 horas de cambios y pruebas.',
    incomingMessage:
      'Oye, ¿me ayudas con un ajuste rápido antes de irte? Quiero mandarle hoy en la noche al cliente el reporte anual con las gráficas nuevas y el nuevo filtro por sucursal para lucirnos el lunes temprano.',
    options: [
      {
        id: '6-3-b-impulsive',
        tone: 'impulsive',
        replyText:
          'Siempre pides cosas el viernes a última hora por falta de planeación. Yo a las 6 apago la computadora y no pienso trabajar gratis el fin de semana.',
        deltas: { trust: -8, project: -2, wellbeing: -2 },
        oneHourLater:
          'Ricardo se sintió atacado y escaló el tono del mensaje. Aunque no trabajaste el fin de semana, el lunes arrancó con una reunión incómoda sobre comunicación entre áreas.',
        whyItWorksOrFails:
          'Defender tu horario es totalmente válido, pero hacerlo con reproches personales genera conflicto innecesario. Puedes poner un límite firme sin perder serenidad ni profesionalismo.',
        frameworkName: 'Comunicación No Violenta (Límites Saludables)',
        frameworkNote:
          'Firmeza con respeto: describe la realidad técnica y tu disponibilidad sin atacar ni acusar a la otra persona.',
      },
      {
        id: '6-3-b-passive',
        tone: 'passive',
        replyText:
          'Uf, está pesado pero dale, me quedo hoy en la noche sacándolo para que lo puedas mandar antes del lunes.',
        deltas: { trust: 1, project: -4, wellbeing: -11 },
        oneHourLater:
          'Terminaste a la 1:30 AM cansado y se coló un error en los totales por sucursal. Llegaste agotado al lunes y además se creó la expectativa de que siempre estás disponible fuera de horario.',
        whyItWorksOrFails:
          'Normalizar trasnochadas para solicitudes que no son incidentes reales dispara el agotamiento y aumenta los bugs por fatiga. La sostenibilidad también protege la calidad del software.',
        frameworkName: 'Ritmo Sostenible (Manifiesto Ágil · Principio 8)',
        frameworkNote:
          'El desarrollo sostenible permite mantener un ritmo constante a largo plazo; reservar urgencias solo para incidentes reales evita el burnout.',
      },
      {
        id: '6-3-b-assertive',
        tone: 'assertive',
        replyText:
          'Hola Ricardo, revisé lo que pide el reporte y sumar gráficas nuevas + filtro por sucursal con pruebas toma unas 6 horas, por lo que desplegarlo hoy de noche sin QA tiene riesgo de enviar números incorrectos. Como no es una incidencia en producción, propongo tomarlo el lunes a las 9:00 AM y tenerlo validado a media tarde. ¿Te sirve que le enviemos hoy el reporte actual con una nota de que el filtro llega el lunes?',
        deltas: { trust: 6, project: 6, wellbeing: 8 },
        oneHourLater:
          'Ricardo valoró que evitaras enviar métricas erróneas al cliente, le adelantó el reporte base y agradeció tener horario claro para el lunes. Cerraste tu semana descansado y sin fricciones.',
        whyItWorksOrFails:
          'Poner límites claros apoyados en calidad, alcance real y una alternativa concreta protege tu descanso, evita errores por cansancio y refuerza tu criterio profesional.',
        frameworkName: 'Ritmo Sostenible + Comunicación Asertiva',
        frameworkNote:
          'Diferenciar una emergencia real de una mejora planificable cuida tanto al producto como a las personas del equipo.',
      },
    ],
  },
  {
    id: 'esc-6-4-ia-codigo-privado',
    number: 7,
    moduleCode: '6.4',
    moduleId: 'etapa-6-etica-empleabilidad',
    moduleTitle: 'Ética Profesional, Criterio Técnico y Empleabilidad',
    shortTitle: 'Pegar código privado del cliente en IA pública',
    channel: '#seguridad-dev',
    channelTopic: 'Desarrollo · Integración bancaria bajo NDA',
    timestamp: '01:20 PM',
    senderName: 'Esteban Cruz',
    senderInitials: 'EC',
    senderRole: 'Desarrollador Semi-Senior',
    contextNote:
      'Están depurando un algoritmo propietario de conciliación bancaria del cliente que contiene lógica confidencial y ejemplos reales de transacciones bajo acuerdo de confidencialidad (NDA).',
    incomingMessage:
      'Este bug en el conciliador nos está quitando mucho tiempo. Voy a pegar el archivo completo con los logs de transacciones reales en una IA pública gratuita para que nos diga rápido dónde falla y terminamos hoy.',
    options: [
      {
        id: '6-4-a-assertive',
        tone: 'assertive',
        replyText:
          'Espera Esteban, no pegues ese archivo ni los logs reales en una IA pública: este proyecto tiene NDA y esos registros incluyen datos sensibles del cliente. Si quieres usar apoyo, aislemos el fragmento en un ejemplo mínimo con datos ficticios y sin nombres de negocio, o revisemos si la empresa tiene instancia corporativa autorizada.',
        deltas: { trust: 6, project: 7, wellbeing: 5 },
        oneHourLater:
          'Esteban agradeció el aviso antes de enviarlo. Armaron juntos un caso mínimo de 20 líneas con datos sintéticos, encontraron el bug de redondeo en 15 minutos y cumplieron al 100% con el contrato de confidencialidad.',
        whyItWorksOrFails:
          'Detener a tiempo una fuga de propiedad intelectual o datos personales protege al cliente, al equipo y a tu compañero, ofreciendo al mismo tiempo una alternativa segura y rápida para resolver el bug.',
        frameworkName: 'Código de Ética de ACM + OWASP',
        frameworkNote:
          'Respetar la confidencialidad y la privacidad de datos es una obligación ética y técnica; nunca expongas código propietario ni datos reales en servicios no autorizados.',
        frameworkUrl: 'https://www.acm.org/code-of-ethics',
      },
      {
        id: '6-4-a-passive',
        tone: 'passive',
        replyText:
          'Mmm, no estoy seguro si se puede por el contrato, pero bueno, intenta borrarle los nombres de las cuentas antes por si acaso.',
        deltas: { trust: -5, project: -10, wellbeing: -5 },
        oneHourLater:
          'Esteban pegó casi todo el archivo y quedaron números de referencia internos y lógica propietaria en el historial público. Cuando auditoría de seguridad preguntó por el incidente, todo el equipo quedó expuesto.',
        whyItWorksOrFails:
          'Una advertencia tibia frente a un riesgo grave de confidencialidad no detiene la fuga. En temas de seguridad y privacidad, la claridad oportuna evita que el incidente escale.',
        frameworkName: 'Código de Ética de ACM + OWASP',
        frameworkNote:
          'Ante riesgos de privacidad o NDA, la responsabilidad profesional exige señalar el riesgo de forma directa y proponer un método seguro.',
        frameworkUrl: 'https://owasp.org/',
      },
      {
        id: '6-4-a-impulsive',
        tone: 'impulsive',
        replyText:
          '¿Cómo se te ocurre hacer eso? Nos van a demandar por tu culpa. Voy a reportar esto a seguridad ahora mismo antes de que nos metan en un problema.',
        deltas: { trust: -7, project: 2, wellbeing: -4 },
        oneHourLater:
          'Esteban ni siquiera había pegado nada todavía, pero se sintió expuesto y humillado ante el canal. La confianza entre ambos quedó fracturada y evitó consultarte en futuras dudas.',
        whyItWorksOrFails:
          'Aunque tu intención era proteger la seguridad, escalar agresivamente antes de que ocurra la acción rompe la colaboración. Corregir con firmeza y respeto logra el mismo resguardo sin dañar al equipo.',
        frameworkName: 'Código de Ética de ACM + Seguridad Psicológica',
        frameworkNote:
          'La cultura de seguridad funciona mejor cuando prevenir errores se vive como cuidado colectivo y no como señalamiento punitivo.',
        frameworkUrl: 'https://www.acm.org/code-of-ethics',
      },
    ],
  },
  {
    id: 'esc-6-4-entrevista-tecnologia-nueva',
    number: 8,
    moduleCode: '6.4',
    moduleId: 'etapa-6-etica-empleabilidad',
    moduleTitle: 'Ética Profesional, Criterio Técnico y Empleabilidad',
    shortTitle: 'Entrevista: pregunta sobre tecnología poco conocida',
    channel: '#entrevista-tecnica',
    channelTopic: 'Entrevista técnica · Posición Desarrollador Full-Stack',
    timestamp: '04:10 PM',
    senderName: 'Valeria Soto',
    senderInitials: 'VS',
    senderRole: 'Engineering Manager (Entrevistadora)',
    contextNote:
      'La entrevista va muy bien con React, SQL y Node.js. De pronto Valeria pregunta por Redis en producción, una herramienta que solo probaste una vez en un tutorial breve.',
    incomingMessage:
      'Para terminar esta parte: en este equipo usamos Redis intensivamente para caché y colas. Cuéntame cómo has manejado invalidación de caché y políticas de expiración con Redis en proyectos anteriores.',
    options: [
      {
        id: '6-4-b-impulsive',
        tone: 'impulsive',
        replyText:
          'Sí, claro, lo uso todo el tiempo en mis proyectos. Básicamente activas el caché automático de Redis y él solito invalida los datos viejos en tiempo real sin tener que configurar nada.',
        deltas: { trust: -10, project: -5, wellbeing: -5 },
        oneHourLater:
          'Valeria hizo dos preguntas de seguimiento sobre TTL y patrones cache-aside. Al quedar en evidencia la improvisación, registró en sus notas una señal roja de honestidad técnica.',
        whyItWorksOrFails:
          'Inventar experiencia en una entrevista técnica suele detectarse en segundos y genera desconfianza inmediata. En ingeniería, admitir lo que no dominas aún es mucho mejor valorado que fingir.',
        frameworkName: 'Honestidad Técnica + Método STAR',
        frameworkNote:
          'Nunca finjas experiencia en producción; demuestra criterio real, transparencia y capacidad de transferir fundamentos.',
      },
      {
        id: '6-4-b-passive',
        tone: 'passive',
        replyText:
          'La verdad no sé casi nada de Redis, solo vi un video una vez y seguramente no cumplo con lo que buscan para esa parte.',
        deltas: { trust: 1, project: -3, wellbeing: -6 },
        oneHourLater:
          'Valeria apreció tu sinceridad, pero se quedó sin señales de cómo razonas frente a problemas de caché o qué tan rápido aprendes herramientas nuevas en la práctica.',
        whyItWorksOrFails:
          'Ser honesto es positivo, pero descartarte a ti mismo cierra la puerta antes de mostrar tus bases. Puedes reconocer la brecha y explicar cómo razonas el problema desde tu experiencia real.',
        frameworkName: 'Método STAR + Mentalidad de Aprendizaje',
        frameworkNote:
          'Reconoce el límite de tu experiencia sin subestimarte y conecta el concepto con problemas reales que sí has resuelto.',
      },
      {
        id: '6-4-b-assertive',
        tone: 'assertive',
        replyText:
          'Para ser transparente, con Redis solo he hecho pruebas locales en tutoriales, no en producción. Sin embargo, sí he trabajado con caché en memoria y consultas SQL frecuentes: en un proyecto reciente reduje carga definiendo tiempos de expiración (TTL) e invalidando claves al actualizar registros (patrón cache-aside). Si me incorporo al equipo, partiría revisando sus políticas de TTL y métricas de aciertos en Redis para adaptarme rápido.',
        deltas: { trust: 7, project: 6, wellbeing: 7 },
        oneHourLater:
          'Valeria sonrió y anotó: "Excelente transparencia y fundamentos claros de caché". Te explicó cómo configuran ellos Redis y avanzaste a la siguiente etapa del proceso con confianza.',
        whyItWorksOrFails:
          'Combinar honestidad directa con evidencia concreta (estructura STAR) y un plan realista de aprendizaje demuestra madurez técnica, confiabilidad y dominio de los fundamentos.',
        frameworkName: 'Método STAR + Honestidad Técnica',
        frameworkNote:
          'Situación, Tarea, Acción y Resultado con transparencia: los equipos buscan personas confiables que entiendan los fundamentos y aprendan con rigor.',
      },
    ],
  },
];

export const WORKPLACE_SIM_STORAGE_KEY = 'korabase_workplace_sim_v1';

export const WORKPLACE_SIM_NOTICE =
  'Aviso informativo: este simulador es una práctica educativa sobre comunicación, acuerdos y hábitos sostenibles en equipos de software; no constituye asesoría psicológica ni legal.';
