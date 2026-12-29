import { LessonDeepGuide } from './deepGuidesTypes';

/**
 * Deep pedagogical guides for the 8 remaining Management, Product, Business & Soft-Skills Specialty modules (35 lessons):
 * - 5.2 Gestión de Proyectos (5)
 * - 5.3 Business Intelligence (4)
 * - 5.4 Comunicación e Investigación (4)
 * - 5.5 Innovación y Producto (4)
 * - 5.7 Administración y Finanzas (5)
 * - 6.2 Relaciones en Equipo (4)
 * - 6.3 Autogestión y Bienestar (4)
 * - 6.5 Freelance y Liderazgo (5)
 */
export const DEEP_GUIDES_SPECIALTIES_BUSINESS: Record<string, LessonDeepGuide> = {
  // =========================================================================
  // 5.2 GESTIÓN DE PROYECTOS (5 lecciones)
  // =========================================================================
  'm52-l1-alcance-scope-creep': {
    lessonId: 'm52-l1-alcance-scope-creep',
    moduleCode: '5.2',
    plainLanguage:
      'Definir el alcance es dibujar la cerca antes de construir la casa: dejar claro qué entra en esta entrega y, igual de importante, qué queda explícitamente fuera. Sin esa cerca, cada "agreguemos este detallito rápido" (scope creep) infla el proyecto hasta que nada se entrega a tiempo.',
    underTheHood:
      'En gestión de proyectos rige el triángulo de restricciones (Alcance, Tiempo y Recursos/Calidad): no puedes aumentar el alcance sin mover la fecha, sumar capacidad o sacrificar pruebas/calidad. Un documento de alcance profesional incluye lista "En alcance (v1)", lista "Fuera de alcance (v2)" y un canal formal de control de cambios donde cada nuevo pedido se evalúa antes de aceptarse.',
    productionCase:
      'Un equipo pactó entregar un portal de facturación en 4 semanas; en la semana 3 el cliente pidió "solo agregar reportes en Excel y roles personalizados". Al mostrar la lista firmada de "Fuera de alcance", el equipo acordó lanzar la v1 a tiempo y cotizar los reportes como fase 2 de 10 días.',
    whyItBreaks:
      'Aceptar cambios pequeños de palabra en llamadas o WhatsApp acumula 20 tareas ocultas que destruyen la fecha límite y queman al equipo. Registra todo pedido adicional en el backlog y exige elegir: o se mueve la fecha o sale otra tarea equivalente.',
  },
  'm52-l2-estimacion-realista': {
    lessonId: 'm52-l2-estimacion-realista',
    moduleCode: '5.2',
    plainLanguage:
      'Estimar cuánto toma construir algo no es adivinar el mejor escenario posible cuando todo sale perfecto a la primera. Es dividir el trabajo en piezas pequeñas y sumar el tiempo real de pruebas, revisiones, despliegues e imprevistos.',
    underTheHood:
      'Los humanos sufrimos la "falacia de la planificación": recordamos solo el tiempo de teclear código feliz y olvidamos integración, QA, code reviews, bugs de terceros y reuniones. Técnicas como descomposición en subtareas (< 1–2 días cada una) y estimación en tres puntos `(Optimista + 4×Probable + Pesimista) / 6` o rangos con incertidumbre explícita reducen drásticamente el sesgo optimista.',
    productionCase:
      'Un desarrollador estimó "2 días" para integrar pagos con tarjeta pensando solo en el endpoint feliz; al descomponerlo aparecieron webhooks, pruebas en sandbox, manejo de rechazos y reembolsos, revelando una estimación honesta de 6–7 días que evitó incumplir el lanzamiento comercial.',
    whyItBreaks:
      'Dar una fecha exacta bajo presión en medio de una reunión ("sí, para el viernes queda") sin desglosar dependencias casi siempre termina en noches sin dormir y entregas llenas de bugs. Pide tiempo para desglosar y entrega rangos con supuestos claros.',
  },
  'm52-l3-tableros-kanban': {
    lessonId: 'm52-l3-tableros-kanban',
    moduleCode: '5.2',
    plainLanguage:
      'Un tablero Kanban es como la cocina de un restaurante visible para todos: ves qué pedidos están en espera, cuáles están en la estufa y cuáles listos para servir. El límite WIP (Work In Progress) impide poner 15 sartenes al fuego a la vez para que ningún plato salga quemado ni tarde el triple.',
    underTheHood:
      'Por la Ley de Little (`Tiempo de ciclo = WIP / Rendimiento`), aumentar el número de tareas abiertas en paralelo dispara el tiempo que tarda cada tarea en terminarse debido al cambio de contexto y a los cuellos de botella en revisión/QA. Fijar un límite estricto en "En progreso" y "En revisión" (por ejemplo, máx. 2 tarjetas por persona) obliga al equipo a desbloquear y terminar antes de jalar trabajo nuevo.',
    productionCase:
      'Un equipo de 4 personas tenía 19 tareas "En progreso" y llevaba dos semanas sin cerrar ni una funcionalidad completa. Al imponer un límite WIP de 1 tarea activa por persona y priorizar las tarjetas atascadas en "En revisión", el tiempo promedio de entrega bajó de 11 días a 3.5 días.',
    whyItBreaks:
      'Usar un tablero solo como "lista bonita" sin límites WIP llena la columna "En progreso" al 90% y esconde dónde se atora realmente el equipo. Aplica la regla de oro de Kanban: "Deja de empezar, empieza a terminar".',
  },
  'm52-l4-scrum-en-corto': {
    lessonId: 'm52-l4-scrum-en-corto',
    moduleCode: '5.2',
    plainLanguage:
      'Scrum no es llenar la semana de reuniones burocráticas: es trabajar en ciclos cortos de 1 o 2 semanas (sprints) para entregar una versión funcionando que el usuario pueda ver, probar y corregir antes de invertir meses en el rumbo equivocado.',
    underTheHood:
      'El ciclo se apoya en 4 eventos breves con propósito concreto: Planning (acordar un objetivo claro del sprint), Daily de 15 min (sincronizar bloqueos del día, no rendir cuentas al jefe), Review (demo de software funcionando con stakeholders) y Retrospectiva (elegir 1 o 2 mejoras reales de proceso). La clave es la Definición de Hecho (DoD): probado, revisado y listo para producción.',
    productionCase:
      'Un equipo tradicional trabajaba 4 meses en silencio y descubría en la entrega final que el flujo de aprobación no servía a los usuarios. Al pasar a sprints de 2 semanas con demos reales cada viernes par, corrigieron el diseño en la semana 2 ahorrando 10 semanas de retrabajo.',
    whyItBreaks:
      'Hacer "Scrum de teatro" (dailies de 45 minutos contando cada commit, sprints que nunca entregan algo funcional o retrospectivas donde nadie ejecuta las acciones) genera fatiga sin aportar agilidad. Si una ceremonia no produce decisiones ni desbloqueos, corrígela.',
  },
  'm52-l5-gestion-riesgos': {
    lessonId: 'm52-l5-gestion-riesgos',
    moduleCode: '5.2',
    plainLanguage:
      'Gestionar riesgos no es ser pesimista: es llevar llanta de refacción antes de salir a carretera. Consiste en listar qué podría salir mal (un proveedor caído, una sola persona que sabe desplegar, una API sin probar), medir qué tanto duele y preparar el plan B con anticipación.',
    underTheHood:
      'Cada riesgo se evalúa en una matriz simple `Probabilidad × Impacto` y se clasifica con un responsable único y una acción concreta: Mitigar (reducir probabilidad/impacto antes), Transferir (seguro/proveedor), Evitar (cambiar diseño) o Aceptar con contingencia. En software, los riesgos más costosos suelen ser dependencias externas no probadas y puntos únicos de fallo (Bus Factor = 1).',
    productionCase:
      'Antes de integrar una pasarela de pagos bancaria con documentación antigua, el equipo identificó el riesgo como Alto y ejecutó una prueba técnica (spike) en la semana 1 en vez de la semana 6, descubriendo a tiempo que el banco exigía IP fija y certificación de 15 días.',
    whyItBreaks:
      'Ignorar dependencias externas hasta el final del proyecto o depender de una sola persona para desplegar convierte cualquier contratiempo menor en una crisis de último minuto. Revisa los 3 mayores riesgos al inicio de cada sprint y valida primero lo más incierto.',
  },

  // =========================================================================
  // 5.3 BUSINESS INTELLIGENCE (4 lecciones)
  // =========================================================================
  'm53-l1-que-es-kpi': {
    lessonId: 'm53-l1-que-es-kpi',
    moduleCode: '5.3',
    plainLanguage:
      'Un KPI (Indicador Clave de Desempeño) es la brújula del tablero: no mide "todo lo que pasa", sino únicamente el número que te dice si estás logrando tu objetivo de negocio en un plazo concreto.',
    underTheHood:
      'Para ser accionable, todo KPI bien definido exige cuatro piezas: fórmula matemática inequívoca (ej. `clientes_activos_día_30 / clientes_nuevos_cohorte`), fuente de datos verificada, meta numérica con periodo (`>= 45% en Q2`) y un dueño responsable de actuar si el número cae fuera de umbral.',
    productionCase:
      'Un área de soporte medía 18 métricas sueltas y nadie sabía qué mejorar. Al concentrarse en 2 KPIs clave —Tiempo de primera respuesta (< 2 h) y Resolución en primer contacto (> 75%)— lograron reducir tickets reabiertos en un 32% en un trimestre.',
    whyItBreaks:
      'Definir 25 "KPIs" en un mismo tablero diluye el foco y convierte todo en ruido, o usar metas vagas como "mejorar las ventas" sin número ni fecha impide evaluar si una iniciativa funcionó. Menos es más: 3 a 5 KPIs claros por objetivo.',
  },
  'm53-l2-metricas-vanidad-vs-utiles': {
    lessonId: 'm53-l2-metricas-vanidad-vs-utiles',
    moduleCode: '5.3',
    plainLanguage:
      'Las métricas de vanidad son números que siempre suben y se ven muy bien en redes sociales ("100,000 usuarios registrados históricos"), pero no te dicen si tu negocio está sano o perdiendo clientes hoy. Las métricas accionables son tasas y cohortes que guían decisiones reales.',
    underTheHood:
      'Un total acumulado nunca puede bajar aunque nadie vuelva a usar tu app. En cambio, las tasas normalizadas (conversión de registro a compra, retención semanal por cohorte, tasa de cancelación o churn) reaccionan de inmediato a cambios de producto, precio o calidad, revelando si el crecimiento es sostenible o un balde con agujeros.',
    productionCase:
      'Una app educativa celebraba 50,000 descargas totales, pero al medir la métrica accionable de "retención a 7 días" descubrió que el 88% abandonaba antes de completar la primera lección; arreglar el onboarding duplicó la retención real.',
    whyItBreaks:
      'Invertir presupuesto de marketing guiado por descargas o visitas sin medir activación y retención solo acelera la pérdida de dinero. Pregunta siempre: "¿Qué decisión concreta cambiaría si este número sube o baja mañana?"',
  },
  'm53-l3-diseno-tableros': {
    lessonId: 'm53-l3-diseno-tableros',
    moduleCode: '5.3',
    plainLanguage:
      'Un buen dashboard se lee como la portada de un periódico en 10 segundos: arriba los 3 o 4 titulares más importantes (KPIs del periodo), en medio las tendencias para ver si mejoramos o empeoramos, y abajo el detalle filtrado para investigar causas.',
    underTheHood:
      'La jerarquía visual sigue el patrón de lectura F/Z: tarjetas KPI con comparación contextual (`vs periodo anterior` y `vs meta`) en la fila superior, gráficos de tendencia o desglose en la zona central y tablas detalladas al pie. Limitar la paleta a colores semánticos consistentes (verde/rojo solo para desempeño real) y evitar sobrecarga cognitiva (> 7 gráficos por pantalla) acelera la toma de decisiones.',
    productionCase:
      'Un dashboard de operaciones tenía 19 gráficas diminutas sin metas ni comparativas y los gerentes terminaban exportando todo a Excel. Rediseñarlo en 3 niveles (4 KPIs arriba, 2 tendencias al centro y tabla filtrable abajo) redujo el tiempo de revisión semanal de 45 a 10 minutos.',
    whyItBreaks:
      'Mostrar un número suelto ("1,240 pedidos") sin contexto ni periodo no dice nada: ¿es bueno o malo? Acompaña siempre cada KPI con su meta, su variación porcentual contra el periodo comparable y el rango de fechas visible.',
  },
  'm53-l4-decisiones-con-datos': {
    lessonId: 'm53-l4-decisiones-con-datos',
    moduleCode: '5.3',
    plainLanguage:
      'Que dos gráficas suban juntas no significa que una cause la otra: las ventas de helados y los ahogamientos en piscinas suben a la vez en verano, pero el helado no causa ahogamientos (el calor causa ambos). Para decidir con datos necesitas distinguir correlación de causalidad.',
    underTheHood:
      'Una variable de confusión (estacionalidad, campañas externas, sesgo de selección) puede explicar correlaciones aparentes en datos históricos. Para probar causalidad en producto digital se formula una hipótesis previa y se ejecuta un experimento controlado (A/B test) asignando usuarios al azar a Grupo Control (A) y Variante (B) con tamaño de muestra suficiente para significancia estadística.',
    productionCase:
      'El equipo notó que los usuarios que activaban modo oscuro compraban 2× más y propuso forzar modo oscuro para todos; al revisar los datos, eran usuarios avanzados que ya llevaban meses comprando. Un A/B test demostró que el modo oscuro no aumentaba la conversión, evitando un cambio inútil.',
    whyItBreaks:
      'Detener un A/B test apenas al día 2 porque "ya va ganando la variante B" (peeking) o buscar patrones después de ver los datos (p-hacking) produce falsos positivos. Define métrica primaria, hipótesis y duración mínima antes de lanzar el experimento.',
  },

  // =========================================================================
  // 5.4 COMUNICACIÓN E INVESTIGACIÓN (4 lecciones)
  // =========================================================================
  'm54-l1-buscar-documentacion': {
    lessonId: 'm54-l1-buscar-documentacion',
    moduleCode: '5.4',
    plainLanguage:
      'Saber programar no es memorizar todas las funciones: es saber investigar rápido y con criterio. Leer el mensaje de error completo y consultar la documentación oficial de tu versión exacta ahorra horas frente a copiar respuestas viejas de foros a ciegas.',
    underTheHood:
      'Un stack trace suele mostrar primero el síntoma y más abajo (o en la primera línea propia de tu código) la causa raíz exacta junto con archivo y número de línea. Contrastar el error con la documentación oficial de la versión instalada en `package.json`/`requirements.txt` evita aplicar APIs deprecadas o soluciones de versiones mayores incompatibles (ej. React Router v5 vs v6 o Pydantic v1 vs v2).',
    productionCase:
      'Un desarrollador pasó 3 horas aplicando 5 respuestas de StackOverflow de 2019 para un error de CORS en Vite; al leer el mensaje exacto del navegador y la sección `server.proxy` de la documentación oficial de Vite v5, lo resolvió en 4 minutos.',
    whyItBreaks:
      'Pegar código de blogs o de una IA sin entender qué hace ni verificar si corresponde a tu versión introduce vulnerabilidades y bugs sutiles. Lee siempre: 1) mensaje exacto + línea, 2) docs oficiales de tu versión, 3) reproduce en un ejemplo mínimo.',
  },
  'm54-l2-escribir-readmes': {
    lessonId: 'm54-l2-escribir-readmes',
    moduleCode: '5.4',
    plainLanguage:
      'El `README.md` es la puerta de entrada de tu repositorio: si alguien nuevo (o tú mismo dentro de 6 meses) no puede entender qué hace el proyecto y levantarlo en su computadora en menos de 5 minutos, la documentación falló.',
    underTheHood:
      'Un README efectivo sigue una estructura predecible y verificable: 1) Qué resuelve el proyecto en 2 líneas, 2) Requisitos previos con versiones exactas (Node/Python/Docker), 3) Instalación y arranque en 3–5 comandos copiables, 4) Tabla de variables de entorno (referenciando `.env.example` sin secretos reales), y 5) Cómo correr pruebas y build.',
    productionCase:
      'En una empresa de 12 desarrolladores, cada nuevo ingreso perdía día y medio preguntando por Slack qué variables de entorno y comandos ocultos necesitaba el backend. Al actualizar el README y agregar `.env.example`, el onboarding local bajó a 15 minutos.',
    whyItBreaks:
      'Dejar el README por defecto del generador (`Create React App` / `Vite template`) o escribir pasos desactualizados frustra a reclutadores y compañeros. Prueba tu propio README clonando el repo en una carpeta limpia para confirmar que realmente funciona.',
  },
  'm54-l3-decisiones-cortas-adr': {
    lessonId: 'm54-l3-decisiones-cortas-adr',
    moduleCode: '5.4',
    plainLanguage:
      'Un ADR (Architecture Decision Record) es una nota de media página guardada en el repo que responde "¿por qué elegimos PostgreSQL en vez de MongoDB aquí?". Evita que seis meses después un compañero nuevo vuelva a abrir el mismo debate desde cero.',
    underTheHood:
      'Los ADRs viven versionados en Git (`docs/adr/0001-usar-postgresql.md`) y contienen 4 secciones cortas: Contexto (el problema y restricciones), Decisión (qué elegimos), Alternativas consideradas (por qué se descartaron) y Consecuencias/Trade-offs (qué ganamos y qué deuda o límite aceptamos). Si una decisión cambia luego, no se borra el ADR viejo: se marca como `Superseded` apuntando al nuevo.',
    productionCase:
      'Un equipo nuevo quería reescribir la cola en Kafka reemplazando PostgreSQL/Redis porque "parecía más pro"; al leer el ADR-004 descubrieron los límites de presupuesto, latencia y tamaño de equipo que justificaron la decisión, ahorrando 6 semanas de migración innecesaria.',
    whyItBreaks:
      'Escribir documentos de arquitectura de 40 páginas en un Word olvidado que nadie lee ni actualiza no sirve. Un ADR debe ser breve (media página), estar junto al código en Git y revisarse en Pull Request.',
  },
  'm54-l4-presentaciones-no-tecnicos': {
    lessonId: 'm54-l4-presentaciones-no-tecnicos',
    moduleCode: '5.4',
    plainLanguage:
      'Cuando hablas con clientes, finanzas o dirección, no les importa si refactorizaste un hook o cambiaste un índice B-Tree: les importa cuánto tiempo ahorra, cuánto dinero protege o qué riesgo elimina. Traducir código a impacto de negocio es un superpoder profesional.',
    underTheHood:
      'El formato ejecutivo eficaz invierte el orden técnico: empieza por la conclusión y el impacto (Tiempo, Dinero, Riesgo o Experiencia de usuario), presenta 2–3 opciones concretas con trade-offs claros y deja el detalle técnico en un anexo solo si preguntan. Evitar acrónimos sin traducir mantiene a la audiencia involucrada y acelera aprobaciones.',
    productionCase:
      'Un equipo pidió "2 semanas para pagar deuda técnica de migración de índices" y dirección dijo que no; al replantearlo como "invertir 2 semanas evita caídas en el cierre mensual que nos cuestan $8,000 en ventas perdidas y reduce la espera de reportes de 40 s a 2 s", se aprobó en 5 minutos.',
    whyItBreaks:
      'Llenar diapositivas de arquitectura interna o jerga de frameworks frente a ejecutivos hace que desconecten y perciban tu trabajo como un costo opaco. Conecta siempre cada propuesta técnica con una métrica que al negocio sí le importe.',
  },

  // =========================================================================
  // 5.5 INNOVACIÓN Y PRODUCTO (4 lecciones)
  // =========================================================================
  'm55-l1-detectar-problemas': {
    lessonId: 'm55-l1-detectar-problemas',
    moduleCode: '5.5',
    plainLanguage:
      'El error número uno al crear un producto es enamorarse de una idea brillante y pasar meses programándola sin comprobar si alguien sufre realmente ese problema. Primero observa el dolor frecuente y cómo la gente lo parchea hoy (Excel, WhatsApp, papel).',
    underTheHood:
      'En descubrimiento de producto (Customer Discovery), las entrevistas efectivas nunca preguntan "¿usarías mi app?" (la gente miente por cortesía), sino hechos pasados verificables: "Cuéntame la última vez que te pasó esto, cuánto tiempo perdiste y cuánto pagas hoy por resolverlo". Un problema real suele ser frecuente, costoso o doloroso y ya tiene soluciones artesanales improvisadas.',
    productionCase:
      'Un emprendedor quería construir una red social para veterinarios; tras 12 entrevistas descubrió que no querían otra red social, sino dejar de perder 30% de citas por clientes que olvidaban vacunas. Pivotar a recordatorios automáticos por WhatsApp consiguió 18 clínicas pagando en el primer mes.',
    whyItBreaks:
      'Preguntar a amigos y familiares si tu idea es buena garantiza cumplidos vacíos y cero ventas reales. Valida con usuarios reales desconocidos enfocándote en su comportamiento pasado, no en promesas futuras.',
  },
  'm55-l2-validacion-rapida': {
    lessonId: 'm55-l2-validacion-rapida',
    moduleCode: '5.5',
    plainLanguage:
      'Antes de escribir miles de líneas de backend, puedes comprobar si tu propuesta interesa en cuestión de días usando prototipos clicables, pruebas con 5 usuarios o una página de aterrizaje que mida intención real.',
    underTheHood:
      'Los experimentos de validación de bajo costo (Figma clickable prototype, landing page con lista de espera o "Mago de Oz", donde el proceso detrás se opera manualmente los primeros días) prueban la hipótesis más riesgosa (deseabilidad y usabilidad) gastando 1% del costo de programar la solución completa. Con solo 5 pruebas de usabilidad estructuradas se detecta alrededor del 80% de los bloqueos graves de interfaz.',
    productionCase:
      'Antes de programar un cotizador automático con IA (estimado en 3 meses), un equipo creó un formulario sencillo y procesó manualmente las primeras 25 cotizaciones en 24 horas: validaron qué campos pedían realmente los clientes y descartaron 4 funciones que nadie usó.',
    whyItBreaks:
      'Invertir 4 meses en infraestructura escalable para una hipótesis sin validar es el desperdicio más caro en tecnología. Pregúntate siempre: "¿Cuál es la forma más barata y rápida de saber si esto vale la pena construirlo?"',
  },
  'm55-l3-definir-mvp': {
    lessonId: 'm55-l3-definir-mvp',
    moduleCode: '5.5',
    plainLanguage:
      'Un MVP (Producto Mínimo Viable) no es una rueda suelta que no sirve para transportarse: es una patineta completa que ya te lleva de A a B mientras aprendes qué mejorar para construir luego una bicicleta y un auto.',
    underTheHood:
      'El MVP corta amplitud (menos pantallas, sin reportes avanzados, sin 5 métodos de pago) pero NUNCA corta el flujo de valor de principio a fin ni la confiabilidad básica del núcleo. Cada funcionalidad candidata pasa por el filtro: "¿Sin esto el usuario puede resolver el problema principal hoy? Si sí, va a la v2".',
    productionCase:
      'Para lanzar un sistema de reservas de barbería en 3 semanas, el MVP incluyó únicamente elegir servicio, horario y confirmación por correo (dejando fuera programa de puntos, tienda de productos y app móvil nativa), logrando 140 reservas reales en su primera semana.',
    whyItBreaks:
      'Confundir "mínimo" con "roto o sin terminar" ahuyenta a los primeros usuarios, y el extremo opuesto (meter 15 funciones "por si acaso") convierte el MVP en un proyecto eterno de 9 meses.',
  },
  'm55-l4-iterar-feedback': {
    lessonId: 'm55-l4-iterar-feedback',
    moduleCode: '5.5',
    plainLanguage:
      'Lanzar el producto no es la meta final: es el minuto cero del aprendizaje real. Iterar significa observar qué hacen de verdad los usuarios (métricas + soporte), elegir el mayor cuello de botella y lanzar mejoras pequeñas cada semana.',
    underTheHood:
      'El ciclo Construir → Medir → Aprender combina datos cuantitativos (embudos de conversión, dónde abandonan los usuarios) con datos cualitativos (grabaciones de sesión, tickets de soporte, entrevistas). No todo pedido de un cliente se programa literalmente: primero se entiende el problema subyacente y se prioriza por Impacto vs Esfuerzo.',
    productionCase:
      'Tras lanzar un checkout, las analíticas mostraron 65% de abandono en el paso de dirección y soporte reportó dudas con el código postal; simplificar el formulario a 3 campos y añadir autocompletado subió las compras completadas en 28% en una sola iteración.',
    whyItBreaks:
      'Construir a ciegas todas las peticiones del cliente más ruidoso fragmenta el producto en un monstruo lleno de botones que nadie más usa. Contrasta siempre el feedback verbal con el comportamiento real medido.',
  },

  // =========================================================================
  // 5.7 ADMINISTRACIÓN Y FINANZAS (5 lecciones)
  // =========================================================================
  'm57-l1-costos-margen-equilibrio': {
    lessonId: 'm57-l1-costos-margen-equilibrio',
    moduleCode: '5.7',
    plainLanguage:
      'Facturar mucho dinero no significa que estés ganando dinero. Necesitas separar tus costos fijos (lo que pagas vendas o no, como servidores base y nómina) de tus costos variables (lo que crece con cada cliente, como comisiones de pago o tokens de IA) para saber cuántos clientes necesitas solo para quedar en cero (punto de equilibrio).',
    underTheHood:
      'El Margen de Contribución por cliente es `Precio − Costo Variable unitario`, y el Margen Bruto porcentual es `(Ingresos − Costos directos de entrega) / Ingresos`. El Punto de Equilibrio en clientes se calcula como `Costos Fijos Mensuales / Margen de Contribución unitario`. Si tu costo variable por usuario supera el precio que cobras, vender más solo acelera la quiebra.',
    productionCase:
      'Un SaaS cobraba $10/mes pero gastaba $4/mes por cliente en APIs de IA y comisiones (margen de contribución = $6) con $3,000 de costos fijos mensuales: necesitaba exactamente `3000 / 6 = 500` clientes activos solo para cubrir gastos, no 300 como asumían mirando solo ingresos brutos.',
    whyItBreaks:
      'Olvidar comisiones de pasarela (3–4%), soporte, impuestos o uso de APIs por usuario infla artificialmente tu margen imaginario. Calcula siempre el margen unitario real antes de lanzar promociones o descuentos.',
  },
  'm57-l2-cac-ltv-churn-mrr': {
    lessonId: 'm57-l2-cac-ltv-churn-mrr',
    moduleCode: '5.7',
    plainLanguage:
      'En un negocio de suscripción (SaaS), MRR es el ingreso mensual recurrente, Churn es el porcentaje de clientes que se van cada mes, CAC es cuánto te cuesta conseguir un cliente nuevo y LTV es cuánto dinero deja ese cliente antes de irse. Si te cuesta más traer un cliente de lo que te deja, el negocio se desangra.',
    underTheHood:
      'Como regla base de salud SaaS: `LTV ≈ (ARPU × Margen Bruto) / Churn mensual`, y se busca una relación `LTV / CAC >= 3` con recuperación del CAC (Payback) en menos de 12 meses. Un churn mensual del 10% parece pequeño, pero implica perder más del 70% de tu base de clientes cada año, haciendo imposible crecer de forma compuesta.',
    productionCase:
      'Una startup gastaba $180 en anuncios para adquirir clientes (CAC) que pagaban $30/mes con margen de 80% y un churn de 15%/mes (`LTV = (30 × 0.80) / 0.15 = $160`): perdía $20 por cada cliente nuevo. Al reducir el churn al 5% mejorando el onboarding, el LTV subió a $480 y el negocio pasó a ser rentable.',
    whyItBreaks:
      'Calcular LTV usando ingresos brutos sin descontar el margen bruto o ignorar el costo de salarios del equipo comercial dentro del CAC maquilla los números y lleva a escalar campañas que destruyen caja.',
  },
  'm57-l3-presupuestos-roi-tecnico': {
    lessonId: 'm57-l3-presupuestos-roi-tecnico',
    moduleCode: '5.7',
    plainLanguage:
      'Pedir presupuesto en una empresa diciendo "necesitamos esta herramienta porque es mejor" casi siempre recibe un no. Presentar un caso de ROI (Retorno de Inversión) muestra cuánto cuesta hoy el problema, cuánto cuesta la solución y en cuántos meses se paga sola.',
    underTheHood:
      'La fórmula estándar es `ROI (%) = ((Beneficio neto − Inversión) / Inversión) × 100`, complementada con el TCO (Costo Total de Propiedad: licencias + implementación + mantenimiento + capacitación) y el periodo de retorno (Payback). En decisiones "Construir vs Comprar" (Build vs Buy), el tiempo de ingeniería tiene un costo real de oportunidad que a menudo supera el precio de un SaaS probado.',
    productionCase:
      'Un equipo dedicaba 25 horas/mes de ingeniería ($1,250/mes) a mantener scripts manuales de facturación con errores. Proponer un software de $250/mes + 8 horas de integración demostró un ahorro neto de $12,000 anuales y un retorno en menos de 1 mes, logrando aprobación inmediata.',
    whyItBreaks:
      'Subestimar el costo de mantenimiento continuo ("lo programamos gratis nosotros en una semana") ignora el salario del equipo y el costo de no trabajar en el producto principal. Incluye siempre el TCO a 12 meses.',
  },
  'm57-l4-estrategia-precios-empaquetado': {
    lessonId: 'm57-l4-estrategia-precios-empaquetado',
    moduleCode: '5.7',
    plainLanguage:
      'Cobrar solo "lo que me cuesta más un poquito" te atrapa en competir por ser el más barato. Fijar precios por valor significa cobrar una fracción justa del dinero o tiempo que tu software le ahorra o genera al cliente, empaquetado en 3 planes claros (Básico, Pro, Empresa).',
    underTheHood:
      'El empaquetado en 3 niveles aprovecha el efecto ancla y segmenta la disposición a pagar mediante una métrica de valor que escale con el cliente (asientos, sucursales, volumen de envíos) en lugar de regalar todo en un solo plan plano. Además, cobrar anualmente con 15–20% de descuento mejora el flujo de caja inmediato y reduce el churn.',
    productionCase:
      'Un SaaS de inventario vendía un plan único a $19/mes tanto a una tienda familiar como a una cadena con 12 sucursales. Al reestructurar en 3 planes ($29 Básico, $79 Pro multi-sucursal y $249 Empresa con soporte prioritario y SSO), el ingreso promedio por cliente (ARPU) creció 64% sin perder conversión.',
    whyItBreaks:
      'Competir bajando precios atrae clientes más demandantes con menor retención y te deja sin margen para invertir en soporte ni producto. Sube valor percibido y alinea el precio con el beneficio real que entregas.',
  },
  'm57-l5-operacion-procesos-administracion': {
    lessonId: 'm57-l5-operacion-procesos-administracion',
    moduleCode: '5.7',
    plainLanguage:
      'Cuando todos son "responsables" de algo, en la práctica nadie lo es. Administrar bien una operación técnica requiere tres piezas simples: una matriz RACI (un solo dueño por decisión), SOPs (guías repetibles paso a paso) y OKRs (metas trimestrales medibles).',
    underTheHood:
      'En RACI, cada proceso tiene exactamente UNA persona `A` (Accountable, quien responde y aprueba el resultado final), uno o más `R` (Responsible, quien ejecuta), `C` (Consulted antes de decidir) e `I` (Informed después). Los SOPs (Standard Operating Procedures) convierten conocimiento tácito en checklists replicables (onboarding, despliegues, cierre mensual), y los OKRs conectan un Objetivo cualitativo con 2–4 Resultados Clave numéricos.',
    productionCase:
      'En una agencia digital de 15 personas, los lanzamientos web fallaban porque diseño, dev y marketing asumían que otro revisaba DNS y analítica. Definir un RACI de lanzamiento y un SOP de 12 puntos eliminó los incidentes de publicación en el primer mes.',
    whyItBreaks:
      'Asignar dos `A` (Accountable) a la misma entrega provoca bloqueos o que ambos asuman que el otro lo resolverá, y confundir OKRs con listas de tareas ("hacer 10 reuniones") mide actividad en lugar de resultados reales.',
  },

  // =========================================================================
  // 6.2 RELACIONES EN EQUIPO (4 lecciones)
  // =========================================================================
  'm62-l1-seguridad-psicologica': {
    lessonId: 'm62-l1-seguridad-psicologica',
    moduleCode: '6.2',
    plainLanguage:
      'Seguridad psicológica no es ser "blando" ni evitar el feedback honesto: es construir un equipo donde cualquiera puede decir "no entiendo esto", "cometí un error en producción" o "veo un riesgo en este diseño" sin miedo a burlas ni castigos.',
    underTheHood:
      'Estudios en equipos de ingeniería de alto rendimiento (como el Proyecto Aristóteles de Google) muestran que la seguridad psicológica es el predictor más fuerte de confiabilidad: cuando el error se trata como oportunidad de mejorar el sistema (postmortem sin culpas / blameless) en vez de buscar chivos expiatorios, los incidentes se reportan en minutos y se corrige la causa raíz.',
    productionCase:
      'Un desarrollador junior borró por error una tabla de pruebas compartida y lo reportó a los 2 minutos en el canal del equipo. En lugar de regañarlo, el equipo restauró el backup en 10 minutos y restringió los permisos destructivos para todos, evitando que ese mismo fallo ocurriera luego en producción.',
    whyItBreaks:
      'Ridiculizar preguntas en code reviews o culpar individuos ante fallos enseña al equipo a ocultar errores hasta que explotan en producción el doble de grandes. Critica procesos y código, nunca a las personas.',
  },
  'm62-l2-desacuerdos-tecnicos': {
    lessonId: 'm62-l2-desacuerdos-tecnicos',
    moduleCode: '6.2',
    plainLanguage:
      'Discutir sobre arquitectura o herramientas es sano cuando el objetivo es encontrar la mejor solución para el proyecto, no ganar una pelea de ego. Cuando dos opiniones chocan, los datos, un prototipo corto y los trade-offs escritos desempantan el debate.',
    underTheHood:
      'La técnica de "opiniones fuertes, sostenidas con flexibilidad" (strong opinions, loosely held) separa tu identidad personal de tu propuesta técnica. Para destrabar un desacuerdo: 1) alinea primero el criterio de éxito (latencia, costo, tiempo de entrega), 2) compara opciones en una tabla de pros/contras o un spike de 2 horas con mediciones reales, y 3) una vez decidida la ruta por el responsable, todo el equipo se alinea ("disagree and commit").',
    productionCase:
      'Dos ingenieros debatían durante días si usar WebSockets o Server-Sent Events (SSE) para notificaciones unidireccionales. Un prototipo de 3 horas demostró que SSE funcionaba sin configuración extra de balanceador y con reconexión nativa, cerrando el debate con evidencia y sin fricción personal.',
    whyItBreaks:
      'Convertir debates técnicos en hilos interminables de Slack llenos de sarcasmo o imponer decisiones por jerarquía sin explicar el porqué destruye la motivación y genera código saboteado pasivamente.',
  },
  'm62-l3-negociar-alcances-scope-creep': {
    lessonId: 'm62-l3-negociar-alcances-scope-creep',
    moduleCode: '6.2',
    plainLanguage:
      'Decir "sí" a todo por miedo a quedar mal parece amable hoy, pero garantiza incumplir la entrega la próxima semana. Negociar con profesionalismo significa decir "sí, podemos hacerlo, eligiendo entre estas opciones concretas de alcance o fecha".',
    underTheHood:
      'La negociación basada en trade-offs transforma un conflicto ("tú me pides imposible vs yo digo no") en una decisión compartida de negocio: presentas el impacto real en horas/riesgo y ofreces 2–3 alternativas claras (Opción A: incluirlo y mover la fecha 3 días; Opción B: incluirlo sacando la tarea X de igual tamaño; Opción C: dejarlo como prioridad #1 del siguiente sprint).',
    productionCase:
      'A 48 horas del cierre de sprint, producto pidió agregar exportación a PDF. En lugar de aceptar en silencio y trabajar de madrugada, el dev mostró el tablero y propuso lanzarlo el martes siguiente o cambiarlo por el filtro avanzado pendiente; producto eligió esperar al martes y la entrega salió sin bugs.',
    whyItBreaks:
      'Responder con un "no se puede" seco sin alternativas suena obstructivo, mientras aceptar silenciosamente sobrecarga al equipo y degrada la calidad. Muestra datos, ofrece opciones y deja que negocio elija la prioridad.',
  },
  'm62-l4-reuniones-remoto-hibrido': {
    lessonId: 'm62-l4-reuniones-remoto-hibrido',
    moduleCode: '6.2',
    plainLanguage:
      'En trabajo remoto o híbrido, llenar el calendario de videollamadas sin agenda destruye las horas de concentración. Una buena reunión solo existe cuando se necesita tomar una decisión o desbloquear un problema en vivo, y siempre termina con acuerdos escritos y responsables.',
    underTheHood:
      'La comunicación asíncrona (documentos cortos, videos breves tipo Loom, mensajes completos con contexto en lugar de solo "hola") debe ser el canal por defecto para actualizaciones informativas. Si hace falta llamada, sigue la regla de 3: agenda enviada antes, duración acotada (15–30 min) y resumen final con acción + dueño + fecha en un canal compartido para que incluso quien está en otra zona horaria quede alineado.',
    productionCase:
      'Un equipo distribuido en 3 países pasaba 12 horas semanales en llamadas de estatus donde solo hablaban 2 personas. Al mover los reportes de avance a un mensaje asíncrono diario y dejar las llamadas únicamente para desbloqueos de 15 minutos, recuperaron 8 horas semanales de desarrollo por persona.',
    whyItBreaks:
      'Escribir solo "Hola, ¿estás?" y esperar 20 minutos a que respondan fragmenta el día de ambos, y salir de una llamada de 1 hora sin acuerdos escritos hace que nadie ejecute lo hablado. Escribe mensajes autocontenidos y documenta cada decisión.',
  },

  // =========================================================================
  // 6.3 AUTOGESTIÓN Y BIENESTAR (4 lecciones)
  // =========================================================================
  'm63-l1-protocolo-30-minutos': {
    lessonId: 'm63-l1-protocolo-30-minutos',
    moduleCode: '6.3',
    plainLanguage:
      'Preguntar a los 2 minutos sin haber leído el error molesta a tu equipo, pero quedarte atascado 6 horas por orgullo retrasa todo el proyecto. El protocolo de los 30 minutos marca el punto exacto: investigas a fondo media hora, explicas el problema en voz alta (patito de goma) y, si sigues bloqueado, pides ayuda con todo el contexto listo.',
    underTheHood:
      'Articular paso a paso qué esperabas, qué ocurrió y qué ya probaste (rubber duck debugging) obliga al cerebro a salir del piloto automático y suele revelar el fallo antes de enviar el mensaje. Si el bloqueo persiste tras 25–30 minutos, escalar con un reporte estructurado (error exacto, entorno, hipótesis y 2–3 intentos realizados) permite que un senior te desbloquee en 3 minutos en lugar de 30.',
    productionCase:
      'Una desarrolladora nueva llevaba 25 minutos con un error 403 en un webhook. Al redactar el mensaje con lo que ya había probado (headers, firma HMAC, URL) notó que el secreto en `.env` tenía un salto de línea al final y lo resolvió sola; cuando sí necesitó ayuda en otro ticket, su mensaje claro permitió solucionarlo en una sola respuesta.',
    whyItBreaks:
      'Enviar mensajes vagos como "no me funciona la API, ¿me ayudas?" obliga a 10 preguntas de ida y vuelta, y quedarse callado días enteros por miedo a parecer inexperto convierte un bloqueo simple en un retraso grave.',
  },
  'm63-l2-frustracion-impostor': {
    lessonId: 'm63-l2-frustracion-impostor',
    moduleCode: '6.3',
    plainLanguage:
      'Sentir que "todos saben más que yo y algún día se darán cuenta" (síndrome del impostor) le pasa desde juniors hasta ingenieros principales con 15 años de experiencia. Nadie domina todo el ecosistema tecnológico: los seniors también buscan en Google y leen documentación todos los días.',
    underTheHood:
      'El sesgo cognitivo compara tu proceso interno lleno de dudas con el resultado final pulido que muestran los demás. Dos antídotos concretos basados en evidencia son llevar un "brag document" (registro semanal de problemas resueltos, PRs entregados y aprendizajes) y reencuadrar la frustración ante un bug difícil como señal normal de aprendizaje profundo, no de incapacidad.',
    productionCase:
      'Un desarrollador que dudaba de su nivel antes de su evaluación anual revisó su registro de 6 meses: había resuelto 42 tickets, optimizado 3 consultas críticas y documentado el onboarding. Ver evidencia objetiva disipó la ansiedad y respaldó su promoción a Mid.',
    whyItBreaks:
      'Compararte con perfiles de redes sociales que muestran solo éxitos o paralizarte por miedo a cometer un error pequeño frena tu crecimiento. Mide tu progreso contra ti mismo hace 3 meses, no contra especialistas de otra área.',
  },
  'm63-l3-enfoque-profundo-sin-quemarse': {
    lessonId: 'm63-l3-enfoque-profundo-sin-quemarse',
    moduleCode: '6.3',
    plainLanguage:
      'Programar requiere sostener un mapa mental complejo en la cabeza: cada vez que suena una notificación de chat o correo, ese mapa se derrumba y te toma 15 a 20 minutos reconstruirlo. Proteger bloques de enfoque profundo produce en 2 horas más avance limpio que 8 horas picoteadas.',
    underTheHood:
      'El cambio de contexto (context switching) tiene un costo cognitivo comprobado ("residuo de atención"). Agrupar comunicación en ventanas fijas (ej. revisar Slack/correo cada 60–90 min), bloquear 1–2 sesiones diarias de trabajo profundo (Deep Work) en el calendario y tomar pausas reales de 5–10 minutos lejos de la pantalla (caminar, estirar, hidratarse) sostienen la calidad cognitiva todo el día.',
    productionCase:
      'Un ingeniero que mantenía Slack, correo y notificaciones de celular abiertas todo el día sentía que trabajaba 10 horas sin avanzar. Al silenciar notificaciones durante dos bloques de 90 minutos en la mañana y responder mensajes en bloque al terminar, redujo sus bugs y terminó su jornada a tiempo.',
    whyItBreaks:
      'Creer que "estar siempre disponible en verde en el chat" equivale a ser productivo destruye tu capacidad de resolver problemas difíciles, y "descansar" scrolleando redes sociales en el celular no recupera la fatiga mental.',
  },
  'm63-l4-senales-desgaste-limites': {
    lessonId: 'm63-l4-senales-desgaste-limites',
    moduleCode: '6.3',
    plainLanguage:
      'El desgaste laboral (burnout) no aparece de un día para otro: empieza con cansancio persistente, cinismo, errores tontos repetidos y trabajar de noche para "ponerte al día". Poner límites claros de horario y carga no es falta de compromiso: es lo que te permite rendir bien a largo plazo.',
    underTheHood:
      'La productividad en trabajo intelectual cae bruscamente más allá de 40–45 horas sostenidas por semana: las horas extra crónicas generan más bugs de los que resuelven (productividad negativa). Detectar señales tempranas (insomnio pensando en tickets, irritabilidad, incapacidad de desconectar) exige acciones concretas: negociar prioridades con tu líder, apagar notificaciones laborales fuera de horario y reservar descanso real.',
    productionCase:
      'Tras tres sprints seguidos con horas extra, un tech lead empezó a introducir regresiones en producción y a responder mal en revisiones. Al acordar con dirección congelar nuevas tareas durante 1 semana para estabilizar deuda y fijar horario estricto de desconexión, la calidad del equipo se recuperó.',
    whyItBreaks:
      'Normalizar las urgencias permanentes ("todo es prioridad 1") y compensar mala planificación con noches sin dormir oculta el problema real a la gerencia y termina en agotamiento severo o renuncia.',
  },

  // =========================================================================
  // 6.5 FREELANCE Y LIDERAZGO (5 lecciones)
  // =========================================================================
  'm65-l1-levantamiento-requerimientos-clientes': {
    lessonId: 'm65-l1-levantamiento-requerimientos-clientes',
    moduleCode: '6.5',
    plainLanguage:
      'Cuando un cliente dice "quiero una app sencilla tipo Uber", en su cabeza hay 20 funciones que da por obvias y en la tuya hay 5. Levantar requerimientos es traducir esa idea vaga en una lista escrita de pantallas, flujos, usuarios y criterios de aceptación antes de cotizar o escribir código.',
    underTheHood:
      'Una sesión profesional de descubrimiento indaga objetivos de negocio, tipos de usuario (roles), flujo principal paso a paso, integraciones externas (pagos, correo, ERP), quién provee textos/imágenes y qué queda explícitamente fuera de la fase 1. Validar con bocetos simples (wireframes de baja fidelidad) y cerrar con una minuta aprobada por escrito elimina el 90% de los conflictos futuros.',
    productionCase:
      'Un cliente pidió "un sitio web con carrito"; durante el levantamiento estructurado emergió que necesitaba facturación electrónica fiscal, cálculo de envíos por peso y 3 listas de precios mayoristas. Documentarlo antes evitó cotizar $1,200 por un proyecto real de $6,500.',
    whyItBreaks:
      'Dar un precio cerrado tras una llamada informal de 10 minutos sin alcances escritos garantiza retrabajo gratis y discusiones de "yo pensé que eso venía incluido". Nunca cotices a precio cerrado sin especificación aprobada.',
  },
  'm65-l2-cotizaciones-contratos-hitos': {
    lessonId: 'm65-l2-cotizaciones-contratos-hitos',
    moduleCode: '6.5',
    plainLanguage:
      'Cotizar como freelance no es dividir tu salario deseado entre 160 horas: tienes que cubrir impuestos, días sin proyectos, equipo, software, soporte y un margen para imprevistos. Y nunca empieces a trabajar sin contrato claro y anticipo cobrado.',
    underTheHood:
      'Una tarifa sostenible considera horas realmente facturables (~100–120 h/mes, no 160), gastos operativos, impuestos y un colchón de contingencia del 15–25%. El esquema estándar por hitos (ej. 40% anticipo para iniciar, 30% al aprobar entregable intermedio y 30% contra entrega final previa a transferencia de credenciales) alinea incentivos y protege tu flujo de caja. El contrato debe especificar alcance, rondas de revisión incluidas, propiedad intelectual (se transfiere al liquidar el 100%) y tarifa por cambios extra.',
    productionCase:
      'Un freelance aceptó cobrar 100% al final "por confianza"; tras 6 semanas de desarrollo, el cliente congeló su presupuesto y desapareció. Al adoptar contrato simple + esquema 40/30/30 con máximo 2 rondas de cambios por hito, eliminó la cartera vencida.',
    whyItBreaks:
      'Entregar el código fuente y accesos de producción antes de recibir el pago final te deja sin palanca de cobro, y no limitar las rondas de revisión convierte un proyecto de 3 semanas en ajustes estéticos infinitos.',
  },
  'm65-l3-negociacion-clientes-dificiles': {
    lessonId: 'm65-l3-negociacion-clientes-dificiles',
    moduleCode: '6.5',
    plainLanguage:
      'Cuando un cliente presiona pidiendo un descuento fuerte o una fecha imposible, ceder gratis deteriora la relación y tu margen. Negociar con calma significa nunca bajar el precio sin ajustar el alcance (o el plazo) en proporción equivalente.',
    underTheHood:
      'La negociación profesional usa el principio de reciprocidad ("si reduzco el presupuesto un 30%, ajustamos la fase 1 quitando los módulos C y D para entregarte el núcleo con la misma calidad") y se apoya en datos escritos (contrato, hitos aprobados, impacto en calidad). Mantener tono sereno, empatizar con su restricción y presentar 2–3 opciones concretas devuelve el control de la conversación.',
    productionCase:
      'Un cliente exigió bajar una cotización de $4,000 a $2,500 "porque otro proveedor cobra eso". En vez de regalar $1,500 de su trabajo, el consultor ofreció una Fase 1 de $2,500 con el flujo esencial funcionando y dejó el panel analítico como Fase 2 opcional; el cliente firmó la Fase 1 y a los dos meses contrató la Fase 2 completa.',
    whyItBreaks:
      'Responder a la defensiva o discutir por emociones escala el conflicto, mientras conceder descuentos sin reducir alcance enseña al cliente que tus precios eran inflados y que puede presionarte siempre.',
  },
  'm65-l4-liderazgo-tecnico-tech-lead': {
    lessonId: 'm65-l4-liderazgo-tecnico-tech-lead',
    moduleCode: '6.5',
    plainLanguage:
      'El error clásico al pasar a Tech Lead es intentar ser el "héroe" que programa las partes más difíciles de madrugada y revisa cada línea como policía. Un verdadero Tech Lead multiplica al equipo: aclara el rumbo, destraba bloqueos y hace que los demás brillen.',
    underTheHood:
      'El impacto de un Tech Lead se mide por la entrega y calidad de todo el equipo, no por su conteo individual de commits. Sus palancas principales son: descomponer problemas ambiguos en tareas claras, definir estándares compartidos (CI, tests, ADRs), gestionar expectativas con producto/negocio y delegar problemas retadores con contexto suficiente para no convertirse en cuello de botella.',
    productionCase:
      'Un Tech Lead se reservaba todas las integraciones complejas y la revisión final de cada PR; cuando se enfermó 4 días, todo el equipo quedó paralizado. Al documentar arquitectura en ADRs, emparejar (pair programming) en integraciones y delegar revisiones, la velocidad del equipo subió 40% incluso en sus vacaciones.',
    whyItBreaks:
      'Hacer microgestión ("escribe esta función exactamente como yo la haría") desmotiva a desarrolladores capaces y te deja sin tiempo para pensar en arquitectura, riesgos y negocio.',
  },
  'm65-l5-mentoria-crecimiento-carrera': {
    lessonId: 'm65-l5-mentoria-crecimiento-carrera',
    moduleCode: '6.5',
    plainLanguage:
      'Pasar de Junior a Mid y Senior no se trata solo de saber más sintaxis ni de acumular años en la silla: se trata de pasar de ejecutar tareas bien definidas a resolver problemas ambiguos con autonomía, criterio de negocio y capacidad de elevar a quienes trabajan contigo.',
    underTheHood:
      'En una matriz de carrera real: un Junior ejecuta tareas acotadas con guía; un Mid entrega funcionalidades completas de forma autónoma cuidando pruebas y mantenibilidad; un Senior define arquitectura, anticipa riesgos, toma decisiones con trade-offs de negocio y mentorea a otros. Mentorear bien no es dar la respuesta masticada, sino hacer preguntas guía ("¿qué hipótesis probaste?", "¿qué pasa si esto recibe 10× tráfico?") para desarrollar el criterio propio del otro.',
    productionCase:
      'Una desarrolladora Mid quería ascender a Senior y se enfocó en escribir código más rápido sin mejorar su visibilidad ni impacto; su mentora le sugirió liderar el diseño técnico de una migración, redactar el ADR y acompañar a un junior. Seis meses después logró la promoción con respaldo unánime.',
    whyItBreaks:
      'Pensar que "el código habla solo" o medir seniority únicamente por cuántos frameworks conoces estanca carreras técnicas brillantes. Combina solidez técnica con comunicación clara, propiedad sobre resultados de negocio y mentoría activa.',
  },
};
