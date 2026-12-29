import { LessonUnit, OpenReadingReference } from '../types/atlas';
import { buildLessonUnit } from './lessonFactory';

// ============================================================================
// 6.1 Comunicación Técnica y Feedback sin Ego (4 lecciones)
// ============================================================================
export const MODULE_6_1_OPEN_READINGS: {
  disclaimer: string;
  references: OpenReadingReference[];
} = {
  disclaimer:
    'Guía oficial de referencia sobre revisiones de código constructivas y comunicación técnica en equipos de software:',
  references: [
    {
      title: 'Google Engineering Practices — Code Review Guidelines',
      author: 'Google Engineering Practices',
      license: 'CC BY 3.0',
      url: 'https://google.github.io/eng-practices/review/',
      note: 'Estándar público sobre cómo dar y recibir feedback técnico claro, objetivo y centrado en el código.',
      type: 'Guía técnica',
    },
  ],
};

export const MODULE_6_1_LESSONS: LessonUnit[] = [
  buildLessonUnit({
    id: 'm61-l1-pedir-ayuda-ingeniero',
    order: 1,
    title: 'Cómo pedir ayuda como ingeniero',
    shortSummary:
      'Redacta consultas técnicas accionables con contexto, error exacto, qué intentaste y una captura o fragmento limpio.',
    durationMin: 12,
    analogyTitle:
      'Llevar al taller el síntoma exacto ("vibra al pasar de 80 km/h en tercera") en vez de decir "el coche falla"',
    everydayStory:
      'Cuando alguien escribe en el chat "hola, no me funciona el login, ¿me ayudas?", quien quiere ayudar debe hacer 5 preguntas antes de poder pensar en la causa. En cambio, un mensaje con: 1) qué buscabas lograr, 2) el error textual exacto, 3) qué 2 hipótesis ya probaste y 4) el fragmento mínimo reproducible permite recibir una solución precisa en minutos.',
    takeaway:
      'Pedir ayuda bien no demuestra debilidad: demuestra criterio de ingeniería y respeto por el tiempo del equipo.',
    diagramCaption:
      'Activa los 4 bloques de una pregunta técnica completa y compara la velocidad de respuesta.',
    controlLabel: 'Bloques incluidos en tu mensaje',
    controlMin: 1,
    controlMax: 4,
    controlDefault: 4,
    controlUnit: '/4 bloques',
    threshold: 4,
    thresholdDirection: 'atLeast',
    toggleLabel: 'Incluye error textual copiable (no foto borrosa)',
    toggleDefault: true,
    pseudoActionOk: 'Pregunta accionable: diagnóstico en 1 mensaje',
    pseudoActionWarn: 'Faltan datos: obliga a 4+ mensajes de ida y vuelta',
    pseudoVarName: 'bloquesPregunta',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Plantilla para pedir ayuda técnica en 1 solo mensaje',
      description:
        'Compara un mensaje ambiguo contra una consulta estructurada lista para copiar en Slack, Teams o Discord.',
      formatLabel: 'Consulta Técnica · Markdown',
      content: `❌ QUÉ EVITAR
"Hola! Estás libre? Me sale un error raro en el endpoint de pagos, ya probé varias cosas y nada sirve. [foto borrosa del monitor]"

✅ QUÉ DECIR (Plantilla 4 bloques)
Hola equipo, llevo 25 min bloqueado en el endpoint \`POST /api/orders\`:

1. **Qué busco lograr**: Crear una orden asociada al \`userId\` autenticado.
2. **Error exacto**: \`400 Bad Request — "column user_id violates not-null constraint"\` en \`orders.service.ts:42\`.
3. **Qué ya intenté**:
   - Verifiqué con \`console.log\` que \`req.user.id\` llega como \`"usr_19"\`.
   - Probé el mismo payload en el simulador HTTP y falla solo cuando el middleware de validación corre antes.
4. **Fragmento mínimo**:
\`\`\`ts
// orders.controller.ts:18
const dto = orderSchema.parse(req.body); // ¿stripea req.user?
\`\`\`
¿Alguien ve si el schema está eliminando el campo o si debería pasarlo aparte?`,
      usageChecklist: [
        'Evita el "hola" suelto esperando respuesta: envía saludo + contexto completo en un solo mensaje.',
        'Pega el texto exacto del error en bloque de código; nunca una foto inclinada de la pantalla.',
        'Cuenta brevemente qué ya descartaste para que nadie repita tus pruebas.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val >= 4
        ? '> Consulta completa (4/4) con error copiable: el equipo puede responder en < 5 min'
        : `> Consulta parcial (${val}/4): agrega error exacto y qué intentaste antes de enviar`,
    errorTitle: 'Enviar "Hola, ¿tienes un minuto?" y esperar sin contexto',
    errorDetail:
      'Interrumpe a tu compañero con incertidumbre y retrasa la solución porque no sabe si es una duda de 30 segundos o un incidente crítico.',
    errorFix:
      'Escribe el saludo y los 4 bloques (objetivo, error exacto, intentos previos y fragmento limpio) en el mismo mensaje.',
    level1Prompt:
      'Nivel 1 (Completar): Además del contexto y el error exacto, toda buena pregunta técnica explica qué ya ___.',
    level1Before: 'Contexto + Error exacto + Qué ya ',
    level1Placeholder: '?????????',
    level1After: ' + Fragmento limpio',
    level1Accepted: ['intentaste', 'probaste', 'intente', 'probe'],
    level1Hint: 'Las pruebas o hipótesis que ya intentaste o probaste.',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Este mensaje bloquea la ayuda y consume tiempo del equipo.',
    level2Lines: [
      { num: 1, text: 'Mensaje: "No compila mi rama, ¿alguien me hace llamada ya?"', isBug: true },
      { num: 2, text: 'Adjunto: (ningún mensaje de error ni archivo)' },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      'Compartir el comando corrido, el error textual exacto, qué se intentó y el fragmento relevante antes de pedir llamada',
    level2WrongLabel: 'Etiquetar a todo el canal con @here tres veces',
    level2SuccessFeedback:
      'Exacto: con el error y el contexto claros muchas veces se resuelve en dos líneas sin interrumpir a nadie.',
    level3Prompt:
      'Nivel 3 (Desde cero): Redacta un mini pedido de ayuda incluyendo las etiquetas `contexto`, `error` e `intente`.',
    level3Hints: ['Escribe 3 líneas cortas con contexto, error exacto y lo que ya intentaste'],
    level3RequiredTokens: ['contexto', 'error', 'intente'],
    proTitle: 'Regla de oro del fragmento mínimo',
    proBody:
      'Si al preparar tu pregunta reduces el código a las 10 líneas donde falla, casi la mitad de las veces descubrirás la causa tú mismo antes de pulsar Enviar.',
    proExample: 'Objetivo -> Error exacto -> Qué descarté -> 10 líneas limpias',
  }),
  buildLessonUnit({
    id: 'm61-l2-code-reviews-constructivos',
    order: 2,
    title: 'Code Reviews constructivos sin ego',
    shortSummary:
      'Critica el código, nunca a la persona; distingue bloqueantes de sugerencias y recibe correcciones con mentalidad de mejora.',
    durationMin: 12,
    analogyTitle:
      'Dos pilotos revisando la lista previa al despegue: nadie se ofende si el otro señala una válvula abierta',
    everydayStory:
      'Un comentario como "¿por qué hiciste esta porquería tan lenta?" activa defensa inmediata y bloquea el aprendizaje. En cambio, "Nit / Sugerencia: este bucle consulta la BD en cada iteración (N+1); ¿qué te parece traer los IDs en un solo SELECT para evitar lentitud con +500 filas?" enfoca la conversación en el sistema y cuida la relación.',
    takeaway:
      'Tú no eres tu código. Un buen Code Review mejora el software y enseña contexto sin herir el ego de nadie.',
    diagramCaption:
      'Compara comentarios objetivos con etiqueta de severidad frente a críticas personales.',
    controlLabel: 'Comentarios con tono objetivo',
    controlMin: 0,
    controlMax: 5,
    controlDefault: 5,
    controlUnit: '/5 comentarios',
    threshold: 4,
    thresholdDirection: 'atLeast',
    toggleLabel: 'Distingue bloqueante vs sugerencia opcional (nit)',
    toggleDefault: true,
    pseudoActionOk: 'Revisión constructiva: código más sólido y confianza intacta',
    pseudoActionWarn: 'Riesgo de fricción: revisa tono y claridad de prioridad',
    pseudoVarName: 'comentariosObjetivos',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Guía rápida de frases para dar y recibir Code Review',
      description:
        'Aplica convenciones claras inspiradas en las prácticas de revisión de código de ingeniería de software.',
      formatLabel: 'Code Review · Markdown',
      content: `### AL REVISAR CÓDIGO AJENO
❌ QUÉ EVITAR:
- "¿Por qué hiciste esto así? Está horrible."
- "Cambia esto." (sin explicar por qué ni si bloquea el merge)

✅ QUÉ DECIR (usa prefijos claros):
- **[Bloqueante / Bug]**: "Si \`items\` llega vacío, la línea 34 lanza \`TypeError\`. Podemos devolver \`0\` al inicio para cubrir ese borde."
- **[Pregunta]**: "¿Elegimos \`setTimeout\` aquí por alguna limitación de la librería, o nos conviene usar una promesa cancelable?"
- **[Nit / Opcional]**: "Detalle menor de legibilidad: renombrar \`d\` a \`diasRestantes\` haría más rápida la lectura. No bloquea el merge."
- **[Reconocimiento]**: "Muy limpios los tests de valores límite, quedaron clarísimos."

### AL RECIBIR FEEDBACK EN TU PR
❌ QUÉ EVITAR:
- "En mi máquina funciona, siempre se ha hecho así."

✅ QUÉ DECIR:
- "¡Buen punto! No había visto el caso de lista vacía. Ya agregué el guard y el test en el commit \`a4f1c2\`."
- "Buena duda: dejé el enfoque actual porque la API externa limita a 10 req/s; lo documento en un comentario breve para el futuro."`,
      usageChecklist: [
        'Habla siempre del código ("esta función", "este flujo"), nunca en segunda persona acusatoria ("tú rompiste").',
        'Explica el "por qué" técnico (riesgo, rendimiento, legibilidad) y propón una alternativa concreta.',
        'Señala también lo que está bien resuelto: el refuerzo positivo consolida buenos hábitos.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val >= 4
        ? `> PR revisado (${val}/5 objetivos): prioridades claras y ambiente colaborativo`
        : '> Revisa el tono: cambia críticas personales por explicaciones técnicas y prefijos [Bloqueante]/[Nit]',
    errorTitle: 'Usar el Code Review para imponer preferencias personales como si fueran bugs',
    errorDetail:
      'Bloquear un PR por estilos subjetivos que no rompe ni estándar ni funcionalidad genera desgaste y retrasa entregas.',
    errorFix:
      'Automatiza formato con linter/formatter y reserva bloqueos para bugs, seguridad, contratos rotos o deuda seria.',
    level1Prompt:
      'Nivel 1 (Completar): Prefijo estándar en Code Review para una sugerencia menor de estilo que NO bloquea aprobar el PR.',
    level1Before: '[',
    level1Placeholder: '???',
    level1After: '] Renombrar `x` a `totalPrecio` para mayor claridad (opcional).',
    level1Accepted: ['nit', 'opcional'],
    level1Hint: 'Palabra corta de 3 letras muy usada en ingeniería: nit (o opcional).',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Este comentario de revisión ataca a la persona y no explica el impacto técnico.',
    level2Lines: [
      { num: 1, text: 'Comentario en PR: "Nunca piensas en el rendimiento, reescribe todo esto."', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      'Señalar el riesgo técnico concreto y proponer mejora: "Este ciclo hace una consulta por ítem; agrupar con `WHERE id IN (...)` evita lentitud"',
    level2WrongLabel: 'Añadir un emoji sonriente al final del mismo insulto',
    level2SuccessFeedback:
      'Exacto: describir el comportamiento del código y proponer una alternativa resuelve el problema sin dañar la confianza.',
    level3Prompt:
      'Nivel 3 (Desde cero): Redacta un comentario constructivo de PR usando `[Sugerencia]` o `[Bloqueante]` y explicando el `porque`.',
    level3Hints: ['Enfócate en el código, incluye la etiqueta y explica el motivo técnico'],
    level3RequiredTokens: ['porque'],
    proTitle: 'Regla de las 2 rondas',
    proBody:
      'Si un comentario en un PR lleva más de 2 o 3 respuestas de ida y vuelta sin acuerdo, pasen a una charla de 5 minutos y luego dejen el acuerdo escrito en el hilo.',
    proExample: '[Pregunta] ¿Te parece si lo alineamos en 5 min y anotamos la conclusión aquí?',
  }),
  buildLessonUnit({
    id: 'm61-l3-traducir-tecnico-negocio',
    order: 3,
    title: 'Traducir lo técnico a negocio',
    shortSummary:
      'Explica riesgos, plazos, deuda técnica y bugs a clientes o líderes no técnicos en términos de impacto, opciones y decisiones.',
    durationMin: 11,
    analogyTitle:
      'Un arquitecto que explica "si no reforzamos la viga hoy, en lluvia filtrará el techo" en vez de recitar fórmulas de resistencia',
    everydayStory:
      'Cuando dices a un gerente "hay que refactorizar el worker porque el memory leak en Node dispara OOMKills en el pod", solo escucha ruido y retraso. Si dices: "hoy el generador de reportes se cae cada vez que un cliente exporta más de 5.000 filas; dedicar 3 días esta semana evita esas caídas antes del cierre mensual", la decisión se vuelve evidente.',
    takeaway:
      'Traduce cada término técnico a una de cuatro monedas universales: experiencia del usuario, tiempo, riesgo operativo o costo.',
    diagramCaption:
      'Controla cuántos acrónimos sin traducir aparecen en tu reporte para liderazgo o clientes.',
    controlLabel: 'Acrónimos sin traducir',
    controlMin: 0,
    controlMax: 8,
    controlDefault: 1,
    controlUnit: 'siglas',
    threshold: 2,
    toggleLabel: 'Presenta 2 opciones claras con pros y plazos',
    toggleDefault: true,
    pseudoActionOk: 'Decisión informada y expectativas alineadas con negocio',
    pseudoActionWarn: 'Jerga alta o sin opciones claras para decidir',
    pseudoVarName: 'siglasSinTraducir',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Traductor de riesgos, bugs y plazos para audiencias no técnicas',
      description:
        'Usa la fórmula Impacto → Opciones con trade-offs → Recomendación para alinear expectativas sin perder rigor.',
      formatLabel: 'Comunicación con Negocio · Markdown',
      content: `❌ QUÉ EVITAR (Jerga pura y sin alternativas)
"No llegamos el viernes porque el endpoint legacy tiene race conditions con el pool de PostgreSQL y toca reescribir las transacciones."

✅ QUÉ DECIR (Impacto + 2 Opciones + Recomendación)
"Detectamos un fallo técnico en el guardado simultáneo de pedidos: si dos personas compran el último artículo al mismo segundo, el stock puede quedar negativo.

Tenemos **2 opciones claras**:
- **Opción A (Entrega viernes)**: Aplicamos una protección temporal en el botón de compra y cerramos el arreglo de fondo el martes. Riesgo bajo, sin frenar el lanzamiento.
- **Opción B (Entrega martes)**: Corregimos primero la validación en base de datos y lanzamos todo junto con cero parches temporales.

**Nuestra recomendación**: Opción B si esperamos alto tráfico el fin de semana, u Opción A si la campaña del viernes es inamovible. ¿Qué prefieren priorizar?"`,
      usageChecklist: [
        'Empieza por el efecto visible para usuarios o el negocio antes de nombrar tecnologías.',
        'Lleva siempre al menos 2 opciones viables con su plazo y riesgo honesto.',
        'Cuando comuniques un retraso, hazlo apenas lo detectes (nunca 2 horas antes de la entrega).',
      ],
    },
    okOutput: (val, flag) =>
      flag && val <= 2
        ? '> Mensaje claro para negocio: impacto comprensible y opciones listas para aprobar'
        : `> Reduce las ${val} siglas técnicas y añade 2 opciones con plazo y riesgo`,
    errorTitle: 'Ocultar un riesgo técnico hasta el día de la entrega',
    errorDetail:
      'A los clientes y jefes les duele mucho más una sorpresa de último minuto que un ajuste avisado con días de margen.',
    errorFix:
      'Avisa temprano en formato: qué pasó, cómo impacta, qué opciones existen y cuál recomiendas.',
    level1Prompt:
      'Nivel 1 (Completar): Al explicar un problema técnico a negocio, siempre acompaña el diagnóstico con al menos 2 ___ claras para decidir.',
    level1Before: 'Impacto en usuarios + 2 ',
    level1Placeholder: '????????',
    level1After: ' con plazo y riesgo + Recomendación',
    level1Accepted: ['opciones', 'alternativas'],
    level1Hint: 'Caminos posibles para que negocio decida: opciones (o alternativas).',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Respuesta a un cliente preocupado por lentitud en facturación.',
    level2Lines: [
      { num: 1, text: '"Es normal, el ORM hace lazy loading y falta tunear el índice B-Tree en Postgres."', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      '"Identificamos la causa de la demora al consultar facturas antiguas; aplicando una optimización mañana reduciremos la espera de 8s a menos de 1s"',
    level2WrongLabel: 'Enviar al cliente el plan `EXPLAIN ANALYZE` de 90 líneas',
    level2SuccessFeedback:
      'Exacto: el cliente entiende causa, solución concreta y cuándo notará la mejora.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe una actualización breve a negocio que incluya `impacto`, `opcion` y `fecha` o plazo.',
    level3Hints: ['Traduce un bug o retraso a impacto visible, una opción y plazo'],
    level3RequiredTokens: ['impacto', 'opcion'],
    proTitle: 'Alinear expectativas es parte del trabajo técnico',
    proBody:
      'Un ingeniero confiable no es quien promete fechas imposibles, sino quien comunica riesgos a tiempo con alternativas realistas.',
    proExample: 'Estado -> Impacto -> Opción A / Opción B -> Recomendación',
  }),
  buildLessonUnit({
    id: 'm61-l4-comunicacion-asincrona',
    order: 4,
    title: 'Comunicación asíncrona efectiva',
    shortSummary:
      'Escribe mensajes autocontenidos en Slack, Teams o correo para avanzar sin llenar el calendario de reuniones innecesarias.',
    durationMin: 11,
    analogyTitle:
      'Dejar una nota clara con fecha, dirección y llaves en vez de llamar cinco veces mientras la otra persona maneja',
    everydayStory:
      'En equipos distribuidos o con horarios de foco profundo, cada reunión innecesaria corta 2 horas de concentración real. Un buen mensaje asíncrono lleva asunto claro, resumen en 2 líneas, la decisión exacta que necesita y una fecha límite razonable ("si no hay objeciones antes de mañana 15:00, avanzamos con la Opción A").',
    takeaway:
      'Buen mensaje asíncrono = contexto autocontenido + acción concreta + plazo claro + quién decide.',
    diagramCaption:
      'Reduce las reuniones sustituibles por hilos claros para recuperar bloques de concentración.',
    controlLabel: 'Reuniones de estatus al día',
    controlMin: 0,
    controlMax: 6,
    controlDefault: 1,
    controlUnit: 'juntas/día',
    threshold: 2,
    toggleLabel: 'Usa hilos con decisión propuesta y plazo límite',
    toggleDefault: true,
    pseudoActionOk: 'Equipo alineado con foco profundo protegido',
    pseudoActionWarn: 'Sobrecarga de juntas: convierte reportes en mensajes asíncronos',
    pseudoVarName: 'juntasDia',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Plantilla de mensaje asíncrono con propuesta por defecto',
      description:
        'Evita cadenas eternas de chat y reuniones de 30 minutos para decisiones que caben en 6 líneas.',
      formatLabel: 'Mensaje Asíncrono · Markdown',
      content: `❌ QUÉ EVITAR
"Equipo, tenemos que hablar del formato de fechas en los reportes. ¿Cuándo pueden hacer una llamada todos?"

✅ QUÉ DECIR (Propuesta por defecto + plazo)
**[Decisión · Reportes CSV]** Formato de fechas para exportación

- **Contexto**: Soporte reportó confusión entre \`MM/DD/YYYY\` y \`DD/MM/YYYY\` en clientes de LATAM y EE. UU.
- **Propuesta por defecto**: Estandarizar exportaciones en formato ISO \`YYYY-MM-DD\` (ej. \`2026-10-25\`), que evita ambigüedad y ordena bien en Excel.
- **Impacto**: 2 horas de cambio + actualización de 3 tests.
- **Acción requerida**: Reacciona con ✅ si estás de acuerdo o deja tu observación en este hilo antes del **jueves 16:00**. Si no hay bloqueos, avanzamos con ISO el viernes.`,
      usageChecklist: [
        'Abre con un encabezado breve entre corchetes: [Decisión], [Avance], [Bloqueo] o [FYI].',
        'Propón siempre una opción por defecto con plazo para evitar parálisis por silencio.',
        'Responde dentro del hilo correspondiente para no ensuciar el canal general.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val <= 2
        ? `> Calendario sano (${val} junta/día): decisiones claras por escrito y más tiempo de ingeniería`
        : '> Demasiadas reuniones o hilos ambiguos: escribe una propuesta concreta con plazo',
    errorTitle: 'Convocar una reunión de 6 personas para leer un estatus que nadie necesita discutir',
    errorDetail:
      'Una junta de 30 minutos con 6 personas cuesta 3 horas de ingeniería más el tiempo de recuperar concentración.',
    errorFix:
      'Publica el estatus por escrito en 5 viñetas y reserva las llamadas para debates complejos o decisiones trabadas.',
    level1Prompt:
      'Nivel 1 (Completar): Para evitar que un hilo asíncrono muera sin respuesta, incluye una propuesta por defecto y un ___ límite.',
    level1Before: 'Propuesta por defecto + ',
    level1Placeholder: '?????',
    level1After: ' límite claro (ej. jueves 16:00).',
    level1Accepted: ['plazo', 'horario', 'tiempo'],
    level1Hint: 'Fecha u hora límite para responder: plazo.',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Este mensaje fragmentado interrumpe 4 veces seguidas sin decir qué se necesita.',
    level2Lines: [
      { num: 1, text: '10:01 "Hola"' },
      { num: 2, text: '10:01 "Oye una consulta"', isBug: true },
      { num: 3, text: '10:04 "Sobre el deploy"' },
    ],
    level2BugLine: 2,
    level2CorrectLabel:
      'Redactar todo en un único mensaje con [Etiqueta], contexto breve, pregunta exacta y para cuándo se necesita',
    level2WrongLabel: 'Enviar 3 signos de interrogación extra',
    level2SuccessFeedback:
      'Exacto: un mensaje único y autocontenido permite responder de manera pensada sin multiplicar notificaciones.',
    level3Prompt:
      'Nivel 3 (Desde cero): Redacta un mensaje asíncrono breve que contenga `contexto`, `propuesta` y `plazo`.',
    level3Hints: ['Usa 3 viñetas cortas: contexto, propuesta por defecto y plazo'],
    level3RequiredTokens: ['contexto', 'propuesta', 'plazo'],
    proTitle: 'Escribe para quien leerá esto en 3 meses',
    proBody:
      'Los acuerdos escritos en hilos claros o tickets evitan repetir debates y ayudan a nuevos integrantes a entender por qué el equipo decidió algo.',
    proExample: '[Decisión] Usamos YYYY-MM-DD · Si no hay objeciones antes de mañana 15:00, aplicamos.',
  }),
];

// ============================================================================
// 6.2 Relaciones Humanas y Trabajo en Equipo (4 lecciones)
// ============================================================================
export const MODULE_6_2_OPEN_READINGS: {
  disclaimer: string;
  references: OpenReadingReference[];
} = {
  disclaimer:
    'Guías públicas y estándares de trabajo colaborativo en equipos de ingeniería de software:',
  references: [
    {
      title: 'The Scrum Guide (Guía Oficial de Scrum)',
      author: 'Ken Schwaber & Jeff Sutherland',
      license: 'CC BY-SA 4.0',
      url: 'https://scrumguides.org/',
      note: 'Marco oficial de transparencia, inspección, adaptación y reuniones enfocadas en resultados.',
      type: 'Documentación oficial',
    },
    {
      title: 'Atlassian Team Playbook',
      author: 'Atlassian',
      license: 'Recurso público gratuito',
      url: 'https://www.atlassian.com/team-playbook',
      note: 'Dinámicas prácticas abiertas para acuerdos de equipo, retrospectivas, decisiones y manejo de alcance.',
      type: 'Guía técnica',
    },
  ],
};

export const MODULE_6_2_LESSONS: LessonUnit[] = [
  buildLessonUnit({
    id: 'm62-l1-seguridad-psicologica',
    order: 1,
    title: 'Seguridad psicológica en equipos de software',
    shortSummary:
      'Comprende por qué poder decir "no sé", "me equivoqué" o "veo un riesgo" sin miedo al ridículo produce sistemas mucho más confiables.',
    durationMin: 12,
    analogyTitle:
      'En aviación, un copiloto puede frenar un despegue si ve una alerta sin temor a burlas del capitán',
    everydayStory:
      'En un equipo donde admitir una duda se castiga con sarcasmo, la gente oculta errores pequeños hasta que explotan en producción el viernes por la noche. En un equipo con seguridad psicológica, decir "no entiendo esta parte del flujo" o "rompí staging, ya estoy revirtiendo" se agradece porque protege al producto y permite aprender rápido.',
    takeaway:
      'Seguridad psicológica NO significa bajar el estándar técnico; significa hablar con franqueza sobre errores y riesgos sin humillar a nadie.',
    diagramCaption:
      'Observa cómo cambia el tiempo de detección de fallos cuando el equipo responde con curiosidad en lugar de culpa.',
    controlLabel: 'Horas antes de reportar un error propio',
    controlMin: 0,
    controlMax: 24,
    controlDefault: 1,
    controlUnit: 'horas',
    threshold: 2,
    toggleLabel: 'Postmortem sin culpables (blameless)',
    toggleDefault: true,
    pseudoActionOk: 'Incidente contenido rápido y aprendizaje compartido',
    pseudoActionWarn: 'Miedo a avisar: los fallos crecen en silencio',
    pseudoVarName: 'horasReporte',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Frases que construyen seguridad psicológica en el día a día',
      description:
        'Cómo responder ante dudas, errores propios o incidentes para fortalecer la confianza y la calidad técnica.',
      formatLabel: 'Cultura de Equipo · Markdown',
      content: `### ANTE UNA DUDA DE UN COMPAÑERO
❌ QUÉ EVITAR:
- "¿En serio no sabes cómo funciona Docker todavía?"

✅ QUÉ DECIR:
- "Buena pregunta, al inicio a todos nos confunde cómo se conectan los puertos. Te muestro en 5 minutos con un ejemplo."

### CUANDO TÚ COMETES UN ERROR EN STAGING O PRODUCCIÓN
❌ QUÉ EVITAR:
- Callarte y esperar que nadie lo note, o culpar a otra área.

✅ QUÉ DECIR:
- "Aviso rápido: el commit \`9f2a1\` que subí hace 10 min rompió el filtro de fechas en staging. Ya estoy revirtiendo y luego agrego un test para que no vuelva a pasar."

### EN UN POSTMORTEM DE INCIDENTE (BLAMELESS)
❌ QUÉ EVITAR:
- "¿Quién fue el responsable de correr ese script sin revisar?"

✅ QUÉ DECIR:
- "¿Qué barrera automática nos faltó (validación, permiso, alerta) para que un error humano normal no pudiera afectar producción?"`,
      usageChecklist: [
        'Modela el ejemplo diciendo "no lo sé todavía, déjame investigarlo" cuando corresponda.',
        'Ataca procesos frágiles, no personas: si un solo clic humano tira el sistema, el diseño del proceso necesita una barrera.',
        'Agradece en público cuando alguien detecta y reporta un riesgo a tiempo.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val <= 2
        ? `> Cultura blameless activa: fallo reportado en ${val}h, contenido rápido y convertido en mejora del sistema`
        : '> Alerta cultural: buscar culpables retrasa reportes y oculta riesgos reales',
    errorTitle: 'Confundir seguridad psicológica con evitar conversaciones exigentes',
    errorDetail:
      'No señalar fallos reales por "no incomodar" también daña al equipo y al producto.',
    errorFix:
      'Combina alto estándar técnico con alto respeto humano: directo con los problemas, amable con las personas.',
    level1Prompt:
      'Nivel 1 (Completar): Un análisis de incidente que busca mejorar procesos y barreras en vez de castigar personas se llama postmortem sin ___.',
    level1Before: 'Postmortem sin ',
    level1Placeholder: '?????????',
    level1After: ' (blameless).',
    level1Accepted: ['culpables', 'culpa'],
    level1Hint: 'Enfocarse en causas del sistema, no en buscar culpables.',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Respuesta de un líder cuando un desarrollador junior admite que borró datos en pruebas.',
    level2Lines: [
      { num: 1, text: '"¿Cómo se te ocurre hacer eso? Deberías haber tenido cuidado."', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      '"Gracias por avisar rápido. Vamos a restaurar el respaldo juntos y después limitamos permisos para que nadie pueda borrar por accidente"',
    level2WrongLabel: 'Ignorar el error y no restaurar el ambiente de pruebas',
    level2SuccessFeedback:
      'Exacto: restaurar rápido y blindar el sistema protege al equipo y refuerza la confianza para avisar temprano.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe un aviso honesto al equipo reportando un fallo propio con `aviso`, `accion` (revertir/corregir) y `prevencion`.',
    level3Hints: ['Menciona qué ocurrió, qué estás haciendo ya y cómo evitarán que se repita'],
    level3RequiredTokens: ['aviso', 'prevencion'],
    proTitle: 'Decir "no sé" a tiempo ahorra semanas',
    proBody:
      'Fingir que entendiste un requerimiento ambiguo suele terminar en código rehecho; preguntar 2 minutos al inicio ahorra días enteros.',
    proExample: '"No estoy 100% seguro de este borde; ¿confirmamos si debe bloquear o avisar?"',
  }),
  buildLessonUnit({
    id: 'm62-l2-desacuerdos-tecnicos',
    order: 2,
    title: 'Manejo de desacuerdos técnicos sin ego',
    shortSummary:
      'Resuelve debates de arquitectura o herramientas comparando datos, prototipos cortos y trade-offs en lugar de jerarquía o volumen de voz.',
    durationMin: 12,
    analogyTitle:
      'Medir dos rutas con cronómetro y consumo real en vez de discutir quién lleva más años manejando',
    everydayStory:
      'Dos integrantes discuten 90 minutos sobre usar librería A o librería B porque cada uno está acostumbrado a una. Para destrabar el debate sin ego, acuerdan 3 criterios medibles (peso, curva del equipo, mantenimiento), prueban un prototipo de 1 hora y deciden con tabla de trade-offs. Una vez tomada la decisión, todo el equipo rema en la misma dirección.',
    takeaway:
      'Opiniones fuertes, sostenidas con flexibilidad: defiende tus argumentos con evidencia y cambia de postura con orgullo si aparecen mejores datos.',
    diagramCaption:
      'Evalúa cuántos criterios objetivos se definen antes de votar una decisión técnica.',
    controlLabel: 'Criterios objetivos comparados',
    controlMin: 0,
    controlMax: 5,
    controlDefault: 3,
    controlUnit: 'criterios',
    threshold: 3,
    thresholdDirection: 'atLeast',
    toggleLabel: 'Acuerdo "Discrepar y comprometerse" tras decidir',
    toggleDefault: true,
    pseudoActionOk: 'Debate sano resuelto con evidencia y compromiso común',
    pseudoActionWarn: 'Debate circular basado en gustos personales',
    pseudoVarName: 'criteriosMedibles',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Tabla rápida de trade-offs para destrabar desacuerdos técnicos',
      description:
        'Cambia debates de "mi opción vs tu opción" por una comparación objetiva orientada al problema actual.',
      formatLabel: 'Decisión Técnica · Markdown',
      content: `❌ QUÉ EVITAR
- "Yo tengo más experiencia aquí, vamos con la Opción A y punto."
- "La Opción B es malísima, nadie serio usa eso."

✅ QUÉ DECIR
"Veo ventajas en ambos enfoques. Para no dar vueltas por gustos personales, comparemos ambas opciones contra 3 criterios de nuestro proyecto actual y decidamos en 20 minutos:"

| Criterio (contexto actual) | Opción A | Opción B |
|---|---|---|
| Tiempo de implementación | 2 días | 5 días |
| Facilidad de mantenimiento por el equipo | Alta (ya conocida) | Media (curva nueva) |
| Rendimiento esperado (500 req/min) | Suficiente | Sobrado |

**Cierre profesional ("Discrepar y comprometerse")**:
"Mi preferencia inicial era B por escalabilidad futura, pero con el plazo actual tiene más sentido A. Me sumo al 100% a que A salga bien y dejamos documentado cuándo reevaluar."`,
      usageChecklist: [
        'Define primero qué problema están resolviendo hoy (no el problema imaginario dentro de 5 años).',
        'Si dos opciones están muy empatadas, un prototipo de 60 minutos vale más que 3 horas de debate.',
        'Tras decidir, apoya la ejecución sin sabotear ni decir "te lo dije" si surge un ajuste.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val >= 2
        ? `> Desacuerdo resuelto comparando ${val} criterios reales y compromiso de equipo`
        : '> Define al menos 2 criterios medibles y evita decidir solo por gusto o jerarquía',
    errorTitle: 'Ganar la discusión pero perder la colaboración del compañero',
    errorDetail:
      'Humillar una propuesta ajena hace que la próxima vez esa persona deje de aportar ideas valiosas.',
    errorFix:
      'Reconoce primero el mérito real de la otra propuesta antes de contrastar sus trade-offs.',
    level1Prompt:
      'Nivel 1 (Completar): En ingeniería, toda decisión técnica tiene ventajas y costos llamados ___-offs.',
    level1Before: 'Toda arquitectura implica ',
    level1Placeholder: '?????',
    level1After: '-offs que debemos comparar con datos.',
    level1Accepted: ['trade'],
    level1Hint: 'Palabra en inglés para compromisos/intercambios: trade.',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Cierre de una discusión de arquitectura que genera resentimiento.',
    level2Lines: [
      { num: 1, text: '"Bueno, hagan su opción si quieren, pero luego no me pidan ayuda cuando falle."', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      '"Dejé anotado mi punto sobre el riesgo de concurrencia; ya decidida la Opción A, cuenta conmigo para implementarla bien"',
    level2WrongLabel: 'Implementar secretamente la Opción B en otra rama',
    level2SuccessFeedback:
      'Exacto: discrepar con honestidad antes de decidir y comprometerse tras la decisión es marca de madurez profesional.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe una frase profesional para destrabar un debate usando `criterios` y `datos` o `prototipo`.',
    level3Hints: ['Propón comparar ambas opciones con criterios objetivos o un prototipo breve'],
    level3RequiredTokens: ['criterios'],
    proTitle: 'Decisiones reversibles vs irreversibles',
    proBody:
      'No gastes 3 días debatiendo algo fácil de cambiar mañana (puerta de dos vías). Reserva el análisis profundo para decisiones costosas de revertir (como modelo de datos o contratos públicos).',
    proExample: 'Reversible -> prueba rápida · Irreversible -> tabla de trade-offs + ADR',
  }),
  buildLessonUnit({
    id: 'm62-l3-negociar-alcances-scope-creep',
    order: 3,
    title: 'Negociar alcances y decir "no" al scope creep',
    shortSummary:
      'Protege la calidad y las fechas cuando aparecen "cambios pequeñitos" a mitad del sprint, ofreciendo opciones claras en vez de un "sí" silencioso.',
    durationMin: 12,
    analogyTitle:
      'Pedir "ya que están pintando, tumben esta pared" sin mover la fecha de entrega ni el presupuesto',
    everydayStory:
      'El scope creep rara vez llega como un monstruo gigante; llega disfrazado de cinco "ya que estás ahí, agrégale este botoncito". Decir "sí a todo" sin ajustar plazo ni sacar otra tarea termina en entregas tardías, código con bugs y horas extra. Decir "sí, podemos hacerlo; para mantener el viernes, ¿qué tarea sacamos del sprint o movemos la fecha al miércoles?" te posiciona como socio confiable.',
    takeaway:
      'Decir "no" al alcance extra no es ser inflexible: es hacer visible el costo real de tiempo y calidad para decidir juntos.',
    diagramCaption:
      'Controla cuántos cambios no planificados entran sin intercambio de prioridad dentro del mismo sprint.',
    controlLabel: 'Cambios extra sin sacar otra tarea',
    controlMin: 0,
    controlMax: 6,
    controlDefault: 0,
    controlUnit: 'extras',
    threshold: 1,
    toggleLabel: 'Usa fórmula "Sí, si intercambiamos X o movemos fecha"',
    toggleDefault: true,
    pseudoActionOk: 'Alcance protegido: entrega puntual y sostenible',
    pseudoActionWarn: 'Scope creep activo: riesgo alto de retraso y bugs',
    pseudoVarName: 'cambiosSinIntercambio',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Guion profesional para negociar cambios de alcance',
      description:
        'Transforma un "no se puede" seco o un "sí" riesgoso en una negociación colaborativa con opciones claras.',
      formatLabel: 'Negociación de Alcance · Markdown',
      content: `❌ QUÉ EVITAR
- (Pasivo): "Sí claro, yo veo cómo lo meto también." -> Terminas desvelado y rompiendo calidad.
- (Confrontativo): "No, eso no estaba en el ticket y no lo voy a hacer."

✅ QUÉ DECIR (Validar + Costo real + 2 Opciones)
"Entiendo por qué exportar a PDF ayudaría mucho al equipo de ventas. Revisé el esfuerzo y sumaría aproximadamente **1.5 días** incluyendo pruebas.

Como ya estamos comprometidos con el lanzamiento del viernes, tenemos estas opciones:
1. **Mantener el viernes**: dejamos el PDF como prioridad #1 del siguiente ciclo (lunes-martes) y entregamos el flujo principal estable esta semana.
2. **Incluir el PDF ahora**: movemos la fecha de entrega al martes siguiente (o sacamos del alcance actual el filtro avanzado).

¿Cuál de las dos opciones aporta más valor esta semana?"`,
      usageChecklist: [
        'Reconoce primero el valor de la idea antes de explicar el impacto en esfuerzo.',
        'Muestra el triángulo real: Alcance ↔ Tiempo ↔ Calidad (la calidad no es moneda de cambio silenciosa).',
        'Deja el acuerdo final escrito en el ticket o canal del equipo.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val <= 1
        ? '> Alcance bajo control: cada cambio nuevo se negocia con intercambio o ajuste de fecha'
        : `> Alerta de scope creep (${val} extras sin intercambio): renegocia prioridades antes de seguir`,
    errorTitle: 'Aceptar "cambios chiquitos" por pasillo sin avisar el impacto en fechas',
    errorDetail:
      'Al final nadie recuerda que te pidieron 4 extras; solo ven que la entrega principal llegó tarde o rota.',
    errorFix:
      'Registra todo pedido nuevo en el tablero y acuerda explícitamente qué sale o cuánto se mueve la fecha.',
    level1Prompt:
      'Nivel 1 (Completar): El crecimiento silencioso de requisitos no planificados dentro de una entrega se conoce como scope ___.',
    level1Before: 'Scope ',
    level1Placeholder: '?????',
    level1After: ' (desborde de alcance).',
    level1Accepted: ['creep'],
    level1Hint: 'Término estándar de gestión de proyectos: creep.',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Respuesta ante un pedido grande que llega el jueves cuando la entrega es el viernes.',
    level2Lines: [
      { num: 1, text: '"Bueno, intento trasnochar hoy a ver si sale todo para mañana."', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      'Explicar el esfuerzo real y ofrecer: lanzar mañana el alcance acordado y sumar el nuevo pedido el lunes, o reprogramar la fecha',
    level2WrongLabel: 'Eliminar los tests automatizados para ganar tiempo',
    level2SuccessFeedback:
      'Exacto: hacer visible el intercambio protege tanto la calidad del producto como la sostenibilidad del equipo.',
    level3Prompt:
      'Nivel 3 (Desde cero): Redacta una respuesta negociando un extra usando `esfuerzo` y `opciones` (o `fecha`).',
    level3Hints: ['Valida el pedido, estima el esfuerzo y plantea dos caminos claros'],
    level3RequiredTokens: ['esfuerzo'],
    proTitle: 'El mejor "no" es un "ahora no, primero terminemos esto"',
    proBody:
      'Colocar nuevas buenas ideas en un backlog visible demuestra que escuchaste la solicitud sin sabotear la entrega actual.',
    proExample: '"Gran idea: la anotamos en el backlog para el próximo ciclo así cerramos limpio este viernes."',
  }),
  buildLessonUnit({
    id: 'm62-l4-reuniones-remoto-hibrido',
    order: 4,
    title: 'Reuniones útiles y trabajo remoto/híbrido',
    shortSummary:
      'Convierte dailies y llamadas en espacios breves centrados en bloqueos, con agenda previa, acuerdos escritos y respeto a horarios.',
    durationMin: 11,
    analogyTitle:
      'Un cambio de turno de 10 minutos en un hospital: solo hechos críticos, alertas y siguiente responsable',
    everydayStory:
      'En muchos equipos el daily se vuelve un monólogo aburrido de 40 minutos donde nadie escucha porque cada quien solo prepara su turno. Un daily sano dura menos de 15 minutos, se enfoca en qué bloquea la meta del sprint y deja los debates técnicos profundos para una charla aparte solo entre las 2 personas involucradas.',
    takeaway:
      'Sin agenda previa no hay reunión; sin acuerdos escritos con responsable y fecha, la reunión no sirvió.',
    diagramCaption:
      'Ajusta la duración del daily y verifica que los acuerdos queden documentados al cerrar.',
    controlLabel: 'Duración del daily de equipo',
    controlMin: 5,
    controlMax: 45,
    controlDefault: 12,
    controlUnit: 'min',
    threshold: 15,
    toggleLabel: 'Acuerdos escritos con dueño y fecha al cerrar',
    toggleDefault: true,
    pseudoActionOk: 'Reunión ágil: bloqueos visibles y tiempo respetado',
    pseudoActionWarn: 'Junta larga o sin responsables claros al terminar',
    pseudoVarName: 'minutosDaily',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Checklist de Daily enfocado y minuta de 4 líneas',
      description:
        'Mantén reuniones breves y respetuosas tanto en equipos remotos como híbridos.',
      formatLabel: 'Reuniones Efectivas · Markdown',
      content: `### EN EL DAILY (máx. 60–90 segundos por persona)
❌ QUÉ EVITAR:
- "Ayer estuve viendo varias cosas, revisé correos, luego abrí el archivo de estilos, hoy sigo viendo lo mismo..."

✅ QUÉ DECIR:
- "**Avance hacia la meta**: Cerré el endpoint de filtros y pasó QA en staging.
- **Hoy**: Conectar la tabla del frontend con ese endpoint.
- **Bloqueo**: Necesito confirmar con @Ana el mensaje cuando no hay resultados; si quieres lo vemos 5 min al terminar el daily."

### CIERRE DE CUALQUIER REUNIÓN (Minuta de 4 líneas)
\`\`\`markdown
**Acuerdos — [Tema / Fecha]**
1. [Decisión concreta tomada] -> Dueño: @Nombre · Fecha: Jue 18
2. [Siguiente paso acordado] -> Dueño: @Nombre · Fecha: Vie 19
**Temas estacionados (parking lot)**: [Debate técnico X se resuelve en hilo aparte]
\`\`\``,
      usageChecklist: [
        'Comparte el objetivo de la reunión en la invitación (si es solo informativo, envíalo por escrito).',
        'En formato híbrido, asegura que quienes están en remoto escuchen bien y participen en igualdad de condiciones.',
        'Respeta la hora de fin: si falta conversación, acuerden seguimiento aparte solo con quienes haga falta.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val <= 15
        ? `> Daily de ${val} min con bloqueos claros y acuerdos documentados`
        : `> ${val} min es demasiado largo o faltan acuerdos por escrito: saca debates largos a un parking lot`,
    errorTitle: 'Debatir un detalle de código durante 25 minutos en el daily con 8 personas mirando',
    errorDetail:
      'Desperdicia el tiempo de 6 personas que no necesitan estar ahí y genera rechazo hacia las ceremonias del equipo.',
    errorFix:
      'Di con amabilidad: "Este punto es importante, lo estacionamos y nos quedamos 5 min solo tú y yo al terminar."',
    level1Prompt:
      'Nivel 1 (Completar): En una reunión ágil, cada acuerdo al cierre debe llevar una acción concreta, una fecha y un ___ responsable.',
    level1Before: 'Acuerdo = Acción + Fecha + ',
    level1Placeholder: '?????',
    level1After: ' (responsable único)',
    level1Accepted: ['dueno', 'dueño', 'responsable'],
    level1Hint: 'Una persona encargada de impulsarlo: dueño o responsable.',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Dos personas llevan 12 minutos debatiendo una consulta SQL dentro del daily de 9 integrantes.',
    level2Lines: [
      { num: 1, text: 'Daily minuto 18: siguen revisando índices mientras 7 compañeros esperan en silencio.', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      'Estacionar el tema ("parking lot") para que solo las 2 personas involucradas lo resuelvan en 10 min al cerrar el daily',
    level2WrongLabel: 'Alargar el daily a 1 hora para que todos opinen de SQL',
    level2SuccessFeedback:
      'Exacto: proteger el tiempo del grupo mantiene las reuniones útiles y valoradas.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe una actualización de daily en 3 líneas con `avance`, `hoy` y `bloqueo`.',
    level3Hints: ['Sé concreto y breve: avance real, foco de hoy y si tienes o no bloqueos'],
    level3RequiredTokens: ['avance', 'hoy', 'bloqueo'],
    proTitle: 'Respeto de zonas horarias en remoto',
    proBody:
      'Enviar un mensaje fuera del horario de un compañero no está prohibido si aclaras "sin urgencia, léelo mañana en tu horario" o usas envío programado.',
    proExample: 'Nota asíncrona (para mañana en tu horario): dejé el PR listo para revisión.',
  }),
];

// ============================================================================
// 6.3 Autogestión, Bloqueos y Bienestar Profesional (4 lecciones)
// ============================================================================
export const MODULE_6_3_WELLBEING_NOTICE =
  'Nota informativa: Este módulo ofrece orientación práctica sobre hábitos de estudio, organización y trabajo saludable en ingeniería de software. Tiene fines estrictamente informativos y no sustituye orientación psicológica, médica ni atención profesional de salud mental.';

export const MODULE_6_3_OPEN_READINGS: {
  disclaimer: string;
  references: OpenReadingReference[];
} = {
  disclaimer:
    'Información oficial de referencia sobre salud laboral y desgaste ocupacional (strictly informativo; ante síntomas persistentes acude a profesionales acreditados):',
  references: [
    {
      title: 'Organización Mundial de la Salud (OMS / WHO) — Portal en Español',
      author: 'Organización Mundial de la Salud',
      license: 'Información pública oficial',
      url: 'https://www.who.int/es',
      note: 'Referencia pública internacional sobre salud en el trabajo, prevención del agotamiento ocupacional y hábitos saludables.',
      type: 'Documentación oficial',
    },
  ],
};

export const MODULE_6_3_LESSONS: LessonUnit[] = [
  buildLessonUnit({
    id: 'm63-l1-protocolo-30-minutos',
    order: 1,
    title: 'Protocolo de los 30 minutos y patito de goma',
    shortSummary:
      'Equilibra autonomía y velocidad: investiga a fondo durante 30 minutos explicando el problema en voz alta antes de escalar con contexto.',
    durationMin: 11,
    analogyTitle:
      'Intentar abrir una puerta atascada probando 2 llaves con calma antes de llamar al cerrajero, sin quedarte 4 horas golpeándola',
    everydayStory:
      'Hay dos extremos comunes al aprender o trabajar en software: preguntar a los 2 minutos sin leer el error, o quedarte callado 6 horas por vergüenza cuando alguien del equipo sabía la respuesta en 30 segundos. El protocolo de los 30 minutos + técnica del patito de goma (explicar línea por línea en voz alta qué debería pasar) encuentra el punto medio sano.',
    takeaway:
      '30 minutos de investigación enfocada te dan criterio; escalar después con lo que probaste ahorra horas al proyecto.',
    diagramCaption:
      'Mueve los minutos bloqueado en un mismo error para ver cuándo conviene seguir probando y cuándo escalar.',
    controlLabel: 'Minutos bloqueado sin avanzar',
    controlMin: 5,
    controlMax: 120,
    controlDefault: 30,
    controlUnit: 'min',
    threshold: 35,
    toggleLabel: 'Apliqué patito de goma y anoté 2 hipótesis',
    toggleDefault: true,
    pseudoActionOk: 'Momento ideal: investiga o escala con contexto limpio',
    pseudoActionWarn: 'Demasiado tiempo en círculo: pide un segundo par de ojos ya',
    pseudoVarName: 'minutosBloqueo',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Protocolo de 30 minutos + Técnica del Patito de Goma',
      description:
        'Checklist práctica para destrabarte solo sin caer en el aislamiento silencioso.',
      formatLabel: 'Protocolo 30 Min · Markdown',
      content: `### TUS 30 MINUTOS DE AUTONOMÍA ENFOCADA
1. **Min 0–5**: Lee el mensaje de error completo (incluyendo archivo y número de línea).
2. **Min 5–15 (Patito de goma)**: Explica en voz alta o por escrito: "Esperaba que X devolviera Y, pero devuelve Z en la línea N."
3. **Min 15–25**: Prueba 2 hipótesis concretas (inspecciona valores reales con debugger/logs o consulta documentación oficial).
4. **Min 25–30**: Si sigues sin avanzar, prepara tu pregunta en 4 bloques y pide ayuda.

❌ QUÉ EVITAR
- (Minuto 2): "No me corre, ¿me ayudas?" (sin haber leído la consola).
- (Hora 5): Seguir en silencio en el daily diciendo "todo bien, avanzando" mientras estás atascado.

✅ QUÉ DECIR (al minuto 30)
"Llevo 30 min trabado con el token de prueba en local: ya revisé \`.env\`, probé reiniciar el servidor y confirmé que el header llega vacío. ¿Tienes 5 min para mirarlo conmigo?"`,
      usageChecklist: [
        'Pon un temporizador real de 30 minutos cuando un error no ceda al primer intento.',
        'Escribir el problema como si se lo fueras a enviar a alguien suele revelar el bug antes de enviar.',
        'Escalar al minuto 30 con evidencia es una señal de madurez, no de incapacidad.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val <= 35
        ? `> Protocolo saludable (${val} min): autonomía con criterio y escalado oportuno`
        : `> Llevas ${val} min en el mismo bloqueo: detente, ordena tus hallazgos y pide ayuda`,
    errorTitle: 'Esconder un bloqueo durante todo un día por miedo a "molestar"',
    errorDetail:
      'Quedarse atascado 6 horas en silencio frena al equipo mucho más que una consulta bien preparada de 5 minutos.',
    errorFix:
      'Acuerda con tu equipo o contigo mismo el tope de 30–45 minutos antes de pedir un segundo par de ojos.',
    level1Prompt:
      'Nivel 1 (Completar): Explicar tu código línea por línea en voz alta a un objeto inanimado para descubrir un fallo lógico se llama técnica del ___ de goma.',
    level1Before: 'Técnica del ',
    level1Placeholder: '??????',
    level1After: ' de goma (rubber duck debugging).',
    level1Accepted: ['patito', 'pato'],
    level1Hint: 'Un clásico animal amarillo de bañera: patito (o pato).',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Comportamiento que alarga bloqueos innecesariamente.',
    level2Lines: [
      { num: 1, text: 'Día 2 del mismo bug: "Mejor no pregunto todavía para no parecer novato."', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      'Documentar en 4 líneas el error exacto + las hipótesis ya descartadas y pedir una revisión rápida de 5 minutos',
    level2WrongLabel: 'Borrar la rama completa y empezar desde cero sin entender qué falló',
    level2SuccessFeedback:
      'Exacto: pedir apoyo con datos concretos acelera tu aprendizaje y protege los tiempos del equipo.',
    level3Prompt:
      'Nivel 3 (Desde cero): Redacta un mensaje de escalado tras 30 minutos que incluya `30 min`, `error` y `probe`.',
    level3Hints: ['Indica el tiempo invertido, el error observado y qué ya probaste'],
    level3RequiredTokens: ['30', 'error', 'probe'],
    proTitle: 'Cambia de foco 5 minutos cuando el cerebro se cicla',
    proBody:
      'Levantarte a tomar agua 5 minutos rompe el efecto túnel: al volver a la pantalla sueles ver al instante el paréntesis o condición que antes pasabas por alto.',
    proExample: 'Leer error -> Patito de goma -> 2 hipótesis -> Min 30 escalar',
  }),
  buildLessonUnit({
    id: 'm63-l2-frustracion-impostor',
    order: 2,
    title: 'Frustración técnica y síndrome del impostor',
    shortSummary:
      'Normaliza consultar documentación todos los días y lleva un registro concreto de logros para combatir la sensación de "no sé suficiente".',
    durationMin: 11,
    analogyTitle:
      'Ningún chef profesional memoriza todas las recetas del mundo: domina las bases y consulta proporciones exactas cuando hace falta',
    everydayStory:
      'Es muy común ver a alguien resolver rápido un bug y pensar "yo no pertenezco aquí, tuve que buscar cómo centrar un div". La realidad en ingeniería de software es que nadie memoriza todas las APIs ni lenguajes: incluso personas con 15 años de experiencia abren la documentación oficial a diario. Lo que se entrena es cómo descomponer problemas y verificar soluciones.',
    takeaway:
      'No saber algo hoy no te convierte en fraude; te ubica exactamente en el estado normal de cualquier persona que trabaja en tecnología.',
    diagramCaption:
      'Registra tus avances semanales en una bitácora de logros (brag doc) para ver tu progreso con hechos reales.',
    controlLabel: 'Avances anotados esta semana',
    controlMin: 0,
    controlMax: 5,
    controlDefault: 3,
    controlUnit: 'logros',
    threshold: 3,
    thresholdDirection: 'atLeast',
    toggleLabel: 'Separo "error en mi código" de "mi valor personal"',
    toggleDefault: true,
    pseudoActionOk: 'Perspectiva realista respaldada por evidencia de progreso',
    pseudoActionWarn: 'Autocrítica excesiva: revisa hechos concretos que ya resolviste',
    pseudoVarName: 'avancesRegistrados',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Diálogo interno saludable + Bitácora semanal de avances',
      description:
        'Reemplaza frases de bloqueo por hechos verificables y construye tu registro personal de aprendizaje.',
      formatLabel: 'Bitácora de Avances · Markdown',
      content: `### REENCUADRE PRÁCTICO ANTE LA FRUSTRACIÓN
❌ QUÉ EVITAR DECIRTE:
- "Busqué la sintaxis de \`JOIN\` otra vez, no sirvo para programar."
- "Todos en el equipo saben todo menos yo."

✅ QUÉ DECIRTE (basado en hechos):
- "Entiendo qué hace un \`JOIN\` y cuándo usarlo; consultar la sintaxis exacta toma 10 segundos y es completamente normal."
- "Cada persona del equipo tiene fortalezas distintas; hoy aprendí un patrón nuevo que ayer no conocía."

### BITÁCORA SEMANAL DE AVANCES (5 min cada viernes)
\`\`\`markdown
# Mis avances — Semana [N]
- **Problema que logré destrabar**: [Ej. Corregí el error de CORS en mi API local]
- **Concepto que antes me costaba y hoy entiendo mejor**: [Ej. Diferencia entre PUT y PATCH]
- **Ayuda que di o recibí bien**: [Ej. Pedí ayuda en 4 bloques y cerramos el bug en 15 min]
\`\`\``,
      usageChecklist: [
        'Mide tu avance contra ti mismo hace 3 meses, nunca contra el perfil editado de otra persona en redes.',
        'Anota cada viernes 2 o 3 cosas concretas que resolviste; te servirá también para entrevistas y revisiones.',
        'Recuerda: consultar documentación oficial es buena práctica, no hacer trampa.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val >= 2
        ? `> Bitácora activa (${val} avances anotados): progreso visible con hechos concretos`
        : '> Anota al menos 2 logros reales de esta semana para entrenar una visión objetiva de tu aprendizaje',
    errorTitle: 'Comparar tu proceso interno de aprendizaje con el resultado final pulido de otros',
    errorDetail:
      'Solo ves el código final de los demás, nunca las horas de depuración y búsqueda que hicieron detrás.',
    errorFix:
      'Lleva tu propia bitácora semanal de avances y celebra cada concepto que hoy dominas mejor que el mes pasado.',
    level1Prompt:
      'Nivel 1 (Completar): Anotar cada viernes los problemas resueltos y aprendizajes reales crea una ___ de avances que respalda tu progreso con hechos.',
    level1Before: 'Llevar una ',
    level1Placeholder: '????????',
    level1After: ' semanal de avances (brag doc).',
    level1Accepted: ['bitacora', 'bitácora', 'lista'],
    level1Hint: 'Registro periódico de tus logros: bitácora.',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Creencia poco realista que dispara frustración innecesaria al programar.',
    level2Lines: [
      { num: 1, text: '"Un buen desarrollador nunca busca en la documentación ni comete errores de sintaxis."', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      'Reconocer que consultar documentación oficial y depurar errores es parte diaria del oficio en todos los niveles de experiencia',
    level2WrongLabel: 'Intentar memorizar manuales enteros sin practicar',
    level2SuccessFeedback:
      'Exacto: entender principios y saber investigar en fuentes oficiales pesa mucho más que memorizar de memoria.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe una entrada corta de tu bitácora de avances con `logro` y `aprendi`.',
    level3Hints: ['Anota algo real que lograste recientemente y qué aprendiste'],
    level3RequiredTokens: ['logro', 'aprendi'],
    proTitle: 'Aprender algo nuevo siempre se siente incómodo al principio',
    proBody:
      'Esa incomodidad al no dominar todavía un tema no significa que seas malo: es literalmente la señal de que estás expandiendo tus habilidades.',
    proExample: 'Viernes (5 min): 1 bug resuelto + 1 concepto aclarado + 1 próximo foco',
  }),
  buildLessonUnit({
    id: 'm63-l3-enfoque-profundo-sin-quemarse',
    order: 3,
    title: 'Enfoque profundo sin quemarse',
    shortSummary:
      'Protege bloques de concentración real, agrupa interrupciones de chat y toma pausas verdaderas lejos de la pantalla.',
    durationMin: 11,
    analogyTitle:
      'Hervir agua sin apagar la estufa cada 3 minutos: cada interrupción reinicia el calentamiento mental',
    everydayStory:
      'Programar exige mantener varias piezas en la cabeza al mismo tiempo. Si revisas notificaciones cada 4 minutos, pasas 8 horas cansado sintiendo que no avanzaste nada. Trabajar en bloques definidos de 45–60 minutos con notificaciones en pausa y luego descansar 10 minutos reales (sin scrollear redes) rinde mucho más con menos desgaste.',
    takeaway:
      'La productividad sostenible no viene de estar 12 horas pegado a la silla, sino de proteger 2 o 3 bloques diarios de foco limpio con pausas reales.',
    diagramCaption:
      'Ajusta la duración de tu bloque de foco continuo antes de tomar una pausa breve.',
    controlLabel: 'Minutos de bloque continuo antes de pausa',
    controlMin: 20,
    controlMax: 180,
    controlDefault: 50,
    controlUnit: 'min',
    threshold: 90,
    toggleLabel: 'Notificaciones de chat silenciadas durante el bloque',
    toggleDefault: true,
    pseudoActionOk: 'Ritmo sostenible: foco profundo + recuperación real',
    pseudoActionWarn: 'Bloque excesivo sin pausa o foco fragmentado por notificaciones',
    pseudoVarName: 'minutosBloque',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Acuerdo de bloques de foco con tu equipo y pausa real',
      description:
        'Cómo avisar tu horario de concentración sin parecer desconectado del equipo.',
      formatLabel: 'Gestión de Foco · Markdown',
      content: `### COMUNICAR TU BLOQUE DE CONCENTRACIÓN
❌ QUÉ EVITAR:
- Desaparecer medio día sin actualizar estado, o responder cada mensaje al segundo cortando tu propio código.

✅ QUÉ DECIR (Estado visible en chat / calendario):
- Estado: \`🎧 En foco (10:00–11:30) · Respondo mensajes a las 11:30 (si es emergencia de producción, llámame)\`.

### ESTRUCTURA DE BLOQUE SOSTENIBLE (60 + 10)
1. **Define 1 sola meta medible** antes de empezar (ej. "escribir tests de validación del carrito").
2. **Silencia pestañas y alertas** durante 50–60 minutos.
3. **Al cerrar el bloque, toma 10 minutos reales**: estírate, mira a lo lejos, hidrátate y aleja la vista de pantallas.
4. **Revisa mensajes en lote** al terminar el bloque y responde con calma.`,
      usageChecklist: [
        'Trabaja en una sola tarea a la vez: la multitarea constante agota más y genera más errores.',
        'Una pausa real descansa la vista y el cuerpo; revisar redes sociales no descansa la atención.',
        'Deja anotado en una línea dónde quedaste antes de cerrar el día para retomar en 30 segundos mañana.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val <= 90
        ? `> Bloque equilibrado (${val} min con foco limpio + pausa breve): avance alto y fatiga baja`
        : `> ${val} min sin pausa o con alertas activas: divide en bloques de 50–60 min con descansos reales`,
    errorTitle: 'Pasar 4 horas seguidas sin pausas ni agua para "terminar más rápido"',
    errorDetail:
      'Después de 90 minutos continuos de alta carga cognitiva suelen aumentar los errores tontos y el tiempo de depuración.',
    errorFix:
      'Programa pausas breves de 5–10 minutos cada 50–60 minutos y protege tu descanso entre jornadas.',
    level1Prompt:
      'Nivel 1 (Completar): Agrupar la revisión de mensajes entre bloques de concentración protege tu ___ profundo.',
    level1Before: 'Silenciar alertas durante 50 min protege tu ',
    level1Placeholder: '???????',
    level1After: ' profundo.',
    level1Accepted: ['enfoque', 'foco'],
    level1Hint: 'Concentración sostenida en una sola tarea: enfoque (o foco).',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Hábito que fragmenta la atención y multiplica el cansancio diario.',
    level2Lines: [
      { num: 1, text: 'Dejar notificaciones con sonido abiertas mientras depuras un bug complejo y responder cada 2 minutos.', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      'Poner estado "En foco 50 min", silenciar alertas no críticas y responder mensajes en lote al terminar el bloque',
    level2WrongLabel: 'Trabajar 3 horas extra de noche para compensar las interrupciones',
    level2SuccessFeedback:
      'Exacto: el trabajo en bloques protege tu calidad mental y evita alargar la jornada.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe un estado corto para tu equipo avisando un bloque de `foco` y la `hora` en que responderás.',
    level3Hints: ['Incluye cuánto dura el bloque y cuándo revisas mensajes'],
    level3RequiredTokens: ['foco', 'hora'],
    proTitle: 'Nota de aterrizaje al final del día',
    proBody:
      'Dedicar 2 minutos antes de apagar la computadora a escribir "Mañana empiezo por: [archivo + siguiente paso]" evita ansiedad nocturna y acelera tu arranque al día siguiente.',
    proExample: 'Mañana 9:00 -> Revisar test fallido en `cart.spec.ts:48`',
  }),
  buildLessonUnit({
    id: 'm63-l4-senales-desgaste-limites',
    order: 4,
    title: 'Señales tempranas de desgaste laboral y límites saludables',
    shortSummary:
      'Identifica hábitos de sobrecarga a tiempo, negocia cargas realistas y establece límites claros de horario y desconexión.',
    durationMin: 12,
    analogyTitle:
      'Un motor que trabaja siempre en zona roja no llega más lejos: se funde antes de completar el viaje',
    everydayStory:
      'El desgaste laboral (burnout) rara vez aparece de un día para otro: suele construirse tras semanas de jornadas extendidas sin pausa, urgencias permanentes y dificultad para desconectar al cerrar la laptop. Reconocer señales tempranas —como cansancio persistente que no mejora tras dormir, cinismo constante hacia el trabajo o errores frecuentes en tareas simples— permite ajustar la carga y pedir apoyo a tiempo.',
    takeaway:
      'Cuidar tus horarios y hablar con transparencia sobre tu capacidad es una práctica profesional responsable; si el agotamiento persiste, busca apoyo médico o psicológico acreditado.',
    diagramCaption:
      'Evalúa cuántas horas extras acumuladas a la semana empiezan a comprometer descanso y calidad.',
    controlLabel: 'Horas extra acumuladas esta semana',
    controlMin: 0,
    controlMax: 20,
    controlDefault: 0,
    controlUnit: 'h extra',
    threshold: 3,
    toggleLabel: 'Desconexión real de chat laboral al terminar la jornada',
    toggleDefault: true,
    pseudoActionOk: 'Ritmo de trabajo sostenible a largo plazo',
    pseudoActionWarn: 'Alerta de sobrecarga: revisa prioridades, límites y descanso',
    pseudoVarName: 'horasExtraSemana',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Límites saludables de horario y conversación de carga laboral',
      description:
        'Frases claras y profesionales para proteger tu desconexión y visibilizar sobrecarga antes de agotarte.',
      formatLabel: 'Límites Saludables · Markdown',
      content: `### AL TERMINAR TU JORNADA
❌ QUÉ EVITAR:
- Responder mensajes no urgentes a las 11:00 PM todos los días (entrena la expectativa de disponibilidad 24/7).

✅ QUÉ DECIR / HACER:
- Silencia notificaciones laborales fuera de horario y deja claro un canal distinto solo para guardias pactadas si tu rol lo incluye.
- Si surge una solicitud tarde: "Lo veo a primera hora mañana a las 9:00 y te confirmo el ajuste."

### CUANDO TU CARGA SUPERA TU CAPACIDAD REAL
❌ QUÉ EVITAR:
- Callarte y acumular semanas de trasnocho hasta colapsar o renunciar de golpe.

✅ QUÉ DECIR (Conversación preventiva con tu líder):
"Quería alinear prioridades contigo esta semana. Actualmente tengo asignadas 3 tareas de alta prioridad (A, B y C) y, trabajando en jornada normal con buena calidad, caben 2. ¿Cuáles dos priorizamos primero y cuál reprogramamos para la próxima semana?"

> *Recordatorio*: Esta guía trata sobre hábitos organizativos en equipos de software. Si experimentas agotamiento persistente, ansiedad o síntomas físicos/emocionales sostenidos, consulta con profesionales de salud acreditados en tu país.`,
      usageChecklist: [
        'Define un ritual corto de cierre de jornada (cerrar pestañas laborales, apagar notificaciones).',
        'Haz visible tu capacidad real con anticipación en vez de absorber sobrecarga en silencio.',
        'Ante síntomas persistentes de agotamiento o malestar emocional, prioriza consultar apoyo profesional acreditado.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val <= 3
        ? `> Carga sostenible (${val} h extra) con desconexión respetada`
        : `> Sobrecarga detectada (${val} h extra o sin desconexión): renegocia prioridades esta semana`,
    errorTitle: 'Normalizar que "en tecnología siempre hay que estar quemado"',
    errorDetail:
      'El cansancio crónico reduce la creatividad, empeora las decisiones técnicas y afecta tu salud.',
    errorFix:
      'Trata el descanso y los límites de horario como parte esencial de hacer ingeniería sostenible.',
    level1Prompt:
      'Nivel 1 (Completar): Cuando tu carga supera la capacidad semanal, lo más profesional es alinear ___ con tu líder antes de acumular horas extra crónicas.',
    level1Before: 'Conversación preventiva: alinear ',
    level1Placeholder: '???????????',
    level1After: ' para decidir qué va primero y qué se reprograma.',
    level1Accepted: ['prioridades'],
    level1Hint: 'Ordenar qué es más importante esta semana: prioridades.',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Respuesta que alimenta sobrecarga y desgaste sostenido.',
    level2Lines: [
      { num: 1, text: '"Tengo 3 tareas urgentes imposibles, pero voy a trabajar el fin de semana sin decir nada para no quedar mal."', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      'Comunicar temprano la capacidad real y acordar cuáles 2 tareas se priorizan esta semana y cuál pasa a la siguiente',
    level2WrongLabel: 'Dejar todas las tareas a medias sin avisar a nadie',
    level2SuccessFeedback:
      'Exacto: la transparencia sobre la capacidad real permite decisiones sanas y entregas predecibles.',
    level3Prompt:
      'Nivel 3 (Desde cero): Redacta un mensaje profesional para alinear `capacidad` y `prioridades` cuando recibes más tareas de las que caben.',
    level3Hints: ['Menciona tu capacidad semanal y pregunta qué tareas priorizar primero'],
    level3RequiredTokens: ['prioridades'],
    proTitle: 'La ingeniería es un maratón, no un sprint infinito',
    proBody:
      'Los equipos de mayor rendimiento sostenido protegen el ritmo constante y evitan convertir cada semana en una emergencia.',
    proExample: 'Capacidad real -> Priorizar 2 entregas limpias -> Reprogramar la 3ª',
  }),
];

// ============================================================================
// 6.4 Ética, Negocio y Empleabilidad Real (4 lecciones)
// ============================================================================
export const MODULE_6_4_OPEN_READINGS: {
  disclaimer: string;
  references: OpenReadingReference[];
} = {
  disclaimer:
    'Estándares internacionales de ética profesional en computación y seguridad aplicativa:',
  references: [
    {
      title: 'ACM Code of Ethics and Professional Conduct',
      author: 'Association for Computing Machinery (ACM)',
      license: 'Recurso público oficial',
      url: 'https://www.acm.org/code-of-ethics',
      note: 'Código internacional de ética profesional en ingeniería de software, privacidad, honestidad y responsabilidad.',
      type: 'Documentación oficial',
    },
    {
      title: 'OWASP Top Ten — Web Application Security Risks',
      author: 'OWASP Foundation',
      license: 'CC BY-SA 4.0',
      url: 'https://owasp.org/www-project-top-ten/',
      note: 'Referencia global para verificar seguridad al escribir, revisar o auditar código (incluyendo código asistido por IA).',
      type: 'Documentación oficial',
    },
  ],
};

export const MODULE_6_4_LESSONS: LessonUnit[] = [
  buildLessonUnit({
    id: 'm64-l1-como-funciona-empresa-software',
    order: 1,
    title: 'Cómo funciona una empresa de software',
    shortSummary:
      'Conecta tus commits con el problema real del usuario, el modelo sostenible del producto y las prioridades del negocio.',
    durationMin: 11,
    analogyTitle:
      'No te contratan solo para poner ladrillos: te contratan para construir una casa donde una familia pueda vivir segura',
    everydayStory:
      'Muchos programadores se enfocan únicamente en si el código usa el patrón más de moda, sin preguntar a quién ayuda esa pantalla o cómo genera valor. Entender quién usa el producto, qué problema resuelve, qué métrica importa (retención, ahorro de tiempo, menos errores de soporte) y cuánto cuesta mantener una función te permite tomar decisiones técnicas mucho más inteligentes.',
    takeaway:
      'El mejor código no es el más complejo: es el código claro y confiable que resuelve un problema real de personas reales.',
    diagramCaption:
      'Comprueba cuántas preguntas de valor de usuario respondes antes de construir una nueva funcionalidad.',
    controlLabel: 'Preguntas de impacto aclaradas antes de programar',
    controlMin: 0,
    controlMax: 3,
    controlDefault: 3,
    controlUnit: '/3 preguntas',
    threshold: 3,
    thresholdDirection: 'atLeast',
    toggleLabel: 'Se definió cómo mediremos si realmente ayudó',
    toggleDefault: true,
    pseudoActionOk: 'Ingeniería orientada a impacto real y cero sobreingeniería',
    pseudoActionWarn: 'Riesgo de construir código sofisticado que nadie usa',
    pseudoVarName: 'preguntasValor',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Las 3 preguntas de producto antes de escribir código',
      description:
        'Alinea tu trabajo técnico con el problema real del usuario y el impacto del negocio.',
      formatLabel: 'Contexto de Negocio · Markdown',
      content: `❌ QUÉ EVITAR
- "A mí solo pásame el ticket y yo programo, no me importa para qué lo usa el cliente."
- Construir una arquitectura de 5 microservicios para un formulario interno de 20 usuarios.

✅ QUÉ DECIR (3 preguntas antes de empezar)
1. **¿Qué problema concreto resuelve esto para el usuario?**
   "Hoy soporte tarda 15 min buscando un recibo; con este filtro lo encontrará en 10 segundos."
2. **¿Cuál es la solución más simple que entrega ese valor de forma segura?**
   "Empezamos con búsqueda por ID y correo en la BD actual antes de montar un buscador aparte."
3. **¿Cómo sabremos en 2 semanas si funcionó?**
   "Reducción de tickets de soporte sobre recibos y tiempo de búsqueda < 15s."`,
      usageChecklist: [
        'Pregunta siempre "para qué" y "para quién" antes de sobre-diseñar una solución.',
        'Recuerda que cada línea de código nueva también tiene costo futuro de mantenimiento.',
        'Interesarte por soporte, producto y usuarios multiplica el valor de tu criterio técnico.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val >= 3
        ? '> Contexto completo (3/3): solución simple, útil y medible'
        : `> Solo ${val}/3 preguntas aclaradas: confirma quién usa esto y qué problema resuelve antes de programar`,
    errorTitle: 'Elegir tecnología por moda en lugar del problema y el equipo actual',
    errorDetail:
      'Introducir herramientas innecesariamente complejas frena al equipo y sube costos operativos sin dar beneficio al usuario.',
    errorFix:
      'Elige la herramienta más simple y probada que cubra bien los requisitos reales del negocio.',
    level1Prompt:
      'Nivel 1 (Completar): Antes de diseñar la solución técnica, conviene aclarar qué ___ concreto del usuario estamos resolviendo.',
    level1Before: 'Primero entender el ',
    level1Placeholder: '????????',
    level1After: ' del usuario, luego diseñar el código.',
    level1Accepted: ['problema', 'dolor'],
    level1Hint: 'La necesidad o dificultad real del usuario: problema.',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Decisión técnica desconectada del negocio.',
    level2Lines: [
      { num: 1, text: '"Reescribamos todo el sistema en un lenguaje nuevo solo para probarlo, aunque atrase 4 meses a clientes."', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      'Evaluar si el cambio resuelve un cuello de botella real del negocio o si basta una mejora incremental en el sistema actual',
    level2WrongLabel: 'Reescribirlo en secreto sin avisar a producto',
    level2SuccessFeedback:
      'Exacto: las decisiones técnicas maduras siempre conectan esfuerzo con valor real para usuarios y negocio.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe un mini resumen de ticket incluyendo `usuario`, `problema` y `solucion`.',
    level3Hints: ['Explica quién lo usa, qué problema tiene y la solución más simple'],
    level3RequiredTokens: ['usuario', 'problema', 'solucion'],
    proTitle: 'El código es un medio, no el fin',
    proBody:
      'Borrar 300 líneas innecesarias que simplifican el producto suele aportar más valor que agregar 1.000 líneas nuevas.',
    proExample: 'Usuario -> Problema concreto -> Solución simple -> Métrica real',
  }),
  buildLessonUnit({
    id: 'm64-l2-uso-etico-ia-programar',
    order: 2,
    title: 'Uso ético y responsable de la IA al programar',
    shortSummary:
      'Usa asistentes de código con criterio: entiende y verifica cada línea, revisa seguridad (OWASP) y jamás filtres datos privados o secretos.',
    durationMin: 12,
    analogyTitle:
      'Un piloto automático ayuda en crucero, pero el piloto humano sigue siendo 100% responsable del vuelo y debe revisar cada instrumento',
    everydayStory:
      'Copiar código generado por IA sin entenderlo puede introducir vulnerabilidades silenciosas (como inyección SQL, permisos rotos o librerías inventadas) o romper licencias. Peor aún, pegar contraseñas, tokens de API o datos reales de clientes en chats externos viola la privacidad y las políticas de seguridad de cualquier empresa.',
    takeaway:
      'Tú firmas el commit, no la IA: nunca envíes código que no puedas explicar, probar y defender en un Code Review.',
    diagramCaption:
      'Activa los filtros obligatorios antes de usar cualquier fragmento asistido por IA en tu repositorio.',
    controlLabel: 'Verificaciones hechas al código sugerido',
    controlMin: 0,
    controlMax: 4,
    controlDefault: 4,
    controlUnit: '/4 filtros',
    threshold: 4,
    thresholdDirection: 'atLeast',
    toggleLabel: 'Cero secretos ni datos reales pegados en prompts',
    toggleDefault: true,
    pseudoActionOk: 'Uso responsable: productividad con seguridad y criterio propio',
    pseudoActionWarn: 'Riesgo de fuga de datos o vulnerabilidades sin revisar',
    pseudoVarName: 'filtrosIa',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Checklist de uso seguro y ético de IA en ingeniería',
      description:
        'Aplica criterios inspirados en el Código de Ética de ACM y OWASP antes de pegar prompts o aceptar código sugerido.',
      formatLabel: 'Uso Ético de IA · Markdown',
      content: `❌ QUÉ EVITAR
- Pegar claves \`.env\`, tokens JWT, consultas con datos reales de pacientes/clientes o código propietario confidencial en herramientas externas no autorizadas.
- Hacer copy-paste de 80 líneas generadas sin probar bordes ni entender cómo manejan errores o permisos.

✅ QUÉ HACER (Checklist de 4 filtros)
1. **Anonimiza siempre**: usa datos ficticios (\`user_demo\`, \`example.com\`) y nunca pegues secretos ni PII.
2. **Entiende línea por línea**: si no puedes explicar qué hace cada bloque en el Code Review, no lo subas todavía.
3. **Audita seguridad (OWASP)**: verifica consultas parametrizadas, validación de entradas, control de acceso y paquetes reales (sin dependencias inventadas).
4. **Prueba con tests**: escribe o ejecuta casos normales y de borde para confirmar que realmente funciona.`,
      usageChecklist: [
        'Jamás pegues credenciales, llaves API, contraseñas ni datos personales reales de usuarios.',
        'Verifica que cualquier paquete sugerido exista realmente y tenga mantenimiento legítimo.',
        'Respeta las políticas de confidencialidad y licencias de software de tu proyecto o empresa.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val >= 4
        ? '> Código verificado (4/4 filtros): sin fuga de datos, entendido, probado y seguro'
        : '> Riesgo alto: anonimiza datos, audita seguridad OWASP y prueba el código antes de hacer commit',
    errorTitle: 'Pegar un archivo `.env` o datos reales de clientes para depurar un error',
    errorDetail:
      'Exponer secretos o datos personales a servicios externos constituye una brecha de seguridad grave.',
    errorFix:
      'Reemplaza siempre llaves, correos y nombres reales por valores ficticios antes de redactar cualquier consulta.',
    level1Prompt:
      'Nivel 1 (Completar): Antes de compartir un ejemplo de datos o logs para depurar, siempre debes ___ cualquier dato personal o secreto.',
    level1Before: 'Regla de privacidad: ',
    level1Placeholder: '?????????',
    level1After: ' datos reales y eliminar claves antes de consultar.',
    level1Accepted: ['anonimizar', 'ocultar', 'eliminar', 'quitar'],
    level1Hint: 'Reemplazar datos reales por datos ficticios: anonimizar (u ocultar).',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Práctica insegura al apoyarse en herramientas de generación de código.',
    level2Lines: [
      { num: 1, text: '"La IA me dio esta consulta SQL concatenando strings; funcionó una vez, así que la subí directo a producción."', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      'Revisar seguridad (reemplazar concatenación por consultas parametrizadas), entender cada línea y correr pruebas de borde',
    level2WrongLabel: 'Confiar ciegamente porque el código se veía bien formateado',
    level2SuccessFeedback:
      'Exacto: la responsabilidad técnica y de seguridad siempre recae en quien revisa y aprueba el código.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe 2 reglas propias de uso responsable de IA mencionando `datos` (privacidad) y `verificar` (o `probar`).',
    level3Hints: ['Incluye privacidad de datos y verificación técnica/seguridad'],
    level3RequiredTokens: ['datos', 'verificar'],
    proTitle: 'Usa la IA para aprender más profundo, no para evitar pensar',
    proBody:
      'Pedir "explícame por qué falla esta línea y qué casos borde tiene" te hace mejor ingeniero; copiar sin leer te deja indefenso cuando algo se rompe en producción.',
    proExample: 'Anonimizar -> Entender -> Auditar OWASP -> Probar con tests',
  }),
  buildLessonUnit({
    id: 'm64-l3-cv-honesto-portafolio',
    order: 3,
    title: 'CV técnico honesto y portafolio verificable',
    shortSummary:
      'Presenta proyectos reales, código limpio en GitHub y logros concretos sin inflar tecnologías ni usar barras de porcentaje engañosas.',
    durationMin: 12,
    analogyTitle:
      'Un carpintero que muestra 3 muebles bien terminados y las juntas por dentro en vez de una lista de 40 herramientas que apenas tocó',
    everydayStory:
      'Muchos CVs listan 25 tecnologías (incluyendo una que vieron en un video de 15 minutos) con gráficos de "JavaScript 85%". En entrevista técnica eso juega en contra al instante. Un CV honesto de 1 página + 2 o 3 proyectos reales en GitHub con README claro, capturas, instrucciones para correrlo y explicación de decisiones demuestra criterio verdadero.',
    takeaway:
      'Tres proyectos pequeños pero completos, honestos y verificables valen más que una lista inflada de 30 tecnologías.',
    diagramCaption:
      'Comprueba que cada proyecto en tu portafolio tenga evidencia clara y verificable.',
    controlLabel: 'Elementos verificables por proyecto',
    controlMin: 0,
    controlMax: 4,
    controlDefault: 4,
    controlUnit: '/4 elementos',
    threshold: 3,
    thresholdDirection: 'atLeast',
    toggleLabel: 'Solo listo tecnologías que puedo explicar en entrevista',
    toggleDefault: true,
    pseudoActionOk: 'Portafolio creíble y sólido que resiste preguntas reales',
    pseudoActionWarn: 'CV inflado o proyectos sin contexto verificable',
    pseudoVarName: 'elementosPortafolio',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Estructura de CV técnico honesto y resumen de portafolio',
      description:
        'Reemplaza frases genéricas y porcentajes arbitrarios por evidencia concreta y enlaces verificables.',
      formatLabel: 'CV y Portafolio · Markdown',
      content: `❌ QUÉ EVITAR EN TU CV / PORTAFOLIO
- Barras inventadas: "Python 90% · Kubernetes 75% · IA 80%".
- Incluir tecnologías que solo viste en un tutorial sin haberlas usado en un proyecto.
- Repositorios en GitHub sin README, sin capturas y con 1 solo commit llamado "subida final".

✅ QUÉ PONER (Evidencia concreta y honesta)
**Proyecto: Gestor de Inventario Local (React + TypeScript + SQLite)**
- *Problema*: Pequeño comercio llevaba conteo manual en hojas sueltas con errores frecuentes.
- *Qué construí*: CRUD completo con búsqueda instantánea, alertas de stock mínimo y exportación CSV.
- *Decisión técnica*: Validé entradas con esquemas estrictos y escribí 14 tests unitarios para cálculos de inventario.
- *Verificable*: [Repo en GitHub] · README con pasos de arranque en 2 comandos + capturas.

**Habilidades (agrupadas con honestidad)**
- **Uso habitual en proyectos**: TypeScript, React, SQL (PostgreSQL/SQLite), Git.
- **Familiaridad / Práctica guiada**: Docker Compose, Linux básico, testing con Vitest.`,
      usageChecklist: [
        'Elimina barras de porcentaje de habilidades; agrupa por "Uso habitual" y "Familiaridad".',
        'Asegúrate de poder explicar cualquier tecnología que aparezca en tu CV durante 5 minutos.',
        'Incluye en cada proyecto: problema resuelto, cómo correrlo localmente y qué aprendiste o mejorarías.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val >= 4
        ? '> Portafolio verificable (4/4): código limpio, README claro y habilidades honestas'
        : '> Revisa tu CV: quita tecnologías que no puedas defender y añade README + problema resuelto en tus proyectos',
    errorTitle: 'Poner en el CV una tecnología que no puedes usar ni explicar si te preguntan',
    errorDetail:
      'Cuando un entrevistador descubre que una habilidad clave está inflada, pierde confianza en el resto del CV.',
    errorFix:
      'Incluye únicamente herramientas que hayas practicado realmente y diferencia con honestidad tu nivel de uso.',
    level1Prompt:
      'Nivel 1 (Completar): En vez de barras de porcentaje subjetivas ("SQL 80%"), muestra proyectos con evidencia ___ en GitHub.',
    level1Before: 'Resumen de portafolio con evidencia ',
    level1Placeholder: '???????????',
    level1After: ' (código, README y capturas).',
    level1Accepted: ['verificable', 'real', 'concreta'],
    level1Hint: 'Que cualquier persona pueda comprobar por sí misma: verificable.',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Descripción débil en un CV técnico.',
    level2Lines: [
      { num: 1, text: '"Proyecto de tareas: hecho con React. (Sin enlace, sin problema ni detalle de qué hice)"', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      'Describir qué problema resuelve, qué implementaste concretamente (estado, persistencia, tests) y enlazar el repositorio con README claro',
    level2WrongLabel: 'Añadir 12 frameworks extra que no se usaron en el proyecto',
    level2SuccessFeedback:
      'Exacto: explicar tu aporte concreto y ofrecer código verificable destaca de inmediato.',
    level3Prompt:
      'Nivel 3 (Desde cero): Redacta 3 líneas de resumen de un proyecto propio incluyendo `problema`, `implemente` y `github` (o `readme`).',
    level3Hints: ['Describe brevemente qué problema resuelve, qué construiste y cómo verificarlo'],
    level3RequiredTokens: ['problema', 'implemente'],
    proTitle: 'Tu historial de commits también cuenta una historia',
    proBody:
      'Commits pequeños y descriptivos ("feat: validar campos vacíos en formulario") transmiten mucho más orden profesional que un solo commit gigante.',
    proExample: 'Problema -> Qué construí -> Decisión técnica -> Link + README',
  }),
  buildLessonUnit({
    id: 'm64-l4-entrevistas-metodo-star',
    order: 4,
    title: 'Entrevistas técnicas y conductuales con el Método STAR',
    shortSummary:
      'Responde preguntas sobre retos, errores y trabajo en equipo con claridad usando Situación, Tarea, Acción y Resultado, y razona en voz alta en retos técnicos.',
    durationMin: 12,
    analogyTitle:
      'Contar una historia bien estructurada con principio, nudo y desenlace medible en 2 minutos en vez de divagar 10 minutos',
    everydayStory:
      'Cuando te preguntan "cuéntame de una vez que tuviste un bug difícil o un desacuerdo en un proyecto", improvisar suele terminar en rodeos sin explicar qué hiciste tú concretamente. El método STAR (Situación, Tarea, Acción, Resultado) ordena tu respuesta en 90–120 segundos con hechos reales. Y en la parte técnica, pensar en voz alta y preguntar bordes demuestra criterio incluso si no recuerdas un método de memoria.',
    takeaway:
      'Prepara 4 historias reales en formato STAR (un bug difícil, una entrega con presión, un desacuerdo sano y un error del que aprendiste) y practica explicarlas en voz alta.',
    diagramCaption:
      'Verifica que tu respuesta conductual cubra los 4 pasos STAR dentro de 2 minutos.',
    controlLabel: 'Bloques STAR cubiertos en tu historia',
    controlMin: 1,
    controlMax: 4,
    controlDefault: 4,
    controlUnit: '/4 (S-T-A-R)',
    threshold: 4,
    thresholdDirection: 'atLeast',
    toggleLabel: 'En retos técnicos: pienso en voz alta y pregunto casos borde',
    toggleDefault: true,
    pseudoActionOk: 'Entrevista clara, honesta y orientada a resolución de problemas',
    pseudoActionWarn: 'Respuesta dispersa: falta concretar tu Acción o el Resultado',
    pseudoVarName: 'bloquesStar',
    practicalTemplate: {
      badge: 'Qué decir vs Qué evitar',
      title: 'Plantilla lista del Método STAR + Frases para entrevista técnica',
      description:
        'Estructura tus experiencias reales (incluyendo proyectos propios o de equipo) en menos de 2 minutos.',
      formatLabel: 'Método STAR · Markdown',
      content: `### ENTREVISTA CONDUCTUAL — MÉTODO STAR (90–120 seg)
❌ QUÉ EVITAR:
- "Bueno, una vez tuvimos un problema en un proyecto, todos estábamos estresados y al final pues lo arreglamos." (Vago y sin decir qué hiciste tú.)

✅ QUÉ DECIR (Ejemplo completo):
- **S (Situación)**: "En un proyecto web de gestión de pedidos, a dos días de la demo notamos que las búsquedas tardaban más de 6 segundos."
- **T (Tarea)**: "Me tocó diagnosticar el cuello de botella y estabilizar la respuesta sin romper el formato que esperaba el frontend."
- **A (Acción)**: "Reproduje la consulta con datos de prueba, identifiqué que faltaba un índice en la columna de fecha y que traíamos columnas innecesarias. Agregué el índice, limité los campos devueltos y añadí 3 tests para confirmar el comportamiento."
- **R (Resultado)**: "El tiempo bajó de 6s a ~180ms, la demo salió sin caídas y documentamos el cambio para futuras consultas."

### EN LA ENTREVISTA TÉCNICA (RAZONAR EN VOZ ALTA)
❌ QUÉ EVITAR: Quedarte 5 minutos en silencio total o empezar a codear sin aclarar reglas.
✅ QUÉ DECIR:
- "Antes de escribir código, confirmo dos casos borde: ¿la lista puede venir vacía o con números negativos?"
- "Voy a plantear primero una solución clara que funcione y luego revisamos si podemos optimizar su complejidad."`,
      usageChecklist: [
        'Dedica la mayor parte del tiempo (50%) a la "A" (Acción): qué hiciste TÚ específicamente.',
        'Cierra siempre con el Resultado concreto y qué aprendiste (incluso si fue una historia sobre un error).',
        'En entrevistas técnicas, preguntar bordes y reconocer con calma cuando no recuerdas una sintaxis suma puntos.',
      ],
    },
    okOutput: (val, flag) =>
      flag && val >= 4
        ? '> Respuesta STAR completa (4/4) + pensamiento estructurado en voz alta'
        : `> Historia incompleta (${val}/4): concreta tu Acción específica y el Resultado observado`,
    errorTitle: 'Hablar solo en plural ("hicimos") sin aclarar cuál fue tu aporte concreto',
    errorDetail:
      'El entrevistador necesita entender qué decisiones tomaste tú y cómo abordas problemas reales.',
    errorFix:
      'Da crédito al equipo en el contexto, pero explica en primera persona tu acción específica dentro de la "A" de STAR.',
    level1Prompt:
      'Nivel 1 (Completar): En el método STAR (Situación, Tarea, Acción, Resultado), la "R" corresponde a ___.',
    level1Before: 'Situación -> Tarea -> Acción -> ',
    level1Placeholder: '?????????',
    level1After: '',
    level1Accepted: ['resultado', 'resultados'],
    level1Hint: 'El impacto o desenlace final: resultado.',
    level2Prompt:
      'Nivel 2 (Encontrar el fallo): Forma poco efectiva de encarar un ejercicio técnico en vivo.',
    level2Lines: [
      { num: 1, text: 'Empiezas a teclear al segundo 1 en completo silencio sin validar entradas ni bordes.', isBug: true },
    ],
    level2BugLine: 1,
    level2CorrectLabel:
      'Confirmar requisitos y casos borde en 1 minuto, explicar tu enfoque en voz alta y luego escribir código paso a paso',
    level2WrongLabel: 'Decir que el ejercicio está mal planteado y no intentar nada',
    level2SuccessFeedback:
      'Exacto: aclarar el problema y comunicar tu razonamiento refleja cómo trabajas en un equipo real.',
    level3Prompt:
      'Nivel 3 (Desde cero): Redacta un esquema breve STAR con las 4 etiquetas `situacion`, `tarea`, `accion` y `resultado`.',
    level3Hints: ['Usa 1 línea concreta para cada letra de STAR'],
    level3RequiredTokens: ['situacion', 'tarea', 'accion', 'resultado'],
    proTitle: 'La entrevista es una conversación de dos vías',
    proBody:
      'Prepara 2 preguntas honestas para el equipo ("¿cómo hacen los Code Reviews?", "¿cómo es una semana típica aquí?"): demuestra interés genuino y te ayuda a evaluar si es un buen lugar para ti.',
    proExample: 'S (15s) -> T (15s) -> A (45s) -> R (15s) = Respuesta clara en 90s',
  }),
];
