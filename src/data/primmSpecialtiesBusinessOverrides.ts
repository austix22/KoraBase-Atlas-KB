import { LessonCommonMistakeBlock, PredictionGateSpec } from '../types/atlas';

export interface SpecialtiesBusinessPrimmOverride {
  predictionGate: PredictionGateSpec;
  commonMistake: LessonCommonMistakeBlock;
}

/**
 * Bespoke predictionGate + commonMistake blocks for all 35 Management, Product, Business & Soft-Skills Specialty lessons:
 * - 5.2 Gestión de Proyectos (5)
 * - 5.3 Business Intelligence (4)
 * - 5.4 Comunicación e Investigación (4)
 * - 5.5 Innovación y Producto (4)
 * - 5.7 Administración y Finanzas (5)
 * - 6.2 Relaciones en Equipo (4)
 * - 6.3 Autogestión y Bienestar (4)
 * - 6.5 Freelance y Liderazgo (5)
 */
export const SPECIALTIES_BUSINESS_PRIMM_OVERRIDES: Record<string, SpecialtiesBusinessPrimmOverride> = {
  // =========================================================================
  // 5.2 GESTIÓN DE PROYECTOS (5)
  // =========================================================================
  'm52-l1-alcance-scope-creep': {
    predictionGate: {
      question: 'A 5 días del lanzamiento, el cliente pide agregar un módulo nuevo de "Exportación contable" que toma 4 días sin mover la fecha ni ampliar el equipo. ¿Qué ocurre si aceptas en silencio?',
      codeLanguage: 'Triángulo de Alcance',
      codeLines: [
        'Fecha límite: fija (5 días restantes)',
        'Equipo: fijo · Alcance nuevo: +4 días de trabajo',
      ],
      options: [
        { id: 'a', label: 'Se rompe la calidad (sin pruebas/bugs críticos) o se incumple la fecha; debes negociar fecha o sacar otra tarea equivalente', isCorrect: true },
        { id: 'b', label: 'El alcance crece gratis sin afectar tiempo ni calidad', isCorrect: false, whyTrap: 'En el triángulo Alcance–Tiempo–Recursos, ampliar alcance sin mover tiempo ni equipo siempre sacrifica calidad o fecha.' },
        { id: 'c', label: 'Basta con quitar las pruebas automatizadas para entregar igual de confiable', isCorrect: false, whyTrap: 'Eliminar pruebas solo traslada el costo en forma de fallos urgentes en producción.' },
      ],
      stepByStepTrace: [
        '1. Consulta la lista acordada de "En alcance" vs "Fuera de alcance".',
        '2. Presenta trade-offs: mover fecha +4 días, intercambiar otra tarea o pasarlo a v2.',
      ],
      explanation: 'Todo cambio fuera de alcance debe gestionarse explícitamente negociando fecha, prioridad o presupuesto.',
    },
    commonMistake: {
      title: 'Aceptar cambios adicionales por WhatsApp sin actualizar alcance ni fecha',
      language: 'Gestión',
      brokenCode: 'Cliente: "Agrega roles personalizados también" -> Dev: "Sí, sin problema" (sin ajuste)',
      symptomOutput: 'Retraso de 2 semanas y reclamo del cliente por incumplir la fecha original',
      fixedCode: 'Registrar en backlog de v2 o emitir orden de cambio con nuevo plazo aprobado por escrito',
      whyItHappens: 'Los acuerdos verbales informales borran la línea entre lo contratado y los extras.',
    },
  },

  'm52-l2-estimacion-realista': {
    predictionGate: {
      question: 'Un desarrollador calcula que escribir el código de una integración toma 8 horas y promete entregarla "mañana a las 5 p.m.". ¿Qué omitió en su estimación?',
      codeLanguage: 'Estimación',
      codeLines: [
        'Solo codificación feliz: 8 h',
        'Omitido: pruebas de error, code review, despliegue, dudas de API externa',
      ],
      options: [
        { id: 'a', label: 'El trabajo real completo (QA, manejo de errores, review, despliegue e incertidumbre), que suele duplicar el tiempo de código puro', isCorrect: true },
        { id: 'b', label: 'Nada: si el código toma 8 h, una jornada de 8 h alcanza exacto', isCorrect: false, whyTrap: 'Nadie programa 8 horas ininterrumpidas sin reuniones ni bloqueos, y el código sin probar no está terminado.' },
        { id: 'c', label: 'Solo faltó programar más rápido sin revisar el PR', isCorrect: false, whyTrap: 'Saltarse revisión y pruebas dispara retrabajo posterior.' },
      ],
      stepByStepTrace: [
        '1. Descompón la tarea en subtareas reales: diseño, código, tests, PR y deploy.',
        '2. Añade margen explícito si hay una API externa no probada.',
      ],
      explanation: 'Estima tareas pequeñas incluyendo pruebas, review, despliegue y un rango honesto de incertidumbre.',
    },
    commonMistake: {
      title: 'Dar una fecha exacta bajo presión en vivo durante una reunión',
      language: 'Comunicación',
      brokenCode: '"¿Queda para el viernes?" -> "Sí, claro" (sin haber visto el código ni dependencias)',
      symptomOutput: 'Compromiso roto o noches sin dormir entregando código frágil',
      fixedCode: '"Déjame desglosar las dependencias hoy y a las 3 p.m. te paso un rango realista con opciones"',
      whyItHappens: 'La presión social induce la falacia de la planificación si no te das tiempo para analizar.',
    },
  },

  'm52-l3-tableros-kanban': {
    predictionGate: {
      question: 'Un equipo de 3 personas tiene 14 tarjetas en "En progreso" y 6 en "En revisión", y lleva 10 días sin mover nada a "Hecho". ¿Cuál es la primera acción correcta en Kanban?',
      codeLanguage: 'Tablero Kanban',
      codeLines: [
        'Por hacer: 20 | En progreso: 14 | En revisión: 6 | Hecho: 0',
        'Equipo: 3 desarrolladores',
      ],
      options: [
        { id: 'a', label: 'Frenar trabajo nuevo, fijar límite WIP (ej. 1–2 por persona) y desatascar las 6 tarjetas en "En revisión" hasta cerrarlas', isCorrect: true },
        { id: 'b', label: 'Tomar 3 tarjetas más de "Por hacer" para acelerar el ritmo', isCorrect: false, whyTrap: 'Subir el WIP aumenta el cambio de contexto y empeora aún más el tiempo de ciclo.' },
        { id: 'c', label: 'Eliminar la columna "En revisión" para mover todo directo a Hecho', isCorrect: false, whyTrap: 'Quitar el control de calidad solo oculta el cuello de botella y mete bugs a producción.' },
      ],
      stepByStepTrace: [
        '1. Hay 20 tareas abiertas para 3 personas → cuello de botella severo.',
        '2. Prioriza de derecha a izquierda: cierra "En revisión" antes de abrir nada nuevo.',
      ],
      explanation: 'En Kanban manda el límite WIP: "Deja de empezar, empieza a terminar".',
    },
    commonMistake: {
      title: 'Usar un tablero Kanban sin límites WIP ni Definición de Hecho',
      language: 'Flujo',
      brokenCode: 'Columna "En progreso" con 15 tareas abiertas simultáneamente por 3 personas',
      symptomOutput: 'Todo avanza al 80% pero nada se entrega al usuario durante semanas',
      fixedCode: 'Imponer WIP máximo = número de personas + 1 y priorizar desbloqueos de derecha a izquierda',
      whyItHappens: 'Sin límite WIP, el cambio de contexto multiplica el tiempo de entrega (Ley de Little).',
    },
  },

  'm52-l4-scrum-en-corto': {
    predictionGate: {
      question: 'La Daily Standup de un equipo de 5 personas dura 45 minutos porque cada quien explica detalles de código y resuelven bugs en vivo. ¿Qué está fallando?',
      codeLanguage: 'Scrum',
      codeLines: [
        'Daily Standup: 45 min diarios',
        'Contenido: depuración técnica detallada entre 2 personas mientras 3 esperan',
      ],
      options: [
        { id: 'a', label: 'La Daily debe durar máx. 15 min enfocada en avance hacia la meta y bloqueos; las discusiones técnicas profundas se llevan aparte solo entre los involucrados', isCorrect: true },
        { id: 'b', label: 'Está perfecta: entre más larga la Daily, más ágil es el equipo', isCorrect: false, whyTrap: 'Hacer esperar a 3 personas mientras 2 depuran desperdicia horas de foco cada semana.' },
        { id: 'c', label: 'La solución es cancelar la Sprint Review y la Retrospectiva', isCorrect: false, whyTrap: 'Cada ceremonia tiene un fin distinto; el problema aquí es el formato de la Daily.' },
      ],
      stepByStepTrace: [
        '1. Daily = sincronizar bloqueos y plan del día en ≤ 15 min.',
        '2. Si surge un debate técnico, se agenda "parking lot" inmediato solo con las 2 personas necesarias.',
      ],
      explanation: 'Scrum ágil prioriza entregas funcionales cada sprint y ceremonias cortas con propósito claro.',
    },
    commonMistake: {
      title: 'Cerrar un sprint sin ningún incremento funcional demostrable',
      language: 'Scrum',
      brokenCode: 'Sprint 1: "Solo BD" | Sprint 2: "Solo backend" | Sprint 3: "Solo UI"',
      symptomOutput: 'Recién en la semana 6 el cliente ve algo y descubre errores de flujo desde el inicio',
      fixedCode: 'Entregar rebanadas verticales pequeñas (BD + API + UI) demostrables al final de cada sprint',
      whyItHappens: 'Dividir por capas técnicas retrasa la retroalimentación real del usuario.',
    },
  },

  'm52-l5-gestion-riesgos': {
    predictionGate: {
      question: 'Tu proyecto depende de una API bancaria antigua que nadie del equipo ha probado y solo 1 persona sabe desplegar a producción. ¿Cuándo debes atacar esos riesgos?',
      codeLanguage: 'Matriz de Riesgos',
      codeLines: [
        'Riesgo 1: API bancaria sin probar (Prob: Alta, Impacto: Alto)',
        'Riesgo 2: Bus Factor = 1 en despliegues (Prob: Media, Impacto: Alto)',
      ],
      options: [
        { id: 'a', label: 'Al inicio del proyecto: haz un spike técnico de la API bancaria en la semana 1 y documenta/automatiza el despliegue para eliminar el punto único de fallo', isCorrect: true },
        { id: 'b', label: 'En la última semana antes del lanzamiento para no distraerse al principio', isCorrect: false, whyTrap: 'Dejar las incógnitas más riesgosas al final garantiza retrasos imposibles de absorber.' },
        { id: 'c', label: 'Ignorarlos porque tal vez no ocurran', isCorrect: false, whyTrap: 'Un riesgo de alto impacto sin mitigación se convierte en crisis operativa.' },
      ],
      stepByStepTrace: [
        '1. Ataca primero la mayor incertidumbre técnica (spike de integración).',
        '2. Elimina Bus Factor = 1 con runbook + CI/CD compartido.',
      ],
      explanation: 'Valida temprano los riesgos de mayor impacto y elimina dependencias de una sola persona.',
    },
    commonMistake: {
      title: 'Depender de una sola persona que tiene las credenciales y sabe desplegar (Bus Factor = 1)',
      language: 'Operación',
      brokenCode: 'Despliegue manual desde la laptop personal de un solo ingeniero sin documentación',
      symptomOutput: 'Si esa persona se enferma o toma vacaciones, nadie puede corregir un bug crítico',
      fixedCode: 'Automatizar CI/CD, guardar secretos en gestor del equipo y documentar el runbook de despliegue',
      whyItHappens: 'Por velocidad inicial se deja en manos de uno y nunca se comparte el proceso.',
    },
  },

  // =========================================================================
  // 5.3 BUSINESS INTELLIGENCE (4)
  // =========================================================================
  'm53-l1-que-es-kpi': {
    predictionGate: {
      question: '¿Cuál de los siguientes enunciados cumple los criterios de un KPI accionable?',
      codeLanguage: 'Definición de KPI',
      codeLines: [
        'Opción 1: "Mejorar la atención al cliente este año"',
        'Opción 2: "Reducir el tiempo mediano de primera respuesta de 6h a < 2h en Q2 (dueño: Líder de Soporte)"',
      ],
      options: [
        { id: 'a', label: 'La Opción 2, porque define métrica exacta, meta numérica, plazo concreto y responsable', isCorrect: true },
        { id: 'b', label: 'La Opción 1, porque al ser amplia permite flexibilidad', isCorrect: false, whyTrap: 'Sin fórmula, meta numérica ni fecha, nadie puede medir si se cumplió o no.' },
        { id: 'c', label: 'Ninguna; un buen tablero debe tener al menos 30 KPIs sin metas', isCorrect: false, whyTrap: 'Exceso de métricas sin foco paraliza las decisiones.' },
      ],
      stepByStepTrace: [
        '1. Verifica fórmula verificable + línea base (6h) + meta (< 2h) + plazo (Q2) + dueño.',
      ],
      explanation: 'Un buen KPI conecta objetivo de negocio con fórmula clara, meta numérica, periodo y responsable.',
    },
    commonMistake: {
      title: 'Llamar "KPI" a 25 métricas sin meta ni responsable',
      language: 'BI',
      brokenCode: 'Reporte semanal con 25 contadores sueltos sin objetivos ni umbrales de alerta',
      symptomOutput: 'Nadie lee el reporte ni sabe qué acción tomar cuando un número cambia',
      fixedCode: 'Seleccionar 3–5 KPIs clave vinculados a metas trimestrales y un dueño por indicador',
      whyItHappens: 'Confundir cualquier dato disponible con un Indicador Clave de Desempeño.',
    },
  },

  'm53-l2-metricas-vanidad-vs-utiles': {
    predictionGate: {
      question: 'Una app muestra en su reporte: "120,000 usuarios registrados acumulados (+10,000 este mes)". Sin embargo, los usuarios activos semanales cayeron 25%. ¿Qué tipo de métrica es el total acumulado?',
      codeLanguage: 'Métricas de Producto',
      codeLines: [
        'Registros históricos acumulados: 120,000 (siempre sube)',
        'Retención a 30 días: bajó de 38% a 19%',
      ],
      options: [
        { id: 'a', label: 'Métrica de vanidad: solo puede subir y oculta que la retención se desplomó', isCorrect: true },
        { id: 'b', label: 'Métrica accionable suficiente para confirmar salud del negocio', isCorrect: false, whyTrap: 'Los acumulados nunca bajan aunque el 100% de tus usuarios abandone la app.' },
        { id: 'c', label: 'Indicador de rentabilidad neta', isCorrect: false, whyTrap: 'Los registros gratuitos acumulados no miden ingresos ni retención.' },
      ],
      stepByStepTrace: [
        '1. El total histórico siempre crece con cualquier registro nuevo.',
        '2. La retención por cohorte revela el problema real que requiere acción.',
      ],
      explanation: 'Sustituye acumulados de vanidad por tasas, retención por cohorte y conversión por etapa.',
    },
    commonMistake: {
      title: 'Optimizar campañas de marketing por clics/descargas en lugar de activación y retención',
      language: 'Analítica',
      brokenCode: 'KPI de campaña = número total de descargas de la app',
      symptomOutput: 'Miles de descargas baratas de usuarios que desinstalan en 1 minuto',
      fixedCode: 'KPI de campaña = usuarios activados que completan la acción clave y retienen al día 7/30',
      whyItHappens: 'Las métricas superficiales son fáciles de inflar pero no generan negocio sostenible.',
    },
  },

  'm53-l3-diseno-tableros': {
    predictionGate: {
      question: 'En la parte superior de un dashboard ejecutivo aparece una tarjeta que dice únicamente `Ingresos: $48,200` sin fechas ni comparativa. ¿Qué le falta para ser útil?',
      codeLanguage: 'Diseño de Dashboard',
      codeLines: [
        'Tarjeta actual: [ Ingresos: $48,200 ]',
      ],
      options: [
        { id: 'a', label: 'El periodo exacto, la variación contra el periodo comparable y la meta (ej. "Marzo · $48,200 · -8% vs Feb · Meta $55k")', isCorrect: true },
        { id: 'b', label: 'Agregar un gráfico de pastel 3D con 14 colores detrás del número', isCorrect: false, whyTrap: 'La decoración 3D añade ruido visual y no da contexto de desempeño.' },
        { id: 'c', label: 'Cambiar el tamaño de letra a 60px sin añadir contexto', isCorrect: false, whyTrap: 'Un número grande sin referencia sigue sin indicar si vamos bien o mal.' },
      ],
      stepByStepTrace: [
        '1. Un KPI aislado carece de referencia.',
        '2. Añadir periodo + delta % + meta permite decidir en 3 segundos.',
      ],
      explanation: 'Organiza dashboards de arriba a abajo: KPIs con contexto arriba, tendencias al centro y detalle filtrable abajo.',
    },
    commonMistake: {
      title: 'Saturar una sola pantalla de BI con 18 gráficos sin jerarquía visual',
      language: 'Dashboarding',
      brokenCode: '18 gráficas pequeñas sin filtros globales ni tarjetas resumen',
      symptomOutput: 'Los directivos abandonan el tablero y piden que les pasen un resumen en Excel',
      fixedCode: 'Jerarquía de 3 niveles: 3–4 KPIs arriba, 2–3 tendencias en medio y tabla de detalle abajo',
      whyItHappens: 'Intentar meter todas las preguntas posibles en una sola vista genera fatiga cognitiva.',
    },
  },

  'm53-l4-decisiones-con-datos': {
    predictionGate: {
      question: 'Un analista observa que los clientes que usan el chat de soporte gastan 2× más y concluye: "Si forzamos abrir el chat a todos, duplicaremos las ventas". ¿Cuál es el fallo?',
      codeLanguage: 'Causalidad vs Correlación',
      codeLines: [
        'Observación: usuarios que abren soporte compran 2× más',
        'Propuesta: forzar popup de soporte a todos los visitantes',
      ],
      options: [
        { id: 'a', label: 'Confunde correlación con causalidad: los clientes con compras grandes suelen preguntar más antes de pagar; se necesita un experimento A/B para probar efecto causal', isCorrect: true },
        { id: 'b', label: 'Ninguno: toda correlación fuerte en datos históricos prueba causalidad directa', isCorrect: false, whyTrap: 'Variables ocultas (como intención previa de compra) generan correlaciones que no implican causalidad.' },
        { id: 'c', label: 'Solo hace falta calcular el promedio en vez de la suma', isCorrect: false, whyTrap: 'El problema es el diseño del razonamiento causal, no el operador aritmético.' },
      ],
      stepByStepTrace: [
        '1. Quien ya piensa hacer un pedido grande tiene más dudas y abre soporte.',
        '2. Forzar el chat a todos podría molestar y bajar conversión; valida primero con A/B test.',
      ],
      explanation: 'Formula hipótesis antes de explorar datos y valida cambios de producto con experimentos controlados (A/B).',
    },
    commonMistake: {
      title: 'Declarar ganador un A/B test al segundo día con solo 30 usuarios',
      language: 'Experimentación',
      brokenCode: 'Día 2: Variante A (3/15) vs Variante B (5/15) -> "¡B ganó por 66%, despleguemos!"',
      symptomOutput: 'Decisión basada en puro azar estadístico que empeora la conversión real',
      fixedCode: 'Definir tamaño de muestra mínimo y duración (al menos 1–2 ciclos semanales completos) antes de concluir',
      whyItHappens: 'Las muestras pequeñas tienen varianza enorme y mirar resultados antes de tiempo (peeking) infla falsos positivos.',
    },
  },

  // =========================================================================
  // 5.4 COMUNICACIÓN E INVESTIGACIÓN (4)
  // =========================================================================
  'm54-l1-buscar-documentacion': {
    predictionGate: {
      question: 'Tu proyecto usa React Router v6 y encuentras una respuesta popular de 2019 en un foro que usa `<Switch>` y `useHistory()`. Al pegarlo falla. ¿Por qué?',
      codeLanguage: 'Investigación Técnica',
      codeLines: [
        'package.json: "react-router-dom": "^6.26.0"',
        'Snippet copiado (2019 / v5): import { Switch, useHistory } from "react-router-dom";',
      ],
      options: [
        { id: 'a', label: 'Es código de una versión mayor anterior (v5); debes verificar tu versión instalada y consultar la documentación oficial de v6 (`Routes`, `useNavigate`)', isCorrect: true },
        { id: 'b', label: 'El paquete está corrupto y hay que reinstalar Node.js completo', isCorrect: false, whyTrap: 'No es corrupción de entorno, sino un cambio de API entre versiones mayores.' },
        { id: 'c', label: 'Las respuestas con más votos en foros siempre funcionan en la versión más nueva', isCorrect: false, whyTrap: 'Las respuestas antiguas acumulan votos durante años pero quedan obsoletas tras cambios mayores.' },
      ],
      stepByStepTrace: [
        '1. Revisa la versión exacta en `package.json` (`v6`).',
        '2. Consulta docs oficiales de `react-router` v6 → usa `<Routes>` y `useNavigate()`.',
      ],
      explanation: 'Verifica siempre tu versión exacta, lee el error completo y prioriza la documentación oficial sobre foros antiguos.',
    },
    commonMistake: {
      title: 'Leer solo la primera línea del error y copiar parches aleatorios sin entender la causa',
      language: 'Debugging',
      brokenCode: 'Copiar 4 snippets distintos de foros sin revisar archivo ni línea del stack trace',
      symptomOutput: 'Código contaminado con parches contradictorios y el bug original sigue activo',
      fixedCode: 'Leer el mensaje exacto + línea de tu archivo en el stack trace y contrastar con docs oficiales',
      whyItHappens: 'La prisa lleva a probar al azar en vez de diagnosticar con evidencia.',
    },
  },

  'm54-l2-escribir-readmes': {
    predictionGate: {
      question: 'Un compañero clona tu repositorio y en el `README.md` solo dice `# Mi Proyecto` y `npm run dev`. Al correrlo falla porque faltan 4 variables de entorno sin documentar. ¿Qué le faltó al repo?',
      codeLanguage: 'Documentación',
      codeLines: [
        'README.md: "# Mi Proyecto\\nnpm run dev"',
        'Error al arrancar: TypeError: DATABASE_URL is undefined',
      ],
      options: [
        { id: 'a', label: 'Requisitos con versiones, pasos de instalación claros y un `.env.example` documentado (sin secretos reales)', isCorrect: true },
        { id: 'b', label: 'Subir el archivo `.env` con las contraseñas reales de producción al repositorio', isCorrect: false, whyTrap: 'Nunca se suben secretos a Git; se documentan las claves esperadas en `.env.example`.' },
        { id: 'c', label: 'Nada: cada desarrollador debe adivinar las variables leyendo todo el código', isCorrect: false, whyTrap: 'Un buen README permite levantar el proyecto en < 5 minutos sin adivinar.' },
      ],
      stepByStepTrace: [
        '1. Incluye propósito breve, prerequisitos (Node/Python), comandos exactos y tabla de variables.',
        '2. Añade `.env.example` con placeholders seguros.',
      ],
      explanation: 'Un README claro + `.env.example` reduce el onboarding de horas a minutos y eleva la calidad de tu portafolio.',
    },
    commonMistake: {
      title: 'Dejar el README autogenerado del template sin explicar cómo correr el proyecto',
      language: 'README.md',
      brokenCode: '# React + TypeScript + Vite (texto plantilla sin editar)',
      symptomOutput: 'Reclutadores y compañeros no saben qué hace el proyecto ni cómo probarlo',
      fixedCode: 'Explicar en 1 pantalla: qué resuelve, stack, pasos de arranque, `.env.example` y comando de tests',
      whyItHappens: 'Se deja la documentación "para el final" y nunca se escribe.',
    },
  },

  'm54-l3-decisiones-cortas-adr': {
    predictionGate: {
      question: 'Hace 8 meses el equipo eligió PostgreSQL sobre MongoDB por requisitos de transacciones ACID en pagos. Hoy un nuevo miembro propone migrar todo a MongoDB abriendo un debate de 2 horas. ¿Qué documento evita repetir esta discusión?',
      codeLanguage: 'ADR',
      codeLines: [
        'docs/adr/0003-postgresql-para-pagos.md',
        'Contexto | Decisión | Alternativas descartadas | Consecuencias',
      ],
      options: [
        { id: 'a', label: 'Un ADR (Architecture Decision Record) versionado en Git que explica el contexto, alternativas y trade-offs de la decisión original', isCorrect: true },
        { id: 'b', label: 'Un hilo perdido en Slack de hace 8 meses', isCorrect: false, whyTrap: 'Los chats se pierden y nadie que ingresa nuevo tiene acceso fácil al razonamiento completo.' },
        { id: 'c', label: 'Un manual de 60 páginas que nunca se actualiza', isCorrect: false, whyTrap: 'Los documentos gigantes quedan obsoletos rápido; un ADR de media página es fácil de mantener.' },
      ],
      stepByStepTrace: [
        '1. El nuevo miembro lee el ADR-003 en 2 minutos y entiende el requisito ACID.',
        '2. Si el contexto cambió de verdad, se crea un nuevo ADR que sustituye al anterior.',
      ],
      explanation: 'Registra las decisiones clave en ADRs breves dentro del repositorio para preservar la memoria técnica del equipo.',
    },
    commonMistake: {
      title: 'Borrar o sobrescribir ADRs antiguos en lugar de marcarlos como `Superseded`',
      language: 'Git / ADRs',
      brokenCode: 'git rm docs/adr/0003-postgresql.md  # Se pierde la historia de por qué se decidió así',
      symptomOutput: 'En el futuro nadie entiende por qué el sistema tiene partes heredadas de la decisión anterior',
      fixedCode: 'Marcar `Estado: Superseded by ADR-009` y crear `0009-nueva-arquitectura.md`',
      whyItHappens: 'Los ADRs son un registro histórico inmutable de decisiones, no una wiki que se reescribe borrando el pasado.',
    },
  },

  'm54-l4-presentaciones-no-tecnicos': {
    predictionGate: {
      question: 'Tienes 5 minutos con la directora financiera para pedir presupuesto de caché en Redis. ¿Qué apertura tiene más probabilidad de aprobación?',
      codeLanguage: 'Comunicación Ejecutiva',
      codeLines: [
        'Opción A: "Reducir la latencia del catálogo de 4 s a 0.3 s cuesta $60/mes y recupera ~$2,400/mes en ventas abandonadas."',
        'Opción B: "Vamos a implementar cache-aside con serialización JSON en Redis 7 y TTL de 300s sobre PostgreSQL 16."',
      ],
      options: [
        { id: 'a', label: 'La Opción A: traduce la mejora técnica a impacto concreto en dinero, usuarios y riesgo', isCorrect: true },
        { id: 'b', label: 'La Opción B: entre más jerga técnica uses, más profesional te ves', isCorrect: false, whyTrap: 'La jerga técnica sin impacto de negocio desconecta a audiencias no técnicas y frena aprobaciones.' },
        { id: 'c', label: 'Empezar explicando durante 4 minutos cómo funciona la memoria RAM', isCorrect: false, whyTrap: 'Pierdes la atención antes de llegar a la recomendación y el beneficio.' },
      ],
      stepByStepTrace: [
        '1. Abre con la conclusión y el impacto (Tiempo, Dinero, Riesgo).',
        '2. Deja el diagrama técnico de Redis como anexo solo si lo solicitan.',
      ],
      explanation: 'Con audiencias no técnicas, empieza por el impacto de negocio y traduce cada detalle técnico a valor comprensible.',
    },
    commonMistake: {
      title: 'Presentar deuda técnica como "el código está feo y queremos refactorizar"',
      language: 'Comunicación',
      brokenCode: '"Necesitamos 2 semanas porque el backend es código espagueti"',
      symptomOutput: 'Dirección lo percibe como capricho estético y rechaza el tiempo solicitado',
      fixedCode: '"Invertir 2 semanas reduce los incidentes de cierre mensual en 80% y acelera las nuevas funciones a la mitad"',
      whyItHappens: 'Negocio prioriza resultados, velocidad y riesgo, no estética interna del código.',
    },
  },

  // =========================================================================
  // 5.5 INNOVACIÓN Y PRODUCTO (4)
  // =========================================================================
  'm55-l1-detectar-problemas': {
    predictionGate: {
      question: 'En una entrevista de descubrimiento con un posible cliente, ¿qué pregunta te dará información más honesta y útil?',
      codeLanguage: 'Customer Discovery',
      codeLines: [
        'Pregunta A: "¿Comprarías una app que organice tus facturas automáticamente por $15/mes?"',
        'Pregunta B: "Muéstrame cómo organizaste tus facturas el mes pasado: ¿qué parte te quitó más tiempo o dinero?"',
      ],
      options: [
        { id: 'a', label: 'La Pregunta B, porque indaga hechos pasados concretos en vez de promesas hipotéticas por cortesía', isCorrect: true },
        { id: 'b', label: 'La Pregunta A, porque te confirma de inmediato si la gente comprará', isCorrect: false, whyTrap: 'La mayoría responde "sí, suena genial" por amabilidad y luego nunca saca la tarjeta.' },
        { id: 'c', label: 'Ninguna; mejor programar 3 meses y lanzar sin entrevistar a nadie', isCorrect: false, whyTrap: 'Construir sin validar el dolor real es la causa #1 de productos sin usuarios.' },
      ],
      stepByStepTrace: [
        '1. Las opiniones sobre el futuro son sesgadas ("sí la usaría").',
        '2. El comportamiento pasado (hojas de cálculo, tiempo perdido, pagos actuales) revela dolor real.',
      ],
      explanation: 'Enamórate del problema: entrevista sobre hechos pasados verificables antes de diseñar soluciones.',
    },
    commonMistake: {
      title: 'Validar una idea preguntando únicamente a amigos y familiares',
      language: 'Producto',
      brokenCode: 'Preguntar a 5 amigos "¿te gusta mi idea de app?" y asumir mercado validado',
      symptomOutput: 'Lanzamiento con cero usuarios pagando tras meses de desarrollo',
      fixedCode: 'Entrevistar a 10–15 usuarios reales del segmento objetivo sobre su flujo y gasto actual',
      whyItHappens: 'El círculo cercano protege tus sentimientos y rara vez dice que no pagaría por tu idea.',
    },
  },

  'm55-l2-validacion-rapida': {
    predictionGate: {
      question: 'Tienes una idea para automatizar cotizaciones de carpintería (programarlo toma 10 semanas). ¿Cuál es la forma más inteligente de validar si los carpinteros realmente la usarían?',
      codeLanguage: 'Validación Rápida',
      codeLines: [
        'Desarrollo completo estimado: 10 semanas',
        'Hipótesis más riesgosa: ¿los carpinteros confían y usan un cotizador digital?',
      ],
      options: [
        { id: 'a', label: 'Probar en 1 semana con un prototipo clicable o flujo "Mago de Oz" (formulario + cálculo manual) con 5–10 carpinteros reales', isCorrect: true },
        { id: 'b', label: 'Programar las 10 semanas con microservicios y app móvil antes de hablar con el primer carpintero', isCorrect: false, whyTrap: 'Arriesgas 10 semanas de costo antes de comprobar si la hipótesis base es cierta.' },
        { id: 'c', label: 'Hacer una encuesta anónima en redes sociales a personas que no son carpinteros', isCorrect: false, whyTrap: 'Opiniones fuera del segmento objetivo no validan demanda real.' },
      ],
      stepByStepTrace: [
        '1. Identifica la hipótesis más riesgosa.',
        '2. Diseña un experimento de días (no meses) con usuarios reales para validarla o pivotar.',
      ],
      explanation: 'Valida deseabilidad y usabilidad con prototipos rápidos antes de invertir meses en código.',
    },
    commonMistake: {
      title: 'Construir infraestructura compleja antes de probar la primera pantalla con 5 usuarios',
      language: 'Producto',
      brokenCode: '3 meses programando panel admin, pagos y analítica sin una sola prueba de usabilidad',
      symptomOutput: 'Los primeros 5 usuarios no entienden el flujo principal y abandonan al minuto',
      fixedCode: 'Validar prototipo navegable con 5 usuarios reales en la semana 1 y corregir antes de codificar',
      whyItHappens: 'Como desarrolladores nos sentimos más cómodos programando que saliendo a probar con usuarios.',
    },
  },

  'm55-l3-definir-mvp': {
    predictionGate: {
      question: 'Para un MVP de reservas de clínica dental en 3 semanas, ¿qué alcance define un verdadero MVP?',
      codeLanguage: 'Alcance MVP',
      codeLines: [
        'Flujo A: Elegir servicio + horario + confirmación por correo funcionando de punta a punta',
        'Flujo B: Pantalla de login + diseño bonito pero el botón "Reservar" aún no guarda citas',
      ],
      options: [
        { id: 'a', label: 'Flujo A: pequeño en alcance pero entrega valor completo y funcional de principio a fin', isCorrect: true },
        { id: 'b', label: 'Flujo B: sirve igual aunque no reserve todavía', isCorrect: false, whyTrap: 'Un MVP debe ser Viable: si no resuelve el problema central, es una maqueta rota, no un MVP.' },
        { id: 'c', label: 'Agregar historial clínico, facturación, chat y app iOS/Android antes de lanzar', isCorrect: false, whyTrap: 'Eso ya no es mínimo: infla el lanzamiento a meses sin aprendizaje temprano.' },
      ],
      stepByStepTrace: [
        '1. Corta funciones secundarias (chat, puntos, reportes).',
        '2. Mantén completo y confiable el flujo central de valor.',
      ],
      explanation: 'Un MVP recorta amplitud de funciones, nunca la capacidad de resolver el problema principal de inicio a fin.',
    },
    commonMistake: {
      title: 'Confundir "MVP" con software lleno de bugs críticos que no completa el flujo principal',
      language: 'Producto',
      brokenCode: 'Lanzar un carrito que falla al confirmar el pedido diciendo "es que es un MVP"',
      symptomOutput: 'Pierdes la confianza de los primeros adoptantes y no puedes medir si querían el producto',
      fixedCode: 'Menos funciones, pero el flujo esencial 100% funcional, claro y probado',
      whyItHappens: 'Se recorta calidad en el núcleo en lugar de recortar funciones accesorias.',
    },
  },

  'm55-l4-iterar-feedback': {
    predictionGate: {
      question: 'Tras lanzar tu app, un cliente muy vocal pide un reporte personalizado complejo que nadie más ha mencionado, mientras tus analíticas muestran que el 60% de todos los usuarios abandona en el registro. ¿Qué priorizas?',
      codeLanguage: 'Priorización',
      codeLines: [
        'Señal 1: 1 usuario pide reporte a medida (esfuerzo: 2 semanas)',
        'Señal 2: 60% de usuarios abandona en registro (esfuerzo: 3 días)',
      ],
      options: [
        { id: 'a', label: 'Arreglar la fricción del registro primero (alto impacto en toda la base con bajo esfuerzo) y registrar el reporte para evaluar si otros lo piden', isCorrect: true },
        { id: 'b', label: 'Programar el reporte de 2 semanas de inmediato para que ese cliente no se enoje', isCorrect: false, whyTrap: 'Priorizar por quien grita más fuerte deja roto el embudo principal de todo el producto.' },
        { id: 'c', label: 'Ignorar ambas señales y agregar un tema visual nuevo', isCorrect: false, whyTrap: 'Ignorar datos de abandono desperdicia el ciclo Construir → Medir → Aprender.' },
      ],
      stepByStepTrace: [
        '1. Compara Impacto × Alcance vs Esfuerzo.',
        '2. Arreglar un 60% de fuga en 3 días multiplica todo el crecimiento futuro.',
      ],
      explanation: 'Combina datos de comportamiento con feedback cualitativo y prioriza siempre por impacto real vs esfuerzo.',
    },
    commonMistake: {
      title: 'Programar literalmente cada petición suelta de un cliente sin investigar el problema raíz',
      language: 'Iteración',
      brokenCode: 'Añadir 12 botones y configuraciones únicas solicitadas por 1 cliente distinto cada una',
      symptomOutput: 'Interfaz confusa y código imposible de mantener',
      fixedCode: 'Preguntar "¿qué intentas lograr con esto?", contrastar con métricas y diseñar soluciones generales',
      whyItHappens: 'Los usuarios proponen soluciones puntuales, pero el equipo de producto es responsable de la coherencia del sistema.',
    },
  },

  // =========================================================================
  // 5.7 ADMINISTRACIÓN Y FINANZAS (5)
  // =========================================================================
  'm57-l1-costos-margen-equilibrio': {
    predictionGate: {
      question: 'Tu SaaS cobra `$25/mes` por cliente. Cada cliente te cuesta `$5/mes` en APIs/comisiones (costo variable) y tus costos fijos mensuales son `$4,000`. ¿Cuántos clientes activos necesitas para alcanzar el punto de equilibrio?',
      codeLanguage: 'Finanzas SaaS',
      codeLines: [
        'Precio = $25 | Costo variable unitario = $5',
        'Margen de contribución = $25 - $5 = $20 / cliente',
        'Costos fijos mensuales = $4,000',
      ],
      options: [
        { id: 'a', label: '200 clientes (`$4,000 / $20` de margen de contribución)', isCorrect: true },
        { id: 'b', label: '160 clientes (`$4,000 / $25` ignorando costos variables)', isCorrect: false, whyTrap: 'Con 160 clientes ingresas $4,000 pero gastas $800 en costos variables: sigues perdiendo $800/mes.' },
        { id: 'c', label: '800 clientes (`$4,000 / $5`)', isCorrect: false, whyTrap: 'Dividiste entre el costo variable en lugar del margen de contribución (`Precio - Costo Variable`).' },
      ],
      stepByStepTrace: [
        '1. Cada cliente aporta `$25 - $5 = $20` para cubrir costos fijos.',
        '2. Punto de equilibrio = `4,000 / 20 = 200` clientes.',
      ],
      explanation: 'Calcula siempre el margen de contribución unitario (`Precio − Costo Variable`) antes de proyectar punto de equilibrio.',
    },
    commonMistake: {
      title: 'Confundir ingresos totales con ganancia neta olvidando costos variables de APIs y pasarelas',
      language: 'Finanzas',
      brokenCode: 'Vender plan "Ilimitado" con llamadas a LLM por $9/mes sin límite de uso',
      symptomOutput: 'Tus usuarios más activos consumen $25/mes en tokens cada uno y te generan pérdida neta',
      fixedCode: 'Medir costo variable por usuario, fijar cuotas razonables y proteger un margen bruto saludable (> 70% en SaaS)',
      whyItHappens: 'Los costos de IA y comisiones escalan linealmente con el uso si no se modelan por cliente.',
    },
  },

  'm57-l2-cac-ltv-churn-mrr': {
    predictionGate: {
      question: 'Un SaaS tiene ARPU = `$40/mes`, Margen Bruto = `75%`, Churn mensual = `10%` y CAC = `$350`. ¿Es saludable su economía unitaria?',
      codeLanguage: 'Unit Economics',
      codeLines: [
        'LTV = (ARPU × Margen Bruto) / Churn = (40 × 0.75) / 0.10 = $300',
        'CAC = $350  ->  Relación LTV / CAC = 0.86',
      ],
      options: [
        { id: 'a', label: 'No: pierdes $50 por cada cliente adquirido (`LTV < CAC`); debes bajar el churn y/o reducir CAC antes de escalar anuncios', isCorrect: true },
        { id: 'b', label: 'Sí: mientras entre MRR nuevo cada mes el negocio es rentable', isCorrect: false, whyTrap: 'Si cada cliente deja $300 pero cuesta $350 traerlo, crecer más rápido solo acelera la pérdida de caja.' },
        { id: 'c', label: 'Sí, porque un churn de 10% mensual es casi cero', isCorrect: false, whyTrap: '10% mensual equivale a perder más de dos tercios de tus clientes cada año.' },
      ],
      stepByStepTrace: [
        '1. Margen mensual por cliente = `$40 × 0.75 = $30`.',
        '2. Vida promedio = `1 / 0.10 = 10` meses → `LTV = $300` < `CAC = $350`.',
      ],
      explanation: 'Busca `LTV / CAC >= 3` y controla el churn antes de invertir fuerte en adquisición.',
    },
    commonMistake: {
      title: 'Escalar gasto en publicidad con un churn mensual alto (balde con agujeros)',
      language: 'Crecimiento',
      brokenCode: 'Duplicar inversión en anuncios cuando el churn mensual es 12% y LTV < CAC',
      symptomOutput: 'Quemas la caja rápidamente adquiriendo usuarios que se van en pocos meses',
      fixedCode: 'Mejorar onboarding, producto y retención hasta lograr LTV/CAC >= 3 y luego escalar adquisición',
      whyItHappens: 'Adquirir usuarios nuevos se siente como progreso inmediato aunque la retención esté rota.',
    },
  },

  'm57-l3-presupuestos-roi-tecnico': {
    predictionGate: {
      question: 'Una automatización cuesta `$2,000` implementarla y ahorra `$600/mes` en trabajo manual repetitivo sin costos extra. ¿En cuántos meses se recupera la inversión (Payback) y cuál es el ROI a 12 meses?',
      codeLanguage: 'ROI Técnico',
      codeLines: [
        'Inversión inicial = $2,000',
        'Ahorro mensual = $600  (Ahorro anual = $7,200)',
      ],
      options: [
        { id: 'a', label: 'Payback en ~3.3 meses y ROI anual de `((7200 - 2000) / 2000) × 100 = 260%`', isCorrect: true },
        { id: 'b', label: 'Payback en 12 meses y ROI de 30%', isCorrect: false, whyTrap: 'En solo 4 meses ya ahorraste $2,400, superando la inversión de $2,000.' },
        { id: 'c', label: 'ROI negativo porque $2,000 es mayor que $600', isCorrect: false, whyTrap: 'Comparaste una inversión única contra el ahorro de un solo mes en vez del periodo anual.' },
      ],
      stepByStepTrace: [
        '1. Payback = `2,000 / 600 = 3.33` meses.',
        '2. Beneficio neto a 12 meses = `7,200 - 2,000 = $5,200` → ROI = `260%`.',
      ],
      explanation: 'Justifica inversiones técnicas con TCO, Payback y ROI medible en vez de argumentos puramente subjetivos.',
    },
    commonMistake: {
      title: 'Decir "lo construimos nosotros gratis" olvidando el costo de horas de ingeniería y mantenimiento',
      language: 'Build vs Buy',
      brokenCode: 'Rechazar un SaaS de $150/mes para dedicar 3 semanas de 2 devs ($6,000+) a construirlo in-house',
      symptomOutput: 'TCO real 3× mayor más mantenimiento permanente desviando al equipo del producto core',
      fixedCode: 'Comprar comodities (auth, billing, email) y construir in-house solo tu ventaja competitiva',
      whyItHappens: 'El salario del equipo parece "ya pagado", ocultando el costo real de oportunidad.',
    },
  },

  'm57-l4-estrategia-precios-empaquetado': {
    predictionGate: {
      question: 'Tu software ahorra a clínicas medianas 20 horas/mes de administración (valoradas en `$1,000/mes`), pero hoy cobras un plan único de `$15/mes` basado solo en tu costo de servidor. ¿Qué mejora captura mejor el valor?',
      codeLanguage: 'Pricing SaaS',
      codeLines: [
        'Valor entregado al cliente: ~$1,000/mes',
        'Precio actual: $15/mes único para todos los tamaños',
      ],
      options: [
        { id: 'a', label: 'Empaquetar en 3 planes por valor y escala (ej. Básico $49, Pro $129, Empresa $299) alineados al tamaño/uso de cada clínica', isCorrect: true },
        { id: 'b', label: 'Bajar el precio a $9/mes para competir por volumen', isCorrect: false, whyTrap: 'Bajar precios cuando ya cobras 1.5% del valor entregado destruye margen y percepción de calidad.' },
        { id: 'c', label: 'Cobrar $1,000/mes exactos para quedarte con todo el ahorro del cliente', isCorrect: false, whyTrap: 'El cliente necesita un ROI evidente para comprar; suele cobrarse una fracción (10%–20%) del valor generado.' },
      ],
      stepByStepTrace: [
        '1. Cobrar por valor (no solo por costo de AWS) desbloquea margen para soporte y producto.',
        '2. Tres planes claros segmentan clientes pequeños y grandes sin perder ninguno.',
      ],
      explanation: 'Fija precios en función del valor entregado y segmenta en 3 planes claros con una métrica que crezca con el cliente.',
    },
    commonMistake: {
      title: 'Ofrecer un único plan plano con todo incluido a precio de entrada',
      language: 'Pricing',
      brokenCode: 'Plan único $19/mes con usuarios ilimitados, soporte VIP e integraciones empresariales',
      symptomOutput: 'Empresas grandes que pagarían $300/mes pagan $19 y saturan tu soporte',
      fixedCode: 'Diseñar 3 niveles (Básico / Pro / Empresa) diferenciando capacidad, integraciones y SLA de soporte',
      whyItHappens: 'Miedo a perder clientes pequeños impide capturar el valor real de clientes corporativos.',
    },
  },

  'm57-l5-operacion-procesos-administracion': {
    predictionGate: {
      question: 'En la matriz RACI de "Despliegue a Producción", hay 3 personas marcadas como `A` (Accountable) y nadie como `R` (Responsible). ¿Qué pasará el día del lanzamiento?',
      codeLanguage: 'Matriz RACI',
      codeLines: [
        'Proceso: Despliegue a Producción',
        'Ana: A | Luis: A | Marta: A | (0 personas en R)',
      ],
      options: [
        { id: 'a', label: 'Confusión y bloqueos: cada proceso debe tener exactamente UNA persona `A` (dueño final) y al menos un `R` (quien ejecuta)', isCorrect: true },
        { id: 'b', label: 'Triple seguridad porque tres personas aprueban lo mismo', isCorrect: false, whyTrap: 'Cuando hay varios `A`, cada uno asume que otro revisó y la responsabilidad se diluye.' },
        { id: 'c', label: 'No importa porque RACI solo se usa en finanzas', isCorrect: false, whyTrap: 'RACI es clave en operaciones técnicas para evitar vacíos de responsabilidad.' },
      ],
      stepByStepTrace: [
        '1. Regla RACI: exactamente 1 `A` (Accountable) por tarea/proceso.',
        '2. Al menos 1 `R` (Responsible) ejecutando con un SOP verificable.',
      ],
      explanation: 'Combina un dueño único (`A` en RACI), checklists repetibles (SOPs) y metas trimestrales medibles (OKRs).',
    },
    commonMistake: {
      title: 'Escribir OKRs como listas de tareas en lugar de resultados medibles',
      language: 'OKRs',
      brokenCode: 'KR1: "Lanzar nueva página de precios" | KR2: "Hacer 5 llamadas con clientes"',
      symptomOutput: 'El equipo cumple el 100% de las tareas pero el negocio no mejora ni un 1%',
      fixedCode: 'KR1: "Subir conversión de registro a pago de 2.5% a 4.0% en Q3"',
      whyItHappens: 'Medir actividad (outputs) es más cómodo que comprometerse con impacto real (outcomes).',
    },
  },

  // =========================================================================
  // 6.2 RELACIONES EN EQUIPO (4)
  // =========================================================================
  'm62-l1-seguridad-psicologica': {
    predictionGate: {
      question: 'Un desarrollador junior comete un error que tumba staging durante 15 minutos y lo avisa de inmediato. ¿Qué respuesta del equipo fortalece la confiabilidad futura?',
      codeLanguage: 'Cultura de Equipo',
      codeLines: [
        'Junior en chat: "Corrí una migración en staging por error y falló el login, estoy revirtiendo."',
      ],
      options: [
        { id: 'a', label: 'Agradecer el aviso rápido, ayudar a restaurar y añadir una protección automática (permisos/CI) en un postmortem sin culpas', isCorrect: true },
        { id: 'b', label: 'Regañarlo en el canal público para que "aprenda y no vuelva a pasar"', isCorrect: false, whyTrap: 'Humillar en público destruye la seguridad psicológica y hace que la próxima vez el equipo oculte errores.' },
        { id: 'c', label: 'Quitarle acceso a todos los repositorios sin explicarle qué pasó', isCorrect: false, whyTrap: 'Castigar al individuo sin arreglar el sistema deja la misma trampa lista para el siguiente compañero.' },
      ],
      stepByStepTrace: [
        '1. Aviso temprano = daño mínimo.',
        '2. Enfoque blameless: corrige las guardas del sistema para que ningún humano pueda repetir ese fallo.',
      ],
      explanation: 'La seguridad psicológica permite detectar riesgos y errores en minutos en vez de esconderlos hasta que explotan.',
    },
    commonMistake: {
      title: 'Buscar "quién tuvo la culpa" en un postmortem en lugar de qué fallo de proceso lo permitió',
      language: 'Postmortem',
      brokenCode: 'Causa raíz: "Error humano de Pedro al ejecutar el comando"',
      symptomOutput: 'Miedo en el equipo y el mismo incidente se repite meses después con otra persona',
      fixedCode: 'Causa raíz: "Faltaba confirmación de entorno y protección en el script de migración" -> Acción: automatizar guarda',
      whyItHappens: 'Culpar a una persona es fácil pero nunca arregla el sistema.',
    },
  },

  'm62-l2-desacuerdos-tecnicos': {
    predictionGate: {
      question: 'Dos desarrolladores llevan 3 días discutiendo en un hilo de Slack si usar GraphQL o REST para una API interna sencilla. ¿Cómo se destraba profesionalmente?',
      codeLanguage: 'Debate Técnico',
      codeLines: [
        'Hilo de Slack: 85 mensajes sin acuerdo',
        'Contexto: API interna con 4 endpoints simples y fecha en 2 semanas',
      ],
      options: [
        { id: 'a', label: 'Alinear criterios del proyecto (plazo, simplicidad, curva del equipo), comparar en una tabla corta o spike de 2 h y dejar que el responsable decida para avanzar', isCorrect: true },
        { id: 'b', label: 'Seguir debatiendo en Slack hasta que uno se canse y ceda', isCorrect: false, whyTrap: 'Los debates largos por chat escalan egos y paralizan la entrega.' },
        { id: 'c', label: 'Implementar ambos a la vez para que nadie se moleste', isCorrect: false, whyTrap: 'Duplicar arquitectura por evitar decidir crea deuda técnica permanente.' },
      ],
      stepByStepTrace: [
        '1. Pasa de opiniones abstractas a criterios del proyecto actual.',
        '2. Decide con datos/trade-offs, documéntalo en un ADR y comprométanse todos con la ruta elegida.',
      ],
      explanation: 'Resuelve desacuerdos técnicos comparando trade-offs contra los objetivos del proyecto, nunca por ego.',
    },
    commonMistake: {
      title: 'Apegarse emocionalmente a una tecnología y tomar cualquier crítica técnica como ataque personal',
      language: 'Colaboración',
      brokenCode: 'Defender tu propuesta ignorando datos de latencia o plazo para "no perder la discusión"',
      symptomOutput: 'Decisiones subóptimas y desgaste en la relación con el equipo',
      fixedCode: 'Practicar "opiniones fuertes, sostenidas con flexibilidad": celebra cuando un compañero encuentra una mejor opción',
      whyItHappens: 'Confundir nuestra identidad profesional con una librería o arquitectura específica.',
    },
  },

  'm62-l3-negociar-alcances-scope-creep': {
    predictionGate: {
      question: 'A mitad de sprint, tu Product Manager te pide agregar un filtro nuevo "rapidito" que en realidad requiere 2 días de backend y pruebas. ¿Cuál es la respuesta más profesional?',
      codeLanguage: 'Negociación',
      codeLines: [
        'PM: "¿Puedes meter este filtro antes del viernes? Es súper pequeño."',
        'Estimación real: 2 días (el sprint ya está al 100%)',
      ],
      options: [
        { id: 'a', label: 'Explicar el esfuerzo real (2 días) y ofrecer opciones: incluirlo moviendo otra tarea de 2 días al siguiente sprint, o programarlo el lunes', isCorrect: true },
        { id: 'b', label: 'Decir "sí" sin avisar el costo y trabajar sábado y domingo', isCorrect: false, whyTrap: 'Oculta el costo real a negocio y normaliza la sobrecarga permanente.' },
        { id: 'c', label: 'Responder únicamente "No, el sprint está cerrado" sin escuchar el motivo', isCorrect: false, whyTrap: 'Un "no" seco sin alternativas bloquea prioridades reales del negocio.' },
      ],
      stepByStepTrace: [
        '1. Haz visible el costo real (2 días).',
        '2. Ofrece trade-offs concretos y deja que el PM elija qué priorizar.',
      ],
      explanation: 'Negociar bien es decir "sí, con estas opciones claras de intercambio", nunca un "sí" silencioso ni un "no" rígido.',
    },
    commonMistake: {
      title: 'Decir "sí" a todo por miedo a parecer poco colaborador',
      language: 'Comunicación',
      brokenCode: 'Aceptar 3 tareas urgentes extra sin repriorizar las comprometidas',
      symptomOutput: 'Todas las tareas salen tarde o con bugs, dañando tu reputación más que haber negociado',
      fixedCode: 'Mostrar la carga actual y acordar por escrito qué sale o qué fecha se ajusta',
      whyItHappens: 'Confundir ser servicial con no poner límites realistas.',
    },
  },

  'm62-l4-reuniones-remoto-hibrido': {
    predictionGate: {
      question: 'Trabajas en remoto y necesitas preguntarle a una compañera en otra zona horaria por un error en un endpoint. ¿Qué mensaje respeta mejor el enfoque asíncrono?',
      codeLanguage: 'Trabajo Remoto',
      codeLines: [
        'Mensaje A: "Hola Ana, ¿estás?"',
        'Mensaje B: "Hola Ana, al llamar POST /ordenes en staging recibo 422 con este payload [link]. Ya probé X. ¿Sabes si cambió el esquema?"',
      ],
      options: [
        { id: 'a', label: 'Mensaje B: autocontenido con contexto completo para que ella responda en un solo turno cuando pueda', isCorrect: true },
        { id: 'b', label: 'Mensaje A: esperar a que conteste "sí" antes de escribir la pregunta', isCorrect: false, whyTrap: 'El "solo hola" interrumpe sin dar contexto y convierte una respuesta de 1 minuto en 3 horas de espera.' },
        { id: 'c', label: 'Agendar una videollamada de 1 hora sin agenda ni contexto previo', isCorrect: false, whyTrap: 'Rompe bloques de foco para algo que se resuelve asíncronamente en 2 líneas.' },
      ],
      stepByStepTrace: [
        '1. Incluye problema + evidencia + lo que ya intentaste en el primer mensaje.',
        '2. Usa llamadas solo cuando necesiten decisión o desbloqueo complejo en vivo.',
      ],
      explanation: 'En remoto, la comunicación asíncrona completa y las reuniones cortas con agenda y acuerdos escritos protegen el tiempo de todos.',
    },
    commonMistake: {
      title: 'Terminar una reunión de 45 minutos sin acuerdos escritos ni responsables',
      language: 'Reuniones',
      brokenCode: '"Bueno, quedamos así entonces, nos vemos el jueves" (sin minuta ni dueño)',
      symptomOutput: 'El jueves nadie ejecutó la tarea porque todos pensaron que otro la haría',
      fixedCode: 'Cerrar los últimos 2 minutos publicando en el canal: Decisión + Responsable + Fecha',
      whyItHappens: 'Los acuerdos verbales se interpretan distinto por cada asistente.',
    },
  },

  // =========================================================================
  // 6.3 AUTOGESTIÓN Y BIENESTAR (4)
  // =========================================================================
  'm63-l1-protocolo-30-minutos': {
    predictionGate: {
      question: 'Llevas 30 minutos bloqueado en un error de autenticación: ya leíste los logs, revisaste 2 hipótesis y explicaste el flujo en voz alta sin encontrar la causa. ¿Qué debes hacer?',
      codeLanguage: 'Protocolo 30 min',
      codeLines: [
        'Tiempo bloqueado: 30 min',
        'Contexto reunido: error exacto 401, curl probado, logs del backend',
      ],
      options: [
        { id: 'a', label: 'Pedir ayuda ahora enviando un mensaje conciso con el error exacto, qué esperabas y los 2 intentos que ya realizaste', isCorrect: true },
        { id: 'b', label: 'Seguir solo 5 horas más por orgullo hasta resolverlo sin decir nada', isCorrect: false, whyTrap: 'Bloquearse medio día por algo que un compañero conoce en 2 minutos frena a todo el equipo.' },
        { id: 'c', label: 'Escribir solo "no sirve el login, ayúdame" sin adjuntar logs ni intentos', isCorrect: false, whyTrap: 'Sin contexto obligas a la otra persona a empezar desde cero.' },
      ],
      stepByStepTrace: [
        '1. 30 minutos de investigación seria demuestran autonomía.',
        '2. Escalar con contexto estructurado respeta el tiempo de tu equipo.',
      ],
      explanation: 'Aplica la regla de los 30 minutos: investiga a fondo primero y escala con contexto claro si el bloqueo persiste.',
    },
    commonMistake: {
      title: 'Quedarse atascado todo un día en silencio por miedo a "molestar"',
      language: 'Autogestión',
      brokenCode: 'Daily del día siguiente: "Sigo en lo mismo de ayer, aún no logro levantar Docker"',
      symptomOutput: 'Un día entero perdido por un detalle de configuración que se resolvía en 5 minutos',
      fixedCode: 'Aplicar protocolo 30 min: documentar qué probaste y pedir 5 minutos de orientación',
      whyItHappens: 'Creer que pedir ayuda con criterio es señal de debilidad, cuando en realidad es señal de madurez profesional.',
    },
  },

  'm63-l2-frustracion-impostor': {
    predictionGate: {
      question: 'Un desarrollador Mid necesita consultar la documentación oficial de CSS Grid y de PostgreSQL varias veces en una semana y empieza a pensar "soy un fraude, un verdadero dev lo sabría de memoria". ¿Qué enfoque es realista?',
      codeLanguage: 'Mentalidad Profesional',
      codeLines: [
        'Hecho: consultó docs oficiales 6 veces esta semana',
        'Resultado: entregó 3 funcionalidades probadas sin bugs',
      ],
      options: [
        { id: 'a', label: 'Consultar documentación a diario es normal en todos los niveles; lo que importa es entender conceptos y registrar tus logros concretos (brag doc)', isCorrect: true },
        { id: 'b', label: 'Efectivamente un senior nunca abre documentación ni busca errores', isCorrect: false, whyTrap: 'Los seniors consultan documentación y código fuente todo el tiempo; memorizar sintaxis no es seniority.' },
        { id: 'c', label: 'Dejar de usar documentación para forzarse a memorizar todo', isCorrect: false, whyTrap: 'Trabajar de memoria aumenta errores por versiones y sintaxis obsoleta.' },
      ],
      stepByStepTrace: [
        '1. Separa hechos objetivos (entregas reales) de pensamientos ansiosos.',
        '2. Registra cada viernes 2–3 logros en tu brag document.',
      ],
      explanation: 'Nadie memoriza toda la industria: evalúate por evidencia concreta de problemas resueltos, no por comparaciones irreales.',
    },
    commonMistake: {
      title: 'Comparar tu día difícil de debugging con los logros curados de otros en redes',
      language: 'Bienestar',
      brokenCode: 'Medir tu valía contra expertos de 15 años en áreas distintas a la tuya',
      symptomOutput: 'Parálisis, ansiedad constante y miedo a postular o participar en revisiones',
      fixedCode: 'Llevar un brag document semanal y compararte contra lo que sabías hace 3 meses',
      whyItHappens: 'El síndrome del impostor magnifica tus dudas internas e invisibiliza tu progreso real.',
    },
  },

  'm63-l3-enfoque-profundo-sin-quemarse': {
    predictionGate: {
      question: 'Mantienes Slack, correo y notificaciones del celular con sonido todo el día y respondes cada mensaje en < 1 minuto mientras intentas depurar un bug complejo. ¿Qué efecto tiene?',
      codeLanguage: 'Deep Work',
      codeLines: [
        'Interrupciones: 1 mensaje cada 12 minutos',
        'Tiempo promedio para recuperar contexto profundo: 15–20 min',
      ],
      options: [
        { id: 'a', label: 'Nunca alcanzas enfoque profundo: pasas el día fragmentado cometiendo más errores y terminando agotado', isCorrect: true },
        { id: 'b', label: 'Haces multitasking real y terminas el doble de rápido', isCorrect: false, whyTrap: 'El cerebro no hace multitasking en tareas cognitivas complejas; solo cambia de contexto pagando un alto costo.' },
        { id: 'c', label: 'Solo afecta si las llamadas duran más de 1 hora', isCorrect: false, whyTrap: 'Incluso interrupciones de 30 segundos rompen el modelo mental del código.' },
      ],
      stepByStepTrace: [
        '1. Protege 1–2 bloques diarios de 90 min sin notificaciones (estado "En foco").',
        '2. Responde chats en bloque al terminar y toma pausas reales lejos de pantallas.',
      ],
      explanation: 'Agrupa interrupciones y protege bloques de enfoque profundo con descansos reales para producir mejor sin agotarte.',
    },
    commonMistake: {
      title: 'Usar pausas de 5 minutos para revisar redes sociales en el celular',
      language: 'Hábitos',
      brokenCode: 'Cerrar el IDE y pasar 10 minutos haciendo scroll rápido en el teléfono',
      symptomOutput: 'El cerebro sigue recibiendo estímulos intensos y regresas igual de saturado',
      fixedCode: 'Levantarte, mirar a lo lejos, tomar agua o caminar 5 minutos sin pantallas',
      whyItHappens: 'El descanso visual y cognitivo real requiere bajar el flujo de información.',
    },
  },

  'm63-l4-senales-desgaste-limites': {
    predictionGate: {
      question: 'Llevas 4 semanas haciendo 55 horas semanales, duermes mal pensando en tickets y empezaste a cometer errores básicos en producción. ¿Qué acción resuelve la raíz?',
      codeLanguage: 'Prevención de Burnout',
      codeLines: [
        'Carga sostenida: 55 h/semana × 4 semanas',
        'Síntomas: fatiga crónica, irritabilidad, aumento de bugs simples',
      ],
      options: [
        { id: 'a', label: 'Hablar con tu líder mostrando la sobrecarga para repriorizar tareas, restablecer horario de desconexión y recuperar descanso real', isCorrect: true },
        { id: 'b', label: 'Subir a 65 horas esta semana para "ponerse al día" y luego descansar el próximo mes', isCorrect: false, whyTrap: 'Más horas fatigado genera productividad negativa (más bugs que avance) y acelera el burnout severo.' },
        { id: 'c', label: 'Tomar más café y no decir nada para que no crean que no puedes', isCorrect: false, whyTrap: 'Ocultar sobrecarga impide que el equipo ajuste la planificación realista.' },
      ],
      stepByStepTrace: [
        '1. Reconoce las señales tempranas de desgaste.',
        '2. Negocia alcance/prioridad con datos y protege tu desconexión fuera de jornada.',
      ],
      explanation: 'Sostener un ritmo saludable con límites claros protege tu salud mental y la calidad real del software que entregas.',
    },
    commonMistake: {
      title: 'Dejar notificaciones de Slack/correo laboral activas en el celular a las 11 p.m.',
      language: 'Límites',
      brokenCode: 'Responder mensajes no urgentes a medianoche "para adelantar"',
      symptomOutput: 'Tu cerebro nunca sale del modo alerta y creas la expectativa de disponibilidad 24/7',
      fixedCode: 'Configurar horario de silencio automático fuera de jornada (salvo guardia on-call pactada y remunerada)',
      whyItHappens: 'Sin límites explícitos, el trabajo remoto invade cada hora libre.',
    },
  },

  // =========================================================================
  // 6.5 FREELANCE Y LIDERAZGO (5)
  // =========================================================================
  'm65-l1-levantamiento-requerimientos-clientes': {
    predictionGate: {
      question: 'Un cliente te escribe: "Quiero una tienda en línea sencilla como Amazon, ¿cuánto me cobras?". ¿Cuál es el paso correcto antes de dar un precio?',
      codeLanguage: 'Descubrimiento Freelance',
      codeLines: [
        'Brief inicial del cliente: "Una tienda sencilla tipo Amazon"',
        'Incógnitas: pagos, envíos, inventario, roles, facturación, diseño',
      ],
      options: [
        { id: 'a', label: 'Hacer una sesión de levantamiento para definir usuarios, flujos, integraciones y qué queda fuera de Fase 1, y confirmar por escrito antes de cotizar', isCorrect: true },
        { id: 'b', label: 'Dar un precio fijo inmediato de $800 para cerrar rápido y luego ir viendo qué quiere', isCorrect: false, whyTrap: 'Cotizar a ciegas algo tan ambiguo garantiza pérdidas o conflictos cuando aparezcan integraciones complejas.' },
        { id: 'c', label: 'Enviar una lista de tecnologías (React, Docker, Postgres) sin preguntar su negocio', isCorrect: false, whyTrap: 'El cliente necesita soluciones a su negocio, no jerga técnica sin requerimientos claros.' },
      ],
      stepByStepTrace: [
        '1. Traduce la idea vaga a flujos concretos, pantallas y criterios de aceptación.',
        '2. Documenta explícitamente "Incluido" y "No incluido" antes de fijar precio.',
      ],
      explanation: 'Nunca cotices a precio cerrado sin levantar y confirmar por escrito el alcance real con el cliente.',
    },
    commonMistake: {
      title: 'Asumir que "sencillo" significa lo mismo para el cliente que para el programador',
      language: 'Requerimientos',
      brokenCode: 'Cotizar "carrito sencillo" sin preguntar por facturación fiscal ni envíos por zona',
      symptomOutput: 'A mitad del proyecto aparecen 3 semanas extra de trabajo no cobrado',
      fixedCode: 'Usar checklist de descubrimiento (roles, pagos, integraciones, entregables, exclusiones) y validar con wireframes',
      whyItHappens: 'Los clientes no técnicos desconocen la complejidad interna de integraciones externas.',
    },
  },

  'm65-l2-cotizaciones-contratos-hitos': {
    predictionGate: {
      question: 'Un cliente nuevo te pide iniciar hoy un proyecto de $3,000 y propone "te pago el 100% cuando ya esté publicado en mi servidor". ¿Qué esquema profesional debes proponer?',
      codeLanguage: 'Contrato y Cobro',
      codeLines: [
        'Propuesta cliente: 0% anticipo, 100% al final ya en producción',
        'Riesgo: impago o cambios infinitos tras entregar código y accesos',
      ],
      options: [
        { id: 'a', label: 'Contrato escrito con alcance + cobro por hitos (ej. 40% anticipo para iniciar, 30% en demo intermedia y 30% previo a entregar credenciales/producción)', isCorrect: true },
        { id: 'b', label: 'Aceptar 100% al final sin contrato para generar confianza', isCorrect: false, whyTrap: 'Asumes el 100% del riesgo financiero; si el cliente cancela o retrasa, pierdes semanas de trabajo.' },
        { id: 'c', label: 'Cobrar 100% al final pero sin límite de rondas de revisión', isCorrect: false, whyTrap: 'Sin límite de revisiones ni hitos, el cliente puede postergar el pago indefinidamente.' },
      ],
      stepByStepTrace: [
        '1. Anticipo (40%) confirma compromiso real y financia el arranque.',
        '2. Hitos claros + máx. 2 rondas de revisión + entrega final contra liquidación protegen a ambas partes.',
      ],
      explanation: 'Trabaja siempre con contrato claro, margen de contingencia (15–25%) y cobro escalonado por hitos (ej. 40/30/30).',
    },
    commonMistake: {
      title: 'Calcular tu tarifa freelance dividiendo un sueldo mensual entre 160 horas',
      language: 'Finanzas Freelance',
      brokenCode: 'Meta $2,000/mes ÷ 160 h = $12.50/h (olvidando impuestos, ventas, equipo y vacaciones)',
      symptomOutput: 'Trabajas al límite y ganas mucho menos que un empleado equivalente',
      fixedCode: 'Calcular sobre ~100–110 horas facturables reales + impuestos + gastos operativos + contingencia',
      whyItHappens: 'Un freelance dedica 30–40% de su tiempo a ventas, administración y tiempos entre proyectos.',
    },
  },

  'm65-l3-negociacion-clientes-dificiles': {
    predictionGate: {
      question: 'Un cliente te dice: "Tu cotización de $3,600 está muy cara, solo tengo $2,200; hazme el descuento y firmamos hoy". ¿Cuál es la mejor respuesta?',
      codeLanguage: 'Negociación Freelance',
      codeLines: [
        'Cotización original: $3,600 (6 módulos)',
        'Presupuesto del cliente: $2,200',
      ],
      options: [
        { id: 'a', label: 'Mantener el valor de tu hora ajustando el alcance: proponer una Fase 1 de $2,200 con los 3 módulos esenciales y dejar el resto como Fase 2 opcional', isCorrect: true },
        { id: 'b', label: 'Regalar $1,400 haciendo los 6 módulos completos por $2,200', isCorrect: false, whyTrap: 'Destruyes tu margen, te resentirás con el proyecto y enseñas al cliente que tus precios eran inflados.' },
        { id: 'c', label: 'Responder molesto que si no tiene dinero busque a alguien barato', isCorrect: false, whyTrap: 'Responder emocionalmente cierra puertas innecesariamente cuando sí había negocio viable por fases.' },
      ],
      stepByStepTrace: [
        '1. Nunca bajes precio sin bajar alcance o plazo en proporción.',
        '2. Ofrecer una Fase 1 ajustada a su presupuesto convierte un "no" en un cierre rentable.',
      ],
      explanation: 'Negocia con serenidad y reciprocidad: si cambia el presupuesto, se ajusta el alcance, nunca la calidad ni tu tarifa.',
    },
    commonMistake: {
      title: 'Conceder descuentos agresivos manteniendo exactamente el mismo alcance',
      language: 'Negociación',
      brokenCode: 'Bajar 35% el precio sin recortar entregables ni rondas de revisión',
      symptomOutput: 'Trabajas a pérdida y el cliente sigue pidiendo extras gratis',
      fixedCode: 'Ajustar alcance por fases (Fase 1 esencial dentro de su presupuesto + Fase 2 posterior)',
      whyItHappens: 'Miedo a perder la venta a corto plazo sin calcular el costo real de horas regaladas.',
    },
  },

  'm65-l4-liderazgo-tecnico-tech-lead': {
    predictionGate: {
      question: 'Acabas de asumir como Tech Lead de 4 devs. Notas que hay una integración crítica atrasada y que nadie entiende bien cómo probarla. ¿Cuál acción refleja liderazgo técnico real?',
      codeLanguage: 'Tech Lead',
      codeLines: [
        'Situación: integración atrasada · 4 devs en el equipo',
        'Opción A: Quedarte hasta las 3 a.m. programándola solo',
        'Opción B: Aclarar arquitectura/contratos, hacer pair programming con 1 dev y desbloquear pruebas compartidas',
      ],
      options: [
        { id: 'a', label: 'Opción B: multiplicas la capacidad del equipo, transfieres conocimiento y evitas volverte cuello de botella', isCorrect: true },
        { id: 'b', label: 'Opción A: el Tech Lead debe programar siempre todo lo difícil solo', isCorrect: false, whyTrap: 'El síndrome del héroe te quema y deja al equipo dependiente de ti para siempre.' },
        { id: 'c', label: 'Reescribir el código de los demás sin avisarles en el último minuto', isCorrect: false, whyTrap: 'Destruye la confianza y la autonomía del equipo.' },
      ],
      stepByStepTrace: [
        '1. Tu éxito como Tech Lead es el rendimiento sostenible de los 4 devs, no tus commits solitarios.',
        '2. Delega contexto, define contratos claros y acompaña donde haya bloqueo real.',
      ],
      explanation: 'Un Tech Lead multiplica al equipo aclarando dirección, quitando bloqueos y compartiendo conocimiento.',
    },
    commonMistake: {
      title: 'Convertirse en cuello de botella revisando y aprobando cada cambio trivial en solitario',
      language: 'Liderazgo',
      brokenCode: 'Exigir aprobación personal del Tech Lead en 100% de los PRs incluso de texto o estilos',
      symptomOutput: 'Cola de 12 PRs bloqueados esperando a una sola persona y equipo frustrado',
      fixedCode: 'Definir guías claras + CI automático y habilitar revisiones entre pares del equipo',
      whyItHappens: 'Miedo a soltar el control en lugar de construir estándares y confianza.',
    },
  },

  'm65-l5-mentoria-crecimiento-carrera': {
    predictionGate: {
      question: 'Un desarrollador junior te pregunta cómo arreglar un bug en su PR. Tienes 10 minutos para ayudarle. ¿Qué enfoque de mentoría lo hace crecer de verdad?',
      codeLanguage: 'Mentoría Técnica',
      codeLines: [
        'Junior: "Mi filtro de fechas falla cuando el mes cambia, ¿qué línea pongo?"',
      ],
      options: [
        { id: 'a', label: 'Hacer preguntas guía para que inspeccione las entradas/zona horaria, sugerir un test que reproduzca el fallo y dejar que él escriba la corrección', isCorrect: true },
        { id: 'b', label: 'Tomar su teclado, arreglarlo en 1 minuto y cerrar el ticket sin explicar', isCorrect: false, whyTrap: 'Resuelve el síntoma hoy pero no enseña el método de diagnóstico; volverá a depender de ti mañana.' },
        { id: 'c', label: 'Decirle "búscalo en Google" sin ninguna pista aunque ya investigó 30 min', isCorrect: false, whyTrap: 'Abandonar a alguien que ya investigó genera frustración y bloqueos largos.' },
      ],
      stepByStepTrace: [
        '1. Pregunta qué observó y qué hipótesis probó.',
        '2. Guía hacia la causa raíz (zona horaria/test de borde) para construir criterio propio.',
      ],
      explanation: 'Mentorear es desarrollar el criterio del otro con preguntas guía, y crecer a Senior es sumar autonomía, impacto de negocio y liderazgo.',
    },
    commonMistake: {
      title: 'Creer que ascender a Senior depende solo de aprender más frameworks sin comunicar impacto',
      language: 'Plan de Carrera',
      brokenCode: 'Aprender 6 frameworks nuevos pero evitar liderar diseños, ADRs o ayudar a compañeros',
      symptomOutput: 'Estancamiento en nivel Mid pese a tener buena velocidad de código',
      fixedCode: 'Asumir propiedad de problemas ambiguos, anticipar riesgos de negocio y mentorear activamente',
      whyItHappens: 'El salto a Senior mide alcance de impacto, criterio técnico y multiplicación del equipo, no solo sintaxis.',
    },
  },
};
