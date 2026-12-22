import { CourseBlueprint } from '../types/atlas';

/**
 * Programas completos de curso (Etapas 1 a 3) — Contenido original de KoraBase Atlas.
 * Cada módulo refleja una carga horaria realista de dominio (20 h – 56 h),
 * plan semanal paso a paso, 3 proyectos/problemas originales y referencias públicas con licencia abierta.
 */
export const COURSE_BLUEPRINTS_STAGES_1_TO_3: Record<string, CourseBlueprint> = {
  'etapa-1-logica-pseudocodigo': {
    moduleId: 'etapa-1-logica-pseudocodigo',
    estimatedHours: 24,
    recommendedWeeks: '2–3 semanas',
    hoursBreakdown: { theory: 7, guidedPractice: 9, projectsAndLabs: 8 },
    prerequisites: [
      'Ningún conocimiento previo de programación requerido.',
      'Aritmética básica (sumas, porcentajes, comparaciones mayor/menor).',
      'Disposición para escribir pasos en papel y hacer pruebas de escritorio antes de tocar código.',
    ],
    learningOutcomes: [
      'Descomponer problemas ambiguos del mundo real en especificaciones precisas Entrada → Proceso → Salida.',
      'Modelar decisiones complejas con condicionales anidados y álgebra booleana (Y, O, NO) sin huecos lógicos.',
      'Controlar repeticiones con ciclos MIENTRAS y PARA garantizando condición de terminación (cero bucles infinitos).',
      'Ejecutar pruebas de escritorio tabla por tabla para detectar errores de límite (off-by-one) antes de programar.',
      'Diseñar subprogramas reutilizables con entradas claras y valores de retorno predecibles.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'La gran mayoría de los bugs costosos en producción no provienen de olvidar un punto y coma, sino de una especificación lógica incompleta: casos borde no contemplados, condiciones solapadas o estados inválidos. Dominar la lógica en pseudocódigo te da independencia total del lenguaje.',
      commonPitfalls: [
        'Saltar directo a escribir código sin definir primero qué datos entran, qué restricciones tienen y qué debe salir.',
        'Olvidar los casos borde: valores en cero, números negativos, listas vacías o empates exactos en el límite (>= vs >).',
        'Confundir el operador Y con O al traducir frases cotidianas del español a reglas booleanas estrictas.',
      ],
      industryStandard:
        'Antes de implementar lógica de negocio crítica (facturación, permisos, inventario), los equipos senior escriben tablas de decisión, diagramas de flujo y casos de prueba de valores límite.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Algoritmos, modelo EPS, variables y lógica booleana',
        hoursTarget: 8,
        objectives: [
          'Dominar las propiedades de un algoritmo (precisión, finitud, determinismo) y el patrón Entrada → Proceso → Salida.',
          'Diferenciar tipos de datos primitivos (entero, decimal, texto, booleano) y operadores lógicos.',
          'Resolver 10 ejercicios de tablas de verdad y especificaciones EPS en papel.',
        ],
        practiceDeliverable: 'Documento con 5 algoritmos cotidianos de software especificados con entradas, restricciones, salida y casos borde.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Decisiones, ciclos y pruebas de escritorio rigurosas',
        hoursTarget: 9,
        objectives: [
          'Construir árboles de decisión con SI / SINO SI / SEGÚN cubriendo el 100% de los rangos.',
          'Dominar acumuladores, contadores y centinelas en ciclos PARA y MIENTRAS.',
          'Ejecutar pruebas de escritorio completas para detectar fallos de lógica sin usar depurador.',
        ],
        practiceDeliverable: 'Simulador en pseudocódigo de caja registradora con descuentos por volumen, cupones y trazado paso a paso.',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'Descomposición modular y proyecto integrador de lógica',
        hoursTarget: 7,
        objectives: [
          'Dividir un problema grande en funciones pequeñas con una única responsabilidad.',
          'Traducir pseudocódigo limpio a Python y JavaScript verificando paridad de resultados.',
          'Validar el proyecto final contra una batería de 8 casos de prueba normales y extremos.',
        ],
        practiceDeliverable: 'Motor de reglas de elegibilidad y cotización logística documentado con prueba de escritorio.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-1-1-1',
        level: 'Práctica guiada',
        estimatedHours: '2.5 h',
        title: 'Motor de tarifas de estacionamiento inteligente',
        scenario:
          'Un estacionamiento cobra tarifa progresiva por horas, ofrece primeros 15 minutos gratis, aplica tope máximo diario y otorga 20% de descuento a clientes con pase mensual.',
        requirements: [
          'Definir variables de entrada: minutosEstacionado (entero), tienePase (booleano), esFinDeSemana (booleano).',
          'Aplicar redondeo hacia arriba por fracción de hora después de los primeros 15 minutos gratuitos.',
          'Limitar el cobro a un tope máximo diario antes de aplicar el descuento de pase.',
        ],
        edgeCases: [
          'Minutos iguales a 0 o negativos (rechazar con mensaje de error claro).',
          'Exactamente 15 minutos (debe cobrar $0) vs 16 minutos (cobra 1 hora).',
          'Estancias de más de 24 horas (calcular días completos + remanente).',
        ],
        evaluationRubric: [
          'El pseudocódigo separa validación de entrada, cálculo base, tope diario y descuento.',
          'Incluye tabla de prueba de escritorio para 4 escenarios: 15 min, 75 min, 14 horas y -5 min.',
          'Ninguna rama queda sin salida explícita.',
        ],
      },
      {
        id: 'p-1-1-2',
        level: 'Problema intermedio',
        estimatedHours: '3 h',
        title: 'Analizador de rachas de asistencia y alertas tempranas',
        scenario:
          'Dada una secuencia diaria de registros ("A" asistió, "F" faltó, "J" justificada) durante un mes, calcular el porcentaje real de asistencia, la racha máxima de asistencias seguidas y emitir alerta si hay 3 faltas injustificadas consecutivas.',
        requirements: [
          'Recorrer la lista con un único ciclo manteniendo contadores de asistencias, faltas, racha actual y racha máxima.',
          'Reiniciar la racha actual cuando aparezca una "F", pero mantenerla intacta si aparece "J".',
          'Detectar 3 "F" seguidas y activar una bandera booleana de riesgo académico.',
        ],
        edgeCases: [
          'Lista completamente vacía (evitar división entre cero al calcular porcentaje).',
          'Todos los días son "J" (porcentaje debe definirse explícitamente sin NaN).',
          'La racha máxima ocurre exactamente en los últimos días del mes.',
        ],
        evaluationRubric: [
          'Maneja división por cero de forma explícita antes de dividir.',
          'Actualiza rachaMaxima dentro del ciclo sin perder el cierre final.',
          'Distingue claramente entre contadores acumulados y contadores de racha consecutiva.',
        ],
      },
      {
        id: 'p-1-1-3',
        level: 'Proyecto integrador',
        estimatedHours: '4 h',
        title: 'Sistema completo de reglas para envío y facturación multi-zona',
        scenario:
          'Diseña desde cero el algoritmo completo de cotización de una tienda online que envía a 3 zonas geográficas, cobra por peso volumétrico, aplica impuestos por categoría de producto y valida cupones con monto mínimo.',
        requirements: [
          'Descomponer el sistema en 4 funciones: validarPedido, calcularEnvio, aplicarDescuento y calcularTotalFinal.',
          'Implementar tanto el pseudocódigo estructurado como su traducción exacta a Python o JavaScript.',
          'Probar al menos 6 casos de prueba documentados en tabla de verificación.',
        ],
        edgeCases: [
          'Cupón expirado o pedido por debajo del monto mínimo del cupón.',
          'Peso igual a 0 o superior al límite máximo permitido por paquetería (30 kg).',
          'Producto exento de impuesto combinado con producto gravado en el mismo carrito.',
        ],
        evaluationRubric: [
          'Cada función tiene una sola responsabilidad y no modifica variables globales ocultas.',
          'Las reglas de negocio son legibles para alguien que no programa.',
          'Todos los casos borde retornan códigos de estado o mensajes comprensibles.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'CS50x — Introduction to Computer Science (Weeks 0–1)',
        author: 'Harvard University (David J. Malan)',
        license: 'CC BY-NC-SA 4.0',
        type: 'Curso universitario',
        url: 'https://cs50.harvard.edu/x/',
        note: 'Excelente complemento en pensamiento computacional, abstracción y descomposición algorítmica.',
      },
      {
        title: 'Think Python (3rd Edition) — Capítulos 1 al 6',
        author: 'Allen B. Downey',
        license: 'CC BY-NC-SA 4.0',
        type: 'Libro abierto',
        url: 'https://allendowney.github.io/ThinkPython/',
        note: 'Explica con rigor cómo pensar como científico de la computación y depurar paso a paso.',
      },
      {
        title: 'MIT 6.0001 — Introduction to Computer Science and Programming',
        author: 'MIT OpenCourseWare',
        license: 'CC BY-NC-SA 4.0',
        type: 'Curso universitario',
        url: 'https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/',
        note: 'Clases públicas universitarias sobre pensamiento algorítmico, iteración y abstracción.',
      },
    ],
  },

  'etapa-1-fundamentos-programacion': {
    moduleId: 'etapa-1-fundamentos-programacion',
    estimatedHours: 40,
    recommendedWeeks: '4 semanas',
    hoursBreakdown: { theory: 10, guidedPractice: 14, projectsAndLabs: 16 },
    prerequisites: [
      'Haber completado el Módulo 1.1 (Lógica y Pseudocódigo) o dominar condicionales y ciclos en pseudocódigo.',
      'Tener instalado Python 3 y/o Node.js junto con un editor como VS Code.',
    ],
    learningOutcomes: [
      'Escribir programas estructurados y legibles en Python y JavaScript evitando errores comunes de tipado dinámico.',
      'Diseñar funciones puras con parámetros, valores por defecto, return explícito y control estricto de alcance (scope).',
      'Manipular colecciones de datos (listas/arreglos y diccionarios/objetos) para filtrar, transformar y agrupar registros reales.',
      'Leer trazas de error (stack traces), diagnosticar excepciones y validar datos de usuario de forma defensiva.',
      'Construir una aplicación de consola completa con persistencia en archivos JSON/CSV.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Escribir código que "funciona una vez" es fácil; escribir código claro, modular y resistente a entradas inesperadas es lo que separa a un principiante de un programador confiable. Aquí traduces tu pensamiento lógico a herramientas reales de industria.',
      commonPitfalls: [
        'Confundir imprimir en pantalla (print/console.log) con devolver un valor reutilizable (return).',
        'Mutar una lista mientras se recorre dentro de un ciclo o compartir referencias inesperadas entre variables.',
        'Abusar de variables globales en lugar de pasar parámetros explícitos a cada función.',
      ],
      industryStandard:
        'Los equipos profesionales prefieren funciones cortas (15–30 líneas), nombres autoexplicativos, conversión explícita de tipos en la frontera de entrada y separación entre lógica de negocio e interfaz de consola/UI.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Sintaxis real, tipos, casting y manejo de cadenas',
        hoursTarget: 10,
        objectives: [
          'Configurar entorno local, ejecutar scripts desde terminal y leer mensajes de error reales.',
          'Dominar conversión explícita (int, float, Number, String) y formateo de texto.',
          'Resolver 15 ejercicios de procesamiento de texto y validación de formularios.',
        ],
        practiceDeliverable: 'Validador y normalizador de datos de registro (nombres, correos, teléfonos y fechas).',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Funciones, retorno, scope y depuración sistemática',
        hoursTarget: 10,
        objectives: [
          'Distinguir claramente entre efectos secundarios (print) y valores devueltos (return).',
          'Comprender el alcance local vs global y cómo evitar colisiones de nombres.',
          'Aprender a usar breakpoints y depuración paso a paso en tu editor.',
        ],
        practiceDeliverable: 'Librería modular de utilidades financieras (interés compuesto, impuestos, cuotas y redondeo).',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'Listas, diccionarios y transformación de datos',
        hoursTarget: 10,
        objectives: [
          'Dominar operaciones de filtrado, mapeo, reducción y búsqueda sobre listas de diccionarios.',
          'Modelar entidades reales (productos, alumnos, gastos) usando diccionarios/objetos anidados.',
          'Evitar errores de índice fuera de rango y claves inexistentes.',
        ],
        practiceDeliverable: 'Motor de reportes de inventario capaz de agrupar por categoría y detectar stock crítico.',
      },
      {
        weekLabel: 'Semana 4',
        focusTitle: 'Archivos, manejo de errores y proyecto integrador CLI',
        hoursTarget: 10,
        objectives: [
          'Leer y escribir archivos JSON/CSV manejando errores de disco o formato corrupto.',
          'Estructurar un programa en múltiples módulos/archivos.',
          'Probar manualmente y automatizar aserciones básicas para cada función crítica.',
        ],
        practiceDeliverable: 'Gestor completo de presupuesto personal en consola con exportación de reportes.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-1-2-1',
        level: 'Práctica guiada',
        estimatedHours: '4 h',
        title: 'Normalizador de catálogo de productos desde texto sucio',
        scenario:
          'Recibes una lista de cadenas con productos mal formateados ("  teclado mecánico ; 59.90 ; periféricos ") con espacios extra, mayúsculas inconsistentes y precios en texto.',
        requirements: [
          'Escribir una función que limpie cada línea y devuelva una lista de diccionarios estructurados.',
          'Descartar registros corruptos guardándolos en una lista separada de errores con su número de línea.',
          'Generar un resumen por categoría con cantidad de productos y precio promedio.',
        ],
        edgeCases: [
          'Líneas en blanco o con menos de 3 columnas separadas por punto y coma.',
          'Precios con coma decimal ("59,90") o texto no numérico ("gratis").',
          'Productos duplicados con distinta capitalización.',
        ],
        evaluationRubric: [
          'No se cae con ValueError/NaN ante líneas corruptas.',
          'Separa funciones de parseo, validación y agregación.',
          'Los montos monetarios se redondean correctamente a 2 decimales al mostrar.',
        ],
      },
      {
        id: 'p-1-2-2',
        level: 'Problema intermedio',
        estimatedHours: '5 h',
        title: 'Motor de búsqueda y filtrado para biblioteca estudiantil',
        scenario:
          'Construye un módulo en Python o JavaScript que administre un catálogo de libros con autores, etiquetas, copias disponibles e historial de préstamos.',
        requirements: [
          'Implementar búsqueda insensible a mayúsculas y tildes por título, autor o etiqueta.',
          'Implementar funciones prestarLibro y devolverLibro actualizando inventario y registro de usuario.',
          'Calcular el top 3 de libros más prestados y listar préstamos vencidos.',
        ],
        edgeCases: [
          'Intentar prestar un libro con 0 copias disponibles.',
          'Intentar devolver un libro que ese usuario no tiene prestado.',
          'Búsqueda con cadena vacía (debe devolver listado paginado o mensaje claro).',
        ],
        evaluationRubric: [
          'Todas las operaciones devuelven objetos de resultado consistentes ({ ok, mensaje, datos }).',
          'No usa variables globales mutables fuera del estado pasado por parámetro.',
          'Incluye al menos 6 pruebas automáticas con assert.',
        ],
      },
      {
        id: 'p-1-2-3',
        level: 'Proyecto integrador',
        estimatedHours: '7 h',
        title: 'Aplicación CLI de finanzas personales con presupuestos y alertas',
        scenario:
          'Crea un programa completo por terminal que permita registrar ingresos y gastos por categoría, establecer límites mensuales, consultar balances y guardar todo en un archivo JSON local.',
        requirements: [
          'Menú interactivo en bucle con validación estricta de entradas del usuario.',
          'Persistencia automática en JSON con recuperación limpia si el archivo aún no existe.',
          'Reporte mensual por categoría con barra visual de texto y alertas al superar el 80% y 100% del tope.',
        ],
        edgeCases: [
          'Archivo JSON dañado o vacío al iniciar el programa.',
          'Montos negativos, cero o texto cuando se pide un número.',
          'Categoría sin gastos registrados en el mes consultado.',
        ],
        evaluationRubric: [
          'Código organizado en al menos 3 archivos/módulos (lógica, almacenamiento, interfaz CLI).',
          'Incluye README explicando cómo ejecutarlo y ejemplos de uso.',
          'Todas las funciones de cálculo pueden probarse sin interacción manual.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Python Programming MOOC (University of Helsinki)',
        author: 'University of Helsinki',
        license: 'CC BY-NC-SA 4.0',
        type: 'Curso universitario',
        url: 'https://programming-24.mooc.fi/',
        note: 'Uno de los mejores cursos abiertos del mundo con cientos de ejercicios graduados de programación real.',
      },
      {
        title: 'OpenStax — Introduction to Python Programming',
        author: 'Rice University / OpenStax',
        license: 'CC BY 4.0',
        type: 'Libro abierto',
        url: 'https://openstax.org/details/books/introduction-python-programming',
        note: 'Libro universitario revisado por pares con ejercicios progresivos bajo licencia abierta CC BY 4.0.',
      },
      {
        title: 'Eloquent JavaScript (4th Edition)',
        author: 'Marijn Haverbeke',
        license: 'CC BY-NC 3.0',
        type: 'Libro abierto',
        url: 'https://eloquentjavascript.net/',
        note: 'Referencia abierta indispensable para dominar funciones, estructuras de datos y scope en JavaScript.',
      },
    ],
  },

  'etapa-1-bases-datos-sql': {
    moduleId: 'etapa-1-bases-datos-sql',
    estimatedHours: 32,
    recommendedWeeks: '3 semanas',
    hoursBreakdown: { theory: 9, guidedPractice: 12, projectsAndLabs: 11 },
    prerequisites: [
      'Conocer tipos de datos básicos y lógica booleana (Módulo 1.1).',
      'Comprender qué es una tabla (filas y columnas) en cualquier hoja de cálculo.',
    ],
    learningOutcomes: [
      'Diseñar esquemas relacionales normalizados (1FN, 2FN, 3FN) con llaves primarias (PK), foráneas (FK) y restricciones.',
      'Escribir consultas SELECT complejas con filtros compuestos, NULL-safety, ordenamiento y paginación.',
      'Dominar agregaciones (COUNT, SUM, AVG, GROUP BY, HAVING) para responder preguntas de negocio reales.',
      'Combinar múltiples tablas con INNER JOIN, LEFT JOIN y subconsultas evitando productos cartesianos accidentales.',
      'Ejecutar INSERT, UPDATE y DELETE de forma segura utilizando filtros verificados y transacciones.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'El código de tu aplicación cambia cada pocos años, pero los datos de una empresa viven décadas. Un buen modelo relacional previene datos huérfanos, duplicados imposibles de reconciliar y consultas lentas que colapsan servidores.',
      commonPitfalls: [
        'Ejecutar UPDATE o DELETE sin cláusula WHERE (o sin comprobar primero con un SELECT equivalente).',
        'Comparar valores nulos usando `= NULL` en lugar de `IS NULL` / `IS NOT NULL`.',
        'Confundir WHERE (filtra filas antes de agrupar) con HAVING (filtra grupos después de GROUP BY).',
      ],
      industryStandard:
        'Todo esquema productivo define restricciones en la propia base de datos (NOT NULL, UNIQUE, CHECK, FOREIGN KEY) en lugar de confiar únicamente en la validación del frontend.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Modelado relacional, DDL y consultas base (SELECT / WHERE)',
        hoursTarget: 10,
        objectives: [
          'Diseñar diagramas Entidad-Relación (1:1, 1:N, N:M) y elegir claves primarias adecuadas.',
          'Crear tablas con CREATE TABLE, restricciones CHECK/UNIQUE/FK e insertar datos de prueba.',
          'Dominar WHERE, BETWEEN, IN, LIKE, manejo de NULL y ORDER BY / LIMIT.',
        ],
        practiceDeliverable: 'Esquema SQL ejecutable para una clínica médica con pacientes, médicos y citas.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Agregaciones, GROUP BY, HAVING y manipulación segura (DML)',
        hoursTarget: 11,
        objectives: [
          'Construir reportes agrupados con SUM, COUNT(DISTINCT), AVG, MIN y MAX.',
          'Diferenciar filtros previos (WHERE) de filtros sobre grupos (HAVING).',
          'Practicar UPDATE/DELETE seguros dentro de bloques BEGIN / ROLLBACK / COMMIT.',
        ],
        practiceDeliverable: 'Batería de 15 consultas analíticas de ventas, retención y ticket promedio.',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'JOINs multi-tabla, subconsultas y proyecto de base de datos real',
        hoursTarget: 11,
        objectives: [
          'Dominar INNER JOIN vs LEFT JOIN (incluyendo cómo encontrar registros sin correspondencia).',
          'Unir 3 o 4 tablas mediante tablas intermedias (N:M) sin duplicar totales por accidente.',
          'Construir y auditar una base de datos completa de comercio electrónico en SQLite/PostgreSQL.',
        ],
        practiceDeliverable: 'Base de datos completa de e-commerce con script de creación, datos semilla y 20 consultas verificadas.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-1-3-1',
        level: 'Práctica guiada',
        estimatedHours: '3 h',
        title: 'Modelo relacional de plataforma de cursos y matrículas (N:M)',
        scenario:
          'Diseña las tablas para estudiantes, cursos, instructores e inscripciones (donde un estudiante puede inscribirse a muchos cursos y cada curso tiene muchos estudiantes con fecha y calificación).',
        requirements: [
          'Crear 4 tablas con PK, FK, restricciones NOT NULL y restricción UNIQUE(estudiante_id, curso_id).',
          'Insertar al menos 15 registros realistas y probar que la base rechace matrículas duplicadas.',
          'Escribir consultas para listar cursos sin alumnos inscritos usando LEFT JOIN.',
        ],
        edgeCases: [
          'Alumno que aún no tiene calificación asignada (NULL vs 0 en el cálculo de AVG).',
          'Intento de borrar un instructor que tiene cursos activos (definir ON DELETE RESTRICT o SET NULL).',
          'Cursos con el mismo nombre impartidos en semestres diferentes.',
        ],
        evaluationRubric: [
          'No existen listas separadas por comas dentro de una columna (cumple 1FN).',
          'Las claves foráneas impiden registros huérfanos.',
          'El cálculo de promedio ignora alumnos sin nota en lugar de contarlos como cero.',
        ],
      },
      {
        id: 'p-1-3-2',
        level: 'Problema intermedio',
        estimatedHours: '4 h',
        title: 'Auditoría de ventas y detección de anomalías con JOINs y GROUP BY',
        scenario:
          'Sobre un esquema de clientes, pedidos, detalle_pedidos y productos, redacta un paquete de consultas SQL para dirección financiera.',
        requirements: [
          'Calcular ingresos totales por mes y categoría excluyendo pedidos cancelados.',
          'Identificar los 5 clientes con mayor gasto acumulado y los productos nunca vendidos.',
          'Detectar pedidos cuyo total almacenado no coincide con la suma de sus líneas de detalle.',
        ],
        edgeCases: [
          'Multiplicación accidental de filas al hacer doble JOIN con tablas 1:N.',
          'Clientes registrados sin ningún pedido (deben aparecer con $0 usando COALESCE).',
          'Descuentos aplicados por línea vs descuento global del pedido.',
        ],
        evaluationRubric: [
          'Usa COALESCE en agregaciones con LEFT JOIN.',
          'Ninguna consulta infla los totales por JOIN mal agrupado.',
          'Todas las consultas incluyen alias legibles y ordenamiento determinista.',
        ],
      },
      {
        id: 'p-1-3-3',
        level: 'Proyecto integrador',
        estimatedHours: '5 h',
        title: 'Base de datos operativa de biblioteca municipal en SQLite / PostgreSQL',
        scenario:
          'Construye el archivo schema.sql, seed.sql y queries.sql para una red de sucursales de biblioteca con ejemplares físicos, préstamos, reservas y multas.',
        requirements: [
          'Separar concepto de Obra/Título vs Ejemplar físico (código de barras, sucursal, estado).',
          'Modelar préstamos con fecha_prestamo, fecha_vencimiento y fecha_devolucion.',
          'Escribir 12 consultas operativas: morosos actuales, disponibilidad por sucursal, rotación por género y top lectores.',
        ],
        edgeCases: [
          'Dos copias del mismo libro en distintas sucursales.',
          'Un usuario intenta prestar un ejemplar ya prestado.',
          'Cálculo de días de atraso cuando fecha_devolucion es NULL (aún no devuelto).',
        ],
        evaluationRubric: [
          'El script se ejecuta limpio de principio a fin sin errores.',
          'Normalización hasta 3FN justificada en comentarios del archivo.',
          'Incluye transacciones explícitas para registrar devoluciones y multas.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Database Design — 2nd Edition',
        author: 'Adrienne Watt (BCcampus Open Education)',
        license: 'CC BY 4.0',
        type: 'Libro abierto',
        url: 'https://opentextbc.ca/dbdesign01/',
        note: 'Libro abierto universitario excelente sobre modelado ER, normalización y fundamentos relacionales.',
      },
      {
        title: 'PostgreSQL Official Tutorial & Documentation',
        author: 'PostgreSQL Global Development Group',
        license: 'PostgreSQL License',
        type: 'Documentación oficial',
        url: 'https://www.postgresql.org/docs/current/tutorial.html',
        note: 'Tutorial oficial y manual completo del motor relacional open-source líder en producción.',
      },
      {
        title: 'SQLite Official Documentation',
        author: 'SQLite Consortium',
        license: 'Dominio Público',
        type: 'Documentación oficial',
        url: 'https://www.sqlite.org/docs.html',
        note: 'Referencia pública y clara de tipos, restricciones, índices y transacciones en SQLite.',
      },
    ],
  },

  'etapa-2-lenguajes-poo': {
    moduleId: 'etapa-2-lenguajes-poo',
    estimatedHours: 36,
    recommendedWeeks: '3–4 semanas',
    hoursBreakdown: { theory: 10, guidedPractice: 12, projectsAndLabs: 14 },
    prerequisites: [
      'Haber completado Fundamentos de Programación (Módulo 1.2).',
      'Dominar funciones, listas y diccionarios en al menos un lenguaje.',
    ],
    learningOutcomes: [
      'Modelar dominios complejos mediante clases, objetos, invariantes y encapsulación real.',
      'Elegir composición sobre herencia para evitar jerarquías rígidas y acoplamiento excesivo.',
      'Aplicar polimorfismo, interfaces/contratos y principios SOLID en código mantenible.',
      'Gestionar errores de dominio con excepciones tipadas y lectura/escritura segura de archivos.',
      'Organizar proyectos medianos en capas y módulos con pruebas unitarias básicas.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Cuando un proyecto supera los 1,000 renglones de código, los scripts sueltos se vuelven imposibles de cambiar sin romper otra parte. La Programación Orientada a Objetos bien aplicada (encapsulación + composición + contratos claros) permite que varios desarrolladores evolucionen el sistema con seguridad.',
      commonPitfalls: [
        'Crear clases "anémicas" que solo tienen getters/setters sin proteger ninguna regla de negocio.',
        'Abusar de herencia profunda (4 o 5 niveles) en vez de componer comportamientos intercambiables.',
        'Capturar todas las excepciones con un catch vacío que oculta fallos graves.',
      ],
      industryStandard:
        'Los equipos modernos priorizan objetos con estado válido desde su construcción (invariantes), inyección de dependencias simple y composición de estrategias intercambiables.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Tipos, referencias en memoria, clases y encapsulación',
        hoursTarget: 10,
        objectives: [
          'Comprender copia por valor vs referencia en memoria y mutabilidad controlada.',
          'Diseñar clases que validen sus invariantes en el constructor y expongan métodos con intención de negocio.',
          'Comparar implementaciones equivalentes en Python, TypeScript/JS, Java y C#.',
        ],
        practiceDeliverable: 'Módulo de CuentaBancaria y CarritoCompra imposibles de dejar en estado inválido.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Composición, polimorfismo e interfaces limpias',
        hoursTarget: 10,
        objectives: [
          'Reemplazar condicionales gigantes (if/elif por tipo) usando polimorfismo y estrategias.',
          'Aplicar composición para combinar comportamientos (ej. políticas de descuento o envío).',
          'Introducir principios de responsabilidad única (SRP) y abierto/cerrado (OCP).',
        ],
        practiceDeliverable: 'Sistema extensible de cálculo de nómina y notificaciones multi-canal.',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'Excepciones personalizadas, archivos y arquitectura modular',
        hoursTarget: 16,
        objectives: [
          'Diseñar jerarquías pequeñas de errores de dominio y manejo seguro de recursos (with/try-finally).',
          'Separar modelos de dominio, repositorios de persistencia y servicios de aplicación.',
          'Construir y probar un sistema orientado a objetos de extremo a extremo.',
        ],
        practiceDeliverable: 'Sistema de gestión de reservas hoteleras con persistencia local y pruebas.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-2-1-1',
        level: 'Práctica guiada',
        estimatedHours: '4 h',
        title: 'Motor de suscripciones y facturación con encapsulación estricta',
        scenario:
          'Modela planes (Free, Pro, Enterprise), suscripciones activas, pausadas o canceladas, y cobros recurrentes asegurando que ninguna transición ilegal sea posible.',
        requirements: [
          'Impedir modificar el saldo o estado directamente desde fuera de la clase.',
          'Implementar métodos explícitos: activar(), pausar(), cambiarPlan(), registrarPago().',
          'Registrar un historial inmutable de eventos dentro de cada suscripción.',
        ],
        edgeCases: [
          'Intentar pausar una suscripción ya cancelada.',
          'Cambiar de plan a mitad de ciclo calculando prorrateo.',
          'Registrar dos pagos con el mismo idempotencyKey (evitar doble cobro).',
        ],
        evaluationRubric: [
          'Las invariantes se verifican tanto en el constructor como en cada método mutador.',
          'Lanza errores de dominio descriptivos en transiciones inválidas.',
          'El código es fácil de leer sin comentarios redundantes.',
        ],
      },
      {
        id: 'p-2-1-2',
        level: 'Problema intermedio',
        estimatedHours: '5 h',
        title: 'Refactorización de motor de notificaciones con Polimorfismo y Composición',
        scenario:
          'Recibes un diseño rígido lleno de condicionales `if canal == "email" ... elif canal == "sms" ...` y debes rediseñarlo para soportar nuevos canales, reintentos y plantillas sin modificar el código cliente.',
        requirements: [
          'Definir un contrato común Notificador con método enviar(mensaje).',
          'Implementar canales Email, SMS, Webhook y un decorador/compositor ConReintentos.',
          'Permitir combinar múltiples canales para alertas críticas mediante composición.',
        ],
        edgeCases: [
          'Fallo intermitente en los primeros 2 intentos y éxito en el 3.º.',
          'Destinatario mal formateado antes de intentar el envío.',
          'Límite máximo de reintentos excedido (registrar fallo sin detener otros canales).',
        ],
        evaluationRubric: [
          'Agregar un nuevo canal (ej. Push) requiere crear una clase nueva sin editar las existentes.',
          'No usa herencia múltiple innecesaria.',
          'Separa lógica de formato de mensaje de lógica de transporte.',
        ],
      },
      {
        id: 'p-2-1-3',
        level: 'Proyecto integrador',
        estimatedHours: '6 h',
        title: 'Sistema modular de gestión de reservas y habitaciones',
        scenario:
          'Crea una aplicación orientada a objetos para un hotel boutique con habitaciones, tarifas por temporada, clientes, reservas con solapamiento validado y persistencia en JSON.',
        requirements: [
          'Separar carpetas/módulos: dominio/, repositorios/, servicios/ y pruebas/.',
          'Validar que dos reservas activas nunca se solapen en fechas para la misma habitación.',
          'Aplicar políticas de cancelación intercambiables (Flexible, Moderada, Estricta) vía composición.',
        ],
        edgeCases: [
          'Check-in el mismo día en que sale el huésped anterior (permitido).',
          'Fecha de salida anterior o igual a fecha de entrada.',
          'Cancelación con menos de 24 horas de anticipación.',
        ],
        evaluationRubric: [
          'Arquitectura limpia donde el dominio no depende de consola ni de archivos.',
          'Cubre al menos 8 pruebas unitarias sobre solapamiento y tarifas.',
          'Manejo limpio de errores con mensajes accionables.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Java Programming MOOC (Parts 1 & 2 — OOP)',
        author: 'University of Helsinki',
        license: 'CC BY-NC-SA 4.0',
        type: 'Curso universitario',
        url: 'https://java-programming.mooc.fi/',
        note: 'Referencia abierta de clase mundial para internalizar clases, objetos, interfaces y composición con práctica intensiva.',
      },
      {
        title: 'Software Engineering: A Modern Approach (Caps. 5–6)',
        author: 'Marco Tulio Valente',
        license: 'Acceso abierto gratuito',
        type: 'Libro abierto',
        url: 'https://softengbook.org/',
        note: 'Capítulos claros sobre principios de diseño modular, cohesión, acoplamiento y patrones clásicos.',
      },
      {
        title: 'Python Official Tutorial — Classes & Modules',
        author: 'Python Software Foundation',
        license: 'PSF License (Open Source)',
        type: 'Documentación oficial',
        url: 'https://docs.python.org/3/tutorial/classes.html',
        note: 'Explicación precisa de espacios de nombres, clases, herencia y composición en Python.',
      },
    ],
  },

  'etapa-2-bases-datos-nosql': {
    moduleId: 'etapa-2-bases-datos-nosql',
    estimatedHours: 22,
    recommendedWeeks: '2 semanas',
    hoursBreakdown: { theory: 7, guidedPractice: 7, projectsAndLabs: 8 },
    prerequisites: [
      'Dominar bases de datos relacionales SQL (Módulo 1.3).',
      'Entender estructuras JSON (objetos y arreglos anidados).',
    ],
    learningOutcomes: [
      'Evaluar con criterio técnico cuándo elegir SQL relacional frente a bases documentales, clave-valor o columnares.',
      'Modelar documentos en MongoDB decidiendo entre datos embebidos y referenciados según patrones de lectura/escritura.',
      'Usar Redis para caché con TTL, limitación de tasa (rate limiting), colas simples y sesiones.',
      'Comprender consistencia eventual, invalidación de caché y el teorema CAP en sistemas distribuidos.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'NoSQL no reemplaza a SQL: resuelve problemas específicos como esquemas polimórficos de catálogos, latencia sub-milisegundo en caché y escalado horizontal masivo. Elegir NoSQL por moda cuando tus datos son altamente relacionales genera deuda técnica severa.',
      commonPitfalls: [
        'Embeber arreglos que crecen sin límite (ej. millones de comentarios dentro de un solo documento).',
        'Usar caché en Redis sin estrategia de TTL ni invalidación, mostrando datos obsoletos durante horas.',
        'Modelar relaciones financieras contables en NoSQL sin transacciones ACID donde realmente se necesitaba PostgreSQL.',
      ],
      industryStandard:
        'La arquitectura dominante en producción es la persistencia políglota: PostgreSQL como fuente de verdad transaccional + Redis para caché/colas/rate-limiting + almacenamiento documental solo donde encaja el patrón de acceso.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Familias NoSQL, modelado documental y patrones de acceso',
        hoursTarget: 11,
        objectives: [
          'Comparar modelos documental, clave-valor, columna ancha y grafos con casos de uso reales.',
          'Diseñar documentos optimizados para lectura aplicando reglas de embedding vs referencing.',
          'Practicar consultas de filtrado, proyección y pipelines de agregación.',
        ],
        practiceDeliverable: 'Diseño documental completo de un catálogo e-commerce con atributos variables por categoría.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Redis, estrategias de caché, TTL y consistencia eventual',
        hoursTarget: 11,
        objectives: [
          'Implementar el patrón Cache-Aside (leer caché → miss → leer BD → poblar caché con TTL).',
          'Diseñar un contador de rate-limiting y ranking en tiempo real con estructuras de Redis.',
          'Analizar escenarios de fallos de caché (cache stampede, stale reads) y cómo mitigarlos.',
        ],
        practiceDeliverable: 'Arquitectura híbrida SQL + Redis documentada con simulación de invalidación de caché.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-2-2-1',
        level: 'Práctica guiada',
        estimatedHours: '2.5 h',
        title: 'Decisión de modelado: Embebido vs Referenciado en una app de reseñas',
        scenario:
          'Tienes restaurantes (50,000), menús (30 platos promedio por restaurante) y reseñas (hasta 20,000 por restaurante popular).',
        requirements: [
          'Proponer la estructura JSON exacta justificando qué va embebido y qué va en colección separada.',
          'Aplicar el patrón Subset (embeber solo las últimas 5 reseñas + resumen de calificación promedio).',
          'Escribir las consultas de lectura principal y de actualización al llegar una nueva reseña.',
        ],
        edgeCases: [
          'Un restaurante viral supera el límite de 16 MB por documento si embebes todo.',
          'Un usuario cambia su nombre de perfil (estrategia para actualizar o aceptar dato histórico).',
        ],
        evaluationRubric: [
          'Evita arreglos ilimitados dentro de documentos.',
          'Minimiza lecturas en la vista más frecuente (ficha del restaurante).',
          'Explica claramente los trade-offs de consistencia.',
        ],
      },
      {
        id: 'p-2-2-2',
        level: 'Problema intermedio',
        estimatedHours: '3 h',
        title: 'Diseño de capa de caché Cache-Aside y Rate Limiter con Redis',
        scenario:
          'Tu API recibe 500 peticiones/segundo para consultar productos populares y sufre picos de abuso desde bots.',
        requirements: [
          'Diseñar claves con convención clara (`producto:{id}`, `ratelimit:{ip}:{minuto}`).',
          'Definir TTLs diferenciados según volatilidad del dato y flujo de invalidación al actualizar precios.',
          'Simular el flujo completo de cache hit, cache miss y bloqueo HTTP 429 en código.',
        ],
        edgeCases: [
          'Redis cae temporalmente: la aplicación debe degradar con gracia hacia la BD sin caerse.',
          'Producto inexistente consultado miles de veces (cache penetration).',
        ],
        evaluationRubric: [
          'Incluye expiración explícita (TTL) en todas las claves efímeras.',
          'Contempla degradación controlada si la caché no responde.',
          'No almacena secretos sin cifrar en claves previsibles.',
        ],
      },
      {
        id: 'p-2-2-3',
        level: 'Proyecto integrador',
        estimatedHours: '3.5 h',
        title: 'Propuesta de persistencia políglota para plataforma de eventos y boletos',
        scenario:
          'Debes decidir qué partes del sistema (asientos/pagos, catálogo de eventos, contador en vivo de visitas, cola de correos) van en SQL y cuáles en NoSQL.',
        requirements: [
          'Documentar matriz de decisión con 4 motores/patrones justificando consistencia y latencia.',
          'Escribir los esquemas JSON de documentos, claves Redis y tablas SQL complementarias.',
          'Explicar cómo se mantiene sincronizada la información entre la BD principal y la caché.',
        ],
        edgeCases: [
          'Dos personas intentan comprar el último asiento simultáneamente (por qué exige ACID en SQL).',
          'Actualización del cartel del evento mientras miles de usuarios lo consultan en caché.',
        ],
        evaluationRubric: [
          'Usa SQL donde la consistencia transaccional es crítica y NoSQL donde aporta velocidad/flexibilidad.',
          'Identifica riesgos de consistencia eventual y propone mitigación concreta.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Redis Official Documentation — Data Types & Patterns',
        author: 'Redis Open Source Community',
        license: 'BSD / Documentación abierta',
        type: 'Documentación oficial',
        url: 'https://redis.io/docs/latest/develop/data-types/',
        note: 'Guía oficial sobre strings, hashes, sorted sets, TTL y patrones de caché en producción.',
      },
      {
        title: 'MongoDB Manual — Data Modeling Introduction',
        author: 'MongoDB Documentation',
        license: 'Documentación pública oficial',
        type: 'Documentación oficial',
        url: 'https://www.mongodb.com/docs/manual/data-modeling/',
        note: 'Patrones reales de diseño documental: embebido, referenciado, subset y bucket pattern.',
      },
      {
        title: 'Teach Yourself CS — Databases Guide',
        author: 'Bradfield School of CS',
        license: 'Guía pública educativa',
        type: 'Currículo abierto',
        url: 'https://teachyourselfcs.com/#databases',
        note: 'Hoja de ruta abierta sobre fundamentos de motores de almacenamiento, índices y consistencia.',
      },
    ],
  },

  'etapa-2-dba': {
    moduleId: 'etapa-2-dba',
    estimatedHours: 26,
    recommendedWeeks: '2–3 semanas',
    hoursBreakdown: { theory: 8, guidedPractice: 9, projectsAndLabs: 9 },
    prerequisites: [
      'Dominar SQL intermedio (JOINs, GROUP BY y diseño de tablas del Módulo 1.3).',
    ],
    learningOutcomes: [
      'Interpretar planes de ejecución (EXPLAIN / EXPLAIN ANALYZE) y diseñar índices B-Tree compuestos sin degradar escrituras.',
      'Aplicar propiedades ACID y niveles de aislamiento para prevenir lecturas sucias y condiciones de carrera.',
      'Configurar roles con principio de mínimo privilegio y diseñar planes de backup con pruebas reales de restauración.',
      'Planificar migraciones de esquema sin tiempo de inactividad (zero-downtime migrations).',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Un solo índice faltante en una tabla de 5 millones de filas puede convertir una consulta de 2 ms en una caída total del servicio. Y un backup que nunca se ha probado restaurar equivale a no tener backup.',
      commonPitfalls: [
        'Crear índices en todas las columnas indiscriminadamente (ralentiza INSERT/UPDATE y consume RAM).',
        'Conectar la aplicación con usuario superadministrador (`postgres` / `root`) en producción.',
        'Ejecutar migraciones destructivas (DROP COLUMN / ALTER TYPE bloqueante) en hora pico sin respaldo.',
      ],
      industryStandard:
        'Todas las migraciones viven versionadas en Git, los accesos siguen mínimo privilegio, los índices se validan con EXPLAIN sobre volumen realista y los backups se prueban periódicamente en un entorno de staging.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Índices B-Tree, EXPLAIN y optimización de consultas',
        hoursTarget: 9,
        objectives: [
          'Entender cómo funciona un índice B-Tree vs un escaneo secuencial (Seq Scan).',
          'Aprender el orden correcto de columnas en índices compuestos y cuándo un índice NO se usa.',
          'Medir diferencias de rendimiento sobre tablas con 100,000+ registros de prueba.',
        ],
        practiceDeliverable: 'Informe de optimización comparando 5 consultas lentas antes y después de indexar.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Transacciones ACID, bloqueos, seguridad y backups',
        hoursTarget: 9,
        objectives: [
          'Simular transferencias concurrentes con BEGIN, COMMIT, ROLLBACK y bloqueos optimistas/pesimistas.',
          'Crear roles diferenciados: solo lectura (analítica), aplicación (CRUD) y migraciones (DDL).',
          'Diseñar política de respaldos (RPO/RTO) con pruebas de restauración.',
        ],
        practiceDeliverable: 'Runbook operativo de backup, restauración y auditoría de permisos.',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'Migraciones seguras y mantenimiento productivo',
        hoursTarget: 8,
        objectives: [
          'Aplicar el patrón Expand-Contract para renombrar o cambiar columnas sin tumbar producción.',
          'Entender VACUUM, estadísticas del optimizador y monitoreo de conexiones activas.',
        ],
        practiceDeliverable: 'Plan de migración paso a paso de un esquema con datos vivos y rollback seguro.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-2-3-1',
        level: 'Práctica guiada',
        estimatedHours: '3 h',
        title: 'Laboratorio de indexación sobre 200,000 pedidos simulados',
        scenario:
          'El panel de soporte tarda 6 segundos al buscar pedidos por `(cliente_id, estado, creado_en DESC)`.',
        requirements: [
          'Generar datos sintéticos realistas en SQLite o PostgreSQL y capturar el plan EXPLAIN inicial.',
          'Proponer y crear el índice compuesto óptimo respetando el orden igualdad → rango/orden.',
          'Documentar la reducción de costo/tiempo y explicar por qué una función como `LOWER(email)` rompe un índice normal.',
        ],
        edgeCases: [
          'Columnas de baja cardinalidad (ej. booleano `activo`) donde el índice no siempre ayuda.',
          'Consultas con `LIKE "%texto%"` al inicio del patrón.',
        ],
        evaluationRubric: [
          'Demuestra evidencia de cambio de Seq Scan a Index Scan.',
          'No crea índices redundantes que ya estén cubiertos por el prefijo de otro.',
        ],
      },
      {
        id: 'p-2-3-2',
        level: 'Problema intermedio',
        estimatedHours: '3 h',
        title: 'Transacción bancaria segura contra doble gasto y deadlocks',
        scenario:
          'Dos transferencias concurrentes intentan debitar $80 cada una de una cuenta con $100 de saldo.',
        requirements: [
          'Escribir el flujo SQL transaccional con verificación atómica de saldo (`WHERE id = ? AND saldo >= ?`).',
          'Explicar cómo evitar un deadlock cuando la cuenta A transfiere a B al mismo tiempo que B transfiere a A.',
          'Incluir registro de auditoría en tabla `movimientos` dentro de la misma transacción.',
        ],
        edgeCases: [
          'Transferencia a la misma cuenta origen y destino.',
          'Error de red a mitad de la operación (garantizar rollback completo).',
        ],
        evaluationRubric: [
          'Imposible dejar saldo negativo incluso bajo concurrencia.',
          'Aplica orden determinista de bloqueo por ID menor → mayor para prevenir deadlocks.',
        ],
      },
      {
        id: 'p-2-3-3',
        level: 'Proyecto integrador',
        estimatedHours: '4 h',
        title: 'Plan de migración sin downtime (Expand & Contract) + Runbook DBA',
        scenario:
          'Una app en producción necesita dividir la columna `nombre_completo` en `nombre` y `apellido` sin detener el servicio.',
        requirements: [
          'Redactar los 4 scripts SQL secuenciales (expandir, backfill por lotes, doble lectura/escritura, contraer).',
          'Incluir definición de roles con mínimo privilegio y checklist de verificación pre y post despliegue.',
          'Definir RPO, RTO y procedimiento de restauración verificada.',
        ],
        edgeCases: [
          'Registros existentes con nombres compuestos o sin apellido.',
          'Versión anterior del backend corriendo en paralelo durante el despliegue gradual.',
        ],
        evaluationRubric: [
          'Cada paso es reversible si falla el despliegue.',
          'Evita bloqueos prolongados de tabla durante el backfill.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'PostgreSQL Documentation — Indexes, Concurrency & Backup',
        author: 'PostgreSQL Global Development Group',
        license: 'PostgreSQL License',
        type: 'Documentación oficial',
        url: 'https://www.postgresql.org/docs/current/indexes.html',
        note: 'Referencia técnica definitiva sobre índices B-Tree, MVCC, EXPLAIN y respaldos.',
      },
      {
        title: 'Use The Index, Luke! (Free Online SQL Indexing Guide)',
        author: 'Markus Winand',
        license: 'Lectura pública gratuita en línea',
        type: 'Guía técnica',
        url: 'https://use-the-index-luke.com/',
        note: 'La guía práctica más respetada de la industria para entender el rendimiento de índices SQL.',
      },
    ],
  },

  'etapa-2-git-terminal': {
    moduleId: 'etapa-2-git-terminal',
    estimatedHours: 20,
    recommendedWeeks: '2 semanas',
    hoursBreakdown: { theory: 5, guidedPractice: 8, projectsAndLabs: 7 },
    prerequisites: [
      'Manejo básico de carpetas y archivos en Windows, macOS o Linux.',
    ],
    learningOutcomes: [
      'Navegar el sistema de archivos, inspeccionar logs y encadenar comandos en Bash/Zsh o PowerShell sin depender de menús gráficos.',
      'Dominar el modelo mental de Git (working tree, staging area, commits como snapshots y punteros de rama).',
      'Trabajar en equipo usando ramas de funcionalidad, Pull Requests limpios, code reviews y resolución de conflictos sin pánico.',
      'Recuperar cambios perdidos y deshacer errores con seguridad usando `git restore`, `git revert` y `git reflog`.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Git y la terminal son el cinturón de herramientas diario de todo ingeniero de software. Saber resolver un conflicto de merge o revertir un commit roto en 2 minutos sin borrar el trabajo del equipo ahorra horas de estrés.',
      commonPitfalls: [
        'Hacer commits gigantes con mensaje "cambios finales" que mezclan 5 tareas distintas.',
        'Subir archivos `.env`, contraseñas o `node_modules` al repositorio por falta de `.gitignore`.',
        'Ejecutar `git push --force` sobre `main` destruyendo el historial compartido.',
      ],
      industryStandard:
        'Rama `main` protegida, commits atómicos y descriptivos (Conventional Commits), Pull Requests pequeños revisados por pares y `.gitignore` configurado desde el primer commit.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Terminal práctica, tuberías y fundamentos internos de Git',
        hoursTarget: 10,
        objectives: [
          'Dominar navegación, búsqueda de texto (`grep`), permisos básicos, redirección y pipes (`|`).',
          'Crear repositorios, entender el área de staging (`git add -p`), `git diff` y `git log --graph`.',
          'Configurar `.gitignore`, SSH keys y commits atómicos con mensajes claros.',
        ],
        practiceDeliverable: 'Repositorio local con historial limpio de 10 commits atómicos y script de automatización en shell.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Ramas, resolución de conflictos, Pull Requests y recuperación',
        hoursTarget: 10,
        objectives: [
          'Practicar el flujo completo feature branch → merge / rebase → Pull Request.',
          'Provocar y resolver 3 conflictos de merge reales entendiendo cada marcador (`<<<<<<<`, `=======`, `>>>>>>>`).',
          'Aprender la diferencia entre `git revert` (seguro en ramas compartidas) y `git reset`, más rescate con `reflog`.',
        ],
        practiceDeliverable: 'Simulación de flujo colaborativo con 2 ramas en conflicto resuelto limpiamente y PR documentado.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-2-4-1',
        level: 'Práctica guiada',
        estimatedHours: '2 h',
        title: 'Tuberías de terminal para auditar logs de errores en segundos',
        scenario:
          'Tienes un archivo de logs de servidor con 10,000 líneas y debes encontrar las 5 rutas que más errores 500 producen sin abrir Excel.',
        requirements: [
          'Usar comandos encadenados (`grep`, `cut`/`awk`, `sort`, `uniq -c`, `head`) para extraer el ranking.',
          'Guardar el reporte resumido en un archivo nuevo usando redirección `>`.',
          'Documentar qué hace cada etapa de la tubería.',
        ],
        edgeCases: [
          'Logs con mayúsculas/minúsculas mixtas o espacios dobles.',
          'Archivo vacío o sin ningún error 500.',
        ],
        evaluationRubric: [
          'El comando se ejecuta en una sola línea reproducible.',
          'No modifica ni corrompe el archivo original de logs.',
        ],
      },
      {
        id: 'p-2-4-2',
        level: 'Problema intermedio',
        estimatedHours: '2.5 h',
        title: 'Simulador real de conflicto de merge y rescate con git reflog',
        scenario:
          'Dos desarrolladores editan el mismo archivo de configuración en ramas distintas y además alguien borró por accidente una rama con trabajo valioso.',
        requirements: [
          'Crear dos ramas (`feature/tarifas` y `hotfix/impuestos`) que modifiquen las mismas líneas.',
          'Fusionar ambas en `main` resolviendo el conflicto conservando los dos cambios válidos.',
          'Simular un `git reset --hard` accidental y recuperar el commit exacto usando `git reflog`.',
        ],
        edgeCases: [
          'Dejar marcadores `<<<<<<<` olvidados dentro del código (verificar con prueba antes del commit).',
          'Revertir un commit ya publicado usando `git revert` sin reescribir historial.',
        ],
        evaluationRubric: [
          'El historial final es limpio y las pruebas pasan después del merge.',
          'Demuestra dominio de `revert` vs `reset` y uso correcto de `reflog`.',
        ],
      },
      {
        id: 'p-2-4-3',
        level: 'Proyecto integrador',
        estimatedHours: '3 h',
        title: 'Plantilla profesional de repositorio de ingeniería lista para equipo',
        scenario:
          'Prepara un repositorio base para un proyecto real con estándares de colaboración profesional.',
        requirements: [
          'Incluir `.gitignore` completo, `README.md` claro, `CONTRIBUTING.md` y plantilla de Pull Request.',
          'Aplicar convenciones de commits (`feat:`, `fix:`, `docs:`, `refactor:`) a lo largo de 3 ramas fusionadas.',
          'Crear una etiqueta de versión (`git tag -a v1.0.0`) y notas de lanzamiento.',
        ],
        edgeCases: [
          'Verificar que no haya credenciales ni archivos temporales en el historial.',
        ],
        evaluationRubric: [
          'Cualquier compañero nuevo puede clonar y entender el flujo de contribución en menos de 3 minutos.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Pro Git (2nd Edition — Español e Inglés)',
        author: 'Scott Chacon & Ben Straub',
        license: 'CC BY-NC-SA 3.0',
        type: 'Libro abierto',
        url: 'https://git-scm.com/book/es/v2',
        note: 'El libro abierto de referencia mundial sobre Git, ramas, rebase y flujos colaborativos.',
      },
      {
        title: 'The Missing Semester of Your CS Education',
        author: 'MIT CSAIL',
        license: 'CC BY-NC-SA 4.0',
        type: 'Curso universitario',
        url: 'https://missing.csail.mit.edu/',
        note: 'Curso legendario del MIT dedicado a la terminal, shell scripting, Git, depuración y herramientas reales.',
      },
      {
        title: 'The Linux Command Line (Free PDF Edition)',
        author: 'William Shotts',
        license: 'CC BY-NC-ND',
        type: 'Libro abierto',
        url: 'https://linuxcommand.org/tlcl.php',
        note: 'Guía profunda y gradual para dominar el shell y la automatización por terminal.',
      },
    ],
  },

  'etapa-3-estructuras-datos': {
    moduleId: 'etapa-3-estructuras-datos',
    estimatedHours: 48,
    recommendedWeeks: '4–5 semanas',
    hoursBreakdown: { theory: 14, guidedPractice: 16, projectsAndLabs: 18 },
    prerequisites: [
      'Dominar programación y POO (Módulos 1.2 y 2.1).',
      'Comodidad escribiendo funciones, recursión básica y pruebas unitarias.',
    ],
    learningOutcomes: [
      'Analizar complejidad temporal y espacial con notación Big-O (O(1), O(log n), O(n), O(n log n), O(n²)) para predecir cuellos de botella.',
      'Implementar y aplicar pilas (LIFO), colas (FIFO), listas enlazadas y tablas hash entendiendo sus costos reales.',
      'Modelar jerarquías y redes con árboles (BST) y grafos, aplicando recorridos BFS y DFS.',
      'Seleccionar la estructura de datos óptima frente a problemas de búsqueda, deduplicación, caché y rutas.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Un algoritmo O(n²) funciona instantáneamente con 50 usuarios de prueba, pero congela el servidor con 50,000 usuarios reales. Conocer estructuras de datos te permite transformar procesos lentos en respuestas instantáneas cambiando cómo organizas la memoria.',
      commonPitfalls: [
        'Hacer búsquedas lineales dentro de otro ciclo (`O(n²)`) cuando un Set o HashMap lo resuelve en `O(n)`.',
        'Usar una lista/arreglo como cola haciendo `pop(0)` repetidamente (`O(n)` por extracción) en lugar de una deque (`O(1)`).',
        'Escribir recursión sin caso base o con profundidad que desborda la pila de llamadas (Stack Overflow).',
      ],
      industryStandard:
        'En entrevistas técnicas y sistemas reales, los ingenieros primero identifican las operaciones dominantes (leer, insertar, buscar por rango, prioridad) y luego eligen la estructura con mejor compromiso tiempo/memoria.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Análisis Big-O, arreglos dinámicos y tablas Hash',
        hoursTarget: 12,
        objectives: [
          'Medir y analizar complejidad temporal y espacial de algoritmos iterativos.',
          'Comprender cómo funcionan internamente las tablas hash, colisiones y factor de carga.',
          'Optimizar 8 problemas clásicos de O(n²) a O(n) usando mapas y conjuntos.',
        ],
        practiceDeliverable: 'Cuaderno de benchmarks comparando búsqueda lineal, binaria y tabla hash sobre 100,000 elementos.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Pilas (LIFO), Colas (FIFO) y Listas Enlazadas',
        hoursTarget: 12,
        objectives: [
          'Implementar desde cero una Pila, una Cola con punteros y una Lista Doblemente Enlazada.',
          'Aplicar pilas a deshacer/rehacer (Undo/Redo) y validación de paréntesis balanceados.',
          'Combinar HashMap + Lista Doblemente Enlazada para entender una caché LRU.',
        ],
        practiceDeliverable: 'Implementación propia de caché LRU con operaciones get/put en O(1).',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'Recursión, árboles binarios y búsqueda binaria',
        hoursTarget: 12,
        objectives: [
          'Dominar búsqueda binaria sobre arreglos ordenados y espacios de respuesta.',
          'Implementar recorridos de árbol (in-order, pre-order, post-order y por niveles).',
          'Comprender árboles de búsqueda (BST) y por qué los índices de bases de datos usan B-Trees.',
        ],
        practiceDeliverable: 'Árbol de categorías y autocompletador jerárquico con recorridos verificados.',
      },
      {
        weekLabel: 'Semana 4',
        focusTitle: 'Grafos, BFS, DFS y proyecto integrador algorítmico',
        hoursTarget: 12,
        objectives: [
          'Representar grafos con listas de adyacencia (dirigidos y no dirigidos).',
          'Implementar BFS para camino más corto en grafos no ponderados y DFS para detección de ciclos.',
          'Resolver un proyecto real de dependencias o rutas urbanas.',
        ],
        practiceDeliverable: 'Planificador de rutas y detector de dependencias circulares en paquetes.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-3-1-1',
        level: 'Práctica guiada',
        estimatedHours: '4 h',
        title: 'Validador de expresiones y sistema Undo/Redo con Pilas',
        scenario:
          'Un editor de texto necesita verificar paréntesis/llaves/corchetes bien cerrados y soportar historial ilimitado de Deshacer y Rehacer.',
        requirements: [
          'Implementar `validarDelimitadores(texto)` devolviendo la posición exacta del primer error.',
          'Implementar editor con dos pilas (`historialUndo` y `historialRedo`) en tiempo O(1) por acción.',
          'Limpiar `historialRedo` cuando se realiza una nueva edición tras deshacer.',
        ],
        edgeCases: [
          'Cadena vacía o llaves cerradas sin apertura previa (`"}()"`).',
          'Llamar `undo()` cuando no hay acciones previas.',
        ],
        evaluationRubric: [
          'Todas las operaciones son O(1) amortizado.',
          'Pasa al menos 10 pruebas unitarias con casos anidados e inválidos.',
        ],
      },
      {
        id: 'p-3-1-2',
        level: 'Problema intermedio',
        estimatedHours: '6 h',
        title: 'Caché LRU (Least Recently Used) en O(1)',
        scenario:
          'Diseña una caché en memoria de capacidad fija `K` que expulse automáticamente el elemento usado hace más tiempo cuando se llena.',
        requirements: [
          'Construir una Lista Doblemente Enlazada propia más un diccionario de nodos.',
          'Soportar `get(clave)` y `put(clave, valor)` estrictamente en O(1).',
          'Actualizar el elemento como "más reciente" tanto al leer como al sobrescribir.',
        ],
        edgeCases: [
          'Capacidad `K = 1`.',
          'Sobrescribir una clave existente cuando la caché está llena (no debe expulsar otra clave).',
        ],
        evaluationRubric: [
          'Complejidad demostrada O(1) sin recorrer listas.',
          'Sin fugas de punteros `prev`/`next` al insertar o eliminar extremos.',
        ],
      },
      {
        id: 'p-3-1-3',
        level: 'Proyecto integrador',
        estimatedHours: '8 h',
        title: 'Buscador de ruta mínima en red de metro (BFS) + detector de ciclos (DFS)',
        scenario:
          'Modela un mapa de estaciones conectadas por líneas y un gestor de tareas con prerrequisitos.',
        requirements: [
          'Representar la red como grafo con lista de adyacencia y encontrar la ruta con menos estaciones vía BFS.',
          'Implementar ordenamiento topológico y detección de dependencias circulares con DFS (3 colores).',
          'Incluir informe de complejidad temporal y espacial de cada función.',
        ],
        edgeCases: [
          'Estación origen igual al destino o estaciones en componentes desconectados.',
          'Ciclo indirecto entre 3 o más tareas (A → B → C → A).',
        ],
        evaluationRubric: [
          'BFS garantiza la ruta mínima en saltos y reconstruye el camino completo.',
          'DFS detecta ciclos sin entrar en recursión infinita.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Open Data Structures (Python / Java / C++)',
        author: 'Pat Morin',
        license: 'CC BY 4.0',
        type: 'Libro abierto',
        url: 'https://opendatastructures.org/',
        note: 'Libro abierto completo y riguroso con análisis matemático e implementaciones claras de todas las estructuras.',
      },
      {
        title: 'MIT 6.006 — Introduction to Algorithms',
        author: 'MIT OpenCourseWare',
        license: 'CC BY-NC-SA 4.0',
        type: 'Curso universitario',
        url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
        note: 'Clases públicas del MIT sobre Big-O, hashing, árboles, grafos y programación dinámica.',
      },
      {
        title: 'Algorithms, 4th Edition — Open Companion Site',
        author: 'Robert Sedgewick & Kevin Wayne (Princeton)',
        license: 'Recursos educativos abiertos',
        type: 'Guía técnica',
        url: 'https://algs4.cs.princeton.edu/home/',
        note: 'Visualizaciones, notas de clase y código abierto de referencia para búsquedas, ordenamiento y grafos.',
      },
    ],
  },

  'etapa-3-analisis-diseno': {
    moduleId: 'etapa-3-analisis-diseno',
    estimatedHours: 28,
    recommendedWeeks: '2–3 semanas',
    hoursBreakdown: { theory: 9, guidedPractice: 10, projectsAndLabs: 9 },
    prerequisites: [
      'Conocer programación orientada a objetos y bases de datos relacionales.',
    ],
    learningOutcomes: [
      'Traducir necesidades vagas de negocio en Requerimientos Funcionales (RF) y No Funcionales (RNF) medibles.',
      'Escribir historias de usuario con criterios de aceptación verificables (Given/When/Then).',
      'Diseñar diagramas de secuencia, casos de uso y arquitectura en capas desacopladas.',
      'Tomar decisiones de arquitectura justificadas (monolito modular vs microservicios, elección de stack y ADRs).',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'Construir el sistema incorrecto muy rápido es el desperdicio más caro de la industria del software. Analizar requerimientos, restricciones no funcionales y límites de arquitectura antes de programar multiplica la calidad de cualquier proyecto.',
      commonPitfalls: [
        'Escribir RNF vagos como "el sistema debe ser rápido y seguro" en vez de métricas medibles ("p95 < 250 ms").',
        'Elegir microservicios para un equipo de 2 personas cuando un monolito modular resuelve mejor el problema.',
        'Mezclar lógica de negocio directamente en controladores HTTP o vistas frontend.',
      ],
      industryStandard:
        'Especificaciones cortas pero claras, diagramas C4 (Contexto, Contenedores, Componentes), arquitectura en capas o hexagonal y registros de decisión (ADR).',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Requerimientos (RF/RNF), historias de usuario y alcance',
        hoursTarget: 10,
        objectives: [
          'Distinguir requerimientos funcionales de atributos de calidad (rendimiento, disponibilidad, seguridad).',
          'Redactar criterios de aceptación comprobables en formato Dado/Cuando/Entonces.',
          'Identificar actores, flujos principales y flujos alternos/excepcionales.',
        ],
        practiceDeliverable: 'Documento de especificación de requerimientos (SRS ligero) para una app real.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Diagramas de arquitectura, capas limpias y trade-offs',
        hoursTarget: 10,
        objectives: [
          'Modelar arquitectura con diagrama de contexto, contenedores y secuencia de peticiones.',
          'Separar presentación, lógica de aplicación, dominio y acceso a datos.',
          'Evaluar pros y contras entre monolito modular, serverless y servicios distribuidos.',
        ],
        practiceDeliverable: 'Paquete arquitectónico C4 + 2 ADRs justificando base de datos y arquitectura.',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'Diseño completo de un sistema de extremo a extremo',
        hoursTarget: 8,
        objectives: [
          'Integrar requerimientos, modelo de datos, contratos de API y diagrama de componentes.',
          'Hacer revisión crítica de cuellos de botella y puntos únicos de fallo.',
        ],
        practiceDeliverable: 'Blueprint técnico completo listo para entregar a un equipo de desarrollo.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-3-2-1',
        level: 'Práctica guiada',
        estimatedHours: '3 h',
        title: 'Especificación RF/RNF e Historias de Usuario para sistema de citas médicas',
        scenario:
          'Una clínica pide "una web para pedir turnos sin llamar por teléfono". Convierte ese pedido vago en una especificación profesional.',
        requirements: [
          'Redactar 8 Requerimientos Funcionales y 5 Requerimientos No Funcionales cuantificables.',
          'Escribir 5 Historias de Usuario con criterios de aceptación positivos y negativos.',
          'Definir explícitamente qué queda FUERA de alcance en la versión 1.',
        ],
        edgeCases: [
          'Dos pacientes reservan el mismo horario exacto.',
          'Cancelación de médico con citas ya confirmadas.',
        ],
        evaluationRubric: [
          'Cada RNF incluye una métrica verificable.',
          'Los criterios de aceptación pueden convertirse directo en pruebas QA.',
        ],
      },
      {
        id: 'p-3-2-2',
        level: 'Problema intermedio',
        estimatedHours: '3 h',
        title: 'Diagrama de secuencia y arquitectura en capas de checkout e-commerce',
        scenario:
          'Traza exactamente qué ocurre desde que el usuario pulsa "Pagar" hasta recibir confirmación por correo.',
        requirements: [
          'Dibujar diagrama de secuencia (Frontend → API → Servicio Pedidos → Pasarela Pago → BD → Cola Correos).',
          'Mostrar separación de responsabilidades entre Controlador, Servicio y Repositorio.',
          'Especificar manejo de fallos cuando la pasarela responde lento o falla.',
        ],
        edgeCases: [
          'Doble clic en el botón Pagar (clave de idempotencia).',
          'Pago aprobado pero fallo temporal al enviar el correo de confirmación.',
        ],
        evaluationRubric: [
          'No acopla la lógica de negocio a HTTP ni al proveedor de correo.',
          'Contempla desacoplamiento asíncrono para notificaciones.',
        ],
      },
      {
        id: 'p-3-2-3',
        level: 'Proyecto integrador',
        estimatedHours: '3.5 h',
        title: 'Documento de Arquitectura (RFC + 3 ADRs) para plataforma SaaS educativa',
        scenario:
          'Diseña la arquitectura completa de una plataforma para 10,000 estudiantes activos con presupuesto ajustado y equipo de 3 ingenieros.',
        requirements: [
          'Incluir Diagrama de Contexto, Contenedores y Modelo de Datos principal.',
          'Redactar 3 ADRs: arquitectura (monolito modular vs microservicios), motor de BD y estrategia de caché/archivos.',
          'Incluir plan de evolución para escalar de 10k a 200k usuarios sin reescribir desde cero.',
        ],
        edgeCases: [
          'Picos simultáneos el día de cierre de exámenes.',
        ],
        evaluationRubric: [
          'Evita sobreingeniería y justifica cada elección con trade-offs reales.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Software Engineering: A Modern Approach',
        author: 'Marco Tulio Valente',
        license: 'Acceso abierto gratuito',
        type: 'Libro abierto',
        url: 'https://softengbook.org/',
        note: 'Excelente cobertura moderna de requerimientos, arquitectura, refactoring y calidad.',
      },
      {
        title: 'The Architecture of Open Source Applications (AOSA)',
        author: 'Amy Brown & Greg Wilson (Eds.)',
        license: 'CC BY 3.0',
        type: 'Libro abierto',
        url: 'https://aosabook.org/en/',
        note: 'Casos reales escritos por creadores de software abierto explicando sus decisiones arquitectónicas.',
      },
      {
        title: 'The C4 Model for Visualising Software Architecture',
        author: 'Simon Brown',
        license: 'CC BY 4.0',
        type: 'Guía técnica',
        url: 'https://c4model.com/',
        note: 'Estándar moderno, simple y abierto para diagramar arquitectura de software en 4 niveles.',
      },
    ],
  },

  'etapa-3-frontend': {
    moduleId: 'etapa-3-frontend',
    estimatedHours: 56,
    recommendedWeeks: '5–6 semanas',
    hoursBreakdown: { theory: 14, guidedPractice: 18, projectsAndLabs: 24 },
    prerequisites: [
      'Dominar JavaScript básico (variables, funciones, arreglos y objetos del Módulo 1.2).',
      'Manejar Git básico (Módulo 2.4).',
    ],
    learningOutcomes: [
      'Escribir HTML5 semántico y accesible (landmarks, formularios con labels, navegación por teclado y ARIA solo cuando hace falta).',
      'Dominar diseño moderno con CSS (Box Model, Flexbox, CSS Grid, diseño responsive mobile-first y tipografía fluida).',
      'Manipular el DOM, eventos y consumo asíncrono de APIs (fetch, async/await, estados loading/error/empty).',
      'Construir aplicaciones modulares en React + TypeScript gestionando estado local, derivado y formularios validados.',
      'Optimizar rendimiento percibido, legibilidad y experiencia de usuario en escritorio y móvil.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'El frontend es ingeniería de sistemas interactivos: manejas concurrencia de red, estado complejo de interfaz, accesibilidad para todo tipo de usuarios y decenas de tamaños de pantalla. Un buen ingeniero frontend domina los fundamentos web (HTML/CSS/JS) antes que cualquier framework.',
      commonPitfalls: [
        'Usar `<div>` clicables en lugar de `<button>` o `<a>`, rompiendo teclado y lectores de pantalla.',
        'Duplicar estado derivado en React (guardar en `useState` algo que puede calcularse directo con `useMemo` o en render).',
        'Olvidar diseñar los 4 estados de toda pantalla con datos: cargando, error, vacío y con contenido.',
      ],
      industryStandard:
        'HTML semántico + CSS Grid/Flexbox + TypeScript estricto + componentes pequeños reutilizables + validación accesible de formularios y manejo limpio de peticiones asíncronas.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'HTML semántico, accesibilidad y fundamentos de CSS',
        hoursTarget: 10,
        objectives: [
          'Construir documentos con estructura semántica real (`header`, `nav`, `main`, `article`, `footer`).',
          'Dominar Box Model, especificidad, unidades relativas (`rem`, `%`, `vh`) y contraste WCAG.',
        ],
        practiceDeliverable: 'Página editorial completa 100% navegable con teclado y sin divs innecesarios.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Flexbox, CSS Grid y diseño Responsive real',
        hoursTarget: 12,
        objectives: [
          'Crear layouts complejos combinando Grid para estructura 2D y Flexbox para alineación 1D.',
          'Diseñar mobile-first evitando desbordamientos horizontales en pantallas de 360px.',
        ],
        practiceDeliverable: 'Dashboard responsive multi-columna con tarjetas, barra lateral colapsable y tabla adaptable.',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'JavaScript en el navegador, DOM, Eventos y Async/Fetch',
        hoursTarget: 12,
        objectives: [
          'Dominar delegación de eventos, formularios controlados y almacenamiento local.',
          'Consumir APIs con `fetch`, `async/await`, `AbortController` y manejo robusto de errores HTTP.',
        ],
        practiceDeliverable: 'Buscador interactivo conectado a una API pública con debounce, caché simple y estados de carga.',
      },
      {
        weekLabel: 'Semana 4',
        focusTitle: 'Componentes, Props, Estado y TypeScript en React',
        hoursTarget: 12,
        objectives: [
          'Pensar en árbol de componentes, flujo unidireccional de datos y levantamiento de estado.',
          'Evitar efectos innecesarios (`useEffect`) y tipar props/eventos limpiamente en TypeScript.',
        ],
        practiceDeliverable: 'Aplicación de gestor de tareas estilo Kanban con filtros, búsqueda y persistencia local.',
      },
      {
        weekLabel: 'Semana 5',
        focusTitle: 'Formularios complejos, calidad y proyecto Frontend integrador',
        hoursTarget: 10,
        objectives: [
          'Validar formularios multi-campo con feedback claro y accesible.',
          'Auditar rendimiento, responsive y accesibilidad con DevTools / Lighthouse.',
        ],
        practiceDeliverable: 'Aplicación web completa de catálogo + carrito + checkout interactivo responsive.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-3-3-1',
        level: 'Práctica guiada',
        estimatedHours: '6 h',
        title: 'Landing editorial + sistema de tarjetas responsive con Grid y Flexbox',
        scenario:
          'Maqueta una página de documentación y cursos que funcione igual de limpia en un teléfono de 360px, tablet de 768px y monitor de 1440px.',
        requirements: [
          'Cero scroll horizontal en cualquier ancho entre 320px y 1920px.',
          'Usar HTML semántico completo y contraste mínimo AA en modo claro y oscuro.',
          'Navegación accesible con foco visible limpio y menú adaptable en móvil.',
        ],
        edgeCases: [
          'Títulos muy largos dentro de tarjetas de cuadrícula (sin romper la alineación).',
          'Usuario aumenta el tamaño de fuente del navegador al 150%.',
        ],
        evaluationRubric: [
          'Pasa auditoría básica de accesibilidad y estructura de encabezados (h1 → h2 → h3).',
          'Usa Grid y Flexbox sin posicionamientos absolutos frágiles.',
        ],
      },
      {
        id: 'p-3-3-2',
        level: 'Problema intermedio',
        estimatedHours: '8 h',
        title: 'Panel de catálogo con filtros combinados, ordenamiento y estado derivado',
        scenario:
          'Construye un catálogo interactivo de 40+ recursos donde el usuario filtra por categoría, nivel, búsqueda de texto y ordena por relevancia o duración.',
        requirements: [
          'Mantener una única fuente de verdad para los filtros y calcular los resultados como estado derivado.',
          'Mostrar estados explícitos: cargando (skeleton), sin resultados (con botón de limpiar filtros) y error recuperable.',
          'Sincronizar filtros activos en los parámetros de la URL o almacenamiento local.',
        ],
        edgeCases: [
          'Combinación de filtros que produce 0 resultados.',
          'Búsqueda rápida con caracteres especiales o espacios al inicio/final.',
        ],
        evaluationRubric: [
          'Sin duplicación de estado ni renderizados infinitos.',
          'Interfaz fluida e intuitiva tanto en teclado como táctil.',
        ],
      },
      {
        id: 'p-3-3-3',
        level: 'Proyecto integrador',
        estimatedHours: '10 h',
        title: 'Aplicación web completa de seguimiento de hábitos y proyectos personales',
        scenario:
          'Crea una SPA en React + TypeScript que combine vistas múltiples, formulario multi-paso validado, gráficas limpias de progreso semanal y exportación/importación JSON.',
        requirements: [
          'Arquitectura modular de componentes con interfaces TypeScript estrictas.',
          'Formulario con validación por campo, mensajes de error asociados vía `aria-describedby` y prevención de envíos duplicados.',
          'Modo claro/oscuro persistente y diseño responsive probado en móvil.',
        ],
        edgeCases: [
          'Importar un archivo JSON malformado (mostrar error amigable sin perder datos actuales).',
          'Recargar la página a mitad de un formulario sin perder el borrador.',
        ],
        evaluationRubric: [
          'Código limpio, tipado y sin `any`.',
          'Cubre todos los estados UI (vacío, carga, error, éxito).',
        ],
      },
    ],
    openReferences: [
      {
        title: 'The Odin Project — Foundations & Full Stack JavaScript',
        author: 'The Odin Project Community',
        license: 'MIT License',
        type: 'Currículo abierto',
        url: 'https://www.theodinproject.com/',
        note: 'Uno de los currículos abiertos más completos del mundo basado 100% en proyectos reales de desarrollo web.',
      },
      {
        title: 'MDN Web Docs — Learn Web Development',
        author: 'Mozilla Contributors',
        license: 'CC BY-SA 2.5 / MIT',
        type: 'Documentación oficial',
        url: 'https://developer.mozilla.org/es/docs/Learn',
        note: 'La referencia técnica estándar y abierta de HTML, CSS, accesibilidad, DOM y JavaScript.',
      },
      {
        title: 'Full Stack Open (Parts 0–5)',
        author: 'University of Helsinki',
        license: 'CC BY-NC-SA 3.0',
        type: 'Curso universitario',
        url: 'https://fullstackopen.com/es/',
        note: 'Curso universitario gratuito en español e inglés sobre React moderno, TypeScript, estado y pruebas.',
      },
    ],
  },

  'etapa-3-backend-apis': {
    moduleId: 'etapa-3-backend-apis',
    estimatedHours: 52,
    recommendedWeeks: '5 semanas',
    hoursBreakdown: { theory: 14, guidedPractice: 16, projectsAndLabs: 22 },
    prerequisites: [
      'Dominar programación, POO y SQL relacional (Etapas 1 y 2).',
      'Entender conceptos básicos de HTTP y JSON.',
    ],
    learningOutcomes: [
      'Diseñar APIs REST limpias, consistentes y predecibles usando métodos HTTP, códigos de estado y paginación real.',
      'Implementar validación estricta de entradas, manejo centralizado de errores y logging estructurado.',
      'Construir flujos seguros de autenticación (hashing de contraseñas con Argon2/bcrypt, sesiones o JWT) y autorización por roles.',
      'Conectar servicios backend a una base de datos relacional mediante consultas parametrizadas y repositorios limpios.',
      'Documentar endpoints con contratos claros (OpenAPI/Swagger) y probarlos con pruebas de integración.',
    ],
    deepEngineeringContext: {
      whyItMatters:
        'El backend es el guardián de las reglas de negocio, la integridad de los datos y la seguridad. Cualquier dato que llega por red puede ser manipulado: tu API debe validar, autorizar, persistir con transacciones y responder con contratos estables.',
      commonPitfalls: [
        'Devolver HTTP 200 OK cuando ocurrió un error de validación o permiso (en lugar de 400/401/403/404/422).',
        'Guardar contraseñas en texto plano o usar algoritmos rápidos obsoletos (MD5/SHA1) sin salt.',
        'Devolver miles de filas sin paginación ni límites en endpoints `GET /recurso`.',
      ],
      industryStandard:
        'Arquitectura en capas (Rutas → Controladores → Servicios → Repositorios), validación por esquemas (Zod/Pydantic), consultas parametrizadas 100%, códigos HTTP semánticos y pruebas de integración.',
    },
    weeklyPlan: [
      {
        weekLabel: 'Semana 1',
        focusTitle: 'Protocolo HTTP a fondo, diseño REST y contratos JSON',
        hoursTarget: 10,
        objectives: [
          'Dominar verbos (GET, POST, PUT, PATCH, DELETE), idempotencia, cabeceras y códigos 2xx/4xx/5xx.',
          'Diseñar rutas orientadas a recursos, filtros, ordenamiento y paginación cursor/offset.',
        ],
        practiceDeliverable: 'Especificación OpenAPI/contrato completo para una API de gestión de pedidos.',
      },
      {
        weekLabel: 'Semana 2',
        focusTitle: 'Servidor en capas, validación de esquemas y errores centralizados',
        hoursTarget: 10,
        objectives: [
          'Construir un servidor Express/FastAPI estructurado en rutas, servicios y middleware de errores.',
          'Validar body, params y query strings devolviendo respuestas de error uniformes.',
        ],
        practiceDeliverable: 'API CRUD en memoria con validación estricta y formato uniforme de errores.',
      },
      {
        weekLabel: 'Semana 3',
        focusTitle: 'Persistencia relacional segura y transacciones en API',
        hoursTarget: 12,
        objectives: [
          'Conectar la API a PostgreSQL o SQLite con consultas parametrizadas y migraciones.',
          'Manejar transacciones para operaciones compuestas (crear pedido + descontar stock).',
        ],
        practiceDeliverable: 'API persistente de inventario y ventas con control transaccional de stock.',
      },
      {
        weekLabel: 'Semana 4',
        focusTitle: 'Autenticación, autorización (RBAC) y seguridad de endpoints',
        hoursTarget: 10,
        objectives: [
          'Implementar registro/login con hashing seguro, tokens de corta duración y verificación de propiedad (IDOR).',
          'Proteger rutas con middleware de roles y límites de tasa (rate limiting).',
        ],
        practiceDeliverable: 'Sistema completo de autenticación y autorización por roles con pruebas de seguridad.',
      },
      {
        weekLabel: 'Semana 5',
        focusTitle: 'Pruebas de integración, observabilidad y proyecto Backend completo',
        hoursTarget: 10,
        objectives: [
          'Escribir pruebas de integración HTTP verificando códigos de estado y cambios reales en BD.',
          'Agregar healthcheck, logs estructurados con request-id y documentación lista para frontend.',
        ],
        practiceDeliverable: 'API REST productiva documentada y probada de extremo a extremo.',
      },
    ],
    practiceProjects: [
      {
        id: 'p-3-4-1',
        level: 'Práctica guiada',
        estimatedHours: '5 h',
        title: 'API REST de biblioteca con validación por esquemas y paginación',
        scenario:
          'Construye los endpoints `/api/libros` y `/api/prestamos` siguiendo diseño REST estricto.',
        requirements: [
          'Soportar filtros `?autor=`, `?disponible=true`, `?page=1&limit=20` y devolver metadatos de paginación.',
          'Implementar middleware centralizado de errores que oculte stack traces internos en producción.',
          'Devolver 201 Created con cabecera Location al crear un recurso y 404/409 en conflictos.',
        ],
        edgeCases: [
          'Parámetro `limit=999999` (imponer tope máximo de 100 por página).',
          'JSON malformado en el cuerpo de la petición (responder 400 limpio).',
        ],
        evaluationRubric: [
          'Códigos HTTP semánticamente exactos en todos los casos.',
          'Cero lógica SQL mezclada dentro de los controladores.',
        ],
      },
      {
        id: 'p-3-4-2',
        level: 'Problema intermedio',
        estimatedHours: '7 h',
        title: 'Servicio de autenticación y control de acceso anti-IDOR',
        scenario:
          'Un sistema multi-usuario donde cada cliente solo puede ver y editar sus propias facturas, mientras el rol `admin` puede auditar todas.',
        requirements: [
          'Hashear contraseñas con salt y costo adecuado (bcrypt/Argon2).',
          'Verificar propiedad del recurso en cada endpoint `GET/PATCH/DELETE /api/facturas/:id`.',
          'Registrar intentos fallidos de login y bloquear fuerza bruta básica.',
        ],
        edgeCases: [
          'Usuario A autenticado intenta consultar `/api/facturas/id_de_usuario_B` (debe recibir 403/404).',
          'Token expirado o manipulado en la firma.',
        ],
        evaluationRubric: [
          'Nunca devuelve `password_hash` en ninguna respuesta JSON.',
          'Incluye pruebas automatizadas demostrando que el acceso cruzado entre usuarios está bloqueado.',
        ],
      },
      {
        id: 'p-3-4-3',
        level: 'Proyecto integrador',
        estimatedHours: '10 h',
        title: 'Backend completo de plataforma de reservas y pagos simulados',
        scenario:
          'Desarrolla una API completa con PostgreSQL/SQLite, autenticación, transacciones de reserva sin sobreventa, logs estructurados y suite de pruebas de integración.',
        requirements: [
          'Al menos 10 endpoints documentados con ejemplos `curl` o colección OpenAPI.',
          'Operación transaccional de reserva que valide cupo disponible de forma atómica.',
          'Suite de al menos 12 pruebas automáticas cubriendo flujos felices, errores 4xx y permisos.',
        ],
        edgeCases: [
          'Dos peticiones simultáneas intentan reservar el último cupo.',
          'Reintento de red con la misma clave de idempotencia.',
        ],
        evaluationRubric: [
          'Separación limpia de capas y variables de entorno mediante `.env.example`.',
          '100% consultas parametrizadas y pruebas pasando en verde.',
        ],
      },
    ],
    openReferences: [
      {
        title: 'Full Stack Open — Node.js, Express, Testing & Databases (Parts 3–4)',
        author: 'University of Helsinki',
        license: 'CC BY-NC-SA 3.0',
        type: 'Curso universitario',
        url: 'https://fullstackopen.com/es/part3',
        note: 'Guía práctica universitaria sobre construcción de APIs, middleware, autenticación y pruebas backend.',
      },
      {
        title: 'MDN Web Docs — HTTP Overview & Status Codes',
        author: 'Mozilla Contributors',
        license: 'CC BY-SA 2.5',
        type: 'Documentación oficial',
        url: 'https://developer.mozilla.org/es/docs/Web/HTTP',
        note: 'Referencia abierta indispensable de métodos HTTP, cabeceras, caché y códigos de estado.',
      },
      {
        title: 'FastAPI Official Tutorial & User Guide',
        author: 'Sebastián Ramírez / FastAPI',
        license: 'MIT License',
        type: 'Documentación oficial',
        url: 'https://fastapi.tiangolo.com/es/tutorial/',
        note: 'Excelente guía interactiva en español sobre validación por tipos, OpenAPI y seguridad en APIs Python.',
      },
    ],
  },
};
