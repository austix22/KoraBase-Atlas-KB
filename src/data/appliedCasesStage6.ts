import { AppliedCaseSpec } from './appliedCaseTypes';

/**
 * 21 unique "Caso aplicado · Diagnóstico real" suites for Stage 6:
 * - 6.1 Comunicación Técnica y Code Reviews (4)
 * - 6.2 Relaciones Humanas y Trabajo en Equipo (4)
 * - 6.3 Autogestión, Bloqueos y Bienestar (4)
 * - 6.4 Ética, Negocio y Empleabilidad (4)
 * - 6.5 Freelance, Cotizaciones y Liderazgo Técnico (5)
 */
export const APPLIED_CASES_STAGE_6: Record<string, AppliedCaseSpec> = {
  // === 6.1 Comunicación Técnica y Feedback (4) ===
  'm61-l1-pedir-ayuda-ingeniero': {
    lessonId: 'm61-l1-pedir-ayuda-ingeniero',
    moduleCode: '6.1',
    badge: 'Comunicación · Pedir Ayuda con Contexto',
    scenarioTitle: 'Tu mensaje "Hola, no me sirve el login, ¿me ayudas?" lleva 2 horas sin respuesta',
    scenarioContext:
      'Llevas 45 minutos atascado con un error `401 Unauthorized` en tu entorno local. Escribiste en `#dev-backend` solo "Hola, no me sirve el login" sin pegar el error ni lo que ya intentaste.',
    artifactLabel: 'Mensaje enviado al canal',
    artifactCode: `10:05 AM: "Hola, ¿alguien libre? No me funciona el login en local."
12:05 PM: (0 respuestas — el equipo está en código profundo)`,
    stepA: {
      prompt: 'Paso A · ¿Por qué los mensajes sin contexto ("Hola" / "no sirve") tardan mucho más en recibir ayuda?',
      options: [
        {
          id: 'a1',
          label: 'Obligan a tu colega a invertir 5 mensajes de ida y vuelta para adivinar qué comando corriste, qué error salió y qué ya descartaste',
          isCorrect: true,
          explanation: 'Exacto: un mensaje autocontenido con objetivo, error exacto e hipótesis probadas permite que te ayuden en 2 minutos asíncronos.',
        },
        {
          id: 'a2',
          label: 'Porque nunca se debe pedir ayuda en un equipo de ingeniería',
          isCorrect: false,
          explanation: 'Pedir ayuda a tiempo es clave; la diferencia está en hacerlo con contexto limpio y reproducible.',
        },
        {
          id: 'a3',
          label: 'Porque debiste escribir "URGENTE!!!" en mayúsculas cada 2 minutos',
          isCorrect: false,
          explanation: 'Interrumpir agresivamente sin dar datos técnicos genera fricción sin acelerar el diagnóstico.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo redactas la solicitud de ayuda de nivel ingeniero?',
      options: [
        {
          id: 'b1',
          label: 'Incluir en 1 mensaje: (1) qué intento hacer, (2) error exacto (`401` + stack/log), (3) qué ya probé (`.env`, seed BD) y (4) pregunta concreta',
          isCorrect: true,
          explanation: 'Correcto: respeta el tiempo del equipo y muchas veces te hace descubrir la solución mientras lo escribes.',
        },
        {
          id: 'b2',
          label: 'Subir una foto borrosa tomada con celular a la pantalla del monitor',
          isCorrect: false,
          explanation: 'No se puede copiar texto ni buscar el error; pega siempre bloques de texto/código limpios.',
        },
        {
          id: 'b3',
          label: 'Llamar sin avisar a 4 personas distintas a la vez',
          isCorrect: false,
          explanation: 'Rompe el foco profundo de todo el equipo cuando un mensaje estructurado lo resuelve rápido.',
        },
      ],
    },
  },

  'm61-l2-code-reviews-constructivos': {
    lessonId: 'm61-l2-code-reviews-constructivos',
    moduleCode: '6.1',
    badge: 'Code Review · Feedback Técnico sin Ego',
    scenarioTitle: 'Al revisar un PR de un compañero junior ves una consulta N+1 dentro de un ciclo `for`',
    scenarioContext:
      'El PR funciona en local con 5 registros, pero en producción haría 500 consultas SQL por página. Quieres señalarlo para evitar un incidente sin desmotivar al compañero.',
    artifactLabel: 'Código en revisión (PR #118)',
    artifactCode: `for (const order of orders) {
  order.customer = await db.customers.findById(order.customerId); // N+1 queries
}`,
    stepA: {
      prompt: 'Paso A · ¿Por qué un comentario como "Qué código tan malo, esto va a tumbar todo" daña al equipo?',
      options: [
        {
          id: 'a1',
          label: 'Ataca a la persona en lugar de explicar el problema técnico y su impacto, destruyendo la seguridad psicológica y poniendo al autor a la defensiva',
          isCorrect: true,
          explanation: 'Exacto: en Code Review criticamos el código con datos objetivos, nunca la capacidad de la persona.',
        },
        {
          id: 'a2',
          label: 'Porque no debes señalar problemas de rendimiento en un PR',
          isCorrect: false,
          explanation: 'Un bug N+1 sí debe bloquear el merge, pero explicado con respeto y propuesta concreta.',
        },
        {
          id: 'a3',
          label: 'Porque los ciclos `for` con `await` siempre son más rápidos que un `JOIN`',
          isCorrect: false,
          explanation: 'Hacer N consultas secuenciales multiplica la latencia de red frente a un `IN (...)` o `JOIN`.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué comentario de Code Review es claro, respetuoso y accionable?',
      options: [
        {
          id: 'b1',
          label: '"[Bloqueante] Aquí hay un patrón N+1: con 500 pedidos hará 500 queries a BD. Podemos resolverlo en 1 consulta usando `WHERE id IN (...)` o un `JOIN`. ¿Lo ajustamos antes del merge?"',
          isCorrect: true,
          explanation: 'Correcto: indica prioridad (`[Bloqueante]`), explica el impacto objetivo y propone una solución concreta.',
        },
        {
          id: 'b2',
          label: 'Aprobar el PR sin comentar nada para evitar incomodidad',
          isCorrect: false,
          explanation: 'Dejar pasar un N+1 a producción perjudica al producto y priva al compañero de aprender.',
        },
        {
          id: 'b3',
          label: 'Cerrar el PR sin explicación y reescribirlo tú en secreto',
          isCorrect: false,
          explanation: 'Resta autonomía, genera resentimiento y no transfiere conocimiento.',
        },
      ],
    },
  },

  'm61-l3-traducir-tecnico-negocio': {
    lessonId: 'm61-l3-traducir-tecnico-negocio',
    moduleCode: '6.1',
    badge: 'Comunicación · Riesgo Técnico en Lenguaje de Negocio',
    scenarioTitle: 'Debes avisar al cliente que la migración de base de datos requiere 15 min de mantenimiento',
    scenarioContext:
      'Necesitas actualizar PostgreSQL de versión 13 a 16 porque la 13 pierde soporte de seguridad. El cliente no es técnico y teme que se pierdan sus ventas.',
    artifactLabel: 'Borrador técnico crudo',
    artifactCode: `"Haremos pg_upgrade de PG13 EOL a PG16 con failover manual y reindexado WAL."`,
    stepA: {
      prompt: 'Paso A · ¿Qué información necesita escuchar el cliente en lugar de jerga interna?',
      options: [
        {
          id: 'a1',
          label: 'El porqué (seguridad/soporte), el impacto exacto (ventana de 15 min en horario valle), respaldo previo garantizado y plan de vuelta atrás',
          isCorrect: true,
          explanation: 'Exacto: traducir a impacto, horario seguro y mitigación de riesgo genera calma y aprobación rápida.',
        },
        {
          id: 'a2',
          label: 'El comando exacto de `pg_upgrade` y las banderas de compilación en C',
          isCorrect: false,
          explanation: 'Detalles internos de terminal no responden las dudas de negocio del cliente.',
        },
        {
          id: 'a3',
          label: 'No avisar nada y apagar el sistema a las 2:00 PM de sorpresa',
          isCorrect: false,
          explanation: 'Cortar el servicio sin aviso en hora pico destruye la confianza.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué comunicado es profesional y efectivo?',
      options: [
        {
          id: 'b1',
          label: '"El domingo a las 03:00 AM (menor tráfico) actualizaremos el motor de datos para mantener parches de seguridad. Durará máx. 15 min, con respaldo verificado antes y rollback listo si fuera necesario."',
          isCorrect: true,
          explanation: 'Correcto: claro, breve, enfocado en beneficio, horario de mínimo impacto y plan de seguridad.',
        },
        {
          id: 'b2',
          label: '"Si no actualizamos mañana todo va a explotar y será culpa suya"',
          isCorrect: false,
          explanation: 'El alarmismo sin opciones genera rechazo y conflicto.',
        },
        {
          id: 'b3',
          label: '"Vamos a tocar unas cosas de Linux, ojalá no pase nada"',
          isCorrect: false,
          explanation: 'Transmite improvisación y falta de control técnico.',
        },
      ],
    },
  },

  'm61-l4-comunicacion-asincrona': {
    lessonId: 'm61-l4-comunicacion-asincrona',
    moduleCode: '6.1',
    badge: 'Trabajo Remoto · Comunicación Asíncrona',
    scenarioTitle: 'Tu equipo trabaja en 3 zonas horarias y pierden 2 días enteros agendando una llamada de 10 minutos',
    scenarioContext:
      'Necesitas decidir si el endpoint `/export` devuelve CSV o JSON paginado. Dos colegas están en España y dos en México/Colombia.',
    artifactLabel: 'Intercambio actual',
    artifactCode: `Lunes 10:00 MX: "¿Podemos hacer llamada rápida para definir /export?"
Martes 09:00 ES: "Hoy no puedo, ¿el miércoles?" -> 48 horas perdidas`,
    stepA: {
      prompt: 'Paso A · ¿Por qué esta decisión no requería una reunión síncrona bloqueante?',
      options: [
        {
          id: 'a1',
          label: 'Es una decisión acotada de diseño que puede resolverse en 1 documento/hilo asíncrono con propuesta concreta, trade-offs y fecha límite de opinión',
          isCorrect: true,
          explanation: 'Exacto: en equipos distribuidos, escribir una propuesta clara desbloquea decisiones en horas sin romper bloques de concentración.',
        },
        {
          id: 'a2',
          label: 'Porque las llamadas están prohibidas en equipos de software',
          isCorrect: false,
          explanation: 'Las llamadas sirven para conflictos complejos o incidentes P1, no para decisiones simples de contrato.',
        },
        {
          id: 'a3',
          label: 'Porque cada zona horaria debería implementar un formato distinto sin avisar',
          isCorrect: false,
          explanation: 'Eso rompería la consistencia de la API.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo estructuras el mensaje asíncrono para cerrar la decisión hoy?',
      options: [
        {
          id: 'b1',
          label: 'Publicar en el hilo/ticket: "Propuesta: usar JSON paginado en `/export` (pros/contras en 3 viñetas). Si no hay objeciones antes de mañana 12:00 UTC, avanzamos con esto."',
          isCorrect: true,
          explanation: 'Correcto: das contexto completo, postura recomendada y un plazo claro para evitar parálisis.',
        },
        {
          id: 'b2',
          label: 'Escribir solo "Hola" y esperar a que alguien en España despierte para contar el resto',
          isCorrect: false,
          explanation: 'El antipatrón "no hello" desperdicia un ciclo completo de zona horaria.',
        },
        {
          id: 'b3',
          label: 'Agendar una reunión obligatoria a las 3:00 AM de España',
          isCorrect: false,
          explanation: 'Falta de respeto por el descanso y el horario de tus compañeros.',
        },
      ],
    },
  },

  // === 6.2 Relaciones Humanas y Trabajo en Equipo (4) ===
  'm62-l1-seguridad-psicologica': {
    lessonId: 'm62-l1-seguridad-psicologica',
    moduleCode: '6.2',
    badge: 'Cultura · Seguridad Psicológica',
    scenarioTitle: 'Un compañero rompió staging por error y nadie se atreve a levantar la mano por miedo a burlas',
    scenarioContext:
      'En el incidente pasado se ridiculizó en público a quien olvidó una variable de entorno. Hoy staging falló 3 horas y nadie reportó el cambio porque temen ser señalados.',
    artifactLabel: 'Efecto en el equipo',
    artifactCode: `Incidente previo: "Otra vez rompiste todo..." (en canal general)
Hoy: 3 horas perdidas ocultando un error que tomaba 5 minutos revertir`,
    stepA: {
      prompt: 'Paso A · ¿Por qué la falta de seguridad psicológica daña directamente la velocidad y calidad técnica?',
      options: [
        {
          id: 'a1',
          label: 'Cuando el equipo teme ser humillado, oculta bugs, evita hacer preguntas clave y tarda horas en reportar incidentes reales',
          isCorrect: true,
          explanation: 'Exacto: la seguridad psicológica (Proyecto Aristóteles de Google) no es bajar la exigencia, sino poder hablar de errores y riesgos sin miedo.',
        },
        {
          id: 'a2',
          label: 'Porque los equipos sin burlas nunca encuentran bugs',
          isCorrect: false,
          explanation: 'Al contrario: encuentran y corrigen bugs mucho más rápido porque nadie los esconde.',
        },
        {
          id: 'a3',
          label: 'Porque los errores humanos desaparecen si reprendes fuerte a la persona',
          isCorrect: false,
          explanation: 'Los errores humanos se previenen con sistemas (CI, checks, backups), no con miedo.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo respondes cuando un compañero admite que rompió staging?',
      options: [
        {
          id: 'b1',
          label: '"Gracias por avisar rápido. Vamos a revertirlo juntos en 5 min y luego agregamos un check automático en CI para que a ninguno nos vuelva a pasar"',
          isCorrect: true,
          explanation: 'Correcto: normalizas reportar temprano y enfocas la energía en blindar el sistema.',
        },
        {
          id: 'b2',
          label: 'Hacer un meme del error y compartirlo en el canal de toda la empresa',
          isCorrect: false,
          explanation: 'Destruye la confianza y garantiza que la próxima vez nadie avise a tiempo.',
        },
        {
          id: 'b3',
          label: 'Quitarle acceso a Git permanentemente',
          isCorrect: false,
          explanation: 'Castigar en lugar de mejorar las barreras de CI no enseña ni protege el flujo.',
        },
      ],
    },
  },

  'm62-l2-desacuerdos-tecnicos': {
    lessonId: 'm62-l2-desacuerdos-tecnicos',
    moduleCode: '6.2',
    badge: 'Equipo · Desacuerdos Técnicos con Datos',
    scenarioTitle: 'Dos devs llevan 90 minutos discutiendo "REST vs GraphQL" en círculos sin avanzar',
    scenarioContext:
      'El debate pasó de argumentos técnicos a frases como "REST es viejo" vs "GraphQL es una moda". Mientras tanto, el sprint no puede arrancar.',
    artifactLabel: 'Estado del debate',
    artifactCode: `Tiempo invertido: 90 min | Decisión tomada: ninguna
Criterios escritos del caso de uso actual: 0`,
    stepA: {
      prompt: 'Paso A · ¿Por qué los debates técnicos basados en etiquetas ("viejo" vs "moda") nunca convergen?',
      options: [
        {
          id: 'a1',
          label: 'Discuten preferencias personales en abstracto en lugar de evaluar trade-offs concretos frente a las restricciones del proyecto actual',
          isCorrect: true,
          explanation: 'Exacto: toda herramienta tiene pros y contras; la respuesta correcta depende del contexto real del equipo y producto.',
        },
        {
          id: 'a2',
          label: 'Porque REST siempre es mejor que GraphQL en el 100% de los casos',
          isCorrect: false,
          explanation: 'Cada uno brilla en escenarios distintos; por eso se evalúan criterios objetivos.',
        },
        {
          id: 'a3',
          label: 'Porque debe decidir quien hable más fuerte en la llamada',
          isCorrect: false,
          explanation: 'Decidir por volumen de voz destruye la colaboración y suele elegir mal.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo destrabas el desacuerdo en 15 minutos con criterio profesional?',
      options: [
        {
          id: 'b1',
          label: 'Anotar 4 criterios del proyecto (equipo actual, tipo de clientes, caché HTTP, plazo), comparar ambas opciones en una tabla breve y aplicar "Disagree and Commit" tras decidir',
          isCorrect: true,
          explanation: 'Correcto: objetivas la decisión con datos, decides a tiempo y todo el equipo respalda el camino elegido.',
        },
        {
          id: 'b2',
          label: 'Implementar la mitad de la app en REST y la otra mitad en GraphQL sin acuerdo',
          isCorrect: false,
          explanation: 'Duplica complejidad sin justificación técnica.',
        },
        {
          id: 'b3',
          label: 'Seguir discutiendo 3 horas más sin anotar criterios',
          isCorrect: false,
          explanation: 'Aumenta el desgaste sin acercarse a una decisión.',
        },
      ],
    },
  },

  'm62-l3-negociar-alcances-scope-creep': {
    lessonId: 'm62-l3-negociar-alcances-scope-creep',
    moduleCode: '6.2',
    badge: 'Equipo · Negociar Prioridades con Producto',
    scenarioTitle: 'Producto pide una integración urgente nueva el martes, pero tú ya tienes 2 tareas críticas para el jueves',
    scenarioContext:
      'Tu Product Manager entra al chat diciendo: "Necesitamos esto de analítica para el jueves sin falta". No sabe que ya estás cerrando un bug de cobros para ese mismo día.',
    artifactLabel: 'Carga actual de la semana',
    artifactCode: `Compromiso actual (Jueves): Bug crítico de cobros + Migración auth
Nuevo pedido (Jueves): Integración de analítica (+2 días)`,
    stepA: {
      prompt: 'Paso A · ¿Por qué decir "sí a todo" sin visibilizar tus tareas actuales perjudica a Producto y a ti?',
      options: [
        {
          id: 'a1',
          label: 'Oculta el costo de oportunidad: Producto cree que todo cabe y el jueves fallan dos entregas críticas en lugar de priorizar conscientemente',
          isCorrect: true,
          explanation: 'Exacto: hacer visible tu capacidad real permite que Producto decida qué va primero.',
        },
        {
          id: 'a2',
          label: 'Porque un buen ingeniero siempre trabaja 16 horas diarias sin avisar',
          isCorrect: false,
          explanation: 'El crunch oculto genera bugs, desgaste y estimaciones irreales.',
        },
        {
          id: 'a3',
          label: 'Porque Producto no tiene derecho a cambiar prioridades',
          isCorrect: false,
          explanation: 'Producto SÍ puede repriorizar, pero intercambiando alcance o ajustando fechas.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué respuesta colaborativa negocia el alcance limpiamente?',
      options: [
        {
          id: 'b1',
          label: '"Puedo tomar analítica para el jueves si movemos la migración de auth al lunes; si cobros y auth son prioritarios, analítica saldría el martes. ¿Cuál prefieres priorizar?"',
          isCorrect: true,
          explanation: 'Correcto: actitud colaborativa ("sí, si...") con visibilidad real de capacidad y decisión en manos de negocio.',
        },
        {
          id: 'b2',
          label: '"No es mi problema, habla con mi jefe"',
          isCorrect: false,
          explanation: 'Tono hostil que bloquea una solución simple en 1 minuto.',
        },
        {
          id: 'b3',
          label: '"Sí claro, saco las 3 cosas para el jueves" (sabiendo que es imposible)',
          isCorrect: false,
          explanation: 'Compromete tu palabra y la calidad de las tres entregas.',
        },
      ],
    },
  },

  'm62-l4-reuniones-remoto-hibrido': {
    lessonId: 'm62-l4-reuniones-remoto-hibrido',
    moduleCode: '6.2',
    badge: 'Trabajo Remoto · Reuniones Efectivas',
    scenarioTitle: 'Termina una reunión de 1 hora sobre el rediseño y cada asistente entendió algo diferente',
    scenarioContext:
      'La invitación no tenía agenda, se habló de 5 temas distintos y al colgar nadie anotó qué se decidió ni quién hacía qué.',
    artifactLabel: 'Invitación de calendario',
    artifactCode: `Título: "Sincronización rápida" | Agenda: (vacía)
Minuta / Acuerdos / Responsables al terminar: ninguno`,
    stepA: {
      prompt: 'Paso A · ¿Por qué esta reunión desperdició 6 horas-persona del equipo?',
      options: [
        {
          id: 'a1',
          label: 'Sin agenda previa, objetivo claro ni acuerdos escritos con responsable y fecha al cierre, la reunión se vuelve charla sin ejecución',
          isCorrect: true,
          explanation: 'Exacto: si una reunión no tiene objetivo ni dueño de minutas, probablemente ni debía existir.',
        },
        {
          id: 'a2',
          label: 'Porque faltó invitar a 10 personas más',
          isCorrect: false,
          explanation: 'Invitar a gente que no necesita estar multiplica el costo en horas-persona.',
        },
        {
          id: 'a3',
          label: 'Porque las reuniones deben durar mínimo 2 horas',
          isCorrect: false,
          explanation: 'Las reuniones cortas (25–30 min) con agenda concreta son mucho más productivas.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué hábito sencillo transforma las reuniones remotas del equipo?',
      options: [
        {
          id: 'b1',
          label: 'Enviar agenda de 3 puntos antes, limitar asistentes a los necesarios y publicar en el canal al cerrar 3–5 viñetas: Decisión + Responsable + Fecha',
          isCorrect: true,
          explanation: 'Correcto: garantiza alineación verificable incluso para quienes están en otra zona horaria.',
        },
        {
          id: 'b2',
          label: 'Grabar 1 hora de video y esperar que todos la vean entera después',
          isCorrect: false,
          explanation: 'Casi nadie tiene 1 hora extra para ver grabaciones; un resumen escrito de 5 líneas se lee en 30 segundos.',
        },
        {
          id: 'b3',
          label: 'Agendar otra reunión de 1 hora para recordar qué se habló en la anterior',
          isCorrect: false,
          explanation: 'Duplica el desperdicio de tiempo.',
        },
      ],
    },
  },

  // === 6.3 Autogestión, Bloqueos y Bienestar (4) ===
  'm63-l1-protocolo-30-minutos': {
    lessonId: 'm63-l1-protocolo-30-minutos',
    moduleCode: '6.3',
    badge: 'Autogestión · Protocolo de 30 Minutos',
    scenarioTitle: 'Llevas 4 horas peleando en silencio con un error de configuración de Docker en local',
    scenarioContext:
      'Te da pena preguntar porque crees que "deberías poder resolverlo solo", pero llevas medio día sin avanzar en tu ticket del sprint.',
    artifactLabel: 'Bitácora del bloqueo',
    artifactCode: `09:00 AM: Error "ECONNREFUSED 127.0.0.1:5432" dentro del contenedor
01:00 PM: Mismo error (4 horas perdidas sin pedir ayuda)`,
    stepA: {
      prompt: 'Paso A · ¿Cuál es el equilibrio correcto del protocolo de 30–45 minutos?',
      options: [
        {
          id: 'a1',
          label: 'Investigar enfocado 30–45 min (leer error, probar 2–3 hipótesis, explicar en voz alta) y, si sigues bloqueado, pedir ayuda con tu diagnóstico escrito',
          isCorrect: true,
          explanation: 'Exacto: evita tanto preguntar al minuto 1 sin leer el error como quemar 4 horas en silencio.',
        },
        {
          id: 'a2',
          label: 'No preguntar nunca aunque tardes 3 días en un error de entorno',
          isCorrect: false,
          explanation: 'Esconder un bloqueo de entorno retrasa a todo el equipo sin sentido.',
        },
        {
          id: 'a3',
          label: 'Preguntar al segundo 5 antes de siquiera leer el mensaje de error',
          isCorrect: false,
          explanation: 'Interrumpir sin intentar leer el error frena tu autonomía y la del equipo.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué descubres casi siempre al aplicar "patito de goma" sobre `127.0.0.1:5432` dentro de Docker?',
      options: [
        {
          id: 'b1',
          label: 'Al explicar paso a paso qué corre dónde, notas que `127.0.0.1` dentro del contenedor apunta al propio contenedor y no al servicio `db` de `docker-compose`',
          isCorrect: true,
          explanation: 'Correcto: verbalizar o escribir tus supuestos saca a la luz el error en minutos.',
        },
        {
          id: 'b2',
          label: 'Que debes reinstalar Windows desde cero',
          isCorrect: false,
          explanation: 'Formatear la PC por un hostname de Docker es innecesario.',
        },
        {
          id: 'b3',
          label: 'Que Docker no soporta bases de datos PostgreSQL',
          isCorrect: false,
          explanation: 'Solo necesitabas usar el nombre del servicio (`db:5432`) en la red de Compose.',
        },
      ],
    },
  },

  'm63-l2-frustracion-impostor': {
    lessonId: 'm63-l2-frustracion-impostor',
    moduleCode: '6.3',
    badge: 'Bienestar · Síndrome del Impostor',
    scenarioTitle: 'En tu primer mes en un proyecto grande te sientes "un fraude" por no entender todo el código aún',
    scenarioContext:
      'El repositorio tiene 120,000 líneas escritas durante 4 años. Ves que los seniors navegan rápido y empiezas a pensar que no sirves para programar.',
    artifactLabel: 'Realidad objetiva del onboarding',
    artifactCode: `Antigüedad del repo: 4 años (120k líneas) | Tu tiempo ahí: 3 semanas
Tickets pequeños ya entregados por ti: 4 PRs mergeados`,
    stepA: {
      prompt: 'Paso A · ¿Qué distorsión cognitiva está alimentando esa ansiedad?',
      options: [
        {
          id: 'a1',
          label: 'Comparar tus 3 semanas de contexto con personas que llevan años en ese mismo código, ignorando evidencia real de tu avance (4 PRs mergeados)',
          isCorrect: true,
          explanation: 'Exacto: incluso un ingeniero principal tarda meses en dominar un repositorio grande nuevo; no saberlo todo en la semana 3 es completamente normal.',
        },
        {
          id: 'a2',
          label: 'Que los programadores senior memorizan cada línea sin buscar jamás en documentación',
          isCorrect: false,
          explanation: 'Todos los seniors consultan documentación, grep y logs todos los días.',
        },
        {
          id: 'a3',
          label: 'Que deberías renunciar antes de que se den cuenta',
          isCorrect: false,
          explanation: 'Ya entregaste 4 PRs en 3 semanas: estás aprendiendo a un ritmo sano.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué práctica concreta transforma esa inseguridad en crecimiento medible?',
      options: [
        {
          id: 'b1',
          label: 'Llevar un "brag/learning log" semanal con problemas resueltos, hacer preguntas específicas sin miedo y mapear 1 módulo del repo a la vez',
          isCorrect: true,
          explanation: 'Correcto: registrar tus logros reales combate el síndrome del impostor con hechos concretos.',
        },
        {
          id: 'b2',
          label: 'Fingir que entiendes todo y nunca preguntar nada',
          isCorrect: false,
          explanation: 'Fingir aumenta la ansiedad y provoca errores evitables.',
        },
        {
          id: 'b3',
          label: 'Trabajar 14 horas diarias en secreto para memorizar las 120,000 líneas',
          isCorrect: false,
          explanation: 'Conduce directo al burnout; en ingeniería navegas el código bajo demanda.',
        },
      ],
    },
  },

  'm63-l3-enfoque-profundo-sin-quemarse': {
    lessonId: 'm63-l3-enfoque-profundo-sin-quemarse',
    moduleCode: '6.3',
    badge: 'Productividad · Enfoque Profundo (Deep Work)',
    scenarioTitle: 'Pasaste 8 horas conectado al chat y al correo, pero no terminaste ni una función del sprint',
    scenarioContext:
      'Tienes notificaciones de Slack, correo y WhatsApp activas con sonido cada 6 minutos. Cada vez que vuelves al editor tardas 15 minutos en recordar qué estabas programando.',
    artifactLabel: 'Patrón diario actual',
    artifactCode: `Interrupciones de chat/correo: 38 al día (~1 cada 12 min)
Bloques continuos > 45 min de código: 0`,
    stepA: {
      prompt: 'Paso A · ¿Por qué el multitasking reactivo destruye la productividad en programación?',
      options: [
        {
          id: 'a1',
          label: 'Programar requiere cargar un modelo mental complejo en memoria de trabajo; cada interrupción paga un costo alto de cambio de contexto (15–20 min para recuperar foco)',
          isCorrect: true,
          explanation: 'Exacto: responder chats al segundo te da sensación de ocupación mientras impide terminar trabajo profundo.',
        },
        {
          id: 'a2',
          label: 'Porque tu editor de código consume menos CPU cuando chateas',
          isCorrect: false,
          explanation: 'El cuello de botella es la atención humana, no el procesador.',
        },
        {
          id: 'a3',
          label: 'Porque los desarrolladores deben silenciar el chat toda la semana',
          isCorrect: false,
          explanation: 'No se trata de desaparecer, sino de alternar bloques de enfoque con ventanas claras de respuesta.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué rutina protege tu foco sin desconectarte del equipo?',
      options: [
        {
          id: 'b1',
          label: 'Bloquear 2 sesiones diarias de 90 min en calendario ("Enfoque · respondo a las 11:30"), silenciar notificaciones no urgentes y agrupar respuestas de chat en ventanas fijas',
          isCorrect: true,
          explanation: 'Correcto: das previsibilidad al equipo y recuperas horas reales de ingeniería profunda.',
        },
        {
          id: 'b2',
          label: 'Mantener 40 pestañas abiertas y revisar el chat cada 3 minutos',
          isCorrect: false,
          explanation: 'Perpetúa la fragmentación de atención.',
        },
        {
          id: 'b3',
          label: 'Quedarte programando hasta las 2 AM porque de día no pudiste avanzar',
          isCorrect: false,
          explanation: 'Compensar las interrupciones sacrificando sueño conduce al agotamiento.',
        },
      ],
    },
  },

  'm63-l4-senales-desgaste-limites': {
    lessonId: 'm63-l4-senales-desgaste-limites',
    moduleCode: '6.3',
    badge: 'Bienestar · Prevención de Burnout',
    scenarioTitle: 'Llevas 6 semanas con horas extra seguidas: cometes errores tontos, duermes mal y todo te irrita',
    scenarioContext:
      'Aceptaste "solo esta semana" de horas extra hace mes y medio y se volvió la norma. Ahora tardas el doble en tareas simples y sientes cinismo hacia el proyecto.',
    artifactLabel: 'Señales tempranas observadas',
    artifactCode: `Semanas consecutivas > 55h: 6 | Bugs introducidos: +140%
Síntomas: fatiga crónica, irritabilidad y caída de rendimiento`,
    stepA: {
      prompt: 'Paso A · ¿Qué indican estas señales combinadas (agotamiento, cinismo y caída de eficacia)?',
      options: [
        {
          id: 'a1',
          label: 'Son los tres indicadores clásicos de desgaste ocupacional (burnout): seguir empujando horas extra empeora tanto tu salud como la calidad del código',
          isCorrect: true,
          explanation: 'Exacto: trabajar cansado reduce drásticamente la calidad y crea más bugs que luego requieren más horas extra.',
        },
        {
          id: 'a2',
          label: 'Señal de que necesitas tomar 6 cafés más y subir a 70 horas semanales',
          isCorrect: false,
          explanation: 'Aumentar horas y cafeína agrava el agotamiento y los errores.',
        },
        {
          id: 'a3',
          label: 'Es normal y saludable vivir en modo crisis permanente en tecnología',
          isCorrect: false,
          explanation: 'Los equipos de alto rendimiento trabajan a ritmo sostenible, no en emergencia perpetua.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué acción profesional y sostenible debes tomar esta semana?',
      options: [
        {
          id: 'b1',
          label: 'Hablar con tu líder mostrando la carga real y su impacto en calidad, restablecer límites claros de horario/descanso y renegociar el alcance del siguiente sprint',
          isCorrect: true,
          explanation: 'Correcto: poner límites tempranos con datos protege tu salud y la estabilidad del proyecto a largo plazo.',
        },
        {
          id: 'b2',
          label: 'No decir nada hasta colapsar físicamente',
          isCorrect: false,
          explanation: 'Ignorar las señales tempranas hace la recuperación mucho más larga y costosa.',
        },
        {
          id: 'b3',
          label: 'Desaparecer sin avisar durante una semana',
          isCorrect: false,
          explanation: 'Comunicar límites con claridad y profesionalismo es mucho más efectivo y sano.',
        },
      ],
    },
  },

  // === 6.4 Ética, Negocio y Empleabilidad (4) ===
  'm64-l1-como-funciona-empresa-software': {
    lessonId: 'm64-l1-como-funciona-empresa-software',
    moduleCode: '6.4',
    badge: 'Negocio · Cómo Funciona una Empresa de Software',
    scenarioTitle: 'Tu código está "perfecto", pero el producto pierde clientes porque Ventas, Soporte e Ingeniería no se hablan',
    scenarioContext:
      'Soporte recibe 30 tickets diarios sobre un paso confuso del cobro, pero Ingeniería nunca lee los reportes de soporte y solo prioriza reescribir librerías internas.',
    artifactLabel: 'Desconexión entre áreas',
    artifactCode: `Soporte: 30 tickets/día en paso 2 de pago (cancelaciones subiendo)
Ingeniería: 3 semanas migrando iconos internos sin impacto en usuarios`,
    stepA: {
      prompt: 'Paso A · ¿Cómo se conecta realmente el trabajo de ingeniería con la salud de la empresa?',
      options: [
        {
          id: 'a1',
          label: 'El software no existe en el vacío: genera valor cuando resuelve problemas reales del cliente, reduce fricción de soporte y sostiene los ingresos de la empresa',
          isCorrect: true,
          explanation: 'Exacto: los ingenieros con mayor impacto entienden el producto, escuchan a soporte/usuarios y priorizan lo que mueve la aguja.',
        },
        {
          id: 'a2',
          label: 'Ingeniería solo debe escribir código elegante sin saber qué usan los clientes',
          isCorrect: false,
          explanation: 'Sin clientes satisfechos que paguen, ningún equipo de ingeniería es sostenible.',
        },
        {
          id: 'a3',
          label: 'Los reportes de soporte nunca contienen información técnica útil',
          isCorrect: false,
          explanation: 'Soporte es la fuente más directa de bugs reales y fricciones de UX.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué iniciativa te posiciona como un ingeniero de alto valor en la empresa?',
      options: [
        {
          id: 'b1',
          label: 'Revisar los top 3 motivos de tickets con Soporte y Producto, arreglar la fricción del paso 2 de pago y medir la caída de tickets la siguiente semana',
          isCorrect: true,
          explanation: 'Correcto: resuelves un dolor real de clientes, bajas carga operativa de soporte y proteges ingresos.',
        },
        {
          id: 'b2',
          label: 'Reescribir toda la aplicación en un lenguaje nuevo sin hablar con Producto',
          isCorrect: false,
          explanation: 'Congela meses de mejoras mientras el problema de cobros sigue perdiendo clientes.',
        },
        {
          id: 'b3',
          label: 'Culpar a Soporte por no explicar mejor el paso confuso por teléfono',
          isCorrect: false,
          explanation: 'Si 30 personas fallan al día en la misma pantalla, el problema es de diseño/ingeniería, no de soporte.',
        },
      ],
    },
  },

  'm64-l2-uso-etico-ia-programar': {
    lessonId: 'm64-l2-uso-etico-ia-programar',
    moduleCode: '6.4',
    badge: 'Ética · Uso Responsable de IA al Programar',
    scenarioTitle: 'Subiste un PR de 300 líneas generadas por IA sin entenderlo y en el Code Review te preguntan cómo funciona',
    scenarioContext:
      'Pediste a un asistente de IA que resolviera un algoritmo de permisos. Compiló en el caso básico, pero incluyó una dependencia inventada/insegura y un bypass de rol en un caso borde.',
    artifactLabel: 'Revisión del PR #309',
    artifactCode: `Revisor: "¿Por qué la línea 84 permite acceso si role === undefined?"
Autor: "No sé, así lo generó la IA..."`,
    stepA: {
      prompt: 'Paso A · ¿Cuál es la regla ética y profesional fundamental al programar con IA?',
      options: [
        {
          id: 'a1',
          label: 'Autoría y responsabilidad: eres 100% responsable de entender, verificar y probar cada línea que subes a un PR, la hayas escrito a mano o con IA',
          isCorrect: true,
          explanation: 'Exacto: la IA es un copiloto acelerador, nunca una excusa para subir código que no entiendes ni probaste.',
        },
        {
          id: 'a2',
          label: 'Si la IA generó el código, la responsabilidad legal y técnica es del proveedor de IA',
          isCorrect: false,
          explanation: 'La responsabilidad del software que despliegas recae siempre sobre ti y tu equipo.',
        },
        {
          id: 'a3',
          label: 'Está prohibido usar IA incluso para generar tests o explicar errores',
          isCorrect: false,
          explanation: 'Usar IA con datos seguros y verificación rigurosa es una gran ventaja profesional.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué flujo de verificación aplicas siempre antes de abrir un PR asistido por IA?',
      options: [
        {
          id: 'b1',
          label: 'Leer cada línea para poder explicarla, eliminar dependencias innecesarias, escribir tests de casos borde (null/undefined/roles) y nunca pegar secretos ni PII en chats externos',
          isCorrect: true,
          explanation: 'Correcto: aprovechas la velocidad de la IA manteniendo rigor de ingeniería y ética profesional.',
        },
        {
          id: 'b2',
          label: 'Pegar todo el código propietario y la base de datos de clientes en un chat público para que la IA lo arregle',
          isCorrect: false,
          explanation: 'Viola confidencialidad, privacidad de datos y políticas de seguridad.',
        },
        {
          id: 'b3',
          label: 'Desactivar las revisiones de PR para que nadie pregunte cómo funciona el código',
          isCorrect: false,
          explanation: 'Llevaría bugs y vulnerabilidades directo a producción.',
        },
      ],
    },
  },

  'm64-l3-cv-honesto-portafolio': {
    lessonId: 'm64-l3-cv-honesto-portafolio',
    moduleCode: '6.4',
    badge: 'Empleabilidad · CV Honesto y Portafolio Verificable',
    scenarioTitle: 'Tu CV lista 25 tecnologías (incluyendo Kubernetes y Rust) que solo viste en un video de 10 minutos',
    scenarioContext:
      'Pasaste el filtro automático, pero en la entrevista técnica te hacen 2 preguntas básicas sobre Rust y Kubernetes, no sabes responder y el entrevistador pierde confianza en todo el resto de tu CV.',
    artifactLabel: 'Sección Skills del CV',
    artifactCode: `Skills: Python, JS, TS, Rust, Go, C++, Kubernetes, Terraform, Kafka, SAP...
Repositorios desplegados con README y tests: 0`,
    stepA: {
      prompt: 'Paso A · ¿Por qué inflar el CV con 25 palabras clave sin práctica real juega en tu contra?',
      options: [
        {
          id: 'a1',
          label: 'Destruye tu credibilidad al primer filtro técnico; es mucho más efectivo listar 5–8 herramientas que realmente dominas respaldadas por 2–3 proyectos verificables',
          isCorrect: true,
          explanation: 'Exacto: un solo punto exagerado en el CV hace que el evaluador dude de todas tus fortalezas reales.',
        },
        {
          id: 'a2',
          label: 'Porque los reclutadores exigen al menos 40 lenguajes distintos a un junior',
          isCorrect: false,
          explanation: 'Ninguna empresa seria espera que un junior domine 40 tecnologías; buscan fundamentos sólidos y evidencia real.',
        },
        {
          id: 'a3',
          label: 'Porque tener proyectos en GitHub no sirve en tecnología',
          isCorrect: false,
          explanation: '2–3 proyectos propios con deploy, README claro y tests son la mejor prueba de capacidad.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo mejoras tu CV y portafolio esta misma semana?',
      options: [
        {
          id: 'b1',
          label: 'Dejar solo el stack que puedes defender en vivo, incluir 2–3 proyectos con enlace en producción + repositorio limpio (README, arquitectura y tests) y describir logros medibles',
          isCorrect: true,
          explanation: 'Correcto: honestidad + evidencia verificable convierten entrevistas en conversaciones fluidas.',
        },
        {
          id: 'b2',
          label: 'Agregar "Experto en IA Cuántica" para destacar más',
          isCorrect: false,
          explanation: 'Empeoraría el problema de credibilidad en la primera pregunta.',
        },
        {
          id: 'b3',
          label: 'Poner barras de porcentaje "Python: 95% · SQL: 88%" sin ningún proyecto enlazado',
          isCorrect: false,
          explanation: 'Las barras de porcentaje son arbitrarias y no demuestran qué sabes construir.',
        },
      ],
    },
  },

  'm64-l4-entrevistas-metodo-star': {
    lessonId: 'm64-l4-entrevistas-metodo-star',
    moduleCode: '6.4',
    badge: 'Entrevistas · Método STAR',
    scenarioTitle: 'Te preguntan "Cuéntame sobre un bug difícil que resolviste" y respondes 5 minutos sin estructura',
    scenarioContext:
      'En la entrevista conductual empezaste a hablar en general ("siempre trabajo duro y me gusta resolver bugs con mi equipo") sin dar un ejemplo concreto ni qué hiciste tú específicamente.',
    artifactLabel: 'Respuesta vaga en entrevista',
    artifactCode: `"Pues en un proyecto fallaba la base de datos y entre todos estuvimos viendo hasta que quedó bien."`,
    stepA: {
      prompt: 'Paso A · ¿Qué le falta a esa respuesta para convencer a un entrevistador técnico?',
      options: [
        {
          id: 'a1',
          label: 'Estructura STAR (Situación, Tarea, Acción concreta TUYA y Resultado medible): sin acciones propias ni métricas, el entrevistador no puede evaluar tu nivel',
          isCorrect: true,
          explanation: 'Exacto: hablar en abstracto o solo en plural ("hicimos") no muestra qué problema diagnosticaste ni tu impacto real.',
        },
        {
          id: 'a2',
          label: 'Hablar durante 25 minutos seguidos sin pausar',
          isCorrect: false,
          explanation: 'Una gran historia STAR dura ~90–120 segundos, clara y directa.',
        },
        {
          id: 'a3',
          label: 'Culpar a tus excompañeros del error para quedar como el héroe',
          isCorrect: false,
          explanation: 'Hablar mal de antiguos equipos es una bandera roja inmediata en entrevistas.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué respuesta aplica correctamente el Método STAR en < 2 minutos?',
      options: [
        {
          id: 'b1',
          label: 'S: checkout tardaba 4.8s en prod; T: debía aislar la causa sin frenar ventas; A: analicé logs/`EXPLAIN`, revertí el release y creé índice `CONCURRENTLY`; R: latencia bajó a 140 ms y añadimos check en CI',
          isCorrect: true,
          explanation: 'Correcto: concisa, técnica, verificable, con tu acción específica y un resultado medible.',
        },
        {
          id: 'b2',
          label: '"La verdad nunca he tenido bugs difíciles porque mi código siempre sale perfecto"',
          isCorrect: false,
          explanation: 'Indica falta de experiencia en sistemas reales o poca honestidad.',
        },
        {
          id: 'b3',
          label: 'Recitar la definición teórica de PostgreSQL sin contar ningún caso real',
          isCorrect: false,
          explanation: 'No responde la pregunta conductual sobre tu experiencia práctica.',
        },
      ],
    },
  },

  // === 6.5 Freelance, Cotizaciones y Liderazgo Técnico (5) ===
  'm65-l1-levantamiento-requerimientos-clientes': {
    lessonId: 'm65-l1-levantamiento-requerimientos-clientes',
    moduleCode: '6.5',
    badge: 'Freelance · Levantamiento de Alcance',
    scenarioTitle: 'Cotizaste "una página web para una clínica" por $800 y al entregar piden expediente médico y pagos',
    scenarioContext:
      'El cliente dijo "quiero una web sencilla para mi clínica" y tú empezaste a programar sin escribir qué estaba incluido ni qué quedaba fuera.',
    artifactLabel: 'Acuerdo inicial (solo WhatsApp)',
    artifactCode: `Cliente: "Una web sencilla para mi clínica."
Tú: "Claro, $800 y te la tengo en 2 semanas." (Sin lista de entregables)`,
    stepA: {
      prompt: 'Paso A · ¿Por qué surgieron expectativas completamente opuestas al momento de entregar?',
      options: [
        {
          id: 'a1',
          label: 'No hiciste levantamiento de requerimientos ni definiste por escrito entregables exactos y sección explícita de "Fuera de alcance"',
          isCorrect: true,
          explanation: 'Exacto: "una web sencilla" significa 5 páginas informativas para ti, pero puede significar sistema completo de citas + pagos para el cliente.',
        },
        {
          id: 'a2',
          label: 'Porque $800 es un precio demasiado alto para un expediente médico completo',
          isCorrect: false,
          explanation: 'Al contrario: un sistema clínico completo cuesta muchísimo más; el fallo fue no acotar el alcance antes de cotizar.',
        },
        {
          id: 'a3',
          label: 'Porque nunca se debe trabajar con clínicas',
          isCorrect: false,
          explanation: 'Con un alcance escrito claro cualquier industria es viable.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué documento mínimo debes firmar antes de escribir la primera línea de código?',
      options: [
        {
          id: 'b1',
          label: 'Una propuesta de 1–2 páginas con: lista cerrada de entregables, sección "Qué NO incluye", supuestos (quién entrega textos/fotos) y proceso de control de cambios',
          isCorrect: true,
          explanation: 'Correcto: protege tanto al cliente como a tu rentabilidad desde el día 1.',
        },
        {
          id: 'b2',
          label: 'Aceptar programar el expediente médico gratis para no discutir',
          isCorrect: false,
          explanation: 'Trabajarías meses a pérdida asumiendo además riesgos legales de datos médicos.',
        },
        {
          id: 'b3',
          label: 'Dejar el alcance aún más ambiguo para "ver sobre la marcha"',
          isCorrect: false,
          explanation: 'La ambigüedad siempre termina en conflictos al cobrar.',
        },
      ],
    },
  },

  'm65-l2-cotizaciones-contratos-hitos': {
    lessonId: 'm65-l2-cotizaciones-contratos-hitos',
    moduleCode: '6.5',
    badge: 'Freelance · Tarifas y Pagos por Hitos (40/30/30)',
    scenarioTitle: 'Trabajaste 6 semanas sin anticipo y el cliente desapareció cuando entregaste el código final',
    scenarioContext:
      'Aceptaste cobrar "100% al terminar" para cerrar rápido el trato, entregaste todo el código fuente en su servidor y el cliente dejó de contestar llamadas.',
    artifactLabel: 'Condiciones de pago pactadas',
    artifactCode: `Anticipo: 0% | Hitos intermedios: 0% | Pago final: 100% post-entrega
Código fuente y accesos entregados antes del pago`,
    stepA: {
      prompt: 'Paso A · ¿Por qué cobrar 100% al final tras entregar accesos expone todo tu trabajo?',
      options: [
        {
          id: 'a1',
          label: 'Asumes el 100% del riesgo financiero sin validar compromiso real del cliente ni alinear entregas parciales con pagos',
          isCorrect: true,
          explanation: 'Exacto: un anticipo inicial filtra clientes serios y financia tus horas mientras construyes.',
        },
        {
          id: 'a2',
          label: 'Porque los clientes nunca pagan por software a medida',
          isCorrect: false,
          explanation: 'Los clientes serios esperan pagar por hitos claros (ej. 40/30/30) con contrato.',
        },
        {
          id: 'a3',
          label: 'Porque debiste cobrar solo $50 en total',
          isCorrect: false,
          explanation: 'Bajar tu precio no previene impagos; lo previene estructurar contrato y pagos por hitos.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué estructura profesional de cobro y entrega debes usar?',
      options: [
        {
          id: 'b1',
          label: 'Contrato con hitos 40% anticipo (al iniciar), 30% al aprobar demo en tu entorno de staging y 30% contra cierre antes de transferir el repositorio/producción',
          isCorrect: true,
          explanation: 'Correcto: reduce el riesgo de ambas partes — el cliente valida avance real en staging y tú aseguras el cobro.',
        },
        {
          id: 'b2',
          label: 'Meter una bomba lógica secreta en el código del cliente',
          isCorrect: false,
          explanation: 'Es ilegal, poco ético y te expone a demandas; protégete con contrato y pagos por hitos.',
        },
        {
          id: 'b3',
          label: 'Seguir cobrando 100% al final confiando en la buena fe',
          isCorrect: false,
          explanation: 'Repite exactamente la misma vulnerabilidad financiera.',
        },
      ],
    },
  },

  'm65-l3-negociacion-clientes-dificiles': {
    lessonId: 'm65-l3-negociacion-clientes-dificiles',
    moduleCode: '6.5',
    badge: 'Freelance · Negociación y Cambios Fuera de Alcance',
    scenarioTitle: 'El cliente exige un 40% de descuento "porque un primo lo hace más barato" y añade 4 módulos extra',
    scenarioContext:
      'Enviaste una cotización bien calculada de $4,000 con 15% de contingencia. El cliente responde que solo tiene $2,400 pero quiere exactamente las mismas 8 funcionalidades.',
    artifactLabel: 'Presupuesto vs expectativa del cliente',
    artifactCode: `Cotización real (8 módulos): $4,000
Presupuesto del cliente: $2,400 (-40%)`,
    stepA: {
      prompt: 'Paso A · ¿Por qué bajar el precio 40% manteniendo el mismo alcance es una trampa mortal?',
      options: [
        {
          id: 'a1',
          label: 'Destruye tu margen, te obliga a trabajar a pérdida y sienta el precedente de que tus tarifas son arbitrarias',
          isCorrect: true,
          explanation: 'Exacto: si baja el presupuesto, debe ajustarse el alcance (nunca regalar 40% de tu trabajo).',
        },
        {
          id: 'a2',
          label: 'Porque nunca debes negociar nada con un cliente',
          isCorrect: false,
          explanation: 'Sí se negocia: ajustando el alcance a lo que cabe en $2,400 (Fase 1) y dejando el resto para Fase 2.',
        },
        {
          id: 'a3',
          label: 'Porque deberías aceptar $2,400 y entregar el trabajo a la mitad sin avisar',
          isCorrect: false,
          explanation: 'Incumplir sin acordar antes destruye tu reputación.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo respondes con firmeza profesional y enfoque ganar-ganar?',
      options: [
        {
          id: 'b1',
          label: '"Entiendo tu presupuesto de $2,400. Para respetarlo sin sacrificar calidad, podemos lanzar una Fase 1 con los 4 módulos esenciales ahora y dejar los otros 4 para Fase 2 cuando el sistema ya genere ingresos"',
          isCorrect: true,
          explanation: 'Correcto: proteges tu tarifa hora, ayudas al cliente a empezar dentro de su presupuesto y abres puerta a Fase 2.',
        },
        {
          id: 'b2',
          label: '"Entonces contrate a su primo" (en tono sarcástico)',
          isCorrect: false,
          explanation: 'Cierra puertas innecesariamente; puedes decir no con calma y profesionalismo.',
        },
        {
          id: 'b3',
          label: 'Aceptar los $2,400 por los 8 módulos y eliminar pruebas y documentación',
          isCorrect: false,
          explanation: 'Entregar software frágil te costará el doble en garantías y soporte gratuito después.',
        },
      ],
    },
  },

  'm65-l4-liderazgo-tecnico-tech-lead': {
    lessonId: 'm65-l4-liderazgo-tecnico-tech-lead',
    moduleCode: '6.5',
    badge: 'Liderazgo · Tech Lead sin Cuello de Botella',
    scenarioTitle: 'Te promovieron a Tech Lead, pero el equipo entero está bloqueado esperando que tú escribas y revises todo',
    scenarioContext:
      'Sigues tomando las tareas más grandes del sprint tú solo, exiges aprobar cada línea de los 5 devs y no delegas decisiones pequeñas. Tu bandeja tiene 14 PRs esperando hace 3 días.',
    artifactLabel: 'Métricas del equipo este sprint',
    artifactCode: `PRs esperando aprobación exclusiva del Tech Lead: 14
Tiempo promedio de espera de review: 62 horas`,
    stepA: {
      prompt: 'Paso A · ¿Por qué el síndrome del "héroe que hace todo" hace fallar a un Tech Lead?',
      options: [
        {
          id: 'a1',
          label: 'El rol de un Tech Lead es multiplicar la efectividad del equipo (desbloquear, alinear arquitectura y delegar), no convertirse en el cuello de botella único',
          isCorrect: true,
          explanation: 'Exacto: si el equipo solo avanza a la velocidad de tus horas personales, estás limitando a 5 personas.',
        },
        {
          id: 'a2',
          label: 'Porque un Tech Lead nunca debe leer código',
          isCorrect: false,
          explanation: 'Sigue participando en diseño y revisiones clave, pero habilita al equipo para revisar entre pares.',
        },
        {
          id: 'a3',
          label: 'Porque los otros 5 desarrolladores no pueden revisar PRs',
          isCorrect: false,
          explanation: 'Distribuir revisiones entre pares acelera el flujo y sube el nivel técnico de todos.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué cambios implementas para multiplicar al equipo esta semana?',
      options: [
        {
          id: 'b1',
          label: 'Habilitar revisiones entre pares con checklist/CI automático, delegar ownership de módulos a los devs y reservar tu tiempo para arquitectura, riesgos críticos y desbloqueos',
          isCorrect: true,
          explanation: 'Correcto: reduces la espera de 62 horas a < 4 horas y desarrollas autonomía real en el equipo.',
        },
        {
          id: 'b2',
          label: 'Trabajar sábados y domingos para aprobar los 14 PRs tú solo',
          isCorrect: false,
          explanation: 'No corrige el cuello de botella estructural y te lleva al burnout.',
        },
        {
          id: 'b3',
          label: 'Eliminar por completo el Code Review y las pruebas en CI',
          isCorrect: false,
          explanation: 'Sacrifica la calidad del producto en lugar de distribuir la responsabilidad.',
        },
      ],
    },
  },

  'm65-l5-mentoria-crecimiento-carrera': {
    lessonId: 'm65-l5-mentoria-crecimiento-carrera',
    moduleCode: '6.5',
    badge: 'Liderazgo · Mentoría y Crecimiento Profesional',
    scenarioTitle: 'Cuando un dev junior te pide ayuda, siempre tomas el teclado y lo arreglas tú en 2 minutos',
    scenarioContext:
      'Para avanzar rápido, cada vez que un compañero nuevo se bloquea le quitas el teclado, escribes la solución sin explicar y te vas. Tres meses después sigue dependiendo de ti para los mismos problemas.',
    artifactLabel: 'Dinámica de mentoría actual',
    artifactCode: `Bloqueo -> Senior toma el teclado -> Resuelve en 2 min sin explicar
Resultado a 90 días: autonomía del junior = 0%`,
    stepA: {
      prompt: 'Paso A · ¿Por qué "resolverle todo en 2 minutos" perjudica tanto al junior como a ti?',
      options: [
        {
          id: 'a1',
          label: 'Ahorra 5 minutos hoy pero impide que la persona construya su modelo mental de depuración, creando dependencia permanente hacia ti',
          isCorrect: true,
          explanation: 'Exacto: buena mentoría guía con preguntas y pair programming donde el aprendiz mantiene el teclado ("driver").',
        },
        {
          id: 'a2',
          label: 'Porque nunca se debe ayudar a un compañero junior',
          isCorrect: false,
          explanation: 'Acompañar su crecimiento es una de las mayores palancas de un equipo sano.',
        },
        {
          id: 'a3',
          label: 'Porque 2 minutos es demasiado lento para arreglar un bug',
          isCorrect: false,
          explanation: 'El objetivo de la mentoría no es velocidad instantánea, sino transferencia real de criterio.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué técnica de mentoría desarrolla autonomía real en el equipo?',
      options: [
        {
          id: 'b1',
          label: 'Dejar que el junior mantenga el teclado, hacer preguntas guía ("¿qué nos dice la línea 12 del stack trace? ¿qué hipótesis probamos primero?") y cerrar pidiéndole resumir el aprendizaje',
          isCorrect: true,
          explanation: 'Correcto: en pocas semanas resuelve solo problemas similares y eleva la capacidad de todo el equipo.',
        },
        {
          id: 'b2',
          label: 'Mandarle un enlace a un libro de 900 páginas sin ninguna orientación',
          isCorrect: false,
          explanation: 'Abandonar sin guía frustra al aprendiz y retrasa la entrega.',
        },
        {
          id: 'b3',
          label: 'Seguir arreglando tú sus tickets en secreto para que no haya errores',
          isCorrect: false,
          explanation: 'Impide su crecimiento y te sobrecarga indefinidamente.',
        },
      ],
    },
  },
};
