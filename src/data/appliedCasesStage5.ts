import { AppliedCaseSpec } from './appliedCaseTypes';

/**
 * 27 unique "Caso aplicado · Diagnóstico real" suites for Stage 5:
 * - 5.2 Gestión de Proyectos (5)
 * - 5.3 Inteligencia de Negocios / BI (4)
 * - 5.4 Comunicación e Investigación (4)
 * - 5.5 Gestión de la Innovación (4)
 * - 5.6 Proyecto Final Integrador (5)
 * - 5.7 Administración y Finanzas (5)
 */
export const APPLIED_CASES_STAGE_5: Record<string, AppliedCaseSpec> = {
  // === 5.2 Gestión de Proyectos (5) ===
  'm52-l1-alcance-scope-creep': {
    lessonId: 'm52-l1-alcance-scope-creep',
    moduleCode: '5.2',
    badge: 'Gestión · Control de Alcance (Scope Creep)',
    scenarioTitle: 'A mitad de sprint, el cliente pide "3 pantallas pequeñas" sin mover la fecha ni el presupuesto',
    scenarioContext:
      'El sprint de 2 semanas está al 95% de capacidad comprometida. El cliente solicita añadir reporte PDF, login con Apple y modo oscuro antes de la entrega del viernes.',
    artifactLabel: 'Estado del Sprint #4',
    artifactCode: `Capacidad disponible: 40 pts | Comprometido: 38 pts
Nuevos pedidos no planificados: +19 pts (sin mover fecha ni costo)`,
    stepA: {
      prompt: 'Paso A · ¿Qué fenómeno estás enfrentando y cuál es su riesgo inmediato?',
      options: [
        {
          id: 'a1',
          label: 'Scope creep (expansión descontrolada del alcance): aceptarlo sin ajustar tiempo, presupuesto o quitar tareas garantiza incumplimiento o caída de calidad',
          isCorrect: true,
          explanation: 'Exacto: el triángulo alcance-tiempo-costo exige ajustar al menos una variable cuando cambia el alcance.',
        },
        {
          id: 'a2',
          label: 'Es una señal de que el equipo trabaja demasiado lento',
          isCorrect: false,
          explanation: 'Sumar +50% de trabajo a mitad de sprint rompe cualquier planificación realista.',
        },
        {
          id: 'a3',
          label: 'Agregar pantallas nuevas no afecta las pruebas ni el despliegue',
          isCorrect: false,
          explanation: 'Cada nueva función suma desarrollo, QA, casos borde y riesgo de regresión.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo gestionas la solicitud profesionalmente?',
      options: [
        {
          id: 'b1',
          label: 'Documentar el impacto en puntos/días y ofrecer 2 opciones claras: moverlo al siguiente sprint/Fase 2, o intercambiarlo por tareas equivalentes del sprint actual',
          isCorrect: true,
          explanation: 'Correcto: das visibilidad objetiva y dejas que negocio priorice con trade-offs reales.',
        },
        {
          id: 'b2',
          label: 'Aceptarlo todo en silencio y saltarte las pruebas automatizadas para llegar al viernes',
          isCorrect: false,
          explanation: 'Destruye calidad, genera deuda técnica y rompe la confianza al fallar en producción.',
        },
        {
          id: 'b3',
          label: 'Ignorar el mensaje del cliente hasta el lunes siguiente',
          isCorrect: false,
          explanation: 'Evitar la conversación empeora la relación comercial.',
        },
      ],
    },
  },

  'm52-l2-estimacion-realista': {
    lessonId: 'm52-l2-estimacion-realista',
    moduleCode: '5.2',
    badge: 'Gestión · Estimación Realista',
    scenarioTitle: 'Prometiste "2 días" para integrar pagos, pero llevas 7 días y aún falta QA',
    scenarioContext:
      'Estimaste solo el tiempo ideal de escribir el código feliz ("happy path") y olvidaste sandbox del proveedor, webhooks, manejo de errores, Code Review y pruebas en staging.',
    artifactLabel: 'Desglose real vs estimado',
    artifactCode: `Estimado inicial: 16h (solo código feliz)
Real: 14h código + 12h webhooks/errores + 8h PR/QA + 6h entorno = 40h`,
    stepA: {
      prompt: 'Paso A · ¿Por qué falló tu estimación por más del doble?',
      options: [
        {
          id: 'a1',
          label: 'Sesgo de optimismo: estimaste solo escribir código sin descomponer subtareas ni incluir pruebas, revisión, integración y buffer de incertidumbre',
          isCorrect: true,
          explanation: 'Exacto: en ingeniería real, programar el camino feliz suele ser menos de la mitad del tiempo total hasta producción.',
        },
        {
          id: 'a2',
          label: 'Porque nunca se debe estimar en software',
          isCorrect: false,
          explanation: 'Estimar rangos con descomposición de tareas es clave para planificar entregas y presupuestos.',
        },
        {
          id: 'a3',
          label: 'Porque las pasarelas de pago no necesitan pruebas',
          isCorrect: false,
          explanation: 'Los flujos de dinero son los que más pruebas e idempotencia requieren.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué técnica te permite dar estimaciones confiables en la siguiente historia?',
      options: [
        {
          id: 'b1',
          label: 'Descomponer en subtareas pequeñas (<1 día), sumar pruebas/PR/deploy, usar rangos (ej. 4–6 días) o estimación en 3 puntos (optimista/probable/pesimista)',
          isCorrect: true,
          explanation: 'Correcto: descomponer hace visibles las partes ocultas y dar rangos comunica la incertidumbre real.',
        },
        {
          id: 'b2',
          label: 'Decir siempre "1 día" para quedar bien y luego pedir prórrogas',
          isCorrect: false,
          explanation: 'Incumplir repetidamente destruye tu credibilidad técnica.',
        },
        {
          id: 'b3',
          label: 'Multiplicar al azar por 10 sin explicar qué incluye',
          isCorrect: false,
          explanation: 'Inflar sin sustento técnico impide negociar prioridades con negocio.',
        },
      ],
    },
  },

  'm52-l3-tableros-kanban': {
    lessonId: 'm52-l3-tableros-kanban',
    moduleCode: '5.2',
    badge: 'Kanban · Límites WIP y Cuellos de Botella',
    scenarioTitle: 'El equipo tiene 18 tarjetas en "En progreso", pero cerró 0 en toda la semana',
    scenarioContext:
      'Cada desarrollador toma 4 tareas a la vez. La columna "En revisión / QA" tiene 11 tarjetas acumuladas y nadie termina de sacar ninguna a producción.',
    artifactLabel: 'Tablero Kanban actual (4 personas)',
    artifactCode: `Por hacer: 12 | En progreso: 18 | En QA: 11 | Terminado esta semana: 0`,
    stepA: {
      prompt: 'Paso A · ¿Qué principio de Kanban explica por qué el flujo se estancó?',
      options: [
        {
          id: 'a1',
          label: 'Exceso de WIP (Work In Progress): empezar demasiadas tareas a la vez genera cambio de contexto constante y satura la etapa cuello de botella (QA)',
          isCorrect: true,
          explanation: 'Exacto: en Kanban aplica "deja de empezar y empieza a terminar" — el límite WIP protege el flujo.',
        },
        {
          id: 'a2',
          label: 'Faltan más tarjetas en la columna "Por hacer"',
          isCorrect: false,
          explanation: 'El problema es el cuello de botella en progreso/QA, no falta de tareas pendientes.',
        },
        {
          id: 'a3',
          label: 'Kanban prohíbe tener una columna de QA',
          isCorrect: false,
          explanation: 'Tener columna de revisión/QA es excelente para hacer visible el cuello de botella.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué acción destraba el flujo esta misma semana?',
      options: [
        {
          id: 'b1',
          label: 'Fijar límites WIP (ej. máx. 1–2 tareas por persona y máx. 4 en QA) y enfocar al equipo en revisar y cerrar las 11 tarjetas en QA antes de abrir nuevas',
          isCorrect: true,
          explanation: 'Correcto: desbloquear el cuello de botella convierte trabajo a medias en valor entregado real.',
        },
        {
          id: 'b2',
          label: 'Abrir 10 tarjetas nuevas en "En progreso" para compensar',
          isCorrect: false,
          explanation: 'Aumentaría aún más el atasco y el tiempo de ciclo (Lead Time).',
        },
        {
          id: 'b3',
          label: 'Ocultar la columna "En QA" del tablero',
          isCorrect: false,
          explanation: 'Esconder el cuello de botella no lo resuelve.',
        },
      ],
    },
  },

  'm52-l4-scrum-en-corto': {
    lessonId: 'm52-l4-scrum-en-corto',
    moduleCode: '5.2',
    badge: 'Scrum · Ceremonias Útiles sin Burocracia',
    scenarioTitle: 'La Daily dura 55 minutos y se convirtió en un interrogatorio de estatus para el jefe',
    scenarioContext:
      'En la reunión diaria de 15 minutos, cada persona lee 10 minutos de tareas pasadas dirigiéndose solo al gerente, mientras nadie menciona que el ambiente de staging lleva 2 días roto.',
    artifactLabel: 'Síntomas de la Daily',
    artifactCode: `Duración real: 55 min (objetivo: 15 min)
Bloqueo crítico (staging caído): no mencionado hasta el día 3`,
    stepA: {
      prompt: 'Paso A · ¿Cuál es el propósito real de una Daily en Scrum?',
      options: [
        {
          id: 'a1',
          label: 'Sincronizar al equipo en <= 15 minutos alrededor del objetivo del sprint para detectar bloqueos hoy y coordinar quién ayuda a quién',
          isCorrect: true,
          explanation: 'Exacto: la Daily es para el equipo que construye, no un reporte burocrático individual.',
        },
        {
          id: 'a2',
          label: 'Resolver diseños de arquitectura detallados de 40 minutos en vivo',
          isCorrect: false,
          explanation: 'Los debates técnicos largos se agendan aparte ("parking lot") solo con los involucrados.',
        },
        {
          id: 'a3',
          label: 'Justificar cuántas horas estuvo sentado cada programador',
          isCorrect: false,
          explanation: 'Eso fomenta miedo y ocultamiento de bloqueos reales.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo corriges el formato desde mañana?',
      options: [
        {
          id: 'b1',
          label: 'Recorrer el tablero de derecha a izquierda (lo más cerca de terminar) en 15 min máximo, levantar bloqueos primero y mover debates largos a sesiones aparte',
          isCorrect: true,
          explanation: 'Correcto: "caminar el tablero" mantiene el foco en terminar entregas y destrabar bloqueos rápido.',
        },
        {
          id: 'b2',
          label: 'Extender la Daily a 90 minutos para cubrir todos los detalles técnicos',
          isCorrect: false,
          explanation: 'Consumiría casi 8 horas semanales por persona en una sola junta.',
        },
        {
          id: 'b3',
          label: 'Prohibir mencionar problemas o bloqueos durante la reunión',
          isCorrect: false,
          explanation: 'Ocultar bloqueos es exactamente lo que hace fracasar el sprint.',
        },
      ],
    },
  },

  'm52-l5-gestion-riesgos': {
    lessonId: 'm52-l5-gestion-riesgos',
    moduleCode: '5.2',
    badge: 'Gestión · Matriz de Riesgos y Contingencia',
    scenarioTitle: 'Dependes de una API gubernamental externa que suele caer los fines de mes justo antes del lanzamiento',
    scenarioContext:
      'Tu producto necesita validar RFC/NIT contra un servicio externo conocido por caídas frecuentes, pero el plan del proyecto no contempla ningún plan B ni pruebas de fallo.',
    artifactLabel: 'Riesgo identificado',
    artifactCode: `Riesgo: API externa de validación caída durante lanzamiento
Probabilidad: Alta | Impacto: Crítico (bloquea 100% de registros)`,
    stepA: {
      prompt: 'Paso A · ¿Cómo se clasifica este riesgo y qué implica para el plan?',
      options: [
        {
          id: 'a1',
          label: 'Riesgo de alta probabilidad y alto impacto: requiere mitigación proactiva y plan de contingencia ANTES del lanzamiento',
          isCorrect: true,
          explanation: 'Exacto: un riesgo crítico conocido nunca se deja a la suerte.',
        },
        {
          id: 'a2',
          label: 'No es un riesgo de tu proyecto porque la API pertenece a un tercero',
          isCorrect: false,
          explanation: 'A tu usuario le falla TU aplicación aunque la caída venga de un proveedor externo.',
        },
        {
          id: 'a3',
          label: 'Solo debe documentarse después de que el lanzamiento fracase',
          isCorrect: false,
          explanation: 'La gestión de riesgos busca prevenir o reducir el daño antes de que ocurra.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué plan técnico de mitigación + contingencia reduce el impacto?',
      options: [
        {
          id: 'b1',
          label: 'Implementar timeouts cortos + caché de validaciones previas + cola diferida ("registro en verificación") para que el usuario no quede bloqueado si la API cae',
          isCorrect: true,
          explanation: 'Correcto: degradación elegante (graceful degradation) mantiene el negocio operando aunque falle el tercero.',
        },
        {
          id: 'b2',
          label: 'Lanzar sin timeouts y esperar que la API externa no se caiga ese día',
          isCorrect: false,
          explanation: 'Si la API se cuelga, bloqueará todos tus hilos y tumbará tu servidor completo.',
        },
        {
          id: 'b3',
          label: 'Cancelar el proyecto entero sin evaluar alternativas',
          isCorrect: false,
          explanation: 'Existen patrones simples (cola asíncrona + caché) para mitigar el riesgo.',
        },
      ],
    },
  },

  // === 5.3 BI (4) ===
  'm53-l1-que-es-kpi': {
    lessonId: 'm53-l1-que-es-kpi',
    moduleCode: '5.3',
    badge: 'BI · Diseño de KPIs Accionables',
    scenarioTitle: 'El equipo de producto tiene 42 métricas en un Excel, pero nadie sabe si el producto mejora o empeora',
    scenarioContext:
      'Para la plataforma SaaS de citas, el objetivo trimestral es reducir cancelaciones y aumentar retención, pero el reporte semanal lista 42 contadores sin meta ni responsable.',
    artifactLabel: 'Reporte actual (sin foco)',
    artifactCode: `Objetivo: Mejorar retención trimestral
Métricas mostradas: 42 números (clics en footer, descargas totales, horas de servidor...)`,
    stepA: {
      prompt: 'Paso A · ¿Qué le falta a un número cualquiera para ser un KPI real?',
      options: [
        {
          id: 'a1',
          label: 'Estar atado directamente a un objetivo de negocio, tener una meta/umbral claro y guiar una decisión concreta si sube o baja',
          isCorrect: true,
          explanation: 'Exacto: si tienes 42 "KPIs", en realidad no tienes foco; un equipo suele operar con 3–5 KPIs clave.',
        },
        {
          id: 'a2',
          label: 'Tener al menos 6 decimales y un color distinto por fila',
          isCorrect: false,
          explanation: 'El formato visual no convierte un contador irrelevante en un indicador clave.',
        },
        {
          id: 'a3',
          label: 'Incluir solo métricas que siempre suben mes a mes',
          isCorrect: false,
          explanation: 'Las métricas acumuladas que solo suben esconden caídas reales de rendimiento.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cuál es un KPI bien definido para el objetivo de retención?',
      options: [
        {
          id: 'b1',
          label: '"Retención de clientes activos a 30 días >= 82% y tasa de cancelación mensual (Churn) <= 4%"',
          isCorrect: true,
          explanation: 'Correcto: es medible, comparable en el tiempo, ligado al objetivo y dispara acciones claras si cae.',
        },
        {
          id: 'b2',
          label: '"Total acumulado histórico de cuentas creadas desde 2022"',
          isCorrect: false,
          explanation: 'Ese número siempre crece aunque el 90% de los usuarios abandone la app al segundo día.',
        },
        {
          id: 'b3',
          label: '"Cantidad de líneas de código escritas por el equipo"',
          isCorrect: false,
          explanation: 'Más líneas de código no significan mejor retención ni mejor software.',
        },
      ],
    },
  },

  'm53-l2-metricas-vanidad-vs-utiles': {
    lessonId: 'm53-l2-metricas-vanidad-vs-utiles',
    moduleCode: '5.3',
    badge: 'BI · Métricas de Vanidad vs Accionables',
    scenarioTitle: 'Marketing celebra 50,000 registros nuevos este mes, pero los ingresos cayeron 12%',
    scenarioContext:
      'Una campaña regaló pruebas gratis sin verificar tarjeta ni necesidad real. Los registros se dispararon, pero casi nadie completó su primer flujo ni pagó.',
    artifactLabel: 'Embudo del mes',
    artifactCode: `Registros nuevos: 50,000 (+400%)
Usuarios que completaron onboarding: 1,100 (2.2%)
Conversión a pago: 0.3% | Ingresos mensuales: -12%`,
    stepA: {
      prompt: 'Paso A · ¿Por qué "50,000 registros" fue aquí una métrica de vanidad?',
      options: [
        {
          id: 'a1',
          label: 'Luce espectacular en una diapositiva, pero oculta que el 97.8% no se activó ni generó valor/ingresos reales',
          isCorrect: true,
          explanation: 'Exacto: las métricas de vanidad hacen sentir bien sin decirte si el producto retiene o es rentable.',
        },
        {
          id: 'a2',
          label: 'Porque 50,000 es un número par',
          isCorrect: false,
          explanation: 'El problema es la desconexión entre volumen bruto de registros y activación/ingresos.',
        },
        {
          id: 'a3',
          label: 'Porque nunca se debe medir cuántos usuarios se registran',
          isCorrect: false,
          explanation: 'Los registros sirven solo si se analizan junto a activación, retención y conversión.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué métrica accionable debe guiar el siguiente ajuste del equipo?',
      options: [
        {
          id: 'b1',
          label: 'Tasa de activación por cohorte y canal (% que completa el primer flujo clave en 7 días) + CAC frente a ingresos generados',
          isCorrect: true,
          explanation: 'Correcto: revela qué canal trae usuarios reales y en qué paso del onboarding se pierden.',
        },
        {
          id: 'b2',
          label: 'Duplicar el presupuesto de la misma campaña para llegar a 100,000 registros vacíos',
          isCorrect: false,
          explanation: 'Quemaría el doble de dinero atrayendo usuarios que no se activan.',
        },
        {
          id: 'b3',
          label: 'Quitar los ingresos del reporte para enfocarse solo en registros',
          isCorrect: false,
          explanation: 'Esconder el problema financiero pone en riesgo la empresa.',
        },
      ],
    },
  },

  'm53-l3-diseno-tableros': {
    lessonId: 'm53-l3-diseno-tableros',
    moduleCode: '5.3',
    badge: 'BI · Diseño de Tableros Legibles',
    scenarioTitle: 'Nadie abre el dashboard ejecutivo porque tarda 20s y mezcla 19 gráficas sin jerarquía',
    scenarioContext:
      'El tablero principal tiene 19 gráficos en desorden (incluyendo 4 pasteles de 15 rebanadas) con colores neón y sin contexto de comparación contra el mes anterior.',
    artifactLabel: 'Auditoría de Dashboard v1',
    artifactCode: `Gráficas en 1 pantalla: 19 | Pasteles con 15 categorías: 4
Contexto temporal (vs mes anterior / meta): ausente`,
    stepA: {
      prompt: 'Paso A · ¿Por qué este tablero falla en su objetivo de apoyar decisiones en < 10 segundos?',
      options: [
        {
          id: 'a1',
          label: 'Satura la carga cognitiva sin jerarquía visual ni puntos de referencia (meta / periodo anterior) y usa pasteles ilegibles para muchas categorías',
          isCorrect: true,
          explanation: 'Exacto: un buen tablero va de lo general a lo específico: 3–5 tarjetas KPI con delta arriba y gráficas claras debajo.',
        },
        {
          id: 'a2',
          label: 'Faltaron animaciones giratorias en los gráficos de pastel',
          isCorrect: false,
          explanation: 'Más ruido visual empeora la legibilidad.',
        },
        {
          id: 'a3',
          label: 'Los ejecutivos prefieren leer tablas de 50,000 filas crudas',
          isCorrect: false,
          explanation: 'Necesitan síntesis clara con posibilidad de profundizar (drill-down) solo si algo se desvía.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo rediseñas el tablero para que sea realmente útil?',
      options: [
        {
          id: 'b1',
          label: 'Poner 4 KPIs clave arriba con variación vs mes anterior y meta, reemplazar pasteles de 15 categorías por barras horizontales ordenadas y separar detalles en pestañas secundarias',
          isCorrect: true,
          explanation: 'Correcto: en 5 segundos el lector sabe qué está en verde, qué requiere atención y dónde profundizar.',
        },
        {
          id: 'b2',
          label: 'Agregar 10 gráficos más para que no falte ningún dato en la primera pantalla',
          isCorrect: false,
          explanation: 'Aumentaría aún más la saturación y el tiempo de carga.',
        },
        {
          id: 'b3',
          label: 'Usar 15 colores saturados distintos en cada barra',
          isCorrect: false,
          explanation: 'El color debe reservarse con intención (destacar alertas o la serie principal).',
        },
      ],
    },
  },

  'm53-l4-decisiones-con-datos': {
    lessonId: 'm53-l4-decisiones-con-datos',
    moduleCode: '5.3',
    badge: 'BI · Correlación vs Causalidad',
    scenarioTitle: 'En diciembre subieron los envíos gratis y las ventas: ¿los envíos gratis causaron el +60%?',
    scenarioContext:
      'El equipo activó envío gratis el 1 de diciembre y las ventas subieron 60% respecto a noviembre. Proponen dejar envío gratis todo el año asumiendo que fue la causa única.',
    artifactLabel: 'Datos observados',
    artifactCode: `Noviembre (sin envío gratis): $100,000
Diciembre (envío gratis + Navidad): $160,000 (+60%)
Margen por pedido con envío gratis: cae de 25% a 8%`,
    stepA: {
      prompt: 'Paso A · ¿Qué sesgo analítico existe al concluir que el envío gratis causó el +60%?',
      options: [
        {
          id: 'a1',
          label: 'Confundir correlación con causalidad ignorando una variable confusora gigante (estacionalidad navideña de diciembre)',
          isCorrect: true,
          explanation: 'Exacto: en diciembre casi todo el comercio sube por temporada; atribuirlo todo al envío gratis puede destruir el margen en enero.',
        },
        {
          id: 'a2',
          label: 'Que diciembre tiene 31 días y noviembre 30',
          isCorrect: false,
          explanation: 'Un día extra explica ~3%, no un +60%; el factor principal es la temporada navideña.',
        },
        {
          id: 'a3',
          label: 'Que el margen bruto no importa en un negocio',
          isCorrect: false,
          explanation: 'Si el envío gratis reduce el margen de 25% a 8%, vender lo mismo en enero daría pérdidas.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo validas si el envío gratis realmente es rentable en temporada normal?',
      options: [
        {
          id: 'b1',
          label: 'Correr una prueba controlada (A/B test en enero o envío gratis solo sobre ticket mínimo) comparando margen neto entre grupo control y grupo con promoción',
          isCorrect: true,
          explanation: 'Correcto: un experimento A/B aísla la causalidad real y mide rentabilidad neta, no solo volumen.',
        },
        {
          id: 'b2',
          label: 'Activar envío gratis sin mínimo todo el año y revisar en diciembre próximo',
          isCorrect: false,
          explanation: 'Podría quemar toda la utilidad anual en pocos meses.',
        },
        {
          id: 'b3',
          label: 'Comparar diciembre contra un día feriado al azar',
          isCorrect: false,
          explanation: 'Seguirá sesgado por estacionalidad sin grupo de control simultáneo.',
        },
      ],
    },
  },

  // === 5.4 Comunicación e Investigación (4) ===
  'm54-l1-buscar-documentacion': {
    lessonId: 'm54-l1-buscar-documentacion',
    moduleCode: '5.4',
    badge: 'Investigación · Documentación Oficial',
    scenarioTitle: 'Copiaste un snippet de un blog de 2021 y falla en producción por API deprecada',
    scenarioContext:
      'Usaste una solución de un foro de 2021 para configurar React Router / FastAPI, pero el proyecto usa la versión 2026 y falla con métodos que ya no existen.',
    artifactLabel: 'Error al compilar',
    artifactCode: `TypeError: Switch is not exported from 'react-router-dom' (v7 installed)
Fuente usada: blog personal de 2021 (para v5)`,
    stepA: {
      prompt: 'Paso A · ¿Por qué falló la solución encontrada en internet?',
      options: [
        {
          id: 'a1',
          label: 'No verificaste la versión instalada en `package.json` ni consultaste la documentación oficial / guía de migración de esa versión',
          isCorrect: true,
          explanation: 'Exacto: los blogs envejecen rápido; la fuente de verdad siempre es la documentación oficial de tu versión exacta.',
        },
        {
          id: 'a2',
          label: 'Porque las librerías open-source nunca cambian entre versiones mayores',
          isCorrect: false,
          explanation: 'En SemVer (ej. v5 -> v7), los cambios de versión mayor introducen cambios incompatibles (breaking changes).',
        },
        {
          id: 'a3',
          label: 'Porque TypeScript borra librerías antiguas automáticamente',
          isCorrect: false,
          explanation: 'TypeScript solo avisa que el símbolo no existe en la versión instalada.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cuál es el hábito profesional para investigar un error de librería?',
      options: [
        {
          id: 'b1',
          label: 'Revisar la versión exacta en `package.json`/`requirements.txt`, consultar la documentación oficial + Release Notes/Migration Guide y reproducir en un ejemplo mínimo',
          isCorrect: true,
          explanation: 'Correcto: ahorra horas de prueba y error con tutoriales obsoletos.',
        },
        {
          id: 'b2',
          label: 'Bajar la librería a la versión de 2020 llena de vulnerabilidades para que coincida con el blog',
          isCorrect: false,
          explanation: 'Degradar versiones introduce vulnerabilidades de seguridad y deuda técnica.',
        },
        {
          id: 'b3',
          label: 'Seguir pegando snippets al azar de foros hasta que uno compile',
          isCorrect: false,
          explanation: 'Programar por azar introduce bugs difíciles de mantener.',
        },
      ],
    },
  },

  'm54-l2-escribir-readmes': {
    lessonId: 'm54-l2-escribir-readmes',
    moduleCode: '5.4',
    badge: 'Documentación · README Accionable',
    scenarioTitle: 'Un nuevo integrante tarda 2 días en levantar tu repositorio en su computadora',
    scenarioContext:
      'El `README.md` del proyecto solo dice `# Mi Proyecto — hecho con React y Node`. No indica qué versión de Node usar, qué variables `.env` hacen falta ni cómo cargar datos iniciales.',
    artifactLabel: 'README.md actual',
    artifactCode: `# mi-app
Aplicación web de inventario.
Ejecutar: npm start (falla si falta DATABASE_URL y Redis)`,
    stepA: {
      prompt: 'Paso A · ¿Por qué un README incompleto cuesta dinero y tiempo a todo el equipo?',
      options: [
        {
          id: 'a1',
          label: 'Obliga a cada nuevo dev (o reclutador técnico) a interrumpir al equipo o adivinar prerrequisitos, variables `.env` y comandos para arrancar',
          isCorrect: true,
          explanation: 'Exacto: el README es la puerta de entrada del repositorio y debe permitir levantar el proyecto en minutos.',
        },
        {
          id: 'a2',
          label: 'Porque GitHub cobra más si el README es corto',
          isCorrect: false,
          explanation: 'El costo real son horas perdidas de onboarding y mala impresión en tu portafolio.',
        },
        {
          id: 'a3',
          label: 'Porque `npm start` solo funciona si el README tiene emojis',
          isCorrect: false,
          explanation: 'Lo que importa es la precisión técnica (prerrequisitos, `.env.example`, comandos), no adornos.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué secciones mínimas hacen excelente a un `README.md`?',
      options: [
        {
          id: 'b1',
          label: 'Qué resuelve + arquitectura breve + prerrequisitos + archivo `.env.example` + pasos exactos para instalar, correr en local y ejecutar tests',
          isCorrect: true,
          explanation: 'Correcto: cualquier persona puede clonar, configurar y verificar el proyecto en menos de 10 minutos.',
        },
        {
          id: 'b2',
          label: 'Pegar las contraseñas reales de producción dentro del README para ahorrar tiempo',
          isCorrect: false,
          explanation: 'Jamás pongas secretos reales en un README; usa `.env.example` con valores ficticios.',
        },
        {
          id: 'b3',
          label: 'Escribir una biografía de 4 páginas sin ningún comando de instalación',
          isCorrect: false,
          explanation: 'El lector busca instrucciones claras y reproducibles, no relleno.',
        },
      ],
    },
  },

  'm54-l3-decisiones-cortas-adr': {
    lessonId: 'm54-l3-decisiones-cortas-adr',
    moduleCode: '5.4',
    badge: 'Arquitectura · ADRs (Architecture Decision Records)',
    scenarioTitle: 'Un nuevo senior propone rehacer todo en MongoDB porque nadie recuerda por qué eligieron PostgreSQL',
    scenarioContext:
      'Hace 8 meses el equipo evaluó PostgreSQL vs MongoDB durante 2 semanas y eligió PostgreSQL por transacciones ACID, pero la decisión solo quedó en un hilo viejo de chat.',
    artifactLabel: 'Contexto perdido',
    artifactCode: `docs/adr/ -> (carpeta no existe)
Debate en Slack hace 8 meses -> expirado en plan gratuito`,
    stepA: {
      prompt: 'Paso A · ¿Qué problema resuelve un ADR (Architecture Decision Record) versionado en el repo?',
      options: [
        {
          id: 'a1',
          label: 'Captura en 1 página el contexto, alternativas evaluadas, decisión y consecuencias/trade-offs para no repetir debates ni rehacer arquitectura a ciegas',
          isCorrect: true,
          explanation: 'Exacto: el código muestra el "qué", pero los ADRs preservan el "por qué" junto al código en Git.',
        },
        {
          id: 'a2',
          label: 'Reemplaza por completo a las pruebas unitarias del sistema',
          isCorrect: false,
          explanation: 'Los ADRs documentan decisiones clave de diseño, no sustituyen tests.',
        },
        {
          id: 'a3',
          label: 'Sirve para prohibir que la arquitectura evolucione en el futuro',
          isCorrect: false,
          explanation: 'Un ADR puede ser superado (`Superseded`) por un ADR nuevo cuando cambian las restricciones reales.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Dónde y cómo debes documentar decisiones arquitectónicas importantes?',
      options: [
        {
          id: 'b1',
          label: 'Crear `docs/adr/001-eleccion-postgresql.md` en Git con: Contexto, Opciones consideradas, Decisión, Consecuencias (pros/contras) y estado (`Accepted`)',
          isCorrect: true,
          explanation: 'Correcto: corto, legible en 3 minutos, versionado en PRs y disponible para todo futuro integrante.',
        },
        {
          id: 'b2',
          label: 'Escribir un documento Word de 80 páginas guardado en la laptop personal del Tech Lead',
          isCorrect: false,
          explanation: 'Nadie lee documentos gigantes fuera del repositorio y se desactualizan rápido.',
        },
        {
          id: 'b3',
          label: 'Dejarlo solo en notas de voz en WhatsApp',
          isCorrect: false,
          explanation: 'Imposible de buscar, auditar o consultar meses después.',
        },
      ],
    },
  },

  'm54-l4-presentaciones-no-tecnicos': {
    lessonId: 'm54-l4-presentaciones-no-tecnicos',
    moduleCode: '5.4',
    badge: 'Comunicación · Traducir Riesgo Técnico a Negocio',
    scenarioTitle: 'Dirección rechazó tu propuesta de refactor porque la presentaste llena de jerga sin impacto de negocio',
    scenarioContext:
      'Pediste 2 semanas para mejorar el módulo de inventario diciendo: "Hay acoplamiento ciclomático y falta normalización en 3NF con índices B-Tree". Dirección respondió: "Eso no genera ventas, seguimos con funciones nuevas".',
    artifactLabel: 'Mensaje original enviado a Dirección',
    artifactCode: `"Necesitamos 2 sprints para reducir deuda ciclomática y aplicar 3NF + índices B-Tree."
Respuesta de Dirección: "Rechazado, no vemos el retorno."`,
    stepA: {
      prompt: 'Paso A · ¿Por qué Dirección rechazó una mejora técnica que sí era importante?',
      options: [
        {
          id: 'a1',
          label: 'Usaste jerga interna sin traducirla a impacto medible para el negocio (tiempo perdido, bugs en clientes, costo de servidor o velocidad futura)',
          isCorrect: true,
          explanation: 'Exacto: negocio decide sobre ingresos, costos, riesgo y tiempo al mercado; tu rol es tender el puente.',
        },
        {
          id: 'a2',
          label: 'Porque a Dirección nunca le importa que el sistema falle',
          isCorrect: false,
          explanation: 'Sí les importa, pero necesitan ver el impacto real en clientes y costos.',
        },
        {
          id: 'a3',
          label: 'Porque 2 semanas es imposible de aprobar en cualquier empresa',
          isCorrect: false,
          explanation: 'Las inversiones técnicas se aprueban cuando el retorno y riesgo evitado están claros.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo reformulas el mensaje en lenguaje ejecutivo claro?',
      options: [
        {
          id: 'b1',
          label: '"El módulo actual provoca 4 fallos de stock por semana y retrasa cada mejora 3 días. Invertir 1 semana ahora elimina esos incidentes y ahorra ~30% en entregas del trimestre"',
          isCorrect: true,
          explanation: 'Correcto: traduces la causa técnica a dolor visible, costo acotado y beneficio medible.',
        },
        {
          id: 'b2',
          label: 'Agregar 15 siglas técnicas más para sonar más experto',
          isCorrect: false,
          explanation: 'Más jerga aumenta la distancia con audiencias no técnicas.',
        },
        {
          id: 'b3',
          label: 'Hacer el refactor a escondidas sin avisar a nadie',
          isCorrect: false,
          explanation: 'Ocultar trabajo destruye la transparencia y confianza con producto.',
        },
      ],
    },
  },

  // === 5.5 Gestión de la Innovación (4) ===
  'm55-l1-detectar-problemas': {
    lessonId: 'm55-l1-detectar-problemas',
    moduleCode: '5.5',
    badge: 'Innovación · Problema Real vs Solución Enamorada',
    scenarioTitle: 'Pasaron 4 meses programando una app con IA que nadie usa porque resolvía un problema inventado',
    scenarioContext:
      'El equipo construyó una app completa sin entrevistar a un solo usuario real. Al lanzarla, los clientes dijeron: "Está bonita, pero nosotros ya resolvemos eso gratis en 10 segundos con WhatsApp".',
    artifactLabel: 'Resultado tras 4 meses de desarrollo',
    artifactCode: `Entrevistas a usuarios previas: 0 | Meses de código: 4
Usuarios activos en Semana 2: 3 (el propio equipo)`,
    stepA: {
      prompt: 'Paso A · ¿Cuál fue el error raíz de producto?',
      options: [
        {
          id: 'a1',
          label: 'Enamorarse de una solución y construir 4 meses antes de validar si existía un dolor frecuente y valioso para el usuario',
          isCorrect: true,
          explanation: 'Exacto: construir software excelente para un problema que nadie tiene es la forma más cara de fallar.',
        },
        {
          id: 'a2',
          label: 'Faltó usar un framework más moderno para el frontend',
          isCorrect: false,
          explanation: 'Ningún framework salva un producto sin necesidad real detrás.',
        },
        {
          id: 'a3',
          label: 'Debieron programar 8 meses más antes de mostrarla',
          isCorrect: false,
          explanation: 'Solo habría multiplicado el tiempo perdido.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué haces en los primeros 5 días de cualquier nueva idea?',
      options: [
        {
          id: 'b1',
          label: 'Entrevistar 8–10 usuarios reales preguntando cómo resuelven hoy el problema (hechos pasados, no "¿te gustaría mi app?") y medir cuánto tiempo o dinero pierden',
          isCorrect: true,
          explanation: 'Correcto: preguntas sobre comportamientos pasados reales (estilo Mom Test) revelan dolores verdaderos.',
        },
        {
          id: 'b2',
          label: 'Preguntar a familiares si creen que tu idea es buena',
          isCorrect: false,
          explanation: 'Los familiares te dirán que sí por cortesía, no porque vayan a pagarla o usarla.',
        },
        {
          id: 'b3',
          label: 'Diseñar primero el logo y comprar 10 dominios web',
          isCorrect: false,
          explanation: 'Eso posterga la validación del problema real.',
        },
      ],
    },
  },

  'm55-l2-validacion-rapida': {
    lessonId: 'm55-l2-validacion-rapida',
    moduleCode: '5.5',
    badge: 'Innovación · Prototipado y Validación Rápida',
    scenarioTitle: 'Necesitas validar si talleres mecánicos pagarían por recordatorios automáticos de mantenimiento',
    scenarioContext:
      'Tienes una hipótesis de negocio pero solo 1 semana libre y presupuesto mínimo. Dudas entre programar el backend completo o validar la demanda primero.',
    artifactLabel: 'Hipótesis a validar',
    artifactCode: `Hipótesis: Dueños de talleres pagarán $29/mes por avisar mantenimiento por WhatsApp
Presupuesto de validación: $0–$50 | Plazo: 5 días`,
    stepA: {
      prompt: 'Paso A · ¿Cuál es la forma más rápida y honesta de validar esta hipótesis sin desperdiciar meses?',
      options: [
        {
          id: 'a1',
          label: 'Probar con un prototipo navegable o prueba "Conserje" manual con 3–5 talleres reales midiendo si aceptan pre-pagar o comprometerse con datos reales',
          isCorrect: true,
          explanation: 'Exacto: validar intención real (tiempo, datos o compromiso de pago) antes de automatizar reduce el riesgo al mínimo.',
        },
        {
          id: 'a2',
          label: 'Construir una app móvil iOS/Android + microservicios antes de hablar con un taller',
          isCorrect: false,
          explanation: 'Tardaría meses sin saber siquiera si el dueño del taller valora el servicio.',
        },
        {
          id: 'a3',
          label: 'Hacer una encuesta de Instagram a gente que no tiene taller',
          isCorrect: false,
          explanation: 'Encuestar fuera de tu segmento objetivo produce datos inútiles.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué señal confirma de verdad que vale la pena construir la versión automatizada?',
      options: [
        {
          id: 'b1',
          label: 'Al menos 3 talleres te entregan su lista real de clientes para correr el piloto manual y confirman disposición de pago tras ver citas recuperadas',
          isCorrect: true,
          explanation: 'Correcto: evidencia de comportamiento real (no cumplidos) valida la propuesta de valor.',
        },
        {
          id: 'b2',
          label: '50 likes en una publicación de redes sociales',
          isCorrect: false,
          explanation: 'Los likes no equivalen a clientes dispuestos a pagar.',
        },
        {
          id: 'b3',
          label: 'Que el prototipo en Figma tenga 100 pantallas',
          isCorrect: false,
          explanation: 'El tamaño del diseño no valida demanda del mercado.',
        },
      ],
    },
  },

  'm55-l3-definir-mvp': {
    lessonId: 'm55-l3-definir-mvp',
    moduleCode: '5.5',
    badge: 'Producto · Definición de MVP',
    scenarioTitle: 'Tu "MVP" de plataforma de cursos ya tiene 24 funciones y fecha estimada de 11 meses',
    scenarioContext:
      'El backlog del MVP incluye: chat en vivo, gamificación 3D, app móvil, foro, certificados blockchain, afiliados y panel multi-idioma, además de reproducir lecciones.',
    artifactLabel: 'Backlog actual de v1',
    artifactCode: `Funciones marcadas como "MVP obligatorio": 24
Tiempo estimado: 11 meses | Flujo central: tomar lección y practicar`,
    stepA: {
      prompt: 'Paso A · ¿Por qué esa lista dejó de ser un MVP (Producto Mínimo Viable)?',
      options: [
        {
          id: 'a1',
          label: 'Un MVP debe ser la versión más pequeña que entregue el valor central con calidad real para aprender del mercado en semanas, no en 11 meses',
          isCorrect: true,
          explanation: 'Exacto: si todo es "prioridad 1", nada está priorizado.',
        },
        {
          id: 'a2',
          label: 'Porque un MVP debe lanzarse roto y sin funcionar',
          isCorrect: false,
          explanation: 'Mínimo significa acotado en alcance, NO roto; la "V" es de Viable y utilizable.',
        },
        {
          id: 'a3',
          label: 'Porque faltó agregar realidad virtual a la lista',
          isCorrect: false,
          explanation: 'Añadir más alcance aleja aún más el lanzamiento.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo recortas al MVP real usando MoSCoW?',
      options: [
        {
          id: 'b1',
          label: 'Dejar en Must-Have solo el flujo central (ver lecciones + práctica + progreso guardado) para lanzar en 4–6 semanas y mover chat/afiliados/3D a Won\'t-Have de v1',
          isCorrect: true,
          explanation: 'Correcto: entregas valor real rápido y decides qué construir después con datos de usuarios reales.',
        },
        {
          id: 'b2',
          label: 'Hacer las 24 funciones a medias sin terminar ninguna bien',
          isCorrect: false,
          explanation: '24 funciones rotas dan peor experiencia que 3 funciones excelentes.',
        },
        {
          id: 'b3',
          label: 'Recortar la reproducción de lecciones y dejar solo el foro',
          isCorrect: false,
          explanation: 'Eliminarías la propuesta de valor principal.',
        },
      ],
    },
  },

  'm55-l4-iterar-feedback': {
    lessonId: 'm55-l4-iterar-feedback',
    moduleCode: '5.5',
    badge: 'Producto · Iterar con Feedback Real',
    scenarioTitle: 'Un solo cliente ruidoso pide rediseñar toda la app, mientras el 80% abandona en el paso 2 del registro',
    scenarioContext:
      'Tienes dos insumos: (1) un usuario que escribió 5 correos pidiendo un tema morado personalizado, y (2) analítica + 6 sesiones grabadas mostrando que 80% abandona porque el formulario de registro pide 14 campos obligatorios.',
    artifactLabel: 'Evidencia semanal de producto',
    artifactCode: `Solicitud 1 usuario: "Quiero personalizar colores del menú"
Datos reales (400 usuarios): 80% abandona en registro (14 campos obligatorios)`,
    stepA: {
      prompt: 'Paso A · ¿Cómo priorizas entre la solicitud ruidosa y el abandono en el registro?',
      options: [
        {
          id: 'a1',
          label: 'Priorizar la fricción del registro respaldada por datos de 400 usuarios (alto impacto en conversión), no la preferencia estética de un solo caso',
          isCorrect: true,
          explanation: 'Exacto: iterar con evidencia combina observación cualitativa + datos cuantitativos de impacto.',
        },
        {
          id: 'a2',
          label: 'Construir primero siempre lo que pida el último correo que llegó',
          isCorrect: false,
          explanation: 'Seguir el último correo ("sesgo de recencia") descarrila el roadmap.',
        },
        {
          id: 'a3',
          label: 'Agregar 5 campos obligatorios más al registro para filtrar mejor',
          isCorrect: false,
          explanation: 'Empeoraría aún más la tasa de abandono del 80%.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo ejecutas la iteración y mides si funcionó?',
      options: [
        {
          id: 'b1',
          label: 'Reducir el registro a 3 campos esenciales (correo, clave, nombre), lanzar y comparar la tasa de finalización durante 7 días frente al 20% base',
          isCorrect: true,
          explanation: 'Correcto: cierras el ciclo construir → medir → aprender con una métrica antes/después clara.',
        },
        {
          id: 'b2',
          label: 'Hacer el cambio sin medir nada y asumir que mejoró',
          isCorrect: false,
          explanation: 'Sin medir el resultado no sabes si la iteración resolvió el problema.',
        },
        {
          id: 'b3',
          label: 'Ignorar a los usuarios y rediseñar el logo',
          isCorrect: false,
          explanation: 'No ataca el cuello de botella real.',
        },
      ],
    },
  },

  // === 5.6 Proyecto Final Integrador (5) ===
  'm56-p1-idea-mvp': {
    lessonId: 'm56-p1-idea-mvp',
    moduleCode: '5.6',
    badge: 'Proyecto Final · Paso 1 Alcance MVP',
    scenarioTitle: 'Tu proyecto final de portafolio intenta clonar "un ERP completo como SAP" en 3 semanas',
    scenarioContext:
      'Para graduarte y mostrar en entrevistas, planeas construir contabilidad, nómina, inventario, CRM y facturación en 3 semanas trabajando solo.',
    artifactLabel: 'Propuesta inicial de Proyecto Final',
    artifactCode: `Alcance propuesto: 5 módulos empresariales completos | Plazo: 3 semanas
Resultado probable: 5 módulos incompletos sin deploy ni tests`,
    stepA: {
      prompt: 'Paso A · ¿Por qué un proyecto enorme sin terminar perjudica tu portafolio frente a uno acotado y en producción?',
      options: [
        {
          id: 'a1',
          label: 'Los reclutadores y líderes técnicos valoran un problema real resuelto de punta a punta (URL viva, tests, README y buenas decisiones) mucho más que un clon gigante a medias',
          isCorrect: true,
          explanation: 'Exacto: profundidad y calidad en un flujo real superan a 20 pantallas vacías.',
        },
        {
          id: 'a2',
          label: 'Porque GitHub no permite repositorios de inventario',
          isCorrect: false,
          explanation: 'El problema es el alcance desmedido para 3 semanas, no el tema.',
        },
        {
          id: 'a3',
          label: 'Porque no importa si el proyecto compila o despliega',
          isCorrect: false,
          explanation: 'Un proyecto desplegado y verificable marca toda la diferencia en entrevistas.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo defines el alcance ganador para tu Proyecto Final?',
      options: [
        {
          id: 'b1',
          label: 'Elegir 1 flujo vertical completo (ej. control de inventario con alertas de stock mínimo, auth, API REST, BD relacional, tests y deploy HTTPS)',
          isCorrect: true,
          explanation: 'Correcto: demostrable en 2 minutos, sólido técnicamente y terminable en 3 semanas.',
        },
        {
          id: 'b2',
          label: 'Construir solo el frontend con datos falsos en memoria sin API ni BD',
          isCorrect: false,
          explanation: 'Un proyecto final integrador debe demostrar conexión real frontend-backend-datos.',
        },
        {
          id: 'b3',
          label: 'Copiar un tutorial exacto sin cambiar nada ni entenderlo',
          isCorrect: false,
          explanation: 'En entrevista técnica te preguntarán por tus decisiones y trade-offs; copiar se nota de inmediato.',
        },
      ],
    },
  },

  'm56-p2-diseno-modelo-datos': {
    lessonId: 'm56-p2-diseno-modelo-datos',
    moduleCode: '5.6',
    badge: 'Proyecto Final · Paso 2 Modelo de Datos',
    scenarioTitle: 'Guardaste todos los ítems de un pedido como un texto separado por comas en una sola columna',
    scenarioContext:
      'En tu tabla `pedidos` creaste la columna `productos_csv = "Teclado:2,Mouse:1"`. Ahora necesitas calcular cuánto se vendió de cada producto este mes y actualizar stock.',
    artifactLabel: 'Esquema problemático',
    artifactCode: `pedidos(id, cliente_id, productos_csv TEXT)
-- Ejemplo: (1, 5, "Teclado:2,Mouse:1") -> imposible usar JOIN o FK`,
    stepA: {
      prompt: 'Paso A · ¿Por qué este modelo de datos bloquea consultas y rompe integridad?',
      options: [
        {
          id: 'a1',
          label: 'Viola la Primera Forma Normal (valores no atómicos): impide llaves foráneas a `productos`, consultas `SUM/GROUP BY` e integridad de precios',
          isCorrect: true,
          explanation: 'Exacto: una relación muchos-a-muchos (pedidos ↔ productos) requiere una tabla intermedia `pedido_items`.',
        },
        {
          id: 'a2',
          label: 'SQL no soporta columnas de tipo `TEXT`',
          isCorrect: false,
          explanation: 'SQL soporta `TEXT`, pero no debe usarse para empaquetar relaciones estructuradas.',
        },
        {
          id: 'a3',
          label: 'Faltó usar punto y coma en lugar de coma',
          isCorrect: false,
          explanation: 'Cambiar el separador mantiene exactamente el mismo problema de diseño.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué modelo relacional corrige esto limpiamente?',
      options: [
        {
          id: 'b1',
          label: 'Crear tabla intermedia `pedido_items(id, pedido_id FK, producto_id FK, cantidad, precio_unitario)` preservando el precio histórico de la venta',
          isCorrect: true,
          explanation: 'Correcto: permite `JOIN`, reportes exactos, integridad referencial y conserva el precio al que se vendió.',
        },
        {
          id: 'b2',
          label: 'Crear 20 columnas `prod1`, `prod2`, ..., `prod20` en `pedidos`',
          isCorrect: false,
          explanation: 'Sigue siendo un antipatrón rígido y difícil de consultar con SQL.',
        },
        {
          id: 'b3',
          label: 'Borrar los precios de la base de datos',
          isCorrect: false,
          explanation: 'Destruiría la facturación y reportes históricos.',
        },
      ],
    },
  },

  'm56-p3-codigo-api': {
    lessonId: 'm56-p3-codigo-api',
    moduleCode: '5.6',
    badge: 'Proyecto Final · Paso 3 Contratos API y Estados UI',
    scenarioTitle: 'Cuando la API tarda 2 segundos o devuelve 400, la pantalla se queda en blanco sin feedback',
    scenarioContext:
      'Tu frontend hace `fetch("/api/pedidos")` asumiendo que siempre devuelve `200 OK` al instante. Cuando el servidor valida un error `400` o tarda en responder, la app crashea o el usuario hace clic 4 veces creando 4 pedidos.',
    artifactLabel: 'Frontend sin estados de carga ni error',
    artifactCode: `const res = await fetch('/api/pedidos', { method: 'POST', body });
const data = await res.json();
setItems(data.items); // undefined si res.status === 400 -> crash`,
    stepA: {
      prompt: 'Paso A · ¿Qué fallos de integración cliente-servidor están ocurriendo?',
      options: [
        {
          id: 'a1',
          label: 'No se verifica `res.ok`, no se maneja estado de error/vacío ni se deshabilita el botón durante `isLoading` para evitar envíos duplicados',
          isCorrect: true,
          explanation: 'Exacto: toda llamada de red en una app real tiene 4 estados: cargando, éxito, vacío y error.',
        },
        {
          id: 'a2',
          label: '`fetch` solo puede usarse con peticiones `GET`',
          isCorrect: false,
          explanation: '`fetch` soporta todos los métodos HTTP.',
        },
        {
          id: 'a3',
          label: 'El backend nunca debe devolver códigos `400`',
          isCorrect: false,
          explanation: '`400 Bad Request` es el código correcto cuando los datos enviados son inválidos.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo dejas la integración lista para producción?',
      options: [
        {
          id: 'b1',
          label: 'Manejar estados `loading` (deshabilitando el botón), `error` (mostrando el mensaje claro de la API si `!res.ok`), `empty` y `data` con `try/catch/finally`',
          isCorrect: true,
          explanation: 'Correcto: evita clics duplicados, pantallas en blanco y errores silenciosos.',
        },
        {
          id: 'b2',
          label: 'Hacer que el backend devuelva siempre `200 OK` incluso cuando hay errores',
          isCorrect: false,
          explanation: 'Rompe la semántica HTTP y oculta fallos en monitoreo y cliente.',
        },
        {
          id: 'b3',
          label: 'Recargar toda la página (`location.reload()`) si algo falla',
          isCorrect: false,
          explanation: 'Borra lo que escribió el usuario y no le explica qué corregir.',
        },
      ],
    },
  },

  'm56-p4-qa-seguridad': {
    lessonId: 'm56-p4-qa-seguridad',
    moduleCode: '5.6',
    badge: 'Proyecto Final · Paso 4 Auditoría QA y AppSec',
    scenarioTitle: 'Checklist pre-lanzamiento detecta 3 problemas críticos antes de publicar tu proyecto final',
    scenarioContext:
      'Al auditar tu app antes del deploy encuentras: (1) contraseñas guardadas en texto plano, (2) CORS con `*` + credenciales y (3) 0 pruebas del flujo de pago.',
    artifactLabel: 'Reporte de auditoría pre-deploy',
    artifactCode: `[CRÍTICO] users.password almacenado sin hash (texto plano)
[ALTO]    CORS wildcard '*' con credentials: true
[ALTO]    0 tests automatizados en /api/checkout`,
    stepA: {
      prompt: 'Paso A · ¿Cuál de estos hallazgos es un bloqueador absoluto para publicar incluso un MVP de portafolio?',
      options: [
        {
          id: 'a1',
          label: 'Todos los críticos de seguridad (especialmente contraseñas en texto plano): publicar una app con claves sin hash y sin validación básica es inaceptable profesionalmente',
          isCorrect: true,
          explanation: 'Exacto: hashear contraseñas con bcrypt/Argon2, configurar CORS explícito y probar el flujo principal toma horas y eleva tu nivel profesional.',
        },
        {
          id: 'a2',
          label: 'Ninguno, porque es un proyecto de portafolio y nadie revisa el código',
          isCorrect: false,
          explanation: 'En entrevistas técnicas los evaluadores inspeccionan exactamente cómo manejas auth, errores y tests.',
        },
        {
          id: 'a3',
          label: 'Solo importa cambiar el color del botón de login',
          isCorrect: false,
          explanation: 'La seguridad y confiabilidad están muy por encima de detalles cosméticos.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué correcciones aplicas antes de hacer el deploy público?',
      options: [
        {
          id: 'b1',
          label: 'Hashear contraseñas con bcrypt/Argon2, restringir CORS al dominio real del frontend y añadir al menos pruebas unitarias/integración del flujo crítico',
          isCorrect: true,
          explanation: 'Correcto: dejas un proyecto defendible en cualquier revisión técnica senior.',
        },
        {
          id: 'b2',
          label: 'Cifrar las contraseñas invirtiendo el texto al revés (`"1234" -> "4321"`)',
          isCorrect: false,
          explanation: 'Eso no es criptografía; usa siempre bcrypt, scrypt o Argon2.',
        },
        {
          id: 'b3',
          label: 'Borrar la tabla de usuarios del repositorio para que no se note',
          isCorrect: false,
          explanation: 'No corrige el código vulnerable.',
        },
      ],
    },
  },

  'm56-p5-despliegue-presentacion': {
    lessonId: 'm56-p5-despliegue-presentacion',
    moduleCode: '5.6',
    badge: 'Proyecto Final · Paso 5 Deploy y Smoke Test',
    scenarioTitle: 'El build pasó en local, pero al abrir la URL pública en incógnito la pantalla sale en blanco',
    scenarioContext:
      'Desplegaste tu app en GitHub Pages / Vercel. En tu máquina `npm run dev` funcionaba, pero en producción la consola muestra 404 en `/assets/index.js` y `Failed to fetch http://localhost:3000`.',
    artifactLabel: 'Consola del navegador en producción',
    artifactCode: `GET https://mi-user.github.io/assets/index.js 404 (Not Found)
Fetch error: http://localhost:3000/api/items (hardcoded localhost!)`,
    stepA: {
      prompt: 'Paso A · ¿Cuáles son las dos causas exactas de la pantalla en blanco en producción?',
      options: [
        {
          id: 'a1',
          label: 'Ruta base (`base`) mal configurada para subcarpeta de despliegue y URL de la API hardcodeada a `localhost:3000` en lugar de variable de entorno',
          isCorrect: true,
          explanation: 'Exacto: dos clásicos de primer despliegue que se detectan al instante probando `npm run build` + ventana de incógnito.',
        },
        {
          id: 'a2',
          label: 'El navegador en modo incógnito bloquea todo el código JavaScript',
          isCorrect: false,
          explanation: 'Incógnito ejecuta JS normalmente; simplemente no usa tu caché vieja ni cookies locales.',
        },
        {
          id: 'a3',
          label: 'GitHub Pages no soporta aplicaciones hechas con Vite/React',
          isCorrect: false,
          explanation: 'Las soporta perfectamente configurando `base` en `vite.config.ts`.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo corriges y verificas el despliegue final?',
      options: [
        {
          id: 'b1',
          label: 'Configurar `base` correctamente en Vite, leer la URL del backend desde `import.meta.env.VITE_API_URL`, recompilar y ejecutar un smoke test completo en incógnito',
          isCorrect: true,
          explanation: 'Correcto: garantiza carga sin 404 y conexión limpia al backend en producción.',
        },
        {
          id: 'b2',
          label: 'Dejar `localhost:3000` y pedir a quien visite la web que corra tu servidor en su casa',
          isCorrect: false,
          explanation: 'Nadie podrá usar tu aplicación en producción así.',
        },
        {
          id: 'b3',
          label: 'Subir solo el archivo `index.html` sin la carpeta `dist/assets`',
          isCorrect: false,
          explanation: 'Sin los bundles de `dist/assets`, la página siempre fallará con 404.',
        },
      ],
    },
  },

  // === 5.7 Administración General y Finanzas (5) ===
  'm57-l1-costos-margen-equilibrio': {
    lessonId: 'm57-l1-costos-margen-equilibrio',
    moduleCode: '5.7',
    badge: 'Finanzas · Punto de Equilibrio y Margen',
    scenarioTitle: 'Tu SaaS factura $2,400/mes, pero cada mes pierdes dinero y no sabes cuántos clientes te faltan',
    scenarioContext:
      'Cobras $30/mes por cliente. Tus costos variables por cliente (servidor, API de IA y pasarela) son $10/mes, y tus costos fijos (equipo, herramientas, oficina) son $3,000/mes.',
    artifactLabel: 'Estructura financiera mensual',
    artifactCode: `Precio: $30/cliente | Costo variable: $10/cliente -> Margen unitario: $20
Costos fijos: $3,000/mes | Clientes actuales: 80 ($2,400 ingresos)`,
    stepA: {
      prompt: 'Paso A · ¿Cuál es tu punto de equilibrio (clientes necesarios para no perder ni ganar dinero)?',
      options: [
        {
          id: 'a1',
          label: '150 clientes (`Costos fijos $3,000 / Margen de contribución $20 = 150`); con 80 clientes pierdes $1,400/mes',
          isCorrect: true,
          explanation: 'Exacto: el punto de equilibrio divide costos fijos entre el margen unitario (`precio - costo variable`), NO entre el precio bruto.',
        },
        {
          id: 'a2',
          label: '100 clientes (`$3,000 / $30`)',
          isCorrect: false,
          explanation: 'Dividir entre $30 olvida los $10 de costo variable por cliente; con 100 clientes aún perderías $1,000/mes.',
        },
        {
          id: 'a3',
          label: 'Con 80 clientes ya eres rentable porque ingresan $2,400',
          isCorrect: false,
          explanation: 'Ingresos de $2,400 menos $800 variables y $3,000 fijos = -$1,400 de pérdida mensual.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué palanca mejora más rápido la rentabilidad sin quemar caja?',
      options: [
        {
          id: 'b1',
          label: 'Optimizar el costo variable (ej. caché/prompts para bajar de $10 a $5) y/o ajustar precio/plan anual, reduciendo el punto de equilibrio de 150 a ~100–120 clientes',
          isCorrect: true,
          explanation: 'Correcto: mejorar el margen unitario reduce directamente cuántos clientes necesitas para ser sostenible.',
        },
        {
          id: 'b2',
          label: 'Bajar el precio a $9/mes para atraer miles de clientes',
          isCorrect: false,
          explanation: 'Si el costo variable es $10 y cobras $9, pierdes $1 extra por cada cliente nuevo que consigas.',
        },
        {
          id: 'b3',
          label: 'Duplicar los costos fijos sin aumentar el margen unitario',
          isCorrect: false,
          explanation: 'Duplicaría el punto de equilibrio a 300 clientes.',
        },
      ],
    },
  },

  'm57-l2-cac-ltv-churn-mrr': {
    lessonId: 'm57-l2-cac-ltv-churn-mrr',
    moduleCode: '5.7',
    badge: 'Finanzas SaaS · CAC, LTV y Churn',
    scenarioTitle: 'Gastas $180 en adquirir cada cliente, pero se dan de baja en promedio a los 3 meses',
    scenarioContext:
      'Tu plan cuesta $40/mes (margen 75% = $30/mes). Con un Churn mensual del 33%, cada cliente dura solo 3 meses en promedio.',
    artifactLabel: 'Unit Economics actuales',
    artifactCode: `ARPU margen: $30/mes | Vida promedio: 3 meses -> LTV = $90
CAC (costo adquisición): $180 | Ratio LTV:CAC = 0.5x (pérdida neta)`,
    stepA: {
      prompt: 'Paso A · ¿Por qué escalar publicidad hoy llevaría a la empresa a la quiebra?',
      options: [
        {
          id: 'a1',
          label: 'Porque el LTV ($90) es la mitad del CAC ($180): pierdes $90 netos por cada cliente nuevo debido al Churn altísimo (33%/mes)',
          isCorrect: true,
          explanation: 'Exacto: una salud financiera SaaS sana busca `LTV:CAC >= 3x`; escalar anuncios con un balde roto acelera la pérdida.',
        },
        {
          id: 'a2',
          label: 'Porque un Churn del 33% mensual es excelente en SaaS',
          isCorrect: false,
          explanation: 'Perder un tercio de tus clientes cada mes es crítico y destruye cualquier crecimiento.',
        },
        {
          id: 'a3',
          label: 'Porque el MRR no depende de la retención',
          isCorrect: false,
          explanation: 'El MRR se compone de clientes nuevos + expansión menos el Churn.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué prioridad estratégica corrige los Unit Economics primero?',
      options: [
        {
          id: 'b1',
          label: 'Pausar el escalado de anuncios caros, investigar por qué los clientes cancelan en el mes 1–3 y mejorar onboarding/retención hasta llevar Churn < 5–8% y LTV:CAC >= 3x',
          isCorrect: true,
          explanation: 'Correcto: primero tapas la fuga de retención (sube LTV), luego escalas adquisición rentable.',
        },
        {
          id: 'b2',
          label: 'Invertir $50,000 más en anuncios para compensar las cancelaciones',
          isCorrect: false,
          explanation: 'Con LTV < CAC, gastar más solo multiplica la pérdida de caja.',
        },
        {
          id: 'b3',
          label: 'Dejar de medir el Churn para que el tablero se vea mejor',
          isCorrect: false,
          explanation: 'Ignorar el Churn no detiene la salida de efectivo del banco.',
        },
      ],
    },
  },

  'm57-l3-presupuestos-roi-tecnico': {
    lessonId: 'm57-l3-presupuestos-roi-tecnico',
    moduleCode: '5.7',
    badge: 'Finanzas TI · Presupuesto y ROI',
    scenarioTitle: 'Debes justificar $6,000/año en monitoreo y CI automático ante Dirección Financiera',
    scenarioContext:
      'Finanzas quiere recortar $500/mes en herramientas de observabilidad y CI. Sin ellas, el equipo sufre en promedio 2 incidentes graves/mes que cuestan $2,500 cada uno entre horas de ingeniería y ventas perdidas.',
    artifactLabel: 'Análisis de ROI anual',
    artifactCode: `Costo herramientas: $6,000/año
Costo estimado de incidentes evitables: 24 × $2,500 = $60,000/año`,
    stepA: {
      prompt: 'Paso A · ¿Cuál es el retorno de inversión (ROI) si las herramientas reducen al menos la mitad de esos incidentes?',
      options: [
        {
          id: 'a1',
          label: 'Ahorran ~$30,000/año frente a $6,000 de costo: un ROI positivo del 400% (`(30k - 6k) / 6k`), con periodo de recuperación < 3 meses',
          isCorrect: true,
          explanation: 'Exacto: presentar costos evitados + payback period permite a Finanzas aprobar presupuestos técnicos con objetividad.',
        },
        {
          id: 'a2',
          label: 'El ROI es negativo porque toda herramienta de software es un gasto puro',
          isCorrect: false,
          explanation: 'Cuando una inversión de $6k evita $30k en pérdidas operativas, genera un ahorro neto de $24k.',
        },
        {
          id: 'a3',
          label: 'No se puede calcular ROI en proyectos de tecnología',
          isCorrect: false,
          explanation: 'Siempre se puede estimar en horas ahorradas, caídas evitadas o ingresos adicionales.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Cómo presentas el caso de negocio a Finanzas?',
      options: [
        {
          id: 'b1',
          label: 'Mostrar la tabla de 1 página: inversión ($6k/año), costo histórico de caídas ($60k/año), escenario conservador de ahorro ($30k) y métrica de revisión a 90 días',
          isCorrect: true,
          explanation: 'Correcto: hablas el idioma financiero con supuestos conservadores y compromiso de medición.',
        },
        {
          id: 'b2',
          label: 'Decir "todos los equipos modernos lo usan, confíen en mí"',
          isCorrect: false,
          explanation: 'Sin números de impacto ni payback, Finanzas recortará la partida.',
        },
        {
          id: 'b3',
          label: 'Pagar las herramientas con tu tarjeta personal sin avisar',
          isCorrect: false,
          explanation: 'Crea Shadow IT, riesgo de cumplimiento y descontrol presupuestario.',
        },
      ],
    },
  },

  'm57-l4-estrategia-precios-empaquetado': {
    lessonId: 'm57-l4-estrategia-precios-empaquetado',
    moduleCode: '5.7',
    badge: 'Negocio · Pricing y Empaquetado',
    scenarioTitle: 'Cobras una sola tarifa fija de $15/mes a un freelancer y a una empresa con 80 empleados',
    scenarioContext:
      'Una empresa grande usa 40× más almacenamiento y soporte prioritario que un usuario individual, pero paga exactamente los mismos $15/mes.',
    artifactLabel: 'Distribución de uso actual',
    artifactCode: `Plan único: $15/mes ilimitado
Cliente Freelancer: 1 usuario, 0 tickets/mes (margen +$13)
Cliente Corporativo: 80 usuarios, 15 tickets/mes (pérdida -$110/mes)`,
    stepA: {
      prompt: 'Paso A · ¿Qué falla en la estrategia de precios actual?',
      options: [
        {
          id: 'a1',
          label: 'El precio no está alineado con la métrica de valor (asientos/uso/SLA): subsidias a clientes grandes que te cuestan mucho más que $15/mes',
          isCorrect: true,
          explanation: 'Exacto: empaquetar por niveles (Básico / Pro / Empresa) captura valor proporcional al tamaño y necesidades del cliente.',
        },
        {
          id: 'a2',
          label: 'Deberías expulsar a todos los clientes corporativos',
          isCorrect: false,
          explanation: 'Los clientes corporativos suelen ser los más rentables cuando tienen un plan Enterprise bien dimensionado.',
        },
        {
          id: 'a3',
          label: 'Los SaaS solo pueden tener un plan único por ley',
          isCorrect: false,
          explanation: 'La mayoría de SaaS exitosos usan 3 niveles basados en valor y uso.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué estructura de empaquetado corrige el margen sin perder clientes pequeños?',
      options: [
        {
          id: 'b1',
          label: 'Diseñar 3 planes (Individual $15, Equipo por asiento/uso y Empresa con SSO + SLA prioritario), migrando clientes nuevos de inmediato y avisando con anticipación a existentes',
          isCorrect: true,
          explanation: 'Correcto: mantiene accesible el plan inicial y hace rentables a los equipos medianos y grandes.',
        },
        {
          id: 'b2',
          label: 'Subir el plan único a $500/mes para todos incluyendo freelancers',
          isCorrect: false,
          explanation: 'Perderías el 100% de tu base de usuarios pequeños.',
        },
        {
          id: 'b3',
          label: 'Hacer el servicio 100% gratis para siempre sin modelo de ingresos',
          isCorrect: false,
          explanation: 'Sin ingresos el negocio no cubre servidores ni soporte.',
        },
      ],
    },
  },

  'm57-l5-operacion-procesos-administracion': {
    lessonId: 'm57-l5-operacion-procesos-administracion',
    moduleCode: '5.7',
    badge: 'Operación · RACI, SOPs y OKRs',
    scenarioTitle: 'Cuando el único desarrollador senior se fue de vacaciones, nadie supo desplegar ni atender cobros fallidos',
    scenarioContext:
      'Todo el conocimiento operativo (cómo emitir reembolsos, desplegar y rotar llaves) vivía solo en la cabeza de una persona ("bus factor = 1"), y ante fallos nadie sabía quién era el responsable final.',
    artifactLabel: 'Diagnóstico operativo',
    artifactCode: `SOPs / Runbooks escritos: 0 | Matriz RACI: inexistente
Bus Factor: 1 (dependencia total de una persona)`,
    stepA: {
      prompt: 'Paso A · ¿Qué riesgo operativo grave evidencia un "bus factor = 1"?',
      options: [
        {
          id: 'a1',
          label: 'Fragilidad organizacional: la continuidad del negocio depende de la memoria de una sola persona sin procedimientos documentados (SOPs) ni responsables claros (RACI)',
          isCorrect: true,
          explanation: 'Exacto: una empresa escalable documenta procesos críticos en SOPs/runbooks y define quién ejecuta (R) y quién rinde cuentas (A).',
        },
        {
          id: 'a2',
          label: 'Que el desarrollador senior no debe volver a tomar vacaciones nunca',
          isCorrect: false,
          explanation: 'Impedir descansos provoca burnout y renuncia, empeorando el problema.',
        },
        {
          id: 'a3',
          label: 'Que la empresa necesita comprar más escritorios',
          isCorrect: false,
          explanation: 'Es un problema de documentación de procesos y claridad de roles.',
        },
      ],
    },
    stepB: {
      prompt: 'Paso B · ¿Qué acciones eliminan la dependencia en las próximas 2 semanas?',
      options: [
        {
          id: 'b1',
          label: 'Escribir SOPs/runbooks cortos paso a paso para los 5 procesos críticos, definir una matriz RACI y hacer un simulacro donde otra persona ejecute el deploy siguiendo el runbook',
          isCorrect: true,
          explanation: 'Correcto: probar el SOP con otra persona garantiza que el documento realmente funciona sin llamadas de emergencia.',
        },
        {
          id: 'b2',
          label: 'Crear una reunión de 3 horas cada lunes sin escribir nada',
          isCorrect: false,
          explanation: 'Sin procedimientos escritos el conocimiento sigue siendo volátil.',
        },
        {
          id: 'b3',
          label: 'Asignar a las 6 personas del equipo como "Accountable" de todo a la vez',
          isCorrect: false,
          explanation: 'En RACI solo debe haber UNA persona Accountable (A) por proceso; si todos lo son, nadie lo es.',
        },
      ],
    },
  },
};
