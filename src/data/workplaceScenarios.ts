export type WorkplaceEndingKind = 'solid' | 'debt' | 'crisis';

export interface MetricDeltas {
  trust: number;
  project: number;
  wellbeing: number;
}

export interface WorkplaceNodeOption {
  id: string;
  /** Short realistic strategy tag shown AFTER choosing (never before) */
  tradeoffTag: string;
  replyText: string;
  deltas: MetricDeltas;
  consequenceNote: string;
  nextNodeId: string;
}

export interface WorkplaceDecisionNode {
  id: string;
  turn: 1 | 2 | 3;
  timestamp: string;
  senderName: string;
  senderInitials: string;
  senderRole: string;
  situationUpdate: string;
  incomingMessage: string;
  options: WorkplaceNodeOption[];
}

export interface WorkplaceEndingNode {
  id: string;
  kind: WorkplaceEndingKind;
  title: string;
  summary: string;
  whyItHappened: string;
  frameworkName: string;
  frameworkNote: string;
  frameworkUrl?: string;
}

export interface WorkplaceBranchingScenario {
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
  startNodeId: string;
  nodes: Record<string, WorkplaceDecisionNode>;
  endings: Record<string, WorkplaceEndingNode>;
}

export const WORKPLACE_SIM_STORAGE_KEY = 'korabase_workplace_sim_tree_v2';

export const WORKPLACE_SIM_NOTICE =
  'Simulador de árboles de decisión laborales (100% offline). Cada decisión modifica la situación real del siguiente turno y el desenlace final. No existen respuestas mágicas: evalúa el costo técnico, humano y de negocio.';

/**
 * 4 branching workplace scenarios × (7 decision nodes across 3 turns + 3 distinct endings)
 * = 28 decision nodes + 12 distinct endings (40 nodes total).
 */
export const WORKPLACE_SCENARIOS: WorkplaceBranchingScenario[] = [
  // =========================================================================
  // ESCENARIO 1 (6.1): Cliente exige "solo un botón" para mañana antes de junta
  // =========================================================================
  {
    id: 'esc-6-1-export-excel',
    number: 1,
    moduleCode: '6.1',
    moduleId: 'etapa-6-comunicacion-feedback',
    moduleTitle: 'Comunicación Técnica y Feedback sin Ego',
    shortTitle: 'Exportación urgente antes de la junta',
    channel: '#cliente-operaciones',
    channelTopic: 'Portal de Facturación · Seguimiento de entregas',
    startNodeId: 'n1',
    nodes: {
      n1: {
        id: 'n1',
        turn: 1,
        timestamp: '10:15 AM',
        senderName: 'Laura Méndez',
        senderInitials: 'LM',
        senderRole: 'Directora de Operaciones (Cliente)',
        situationUpdate:
          'Estimaste 3 días para exportar 12 meses de facturas a Excel porque la consulta actual sin índice podría saturar la BD. Laura necesita datos para la junta de mañana.',
        incomingMessage:
          'Vi la estimación de 3 días para el botón de exportar a Excel y sinceramente no entiendo. Es un botón sobre una tabla que ya existe. Necesito presentarlo mañana a las 9:00 AM.',
        options: [
          {
            id: 's1-n1-negotiate',
            tradeoffTag: 'Alcance incremental + transparencia',
            replyText:
              'El botón en pantalla es rápido, pero consultar 12 meses al vuelo puede frenar los cobros del portal. Para mañana a las 9:00 podemos habilitar la exportación del mes actual (segura y rápida) y el jueves entregar el historial anual en segundo plano. ¿Te sirve ese plan?',
            deltas: { trust: 7, project: 6, wellbeing: 4 },
            consequenceNote:
              'Laura valora la opción concreta, pero pregunta si dirección aceptará ver solo 1 mes en la junta.',
            nextNodeId: 'n2-scope',
          },
          {
            id: 's1-n1-quickhack',
            tradeoffTag: 'Entrega rápida asumiendo deuda técnica',
            replyText:
              'Entiendo la presión de la junta. Podemos conectar la exportación directa hoy mismo para que mañana tengas el archivo anual, y la próxima semana optimizamos la consulta con calma.',
            deltas: { trust: 3, project: -7, wellbeing: -5 },
            consequenceNote:
              'Laura queda encantada a corto plazo, pero esa misma tarde QA detecta lentitud severa al probar con 80,000 filas.',
            nextNodeId: 'n2-hack',
          },
          {
            id: 's1-n1-escalate',
            tradeoffTag: 'Escalamiento formal sin alternativa',
            replyText:
              'Por arquitectura no podemos exponer una consulta de 12 meses sin índices ni colas asíncronas. Voy a copiar a tu gerente de cuenta para mover la fecha oficial al jueves.',
            deltas: { trust: -7, project: 2, wellbeing: -3 },
            consequenceNote:
              'Laura percibe bloqueo burocrático y escala el hilo al VP comercial antes de escuchar alternativas.',
            nextNodeId: 'n2-escalate',
          },
        ],
      },
      'n2-scope': {
        id: 'n2-scope',
        turn: 2,
        timestamp: '11:05 AM',
        senderName: 'Laura Méndez',
        senderInitials: 'LM',
        senderRole: 'Directora de Operaciones (Cliente)',
        situationUpdate:
          'Laura aceptó evaluar la entrega por fases, pero Dirección Financiera pide al menos el trimestre completo para comparar tendencias.',
        incomingMessage:
          'Hablé con Finanzas: con 1 mes no les alcanza para la gráfica comparativa. Si no podemos tener el año completo mañana, ¿podemos al menos sacar el último trimestre (3 meses)?',
        options: [
          {
            id: 's1-n2s-csv',
            tradeoffTag: 'Consulta acotada + límite seguro',
            replyText:
              'Sí: acotando el rango a 90 días y generando un CSV paginado con límite de 10,000 filas no afectamos el portal. Lo dejamos listo hoy a las 5:00 PM para que lo valides antes de tu junta.',
            deltas: { trust: 6, project: 7, wellbeing: 3 },
            consequenceNote:
              'Laura aprueba el plan y agenda 15 minutos a las 5:00 PM para validar el archivo real.',
            nextNodeId: 'n3-verify',
          },
          {
            id: 's1-n2s-allnight',
            tradeoffTag: 'Ceder bajo presión sin red de seguridad',
            replyText:
              'Está bien, si Finanzas lo exige, me quedo hoy hasta tarde e intento sacar el año completo directo desde la base de producción.',
            deltas: { trust: 1, project: -6, wellbeing: -10 },
            consequenceNote:
              'Trabajas hasta la medianoche sin revisión de código y despliegas con fatiga.',
            nextNodeId: 'n3-fatigue',
          },
        ],
      },
      'n2-hack': {
        id: 'n2-hack',
        turn: 2,
        timestamp: '04:20 PM',
        senderName: 'Diego Salas',
        senderInitials: 'DS',
        senderRole: 'QA Engineer',
        situationUpdate:
          'Implementaste la consulta directa. Al probarla en staging con un clon de producción, la petición tarda 38 segundos y dispara la CPU de la BD al 94%.',
        incomingMessage:
          'Alerta en staging: el botón nuevo tarda 38s y bloqueó 3 pagos simulados. Si subimos esto así a producción mañana a las 9:00 AM, el portal se va a congelar justo durante la junta.',
        options: [
          {
            id: 's1-n2h-pivot',
            tradeoffTag: 'Frenar a tiempo y ofrecer CSV offline',
            replyText:
              'Buen hallazgo, Diego. No subimos código que tumbe cobros. Voy a avisarle ya a Laura con el dato de 38s y ofrecerle generarle hoy un CSV desde la réplica de lectura para su junta, mientras terminamos el botón seguro el jueves.',
            deltas: { trust: 2, project: 5, wellbeing: 2 },
            consequenceNote:
              'Laura se incomoda por el cambio de plan, pero agradece no quedar mal con el portal caído en plena junta.',
            nextNodeId: 'n3-verify',
          },
          {
            id: 's1-n2h-ship',
            tradeoffTag: 'Desplegar con timeout extendido y cruzar dedos',
            replyText:
              'Subámoslo aumentando el timeout del servidor a 60 segundos y pidámosle a Laura que solo presione el botón una vez antes de la junta.',
            deltas: { trust: -4, project: -10, wellbeing: -6 },
            consequenceNote:
              'Al día siguiente 4 analistas presionan el botón al mismo tiempo antes de la junta.',
            nextNodeId: 'n3-outage',
          },
        ],
      },
      'n2-escalate': {
        id: 'n2-escalate',
        turn: 2,
        timestamp: '12:30 PM',
        senderName: 'Carlos Rivas',
        senderInitials: 'CR',
        senderRole: 'VP Comercial',
        situationUpdate:
          'Tu mensaje formal escaló a Dirección Comercial. Ahora tienes a Ventas y Operaciones esperando una salida constructiva en el mismo canal.',
        incomingMessage:
          'Equipo, esta cuenta renueva contrato el próximo mes. No puedo decirle al cliente "por arquitectura no se puede". ¿Qué alternativa real tenemos para mañana sin poner en riesgo el sistema?',
        options: [
          {
            id: 's1-n2e-repair',
            tradeoffTag: 'Reencuadrar con opciones claras y métricas',
            replyText:
              'Tienes razón, Carlos: debí proponer opciones desde el primer mensaje. Tenemos dos salidas seguras para mañana: (A) entregar hoy un CSV del último trimestre desde la réplica sin tocar producción, o (B) activar el botón limitado a 90 días. El historial anual automático queda el jueves.',
            deltas: { trust: 5, project: 5, wellbeing: 2 },
            consequenceNote:
              'Carlos y Laura aceptan la opción A para la junta y piden fecha firme para el jueves.',
            nextNodeId: 'n3-verify',
          },
          {
            id: 's1-n2e-defend',
            tradeoffTag: 'Insistir en rigidez del contrato',
            replyText:
              'El alcance de este sprint no incluía exportaciones masivas. Si Ventas prometió fechas sin consultarnos, no podemos asumir la responsabilidad de una caída.',
            deltas: { trust: -9, project: -4, wellbeing: -5 },
            consequenceNote:
              'La reunión se vuelve un cruce de culpas entre Ingeniería y Ventas sin resolver el pedido del cliente.',
            nextNodeId: 'n3-outage',
          },
        ],
      },
      'n3-verify': {
        id: 'n3-verify',
        turn: 3,
        timestamp: '05:10 PM',
        senderName: 'Laura Méndez',
        senderInitials: 'LM',
        senderRole: 'Directora de Operaciones (Cliente)',
        situationUpdate:
          'La alternativa segura está lista para validación. Falta cerrar el acuerdo para que la solución temporal no se quede olvidada como deuda permanente.',
        incomingMessage:
          'Acabo de abrir el archivo trimestral y los números cuadran perfecto para la junta de mañana. ¡Gracias! ¿Cómo nos aseguramos de que la versión anual salga el jueves sin sorpresas?',
        options: [
          {
            id: 's1-n3v-solid',
            tradeoffTag: 'Acuerdo escrito + tarea de índice y cola',
            replyText:
              'Dejo registrado en el ticket el entregable del jueves (índice en fecha + exportación asíncrona con aviso por correo) y te paso avance mañana a las 3:00 PM tras probarlo con volumen real.',
            deltas: { trust: 6, project: 6, wellbeing: 4 },
            consequenceNote:
              'Queda trazabilidad clara, el portal sigue estable y el cliente confía en tus estimaciones futuras.',
            nextNodeId: 'end-solid',
          },
          {
            id: 's1-n3v-verbal',
            tradeoffTag: 'Cerrar verbalmente sin ticket de seguimiento',
            replyText:
              'Perfecto, yo lo tengo en mente y te aviso por chat cuando esté listo el jueves.',
            deltas: { trust: 0, project: -4, wellbeing: -2 },
            consequenceNote:
              'Sin ticket ni criterio de aceptación escrito, el jueves entran otras urgencias y la versión anual se posterga 2 semanas.',
            nextNodeId: 'end-debt',
          },
        ],
      },
      'n3-fatigue': {
        id: 'n3-fatigue',
        turn: 3,
        timestamp: '08:40 AM (Día siguiente)',
        senderName: 'Diego Salas',
        senderInitials: 'DS',
        senderRole: 'QA Engineer',
        situationUpdate:
          'Tras desvelarte, el botón anual funciona, pero solo probaste con una cuenta pequeña. A 20 minutos de la junta, una consulta de prueba tarda 14 segundos.',
        incomingMessage:
          'Oye, vi tu deploy de la madrugada. Funciona, pero sin paginación ni caché va en 14s y no tiene tests. ¿Lo dejamos así o avisamos que es beta limitada?',
        options: [
          {
            id: 's1-n3f-guard',
            tradeoffTag: 'Transparentar límite y agendar refactor',
            replyText:
              'Avísale a Laura que está en beta para un solo usuario a la vez hoy, y abramos un ticket prioritario de deuda técnica para migrarlo a cola asíncrona este mismo sprint.',
            deltas: { trust: 1, project: -2, wellbeing: -3 },
            consequenceNote:
              'Salvan la junta por los pelos, pero el equipo arrastra fatiga y deuda técnica que consumirán el siguiente sprint.',
            nextNodeId: 'end-debt',
          },
          {
            id: 's1-n3f-hide',
            tradeoffTag: 'Ocultar el riesgo y esperar que nadie note los 14s',
            replyText:
              'No digas nada todavía, 14 segundos no es tan grave. Si nadie se queja en la junta ya lo damos por cerrado.',
            deltas: { trust: -7, project: -8, wellbeing: -6 },
            consequenceNote:
              'Tres directivos ejecutan la exportación simultáneamente en la junta y provocan timeouts 504 en cobros.',
            nextNodeId: 'end-crisis',
          },
        ],
      },
      'n3-outage': {
        id: 'n3-outage',
        turn: 3,
        timestamp: '09:05 AM (Día siguiente)',
        senderName: 'Carlos Rivas',
        senderInitials: 'CR',
        senderRole: 'VP Comercial',
        situationUpdate:
          'El conflicto escaló o el portal falló justo antes de la junta. Ahora hay presión ejecutiva inmediata.',
        incomingMessage:
          'Laura está en la junta sin datos y furiosa. Me pide una explicación formal hoy mismo y evalúa pausar la renovación. ¿Qué le respondemos ahora?',
        options: [
          {
            id: 's1-n3o-own',
            tradeoffTag: 'Asumir impacto con plan verificable',
            replyText:
              'Asumimos la falla en comunicación/entrega. En 20 minutos le enviamos el CSV validado desde réplica y hoy mismo compartimos un plan fechado con pruebas de carga para el botón anual.',
            deltas: { trust: 2, project: -2, wellbeing: -4 },
            consequenceNote:
              'Logran contener la cancelación, pero la relación queda resentida y bajo auditoría semanal.',
            nextNodeId: 'end-debt',
          },
          {
            id: 's1-n3o-blame',
            tradeoffTag: 'Deslindar responsabilidad en otro equipo',
            replyText:
              'Nosotros advertimos desde ayer que en 24 horas no era viable. El problema fue no respetar el tiempo técnico estimado.',
            deltas: { trust: -10, project: -6, wellbeing: -5 },
            consequenceNote:
              'La cuenta entra en riesgo crítico de cancelación y Dirección pide intervención de gerencia.',
            nextNodeId: 'end-crisis',
          },
        ],
      },
    },
    endings: {
      'end-solid': {
        id: 'end-solid',
        kind: 'solid',
        title: 'Resolución sólida · Confianza y sistema intactos',
        summary:
          'Tradujiste el riesgo técnico a impacto de negocio, entregaste una alternativa segura a tiempo para la junta y dejaste un plan verificable para la solución definitiva.',
        whyItHappened:
          'Combinaste transparencia técnica con opciones accionables y cerraste acuerdos por escrito. Ni sacrificaste producción ni te quemaste con horas extra evitables.',
        frameworkName: 'Comunicación Técnica hacia Negocio',
        frameworkNote:
          'Cuando digas "no se puede en ese plazo", acompáñalo siempre del impacto real en el cliente y 1–2 opciones viables.',
      },
      'end-debt': {
        id: 'end-debt',
        kind: 'debt',
        title: 'Resolución con deuda · Se salvó el día, pero con costo oculto',
        summary:
          'El cliente obtuvo datos para la junta, pero el camino elegido dejó deuda técnica, desgaste del equipo o acuerdos informales que volverán a cobrarse pronto.',
        whyItHappened:
          'Aceptar compromisos sin validar volumen real o cerrar acuerdos sin ticket escrito resuelve la urgencia de hoy a costa de la estabilidad de mañana.',
        frameworkName: 'Gestión de Deuda Técnica y Alcance',
        frameworkNote:
          'Toda solución temporal necesita una fecha y ticket explícito de retiro; de lo contrario se convierte en incidente recurrente.',
      },
      'end-crisis': {
        id: 'end-crisis',
        kind: 'crisis',
        title: 'Escalamiento / Crisis · Impacto comercial y operativo',
        summary:
          'La falta de alternativas viables o el despliegue sin pruebas de carga derivó en una caída en vivo o en una ruptura directa de confianza con la cuenta.',
        whyItHappened:
          'Ocultar riesgos técnicos o responder a la defensiva sin ofrecer soluciones convierte un problema de ingeniería en una crisis de negocio.',
        frameworkName: 'Postmortem y Gestión de Riesgos',
        frameworkNote:
          'Nunca subas una consulta no probada contra producción bajo presión: siempre protege la disponibilidad primero y comunica con datos.',
      },
    },
  },

  // =========================================================================
  // ESCENARIO 2 (6.2): Desacuerdo técnico en arquitectura (Microservicios vs Monolito)
  // =========================================================================
  {
    id: 'esc-6-2-arquitectura-equipo',
    number: 2,
    moduleCode: '6.2',
    moduleId: 'etapa-6-relaciones-equipo',
    moduleTitle: 'Relaciones Humanas y Trabajo en Equipo',
    shortTitle: 'Choque de arquitectura en el equipo',
    channel: '#arquitectura-core',
    channelTopic: 'Decisiones técnicas · Equipo de 4 desarrolladores',
    startNodeId: 'n1',
    nodes: {
      n1: {
        id: 'n1',
        turn: 1,
        timestamp: '02:00 PM',
        senderName: 'Sofía Pardo',
        senderInitials: 'SP',
        senderRole: 'Senior Frontend / Full-Stack',
        situationUpdate:
          'Son solo 4 devs con 6 semanas para lanzar la v1. Sofía propone dividir el backend en 5 microservicios con Kafka desde el día 1. Tú ves que un monolito modular en 1 repo reduce drásticamente el riesgo operativo.',
        incomingMessage:
          'Para no repetir errores del sistema viejo, propongo arrancar directamente con 5 microservicios + Kafka. Si hacemos un monolito vamos a terminar con código espagueti otra vez.',
        options: [
          {
            id: 's2-n1-rfc',
            tradeoffTag: 'Debate basado en criterios medibles (ADR)',
            replyText:
              'Coincido en evitar el espagueti del sistema viejo. Antes de decidir topología, comparemos ambas opciones en un ADR de 1 página evaluando: tiempo al MVP (6 semanas), costo de operación para 4 devs y facilidad para extraer módulos después.',
            deltas: { trust: 6, project: 6, wellbeing: 4 },
            consequenceNote:
              'Sofía acepta escribir los trade-offs contigo y el resto del equipo se suma con datos reales en lugar de opiniones.',
            nextNodeId: 'n2-adr',
          },
          {
            id: 's2-n1-concede',
            tradeoffTag: 'Ceder para evitar conflicto en el equipo',
            replyText:
              'Si crees que microservicios nos va a ahorrar problemas a futuro, dale, probemos con los 5 servicios y vemos cómo nos organizamos.',
            deltas: { trust: 2, project: -7, wellbeing: -4 },
            consequenceNote:
              'En la semana 2 el equipo lleva 9 días configurando Docker, colas y autenticación distribuida sin una sola pantalla lista.',
            nextNodeId: 'n2-stuck',
          },
          {
            id: 's2-n1-veto',
            tradeoffTag: 'Descartar la propuesta en público sin explorar su miedo',
            replyText:
              '5 microservicios para 4 personas es sobreingeniería pura. No tiene sentido discutir eso con un plazo de 6 semanas; hagamos monolito y punto.',
            deltas: { trust: -8, project: 1, wellbeing: -3 },
            consequenceNote:
              'Sofía guarda silencio el resto de la junta y empieza a trabajar desconectada del diseño del backend.',
            nextNodeId: 'n2-tension',
          },
        ],
      },
      'n2-adr': {
        id: 'n2-adr',
        turn: 2,
        timestamp: '03:30 PM',
        senderName: 'Sofía Pardo',
        senderInitials: 'SP',
        senderRole: 'Senior Frontend / Full-Stack',
        situationUpdate:
          'En el ADR queda claro que operar Kafka + 5 deploys consume ~3 semanas de infraestructura, pero la preocupación real de Sofía es que los módulos vuelvan a acoplarse.',
        incomingMessage:
          'Viendo los números del ADR, entiendo que 5 servicios nos comen medio plazo. Mi miedo real es que en un monolito cualquiera importe tablas de otro módulo y en 3 meses sea imposible escalar.',
        options: [
          {
            id: 's2-n2a-modular',
            tradeoffTag: 'Monolito modular con fronteras verificadas en CI',
            replyText:
              'Atacamos exactamente ese miedo: usamos un Monolito Modular con carpetas aisladas por dominio, reglas de linter en CI que bloquean imports cruzados y esquemas separados. Si un módulo crece, lo extraemos limpio después.',
            deltas: { trust: 7, project: 7, wellbeing: 4 },
            consequenceNote:
              'Sofía apoya la propuesta y se ofrece a configurar las reglas de fronteras entre módulos en el CI.',
            nextNodeId: 'n3-align',
          },
          {
            id: 's2-n2a-hybrid',
            tradeoffTag: 'Compromiso intermedio: 2 servicios + cola simple',
            replyText:
              'Partamos la diferencia: dejamos el núcleo en monolito y separamos solo notificaciones en un segundo servicio con cola para ir practicando arquitectura distribuida.',
            deltas: { trust: 3, project: -2, wellbeing: -1 },
            consequenceNote:
              'El acuerdo reduce fricción, aunque mantener 2 pipelines y contratos desde el día 1 agrega algo de fricción en el MVP.',
            nextNodeId: 'n3-hybrid',
          },
        ],
      },
      'n2-stuck': {
        id: 'n2-stuck',
        turn: 2,
        timestamp: 'Semana 2 · Jueves',
        senderName: 'Andrés Gil',
        senderInitials: 'AG',
        senderRole: 'Product Manager',
        situationUpdate:
          'Llevan 2 semanas peleando con red interna, eventos duplicados y CI de 5 repositorios. No hay demo funcional para stakeholders.',
        incomingMessage:
          'Chicos, mañana es la revisión de mitad de proyecto y todavía no podemos crear ni un pedido de punta a punta. ¿Qué está pasando con la arquitectura?',
        options: [
          {
            id: 's2-n2s-consolidate',
            tradeoffTag: 'Reconocer desvío y consolidar a tiempo',
            replyText:
              'Subestimamos el costo operativo de 5 servicios para 4 devs. Propongo congelar hoy la separación, consolidar los 3 módulos principales en un solo servicio desplegable para la v1 y recuperar el calendario.',
            deltas: { trust: 2, project: 4, wellbeing: 1 },
            consequenceNote:
              'Requiere 3 días de retrabajo doloroso, pero evita perder la fecha de lanzamiento completa.',
            nextNodeId: 'n3-hybrid',
          },
          {
            id: 's2-n2s-double',
            tradeoffTag: 'Seguir empujando microservicios con horas extra',
            replyText:
              'Ya invertimos 2 semanas en la infraestructura, no podemos tirarla. Trabajemos el fin de semana para terminar de conectar Kafka.',
            deltas: { trust: -5, project: -8, wellbeing: -10 },
            consequenceNote:
              'El equipo termina agotado y en la semana 4 un fallo de mensajería deja pedidos perdidos.',
            nextNodeId: 'n3-breakdown',
          },
        ],
      },
      'n2-tension': {
        id: 'n2-tension',
        turn: 2,
        timestamp: 'Día siguiente · 10:00 AM',
        senderName: 'Andrés Gil',
        senderInitials: 'AG',
        senderRole: 'Product Manager',
        situationUpdate:
          'Tras tu veto seco, Sofía dejó de participar en revisiones de backend y propuso en privado dividir el equipo en dos frentes separados.',
        incomingMessage:
          'Noto mucha tensión entre tú y Sofía desde ayer. En la daily nadie opinó sobre el diseño de datos. ¿Podemos destrabar esto antes de que afecte el sprint?',
        options: [
          {
            id: 's2-n2t-repair',
            tradeoffTag: 'Conversación 1:1 reconociendo tono + co-diseño',
            replyText:
              'Sí, mi tono ayer cerró el diálogo en vez de escuchar su preocupación por el acoplamiento. Hoy hablo 15 min con Sofía para armar juntos las reglas de modularidad del monolito en un ADR.',
            deltas: { trust: 5, project: 4, wellbeing: 3 },
            consequenceNote:
              'La conversación 1:1 baja la tensión y recuperan colaboración antes de escribir el núcleo.',
            nextNodeId: 'n3-align',
          },
          {
            id: 's2-n2t-ignore',
            tradeoffTag: 'Ignorar fricción y dividir tareas en silos',
            replyText:
              'No hace falta hacer drama: que Sofía lleve solo pantallas y yo cierro toda la arquitectura backend por mi lado para ir más rápido.',
            deltas: { trust: -8, project: -5, wellbeing: -5 },
            consequenceNote:
              'Frontend y backend construyen contratos incompatibles y el equipo se fractura.',
            nextNodeId: 'n3-breakdown',
          },
        ],
      },
      'n3-align': {
        id: 'n3-align',
        turn: 3,
        timestamp: 'Semana 1 · Viernes',
        senderName: 'Sofía Pardo',
        senderInitials: 'SP',
        senderRole: 'Senior Frontend / Full-Stack',
        situationUpdate:
          'El ADR del Monolito Modular está listo y el equipo alineado. Falta definir cómo se revisará la decisión cuando el tráfico crezca.',
        incomingMessage:
          'Me gusta cómo quedó el diseño modular. ¿Dejamos documentado cuándo sí valdría la pena extraer un servicio aparte para no reabrir este debate cada mes?',
        options: [
          {
            id: 's2-n3a-solid',
            tradeoffTag: 'Umbrales objetivos de evolución en el ADR',
            replyText:
              'Excelente idea: añadimos al ADR 2 disparadores objetivos (ej. >500 req/s sostenidos en un módulo o equipos independientes >8 devs) para reevaluar extracción con métricas reales.',
            deltas: { trust: 6, project: 6, wellbeing: 4 },
            consequenceNote:
              'El equipo arranca el sprint con reglas claras, alta seguridad psicológica y entregas desde la semana 2.',
            nextNodeId: 'end-solid',
          },
          {
            id: 's2-n3a-skip',
            tradeoffTag: 'Dejar el acuerdo sin criterios futuros',
            replyText:
              'Ya estamos de acuerdo, mejor no perder tiempo documentando disparadores y pongámonos a programar de una vez.',
            deltas: { trust: 0, project: -2, wellbeing: 0 },
            consequenceNote:
              'Arrancan bien, aunque en 2 meses el debate vuelve a abrirse al entrar un nuevo desarrollador.',
            nextNodeId: 'end-debt',
          },
        ],
      },
      'n3-hybrid': {
        id: 'n3-hybrid',
        turn: 3,
        timestamp: 'Semana 4 · Miércoles',
        senderName: 'Andrés Gil',
        senderInitials: 'AG',
        senderRole: 'Product Manager',
        situationUpdate:
          'La v1 casi está lista, pero el retrabajo o el servicio extra dejó sin automatizar las pruebas de integración y el monitoreo básico.',
        incomingMessage:
          'Llegamos justos a la fecha. ¿Recortamos 1 función secundaria para dejar pruebas y monitoreo, o lanzamos con todo y monitoreamos a mano la primera semana?',
        options: [
          {
            id: 's2-n3h-trim',
            tradeoffTag: 'Priorizar confiabilidad sobre una función secundaria',
            replyText:
              'Movamos la función secundaria a la semana 7 y dejemos pruebas críticas + alertas básicas listas antes de salir a producción.',
            deltas: { trust: 3, project: 3, wellbeing: 2 },
            consequenceNote:
              'Salen a tiempo con un MVP estable, aunque con algo de deuda de infraestructura por simplificar.',
            nextNodeId: 'end-debt',
          },
          {
            id: 's2-n3h-manual',
            tradeoffTag: 'Lanzar sin alertas ni tests de integración',
            replyText:
              'Lancemos todas las funciones y nos turnamos para revisar los logs manualmente durante la primera semana.',
            deltas: { trust: -5, project: -8, wellbeing: -7 },
            consequenceNote:
              'Un fallo silencioso en producción pasa 14 horas sin detectarse.',
            nextNodeId: 'end-crisis',
          },
        ],
      },
      'n3-breakdown': {
        id: 'n3-breakdown',
        turn: 3,
        timestamp: 'Semana 5 · Lunes',
        senderName: 'Andrés Gil',
        senderInitials: 'AG',
        senderRole: 'Product Manager',
        situationUpdate:
          'El proyecto acumula retrasos graves y desalineación técnica entre frontend y backend a una semana del lanzamiento.',
        incomingMessage:
          'Dirección pregunta por qué llevamos 5 semanas y aún no hay flujo completo en staging. Necesito que el equipo presente un plan de rescate hoy.',
        options: [
          {
            id: 's2-n3b-reset',
            tradeoffTag: 'Transparentar retraso y recortar alcance al núcleo',
            replyText:
              'Reconozcamos el retraso hoy, recortemos el lanzamiento al flujo esencial y reunamos al equipo para integrar contratos en un solo tablero.',
            deltas: { trust: 1, project: -3, wellbeing: -2 },
            consequenceNote:
              'Logran salvar una versión reducida, pero con desgaste visible y pérdida de crédito frente a dirección.',
            nextNodeId: 'end-debt',
          },
          {
            id: 's2-n3b-crunch',
            tradeoffTag: 'Prometer fecha original con noches en vela',
            replyText:
              'Diles que llegamos igual el viernes; metemos doble turno toda la semana y arreglamos la integración sobre la marcha.',
            deltas: { trust: -8, project: -9, wellbeing: -10 },
            consequenceNote:
              'El lanzamiento del viernes falla con errores 500 masivos y Sofía solicita cambio de equipo.',
            nextNodeId: 'end-crisis',
          },
        ],
      },
    },
    endings: {
      'end-solid': {
        id: 'end-solid',
        kind: 'solid',
        title: 'Resolución sólida · Consenso técnico con datos (ADR)',
        summary:
          'Transformaste una discusión de opiniones en un ADR con criterios objetivos, resolviste el miedo legítimo al acoplamiento y el equipo entregó a tiempo.',
        whyItHappened:
          'Escuchar el problema detrás de la propuesta del colega y documentar fronteras y umbrales futuros crea alineación duradera sin ego.',
        frameworkName: 'Architecture Decision Records (ADR)',
        frameworkNote:
          'Los desacuerdos de arquitectura se resuelven mejor comparando restricciones reales (equipo, tiempo, tráfico) por escrito.',
      },
      'end-debt': {
        id: 'end-debt',
        kind: 'debt',
        title: 'Resolución con deuda · Entrega lograda con fricción acumulada',
        summary:
          'El producto logró salir, pero los desvíos iniciales o acuerdos incompletos costaron retrabajo, complejidad innecesaria o desgaste del equipo.',
        whyItHappened:
          'Ceder por evitar conversaciones incómodas o posponer criterios claros suele cobrar intereses altos a mitad del proyecto.',
        frameworkName: 'Seguridad Psicológica + Acuerdos Escritos',
        frameworkNote:
          'Disentir con respeto al inicio cuesta 30 minutos; corregir una arquitectura sobredimensionada en la semana 3 cuesta semanas.',
      },
      'end-crisis': {
        id: 'end-crisis',
        kind: 'crisis',
        title: 'Escalamiento / Crisis · Silos, retraso y burnout',
        summary:
          'La combinación de complejidad no controlada, trabajo en silos y crunch de última hora derivó en fallos en producción y quiebre del equipo.',
        whyItHappened:
          'Cuando el desacuerdo técnico se vuelve personal o se oculta el costo real de la complejidad, todo el equipo paga la factura al final.',
        frameworkName: 'Ingeniería Sostenible en Equipo',
        frameworkNote:
          'Ninguna arquitectura es buena si el equipo que debe operarla no puede entregar ni dormir tranquilo.',
      },
    },
  },

  // =========================================================================
  // ESCENARIO 3 (6.3): Bloqueo técnico de horas + presión antes del cierre
  // =========================================================================
  {
    id: 'esc-6-3-bloqueo-y-limites',
    number: 3,
    moduleCode: '6.3',
    moduleId: 'etapa-6-autogestion-bienestar',
    moduleTitle: 'Autogestión, Bloqueos y Bienestar Profesional',
    shortTitle: 'Bloqueo de 2 horas y pedido fuera de horario',
    channel: '#dev-backend',
    channelTopic: 'Integración de Pagos · Cierre de Sprint',
    startNodeId: 'n1',
    nodes: {
      n1: {
        id: 'n1',
        turn: 1,
        timestamp: '03:10 PM',
        senderName: 'Elena Vargas',
        senderInitials: 'EV',
        senderRole: 'Tech Lead',
        situationUpdate:
          'Llevas 90 minutos atascado con un error de firma HMAC en el webhook de pagos. Ya probaste 3 hipótesis sin éxito y el demo es mañana a las 11:00 AM.',
        incomingMessage:
          '¿Cómo vas con el webhook de pagos? Necesitamos cerrarlo para la demo de mañana. Avísame si todo sigue en verde.',
        options: [
          {
            id: 's3-n1-ask',
            tradeoffTag: 'Pedir ayuda con contexto mínimo reproducible',
            replyText:
              'Llevo 90 min bloqueado en la verificación HMAC: ya validé secreto, algoritmo SHA-256 y headers, pero el digest no coincide. Aquí va el payload de prueba y el error exacto; ¿tienes 10 min para verlo juntos?',
            deltas: { trust: 7, project: 7, wellbeing: 6 },
            consequenceNote:
              'Elena detecta en 5 minutos que Express estaba parseando el JSON antes de verificar el raw body.',
            nextNodeId: 'n2-unblocked',
          },
          {
            id: 's3-n1-hide',
            tradeoffTag: 'Ocultar bloqueo por miedo a parecer lento',
            replyText:
              'Todo bien, ya casi lo tengo, solo estoy afinando un detalle menor de los webhooks. Más tarde subo el PR.',
            deltas: { trust: -3, project: -6, wellbeing: -7 },
            consequenceNote:
              'A las 7:30 PM sigues atascado con el mismo bug y la demo es en 15 horas.',
            nextNodeId: 'n2-night',
          },
          {
            id: 's3-n1-vague',
            tradeoffTag: 'Pedir ayuda sin contexto ni hipótesis probadas',
            replyText:
              'La verdad no me funciona el webhook de pagos, me tira error todo el tiempo. ¿Lo puedes revisar tú cuando puedas?',
            deltas: { trust: -4, project: -2, wellbeing: -2 },
            consequenceNote:
              'Elena tiene que hacerte 5 preguntas seguidas para entender qué pasa y ambos pierden 45 minutos.',
            nextNodeId: 'n2-vague',
          },
        ],
      },
      'n2-unblocked': {
        id: 'n2-unblocked',
        turn: 2,
        timestamp: '05:45 PM',
        senderName: 'Elena Vargas',
        senderInitials: 'EV',
        senderRole: 'Tech Lead',
        situationUpdate:
          'El webhook ya pasa todos los tests con raw body. A 15 minutos de terminar tu jornada, Elena pregunta por una mejora extra no planificada.',
        incomingMessage:
          '¡Buenísimo que saliera rápido! Oye, ya que estás en ese archivo, ¿podrías agregar hoy en la noche el reintento automático con backoff para lucirnos en la demo?',
        options: [
          {
            id: 's3-n2u-boundary',
            tradeoffTag: 'Límite sano + foco en riesgo de la demo',
            replyText:
              'Prefiero no tocar el flujo que ya pasa tests hoy en la noche para no introducir regresiones antes de la demo. Lo dejo creado como ticket para mañana en la tarde y cerramos hoy con el PR limpio y probado.',
            deltas: { trust: 6, project: 6, wellbeing: 7 },
            consequenceNote:
              'Elena coincide en no arriesgar la demo y aprueba tu PR antes de las 6:00 PM.',
            nextNodeId: 'n3-demo-ready',
          },
          {
            id: 's3-n2u-overtime',
            tradeoffTag: 'Aceptar trabajo nocturno para impresionar',
            replyText:
              'Claro, me quedo un par de horas en la noche para meter el backoff y sorprender en la demo.',
            deltas: { trust: 1, project: -4, wellbeing: -9 },
            consequenceNote:
              'A las 10:30 PM metes un bucle de reintentos que duplica cargos en el entorno de pruebas.',
            nextNodeId: 'n3-regression',
          },
        ],
      },
      'n2-night': {
        id: 'n2-night',
        turn: 2,
        timestamp: '08:15 PM',
        senderName: 'Elena Vargas',
        senderInitials: 'EV',
        senderRole: 'Tech Lead',
        situationUpdate:
          'Llevas 6 horas peleando solo con el mismo error. Estás exhausto y el PR sigue sin existir.',
        incomingMessage:
          'No vi tu PR todavía y ya son más de las 8 PM. ¿Qué pasó? Necesito saber si el flujo de pagos entra o no en la demo de mañana.',
        options: [
          {
            id: 's3-n2n-honest',
            tradeoffTag: 'Sincerarte y enviar diagnóstico limpio para primera hora',
            replyText:
              'Debí avisar a las 3 PM: sigo bloqueado en la firma HMAC (aquí van logs, payload y lo que ya descarté). Descanso ahora para no romper nada y a las 8:30 AM lo destrabamos juntos antes de la demo.',
            deltas: { trust: 2, project: -1, wellbeing: 2 },
            consequenceNote:
              'Elena agradece la honestidad tardía y a las 8:30 AM encuentran el bug del raw body en 10 minutos.',
            nextNodeId: 'n3-tight-save',
          },
          {
            id: 's3-n2n-bypass',
            tradeoffTag: 'Desactivar validación de firma para pasar la demo',
            replyText:
              'Tranquila, voy a comentar temporalmente la validación de firma HMAC para que funcione en la demo y luego la arreglo.',
            deltas: { trust: -9, project: -10, wellbeing: -6 },
            consequenceNote:
              'Dejas un webhook de pagos sin autenticación listo para ser explotado si llega a producción.',
            nextNodeId: 'n3-security-fail',
          },
        ],
      },
      'n2-vague': {
        id: 'n2-vague',
        turn: 2,
        timestamp: '04:30 PM',
        senderName: 'Elena Vargas',
        senderInitials: 'EV',
        senderRole: 'Tech Lead',
        situationUpdate:
          'Elena te pidió aislar el error antes de conectarse porque está cerrando un incidente de producción.',
        incomingMessage:
          'No puedo adivinar sin ver el código ni el error. Pásame exactamente qué payload entra, qué hash esperas y qué probaste ya para poder ayudarte en 5 minutos.',
        options: [
          {
            id: 's3-n2v-structured',
            tradeoffTag: 'Aplicar protocolo de depuración y enviar reporte claro',
            replyText:
              'Tienes razón, perdón por el mensaje vago. Hice el aislamiento: el error es que `req.body` llega ya parseado como objeto en vez de Buffer crudo. ¿Confirmas si usamos `express.raw()` solo en esta ruta?',
            deltas: { trust: 5, project: 5, wellbeing: 4 },
            consequenceNote:
              'Al escribir la pregunta con orden, tú mismo descubriste la causa raíz (efecto patito de goma).',
            nextNodeId: 'n3-demo-ready',
          },
          {
            id: 's3-n2v-wait',
            tradeoffTag: 'Quedarte esperando sin avanzar más',
            replyText:
              'Ok, cuando termines tu incidente te comparto pantalla y lo vemos desde cero.',
            deltas: { trust: -5, project: -6, wellbeing: -4 },
            consequenceNote:
              'Elena se desocupa hasta las 7 PM y pierden toda la tarde bloqueados.',
            nextNodeId: 'n3-tight-save',
          },
        ],
      },
      'n3-demo-ready': {
        id: 'n3-demo-ready',
        turn: 3,
        timestamp: 'Día siguiente · 10:30 AM',
        senderName: 'Elena Vargas',
        senderInitials: 'EV',
        senderRole: 'Tech Lead',
        situationUpdate:
          'El PR está aprobado, probado y descansaste bien. A 30 minutos de la demo, quieres dejar prevenido este tipo de bloqueos para futuros ingresos.',
        incomingMessage:
          'Todo en verde en staging para la demo de las 11. ¡Gran trabajo cerrando esto limpio!',
        options: [
          {
            id: 's3-n3d-doc',
            tradeoffTag: 'Documentar el truco del raw body en el README',
            replyText:
              'Gracias Elena. Agrego una nota de 4 líneas en el README del módulo sobre `raw body` + HMAC para que nadie vuelva a perder 90 minutos en esto.',
            deltas: { trust: 5, project: 5, wellbeing: 3 },
            consequenceNote:
              'La demo sale impecable y tu nota ahorra horas a todo el equipo en futuros webhooks.',
            nextNodeId: 'end-solid',
          },
          {
            id: 's3-n3d-silent',
            tradeoffTag: 'Cerrar sin documentar el hallazgo',
            replyText:
              '¡Listo, nos vemos en la demo!',
            deltas: { trust: 1, project: 0, wellbeing: 1 },
            consequenceNote:
              'La demo sale bien, aunque un mes después otro compañero tropieza con el mismo bug de `raw body`.',
            nextNodeId: 'end-solid',
          },
        ],
      },
      'n3-tight-save': {
        id: 'n3-tight-save',
        turn: 3,
        timestamp: 'Día siguiente · 10:20 AM',
        senderName: 'Elena Vargas',
        senderInitials: 'EV',
        senderRole: 'Tech Lead',
        situationUpdate:
          'Lograron arreglar el bug justo antes de la demo, pero con prisa y sin escribir tests de regresión.',
        incomingMessage:
          'El flujo ya corre para la demo, pero quedó sin pruebas automatizadas por la carrera de esta mañana. ¿Cómo cerramos el día?',
        options: [
          {
            id: 's3-n3t-tests',
            tradeoffTag: 'Cerrar deuda de tests tras la demo y acordar regla de 30 min',
            replyText:
              'Terminando la demo escribo los 2 tests de firma válida/inválida y me comprometo a pedir ayuda con contexto a los 30–45 min de bloqueo la próxima vez.',
            deltas: { trust: 3, project: 2, wellbeing: 1 },
            consequenceNote:
              'Rescatan la entrega con aprendizaje real, aunque el estrés de la noche anterior dejó desgaste.',
            nextNodeId: 'end-debt',
          },
          {
            id: 's3-n3t-moveon',
            tradeoffTag: 'Pasar al siguiente ticket sin tests',
            replyText:
              'Como ya funcionó en la demo, paso de una vez al siguiente ticket para recuperar tiempo.',
            deltas: { trust: -4, project: -6, wellbeing: -4 },
            consequenceNote:
              'Dos semanas después un refactor rompe el webhook en producción sin que ningún test avise.',
            nextNodeId: 'end-crisis',
          },
        ],
      },
      'n3-regression': {
        id: 'n3-regression',
        turn: 3,
        timestamp: 'Día siguiente · 09:00 AM',
        senderName: 'Elena Vargas',
        senderInitials: 'EV',
        senderRole: 'Tech Lead',
        situationUpdate:
          'El cambio nocturno con cansancio introdujo cobros duplicados en staging a 2 horas de la demo.',
        incomingMessage:
          'El log de staging muestra pagos duplicados por el reintento que subiste anoche. ¿Revertimos ese commit ya?',
        options: [
          {
            id: 's3-n3r-revert',
            tradeoffTag: 'Revertir a la versión estable inmediatamente',
            replyText:
              'Sí, hago `git revert` ahora mismo para volver a la versión estable y presentamos el flujo limpio; el backoff lo hacemos con idempotencia y cabeza fresca mañana.',
            deltas: { trust: 2, project: 1, wellbeing: -2 },
            consequenceNote:
              'Salvan la demo, pero perdiste tu noche de descanso en código que hubo que revertir.',
            nextNodeId: 'end-debt',
          },
          {
            id: 's3-n3r-patch',
            tradeoffTag: 'Parchear en vivo sin dormir antes de la demo',
            replyText:
              'Dame 30 minutos y meto un `if` rápido para frenar los duplicados sin revertir.',
            deltas: { trust: -6, project: -8, wellbeing: -6 },
            consequenceNote:
              'El parche apresurado rompe la validación de estado justo en plena demo frente al cliente.',
            nextNodeId: 'end-crisis',
          },
        ],
      },
      'n3-security-fail': {
        id: 'n3-security-fail',
        turn: 3,
        timestamp: 'Día siguiente · 09:15 AM',
        senderName: 'Elena Vargas',
        senderInitials: 'EV',
        senderRole: 'Tech Lead',
        situationUpdate:
          'Al revisar el PR antes de la demo, Elena detecta la validación HMAC comentada.',
        incomingMessage:
          'Bloqueé el merge: nunca podemos desactivar autenticación de webhooks de pago ni siquiera para una demo. ¿Cómo procedemos?',
        options: [
          {
            id: 's3-n3s-fix',
            tradeoffTag: 'Retirar atajo inseguro y mostrar demo honesta de avance',
            replyText:
              'Tienes toda la razón, fue un mal atajo por pánico. Restauro la verificación HMAC y mostramos la prueba en local hasta dejarlo seguro.',
            deltas: { trust: -1, project: -2, wellbeing: -3 },
            consequenceNote:
              'Evitan una brecha de seguridad, pero la confianza tarda varios sprints en recuperarse.',
            nextNodeId: 'end-debt',
          },
          {
            id: 's3-n3s-argue',
            tradeoffTag: 'Insistir en mergear así solo para la demo',
            replyText:
              'Es solo en staging por 20 minutos, nadie va a atacar el webhook durante la demo.',
            deltas: { trust: -10, project: -10, wellbeing: -6 },
            consequenceNote:
              'Se suspende la demo del módulo y Seguridad abre revisión formal del repositorio.',
            nextNodeId: 'end-crisis',
          },
        ],
      },
    },
    endings: {
      'end-solid': {
        id: 'end-solid',
        kind: 'solid',
        title: 'Resolución sólida · Autogestión sana y entrega limpia',
        summary:
          'Pediste ayuda a tiempo con un reporte estructurado, protegiste la calidad frente a cambios nocturnos innecesarios y llegaste descansado a la demo.',
        whyItHappened:
          'El protocolo de 30–45 minutos con contexto reproducible acelera el aprendizaje y evita el desgaste silencioso.',
        frameworkName: 'Protocolo de Desbloqueo + Límites Sostenibles',
        frameworkNote:
          'Pedir ayuda bien preparada es señal de seniority, no de debilidad; trasnochar para añadir alcance no pedido suele crear bugs.',
      },
      'end-debt': {
        id: 'end-debt',
        kind: 'debt',
        title: 'Resolución con deuda · Desgaste evitable',
        summary:
          'La entrega se rescató a último minuto, pero ocultar bloqueos o aceptar horas extra innecesarias generó fatiga y código que hubo que rehacer.',
        whyItHappened:
          'El cansancio reduce la precisión técnica y convierte problemas de 10 minutos en noches enteras de retrabajo.',
        frameworkName: 'Prevención de Desgaste Laboral',
        frameworkNote:
          'Comunicar un bloqueo temprano siempre es más barato que rescatar un PR a medianoche.',
      },
      'end-crisis': {
        id: 'end-crisis',
        kind: 'crisis',
        title: 'Escalamiento / Crisis · Regresión o riesgo de seguridad',
        summary:
          'Los atajos bajo pánico (comentar seguridad, parchear sin dormir o saltarse tests) terminaron rompiendo la demo o abriendo riesgos graves.',
        whyItHappened:
          'Cuando el miedo a quedar mal supera al rigor técnico, el daño al proyecto y a la confianza es mucho mayor que avisar a tiempo.',
        frameworkName: 'Ética de Ingeniería y Seguridad',
        frameworkNote:
          'Nunca desactives controles de seguridad ni subas parches sin probar por presión de calendario.',
      },
    },
  },

  // =========================================================================
  // ESCENARIO 4 (6.4): Uso de IA con datos privados de clientes bajo presión
  // =========================================================================
  {
    id: 'esc-6-4-ia-privacidad',
    number: 4,
    moduleCode: '6.4',
    moduleId: 'etapa-6-etica-empleabilidad',
    moduleTitle: 'Ética, Negocio y Empleabilidad Real',
    shortTitle: 'IA con datos reales de clientes en un bug urgente',
    channel: '#soporte-n3',
    channelTopic: 'Incidencia en facturación · Datos personales (PII)',
    startNodeId: 'n1',
    nodes: {
      n1: {
        id: 'n1',
        turn: 1,
        timestamp: '01:20 PM',
        senderName: 'Mateo León',
        senderInitials: 'ML',
        senderRole: 'Compañero Backend',
        situationUpdate:
          'Un script de conciliación falló con un archivo CSV de 2,000 clientes (incluye nombres, correos y RFC/DNI reales). Mateo sugiere pegar un bloque del CSV y el código propietario en un chat público de IA para arreglarlo en 2 minutos.',
        incomingMessage:
          'Oye, si pegamos 50 filas del CSV real y la función de cobros en el chat de IA nos da el fix en 30 segundos y cerramos el ticket antes de comer. ¿Le damos?',
        options: [
          {
            id: 's4-n1-sanitize',
            tradeoffTag: 'Anonimizar datos y aislar caso mínimo',
            replyText:
              'Buena idea usar IA para acelerar, pero nunca con PII ni código confidencial. Armemos en 3 minutos un ejemplo sintético de 5 filas falsas que reproduzca el mismo error de formato y consultamos con eso.',
            deltas: { trust: 7, project: 6, wellbeing: 4 },
            consequenceNote:
              'Con 5 filas sintéticas reproducen el error de separador decimal sin exponer un solo dato real.',
            nextNodeId: 'n2-synthetic',
          },
          {
            id: 's4-n1-paste',
            tradeoffTag: 'Pegar solo "unas pocas filas reales" para ir rápido',
            replyText:
              'Para no perder tiempo, peguemos solo 10 filas reales quitando los apellidos y resolvamos esto rápido.',
            deltas: { trust: -6, project: -5, wellbeing: -3 },
            consequenceNote:
              'Las 10 filas aún contenían correos corporativos e IDs fiscales reales; el DLP corporativo dispara una alerta.',
            nextNodeId: 'n2-leak',
          },
          {
            id: 's4-n1-ban',
            tradeoffTag: 'Rechazar IA por completo y revisar 2,000 filas a mano',
            replyText:
              'Mejor ni toquemos herramientas de IA por seguridad; revisemos el CSV y el código línea por línea a mano aunque nos tome toda la tarde.',
            deltas: { trust: 1, project: -4, wellbeing: -5 },
            consequenceNote:
              'Cumplen privacidad, pero tardan 3 horas en detectar un carácter invisible BOM UTF-8 mientras clientes esperan sus facturas.',
            nextNodeId: 'n2-slow',
          },
        ],
      },
      'n2-synthetic': {
        id: 'n2-synthetic',
        turn: 2,
        timestamp: '01:35 PM',
        senderName: 'Mateo León',
        senderInitials: 'ML',
        senderRole: 'Compañero Backend',
        situationUpdate:
          'La IA sugirió un parche con regex sobre el ejemplo sintético. Parece funcionar en tus 5 filas de prueba, pero todavía no está verificado en casos borde.',
        incomingMessage:
          '¡El código que devolvió la IA pasó las 5 filas sintéticas! ¿Lo subimos directo a producción para desbloquear facturación ya?',
        options: [
          {
            id: 's4-n2s-verify',
            tradeoffTag: 'Revisar línea por línea + tests de casos borde antes de subir',
            replyText:
              'Antes de subirlo, leamos la regex completa y probemos 3 casos borde (acentos, montos en 0 y comas dentro de comillas) en local con tests unitarios. Toma 10 minutos y nos evita sorpresas.',
            deltas: { trust: 6, project: 7, wellbeing: 3 },
            consequenceNote:
              'Descubren que la regex generada truncaba montos con separador de miles; lo corrigen antes de producción.',
            nextNodeId: 'n3-clean',
          },
          {
            id: 's4-n2s-blind',
            tradeoffTag: 'Confiar ciegamente en el código generado por IA',
            replyText:
              'Si ya pasó las 5 filas, dale merge directo; la IA normalmente acierta estas regex.',
            deltas: { trust: -3, project: -7, wellbeing: -3 },
            consequenceNote:
              'Al correr en producción, 140 facturas con separador de miles salen con montos recortados.',
            nextNodeId: 'n3-bad-patch',
          },
        ],
      },
      'n2-leak': {
        id: 'n2-leak',
        turn: 2,
        timestamp: '02:05 PM',
        senderName: 'Valeria Montes',
        senderInitials: 'VM',
        senderRole: 'Líder de Seguridad (AppSec)',
        situationUpdate:
          'El monitor de red detectó envío de datos con formato de correos e identificadores fiscales a un servicio externo no autorizado.',
        incomingMessage:
          'Detectamos una carga de datos de clientes hacia un proveedor externo de IA desde el equipo de soporte N3. ¿Pueden confirmar qué se envió exactamente?',
        options: [
          {
            id: 's4-n2l-report',
            tradeoffTag: 'Transparencia inmediata para contención',
            replyText:
              'Sí, Valeria: por prisa pegamos 10 filas parciales con correos e IDs fiscales. Te envío el detalle exacto ya mismo para activar el protocolo de privacidad y no volver a usar datos reales fuera del entorno autorizado.',
            deltas: { trust: 2, project: -2, wellbeing: -3 },
            consequenceNote:
              'Seguridad contiene el incidente a tiempo y abre una acción correctiva de capacitación sin sanción mayor.',
            nextNodeId: 'n3-audit',
          },
          {
            id: 's4-n2l-deny',
            tradeoffTag: 'Minimizar u ocultar el incidente',
            replyText:
              'Solo eran datos de prueba que parecían reales, ya borramos el historial del chat, no hace falta abrir incidente.',
            deltas: { trust: -10, project: -8, wellbeing: -6 },
            consequenceNote:
              'Los logs de auditoría contradicen tu versión y el caso escala a Cumplimiento Legal y RRHH.',
            nextNodeId: 'n3-compliance',
          },
        ],
      },
      'n2-slow': {
        id: 'n2-slow',
        turn: 2,
        timestamp: '04:15 PM',
        senderName: 'Mateo León',
        senderInitials: 'ML',
        senderRole: 'Compañero Backend',
        situationUpdate:
          'Tras casi 3 horas revisando a mano, encuentran el carácter BOM UTF-8, pero facturación ya acumula 40 tickets de retraso.',
        incomingMessage:
          'Por fin encontramos el BOM UTF-8. Operaciones pregunta por qué tardamos 3 horas en un bug de parsing. ¿Cómo evitamos esto la próxima vez sin arriesgar privacidad?',
        options: [
          {
            id: 's4-n2sl-playbook',
            tradeoffTag: 'Crear script de anonimización + tests de regresión',
            replyText:
              'Dejemos un script de 20 líneas que anonimiza CSVs localmente y agreguemos un test unitario para archivos con BOM UTF-8. Así podremos depurar en minutos con total seguridad.',
            deltas: { trust: 4, project: 4, wellbeing: 2 },
            consequenceNote:
              'Cierran el incidente con retraso moderado, pero dejan herramientas seguras para futuras incidencias.',
            nextNodeId: 'n3-audit',
          },
          {
            id: 's4-n2sl-nothing',
            tradeoffTag: 'Dejarlo como caso aislado sin mejorar el flujo',
            replyText:
              'Ya quedó arreglado; es normal que estos bugs tomen varias horas cuando hay datos sensibles.',
            deltas: { trust: -2, project: -4, wellbeing: -3 },
            consequenceNote:
              'El equipo sigue sin guía clara de uso seguro de IA y la frustración con tiempos de respuesta crece.',
            nextNodeId: 'n3-bad-patch',
          },
        ],
      },
      'n3-clean': {
        id: 'n3-clean',
        turn: 3,
        timestamp: '02:00 PM',
        senderName: 'Valeria Montes',
        senderInitials: 'VM',
        senderRole: 'Líder de Seguridad (AppSec)',
        situationUpdate:
          'El fix pasó pruebas unitarias con casos borde y conciliación cerró en 40 minutos sin exponer PII.',
        incomingMessage:
          'Vi que resolvieron el bug de conciliación usando datos sintéticos y tests de casos borde. ¿Nos ayudan compartiendo esa guía breve con el resto de ingeniería?',
        options: [
          {
            id: 's4-n3c-share',
            tradeoffTag: 'Compartir guía práctica de IA segura y verificación',
            replyText:
              'Con gusto: documentamos la regla de 3 pasos (datos sintéticos → revisión línea por línea → tests de casos borde) en la wiki de ingeniería.',
            deltas: { trust: 6, project: 5, wellbeing: 3 },
            consequenceNote:
              'Tu práctica se adopta como estándar del equipo y eleva velocidad y seguridad a la vez.',
            nextNodeId: 'end-solid',
          },
          {
            id: 's4-n3c-keep',
            tradeoffTag: 'Cerrar ticket sin documentar',
            replyText:
              'Sí, en algún rato libre lo subo; por ahora cerramos el ticket de soporte.',
            deltas: { trust: 1, project: 1, wellbeing: 0 },
            consequenceNote:
              'Tu incidente se resolvió perfecto, aunque el aprendizaje queda solo entre tú y Mateo.',
            nextNodeId: 'end-solid',
          },
        ],
      },
      'n3-audit': {
        id: 'n3-audit',
        turn: 3,
        timestamp: '04:45 PM',
        senderName: 'Valeria Montes',
        senderInitials: 'VM',
        senderRole: 'Líder de Seguridad (AppSec)',
        situationUpdate:
          'El incidente fue contenido, pero dejó lecciones pendientes sobre velocidad segura y cumplimiento.',
        incomingMessage:
          'Gracias por responder con transparencia. ¿Qué barrera técnica vamos a poner para que no dependa solo de buena voluntad?',
        options: [
          {
            id: 's4-n3a-guardrail',
            tradeoffTag: 'Establecer checklist + script de anonimización',
            replyText:
              'Sumamos un script local de anonimización de fixtures y una regla de PR que exige tests propios para cualquier código asistido por IA.',
            deltas: { trust: 3, project: 3, wellbeing: 1 },
            consequenceNote:
              'El incidente se cierra con costo reputacional acotado y mejores controles para el futuro.',
            nextNodeId: 'end-debt',
          },
          {
            id: 's4-n3a-ignore',
            tradeoffTag: 'Prometer "tener más cuidado" sin cambiar proceso',
            replyText:
              'No hace falta crear procesos extra, ya sabemos que debemos tener más cuidado.',
            deltas: { trust: -5, project: -4, wellbeing: -2 },
            consequenceNote:
              'Sin controles reales, el mismo error se repite con otro desarrollador al mes siguiente.',
            nextNodeId: 'end-crisis',
          },
        ],
      },
      'n3-bad-patch': {
        id: 'n3-bad-patch',
        turn: 3,
        timestamp: '03:15 PM',
        senderName: 'Mateo León',
        senderInitials: 'ML',
        senderRole: 'Compañero Backend',
        situationUpdate:
          'El parche no verificado o el retraso prolongado generó 140 facturas incorrectas o bloqueadas en finanzas.',
        incomingMessage:
          'Finanzas reporta 140 facturas con montos truncados por la regex que subimos. ¿Revertimos y corremos reproceso verificado?',
        options: [
          {
            id: 's4-n3b-revert',
            tradeoffTag: 'Revertir, añadir tests de casos borde y reprocesar',
            replyText:
              'Revertimos ya, añadimos tests con comas y separadores de miles y corremos el reproceso auditado con Finanzas.',
            deltas: { trust: 1, project: -2, wellbeing: -3 },
            consequenceNote:
              'Corrigen las 140 facturas, pero el equipo pasa el resto del día en reprocesos y explicaciones.',
            nextNodeId: 'end-debt',
          },
          {
            id: 's4-n3b-quickfix',
            tradeoffTag: 'Pedir otra regex a la IA y subirla sin tests',
            replyText:
              'Le pido rápido otra regex a la IA y la desplegamos de inmediato para no revertir.',
            deltas: { trust: -8, project: -9, wellbeing: -5 },
            consequenceNote:
              'La segunda regex rompe formatos de fechas y obliga a detener facturación toda la tarde.',
            nextNodeId: 'end-crisis',
          },
        ],
      },
      'n3-compliance': {
        id: 'n3-compliance',
        turn: 3,
        timestamp: '03:30 PM',
        senderName: 'Valeria Montes',
        senderInitials: 'VM',
        senderRole: 'Líder de Seguridad (AppSec)',
        situationUpdate:
          'Ocultar el envío de PII agravó un error operativo en un incidente de cumplimiento.',
        incomingMessage:
          'Los logs confirman que salieron correos y claves fiscales reales. Cumplimiento Legal requiere un informe veraz hoy mismo.',
        options: [
          {
            id: 's4-n3co-correct',
            tradeoffTag: 'Rectificar de inmediato con datos completos',
            replyText:
              'Me equivoqué al minimizarlo. Aquí está el registro completo de las 10 filas y la hora exacta para que Legal evalúe notificación.',
            deltas: { trust: -2, project: -3, wellbeing: -4 },
            consequenceNote:
              'Evitan ocultamiento legal, pero el incidente queda registrado en auditoría.',
            nextNodeId: 'end-crisis',
          },
          {
            id: 's4-n3co-delay',
            tradeoffTag: 'Postergar el reporte hasta mañana',
            replyText:
              'Déjame revisarlo mañana con calma porque hoy estamos llenos de tickets.',
            deltas: { trust: -10, project: -8, wellbeing: -6 },
            consequenceNote:
              'Se revocan accesos preventivamente y el incidente escala al nivel más alto de la empresa.',
            nextNodeId: 'end-crisis',
          },
        ],
      },
    },
    endings: {
      'end-solid': {
        id: 'end-solid',
        kind: 'solid',
        title: 'Resolución sólida · IA responsable y verificada',
        summary:
          'Aprovechaste la velocidad de la IA sin exponer datos privados (PII) y validaste el código generado con pruebas de casos borde antes de pasar a producción.',
        whyItHappened:
          'Anonimizar entradas + exigir revisión humana y tests convierte la IA en un multiplicador seguro en lugar de un vector de riesgo.',
        frameworkName: 'ACM Code of Ethics & OWASP LLM/AppSec',
        frameworkNote:
          'Tú eres responsable de cada línea que mergeas, la hayas escrito a mano o con asistencia de IA.',
        frameworkUrl: 'https://www.acm.org/code-of-ethics',
      },
      'end-debt': {
        id: 'end-debt',
        kind: 'debt',
        title: 'Resolución con deuda · Contención tardía y reproceso',
        summary:
          'Lograste corregir el rumbo a tiempo, pero los atajos iniciales o la falta de pruebas obligaron a reprocesar facturas o abrir una auditoría correctiva.',
        whyItHappened:
          'Saltarse pruebas de casos borde o no tener fixtures anonimizados convierte arreglos de 15 minutos en horas de remediación.',
        frameworkName: 'Ingeniería Verificable',
        frameworkNote:
          'Un test de 5 líneas antes del merge ahorra horas de reproceso en producción.',
      },
      'end-crisis': {
        id: 'end-crisis',
        kind: 'crisis',
        title: 'Escalamiento / Crisis · Brecha de privacidad o caída operativa',
        summary:
          'Exponer datos reales de clientes, ocultar un incidente o subir código no verificado a producción derivó en una crisis legal u operativa.',
        whyItHappened:
          'En seguridad y privacidad, ocultar un error siempre es mucho más grave que el error original.',
        frameworkName: 'Gestión de Incidentes y Privacidad',
        frameworkNote:
          'Ante cualquier fuga de datos, reporta de inmediato con hechos exactos para contener el daño.',
      },
    },
  },
];
