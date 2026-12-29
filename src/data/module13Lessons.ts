import { LessonUnit, OpenReadingReference } from '../types/atlas';
import { buildLessonUnit } from './lessonFactory';

export const MODULE_1_3_OPEN_READINGS: {
  disclaimer: string;
  references: OpenReadingReference[];
} = {
  disclaimer:
    'Contenido original de KoraBase Atlas basado en el estándar SQL universal. Si deseas practicar más consultas con documentación oficial abierta, te recomendamos:',
  references: [
    {
      title: 'SQLite Official Documentation',
      author: 'SQLite Consortium',
      license: 'Dominio Público',
      url: 'https://www.sqlite.org/docs.html',
      note: 'Guía oficial sobre tipos, claves primarias, SELECT, JOIN y transacciones en bases locales.',
    },
    {
      title: 'PostgreSQL Tutorial & SQL Reference',
      author: 'PostgreSQL Global Development Group',
      license: 'PostgreSQL License',
      url: 'https://www.postgresql.org/docs/current/tutorial.html',
      note: 'Recorrido paso a paso por tablas, agregaciones GROUP BY y consultas relacionales.',
    },
    {
      title: 'SQLBolt — Learn SQL interactively',
      author: 'SQLBolt (Recurso abierto web)',
      license: 'Gratuito en línea',
      url: 'https://sqlbolt.com/',
      note: 'Ejercicios progresivos desde SELECT/WHERE hasta JOIN y resúmenes agregados.',
    },
  ],
};

// ============================================================================
// 1.3 Fundamentos de Bases de Datos (SQL básico) — 8 lecciones
// ============================================================================
export const MODULE_1_3_LESSONS: LessonUnit[] = [
  // Lección 1
  buildLessonUnit({
    id: 'm13-l1-por-que-bd-no-excel',
    order: 1,
    title: 'Qué es una BD y por qué no basta un Excel',
    shortSummary:
      'Entiende por qué una base de datos supera a las hojas de cálculo cuando hay múltiples usuarios, reglas estrictas y miles de registros.',
    durationMin: 11,
    analogyTitle: 'Un cuaderno compartido en el escritorio vs un archivero con bibliotecario',
    everydayStory:
      'Una hoja de cálculo funciona genial para 50 filas personales, pero cuando 5 personas editan a la vez, alguien escribe "gratis" en la columna de precios o borra una fórmula sin querer, todo se rompe. Una base de datos (BD) es como un bibliotecario estricto: valida el tipo de cada dato, evita duplicados, permite múltiples lecturas simultáneas y guarda cambios de forma segura.',
    takeaway:
      'Usa hojas de cálculo para análisis rápidos personales; usa una base de datos relacional cuando tu software necesita integridad, búsquedas veloces y varios usuarios.',
    diagramCaption:
      'Aumenta la cantidad de registros y usuarios simultáneos para ver cuándo una hoja de cálculo deja de ser suficiente.',
    controlLabel: 'Registros almacenados (miles)',
    controlMin: 1,
    controlMax: 500,
    controlStep: 25,
    controlDefault: 50,
    controlUnit: 'k filas',
    threshold: 500,
    thresholdDirection: 'atMost',
    toggleLabel: 'Reglas de integridad y tipos activos (BD)',
    toggleDefault: true,
    pseudoActionOk: 'Motor BD: tipos validados, concurrencia y consulta rápida',
    pseudoActionWarn: 'Hoja suelta: riesgo de datos mezclados y bloqueos',
    pseudoVarName: 'milesFilas',
    pythonCode: [
      'import sqlite3',
      'conn = sqlite3.connect("tienda.db")',
      'print("Conectado a base relacional SQLite segura")',
    ],
    jsCode: [
      'import Database from "better-sqlite3";',
      'const db = new Database("tienda.db");',
      'console.log("Base relacional lista para consultar");',
    ],
    javaCode: [
      'Connection conn = DriverManager.getConnection("jdbc:sqlite:tienda.db");',
    ],
    csharpCode: [
      'using var conn = new SqliteConnection("Data Source=tienda.db");',
      'conn.Open();',
    ],
    okOutput: (val, flag) =>
      flag
        ? `> BD SQLite activa con ${val}k registros · Integridad de tipos y acceso seguro garantizados`
        : `> Advertencia: manejar ${val}k filas en Excel sin reglas provoca duplicados y errores silenciosos`,
    errorTitle: 'Mezclar texto donde solo deben ir números',
    errorDetail:
      'En una hoja sin esquema alguien puede escribir "N/A" en la columna `precio` y arruinar todas las sumas mensuales.',
    errorFix:
      'Define una tabla en base de datos con columnas tipadas (`REAL NOT NULL`) que rechacen entradas inválidas.',
    level1Prompt:
      'Nivel 1 (Completar): Siglas del lenguaje estándar universal para consultar y administrar bases de datos relacionales.',
    level1Before: 'Lenguaje de consulta estructurado: ',
    level1Placeholder: '???',
    level1After: ' (Structured Query Language)',
    level1Accepted: ['sql'],
    level1Hint: 'Tres letras: S-Q-L.',
    level2Prompt:
      'Nivel 2 (Encontrar el bug): Este registro de ventas en hoja de cálculo rompe cualquier suma automática.',
    level2Lines: [
      { num: 1, text: 'Fila 1 | Producto: Café   | Precio: 4.50' },
      { num: 2, text: 'Fila 2 | Producto: Té     | Precio: "cuatro pesos"', isBug: true },
      { num: 3, text: 'Fila 3 | Producto: Pan    | Precio: 2.00' },
    ],
    level2BugLine: 2,
    level2CorrectLabel:
      'Usar una tabla BD con columna numérica (`REAL NOT NULL`) para rechazar texto en precios',
    level2WrongLabel: 'Cambiar el color de la celda a verde',
    level2SuccessFeedback:
      '¡Exacto! Una base de datos hace cumplir las reglas de esquema automáticamente antes de guardar.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe un comentario o lista con 2 ventajas de una BD sobre Excel (incluye `integridad` y `usuarios`).',
    level3Hints: [
      'Menciona `integridad` (reglas de tipo/esquema) y múltiples `usuarios` simultáneos',
    ],
    level3RequiredTokens: ['integridad', 'usuarios'],
    proTitle: 'SQLite: una base relacional real en un solo archivo',
    proBody:
      'No necesitas alquilar un servidor para usar SQL real: SQLite guarda toda la base en un único archivo `.db` (como `korabase-progreso.db`) y vive dentro de millones de celulares y navegadores.',
    proExample: 'sqlite3 korabase-progreso.db ".tables"',
  }),

  // Lección 2
  buildLessonUnit({
    id: 'm13-l2-tablas-filas-columnas-tipos',
    order: 2,
    title: 'Tablas, filas, columnas y tipos de datos',
    shortSummary:
      'Diseña el esqueleto de una tabla con `CREATE TABLE`, eligiendo el tipo exacto (`INTEGER`, `REAL`, `TEXT`) y restricciones `NOT NULL`.',
    durationMin: 12,
    analogyTitle: 'Un formulario impreso con casillas del tamaño y formato exacto',
    everydayStory:
      'Una tabla representa una sola entidad (por ejemplo `productos`). Cada columna es un atributo con un tipo estricto (`nombre TEXT`, `precio REAL`, `stock INTEGER`), y cada fila es un registro concreto ("Teclado", 55.0, 12). Al crear la tabla declaras qué campos son obligatorios (`NOT NULL`).',
    takeaway:
      'Una tabla bien diseñada guarda una sola entidad por tabla y elige el tipo más estricto posible para cada columna.',
    diagramCaption:
      'Ajusta el número de columnas definidas y activa `NOT NULL` para evitar registros incompletos.',
    controlLabel: 'Columnas en la tabla',
    controlMin: 2,
    controlMax: 8,
    controlDefault: 4,
    controlUnit: 'columnas',
    threshold: 8,
    thresholdDirection: 'atMost',
    toggleLabel: 'Exigir NOT NULL en campos obligatorios',
    toggleDefault: true,
    pseudoActionOk: 'Esquema estricto creado: filas siempre válidas',
    pseudoActionWarn: 'Sin NOT NULL: se permiten registros vacíos',
    pseudoVarName: 'columnas',
    pythonCode: [
      'cursor.execute("""',
      '  CREATE TABLE productos (',
      '    id INTEGER PRIMARY KEY,',
      '    nombre TEXT NOT NULL,',
      '    precio REAL NOT NULL,',
      '    stock INTEGER DEFAULT 0',
      '  );',
      '""")',
    ],
    jsCode: [
      'db.exec(`',
      '  CREATE TABLE productos (',
      '    id INTEGER PRIMARY KEY,',
      '    nombre TEXT NOT NULL,',
      '    precio REAL NOT NULL,',
      '    stock INTEGER DEFAULT 0',
      '  );',
      '`);',
    ],
    javaCode: [
      'stmt.execute("CREATE TABLE productos (id INT PRIMARY KEY, nombre VARCHAR(120) NOT NULL, precio DECIMAL(10,2) NOT NULL);");',
    ],
    csharpCode: [
      'cmd.CommandText = "CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, precio REAL NOT NULL);";',
    ],
    okOutput: (val, flag) =>
      flag
        ? `> Tabla \`productos\` creada con ${val} columnas tipadas y restricciones NOT NULL`
        : `> Tabla creada con ${val} columnas, pero admite valores NULL inesperados`,
    errorTitle: 'Guardar números o fechas como texto libre sin formato',
    errorDetail:
      'Si guardas precios como `TEXT` ("100", "20"), al ordenar alfabéticamente "100" aparece antes que "20".',
    errorFix:
      'Usa `INTEGER` o `REAL`/`DECIMAL` para cantidades y formato ISO `YYYY-MM-DD` para fechas.',
    level1Prompt:
      'Nivel 1 (Completar): Restricción SQL que impide dejar vacía una columna obligatoria.',
    level1Before: 'CREATE TABLE clientes (nombre TEXT ',
    level1Placeholder: '????????',
    level1After: ');',
    level1Accepted: ['not null'],
    level1Hint: 'Dos palabras en inglés: NOT NULL.',
    level2Prompt:
      'Nivel 2 (Encontrar el bug): Esta tabla guarda el precio como texto, rompiendo sumas y ordenamientos.',
    level2Lines: [
      { num: 1, text: 'CREATE TABLE libros (' },
      { num: 2, text: '  id INTEGER PRIMARY KEY,' },
      { num: 3, text: '  precio TEXT NOT NULL', isBug: true },
      { num: 4, text: ');' },
    ],
    level2BugLine: 3,
    level2CorrectLabel:
      'Cambiar `precio TEXT` por un tipo numérico (`REAL` o `DECIMAL(10,2)`)',
    level2WrongLabel: 'Quitar la coma de la línea 2',
    level2SuccessFeedback:
      '¡Exacto! Elegir el tipo numérico permite sumar, promediar y ordenar correctamente.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe un `CREATE TABLE cursos` con `id` entero clave primaria y `titulo` texto obligatorio.',
    level3Hints: [
      'Usa `CREATE TABLE cursos (id INTEGER PRIMARY KEY, titulo TEXT NOT NULL);`',
    ],
    level3RequiredTokens: ['create table', 'cursos', 'not null'],
    proTitle: 'Fechas ordenables con estándar ISO 8601',
    proBody:
      'Guardar fechas como `2026-05-14` (`YYYY-MM-DD`) hace que el orden cronológico coincida con el orden alfabético y evita confusiones entre día/mes.',
    proExample: 'creado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP',
  }),

  // Lección 3
  buildLessonUnit({
    id: 'm13-l3-llaves-primarias-foraneas',
    order: 3,
    title: 'Llaves primarias (PRIMARY KEY) y foráneas (FOREIGN KEY)',
    shortSummary:
      'Identifica cada registro sin duplicados con `PRIMARY KEY` y enlaza tablas entre sí sin repetir datos usando `FOREIGN KEY`.',
    durationMin: 12,
    analogyTitle: 'El número de pasaporte único y la ficha de biblioteca conectada',
    everydayStory:
      'En una biblioteca hay una tabla `usuarios` y otra `prestamos`. En vez de copiar el nombre y teléfono del lector en cada préstamo (lo que causaría copias desactualizadas), cada usuario tiene un número único (`id PRIMARY KEY`) y la tabla `prestamos` guarda solo `usuario_id` como `FOREIGN KEY` apuntando a `usuarios(id)`.',
    takeaway:
      'PRIMARY KEY identifica de forma única cada fila; FOREIGN KEY garantiza que una relación siempre apunte a un registro real existente.',
    diagramCaption:
      'Activa la restricción FOREIGN KEY para impedir registrar pedidos de clientes que no existen.',
    controlLabel: 'ID de cliente asignado al pedido',
    controlMin: 1,
    controlMax: 5,
    controlDefault: 2,
    controlUnit: '',
    threshold: 3,
    toggleLabel: 'Integridad referencial (FOREIGN KEY) activa',
    toggleDefault: true,
    pseudoActionOk: 'Relación válida: cliente existe en tabla usuarios',
    pseudoActionWarn: 'FOREIGN KEY rechazado: usuario_id no existe',
    pseudoVarName: 'usuarioId',
    pythonCode: [
      'CREATE TABLE pedidos (',
      '  id INTEGER PRIMARY KEY,',
      '  usuario_id INTEGER NOT NULL,',
      '  total REAL NOT NULL,',
      '  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)',
      ');',
    ],
    jsCode: [
      'db.exec("PRAGMA foreign_keys = ON;");',
      'db.exec(`CREATE TABLE pedidos (',
      '  id INTEGER PRIMARY KEY,',
      '  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),',
      '  total REAL NOT NULL',
      ');`);',
    ],
    javaCode: [
      '// FOREIGN KEY (usuario_id) REFERENCES usuarios(id)',
    ],
    csharpCode: [
      '// Clave primaria única + clave foránea garantizan integridad referencial',
    ],
    okOutput: (val, flag) =>
      val <= 3
        ? `> Pedido vinculado correctamente a usuarios.id = ${val} (integridad verificada)`
        : flag
          ? `> Error FOREIGN KEY constraint failed: usuarios.id = ${val} no existe (dato huérfano bloqueado)`
          : `> Peligro: sin FOREIGN KEY se guardó un pedido huérfano apuntando al cliente inexistente #${val}`,
    errorTitle: 'Registros huérfanos por olvidar `FOREIGN KEY`',
    errorDetail:
      'Si guardas `usuario_id = 999` sin validar contra `usuarios`, ese pedido nunca tendrá dueño al generar facturas.',
    errorFix:
      'Declara `REFERENCES usuarios(id)` y en SQLite activa `PRAGMA foreign_keys = ON;`.',
    level1Prompt:
      'Nivel 1 (Completar): Palabra clave SQL que conecta una clave foránea con la tabla padre.',
    level1Before: 'usuario_id INTEGER ',
    level1Placeholder: '??????????',
    level1After: ' usuarios(id)',
    level1Accepted: ['references'],
    level1Hint: 'En inglés: REFERENCES.',
    level2Prompt:
      'Nivel 2 (Encontrar el bug): Esta tabla `pedidos` duplica nombre y correo del cliente en cada compra en lugar de referenciar su `id`.',
    level2Lines: [
      { num: 1, text: 'CREATE TABLE pedidos (' },
      { num: 2, text: '  id INTEGER PRIMARY KEY,' },
      { num: 3, text: '  nombre_cliente TEXT, email_cliente TEXT, telefono_cliente TEXT,', isBug: true },
      { num: 4, text: '  total REAL' },
      { num: 5, text: ');' },
    ],
    level2BugLine: 3,
    level2CorrectLabel:
      'Reemplazar por `usuario_id INTEGER NOT NULL REFERENCES usuarios(id)`',
    level2WrongLabel: 'Eliminar la columna `total`',
    level2SuccessFeedback:
      '¡Exacto! Normalizar evita inconsistencias cuando el cliente cambia de correo o teléfono.',
    level3Prompt:
      'Nivel 3 (Desde cero): Declara una columna `categoria_id` en SQL referenciando `categorias(id)`.',
    level3Hints: ['`categoria_id INTEGER NOT NULL REFERENCES categorias(id)`'],
    level3RequiredTokens: ['categoria_id', 'references', 'categorias'],
    proTitle: 'Claves naturales vs claves subrogadas (`id`)',
    proBody:
      'Un correo electrónico puede cambiar; un `id` numérico o UUID no cambia nunca. Usa `id` como `PRIMARY KEY` y añade `UNIQUE` sobre `email`.',
    proExample: 'email TEXT NOT NULL UNIQUE',
    embeddedSimulator: {
      id: 'sql',
      preset: 'inner-join',
      caption:
        'Explora las insignias PK y FK entre clientes y pedidos y pulsa "Ver cómo lo procesa la base de datos" para ver cómo se emparejan clientes.id con pedidos.cliente_id.',
    },
    officialSources: [
      {
        label: 'PostgreSQL Documentation — Constraints (Primary & Foreign Keys)',
        url: 'https://www.postgresql.org/docs/current/ddl-constraints.html',
      },
      {
        label: 'SQLite Official Documentation — Foreign Key Support',
        url: 'https://www.sqlite.org/foreignkeys.html',
      },
    ],
  }),

  // Lección 4
  buildLessonUnit({
    id: 'm13-l4-select-from-where',
    order: 4,
    title: 'Consultas de lectura: SELECT, FROM y WHERE',
    shortSummary:
      'Pide exactamente las columnas que necesitas y filtra filas precisas con `=`, `>=`, `AND`, `OR` y `LIKE`.',
    durationMin: 12,
    analogyTitle: 'Pedir exactamente dos libros de historia en vez de cargar toda la biblioteca',
    everydayStory:
      'SQL se lee casi como una oración natural: `SELECT` dice qué columnas quieres ver, `FROM` dice en qué tabla buscar, y `WHERE` descarta todas las filas que no cumplan tu condición (por ejemplo `precio >= 20 AND stock > 0`).',
    takeaway:
      'Pide solo las columnas necesarias (`SELECT nombre, precio`) en lugar de `SELECT *` y filtra siempre con `WHERE`.',
    diagramCaption:
      'Ajusta el precio mínimo y el filtro de stock para ver cuántas filas superan la cláusula `WHERE`.',
    controlLabel: 'Precio mínimo (WHERE)',
    controlMin: 0,
    controlMax: 60,
    controlStep: 10,
    controlDefault: 20,
    controlUnit: '$',
    threshold: 55,
    toggleLabel: 'Filtrar solo stock > 0',
    toggleDefault: true,
    pseudoActionOk: 'Filas filtradas con precisión en el motor SQL',
    pseudoActionWarn: '0 filas cumplen ese rango',
    pseudoVarName: 'precioMin',
    pythonCode: [
      'sql = "SELECT nombre, precio FROM productos WHERE precio >= ? AND stock > 0"',
      'filas = cursor.execute(sql, (20,)).fetchall()',
    ],
    jsCode: [
      'const sql = `SELECT nombre, precio FROM productos',
      '  WHERE precio >= $1 AND stock > 0`;',
      'const { rows } = await db.query(sql, [20]);',
    ],
    javaCode: [
      'var ps = conn.prepareStatement("SELECT nombre, precio FROM productos WHERE precio >= ? AND stock > 0");',
      'ps.setInt(1, 20);',
    ],
    csharpCode: [
      'var filas = conn.Query("SELECT nombre, precio FROM productos WHERE precio >= @min AND stock > 0", new { min = 20 });',
    ],
    okOutput: (val, flag) =>
      `> SELECT nombre, precio FROM productos WHERE precio >= ${val}${flag ? ' AND stock > 0' : ''} -> ${val <= 25 ? 2 : val <= 55 ? 1 : 0} fila(s)`,
    errorTitle: 'Comparar nulos con `= NULL` en lugar de `IS NULL`',
    errorDetail:
      'En SQL, `NULL = NULL` no es verdadero (es desconocido), por lo que `WHERE telefono = NULL` devuelve cero filas.',
    errorFix: 'Usa siempre `WHERE telefono IS NULL` o `IS NOT NULL`.',
    level1Prompt:
      'Nivel 1 (Completar): Cláusula SQL que filtra únicamente las filas que cumplen una condición.',
    level1Before: 'SELECT nombre, precio FROM productos\n',
    level1Placeholder: '?????',
    level1After: ' precio >= 20 AND stock > 0;',
    level1Accepted: ['where'],
    level1Hint: 'Palabra en inglés para "donde".',
    level2Prompt:
      'Nivel 2 (Encontrar el bug): Esta consulta intenta listar clientes sin teléfono pero nunca devuelve resultados.',
    level2Lines: [
      { num: 1, text: 'SELECT nombre FROM clientes' },
      { num: 2, text: 'WHERE telefono = NULL;', isBug: true },
    ],
    level2BugLine: 2,
    level2CorrectLabel: 'Cambiar `= NULL` por `IS NULL`',
    level2WrongLabel: 'Cambiar `NULL` por `0`',
    level2SuccessFeedback:
      '¡Bien visto! En SQL los valores ausentes siempre se comprueban con `IS NULL` / `IS NOT NULL`.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe una consulta que devuelva `nombre` de `clientes` donde `activo = 1`.',
    level3Hints: ['`SELECT nombre FROM clientes WHERE activo = 1;`'],
    level3RequiredTokens: ['select', 'from', 'clientes', 'where'],
    proTitle: 'Búsquedas parciales con `LIKE`',
    proBody:
      'Usa `WHERE nombre LIKE \'Café%\'` para buscar textos que comienzan por "Café" (`%` representa cero o más caracteres).',
    proExample: 'SELECT nombre FROM productos WHERE nombre LIKE \'Teclado%\';',
    embeddedSimulator: {
      id: 'sql',
      preset: 'select-where',
      caption:
        'Prueba el Constructor Visual o la Consola SQL y anima el orden real (FROM → WHERE → SELECT) para ver cómo las filas descartadas se atenúan antes de proyectar columnas.',
    },
    officialSources: [
      {
        label: 'PostgreSQL Documentation — SELECT & WHERE',
        url: 'https://www.postgresql.org/docs/current/sql-select.html',
      },
      {
        label: 'SQLite Official Documentation — SELECT',
        url: 'https://www.sqlite.org/lang_select.html',
      },
    ],
  }),

  // Lección 5
  buildLessonUnit({
    id: 'm13-l5-order-limit-distinct',
    order: 5,
    title: 'Ordenar y limitar: ORDER BY, LIMIT y DISTINCT',
    shortSummary:
      'Controla el orden de salida (`ASC`/`DESC`), recorta resultados paginados con `LIMIT` y elimina repetidos con `DISTINCT`.',
    durationMin: 11,
    analogyTitle: 'Ordenar los resultados por mejor calificación y mostrar solo el Top 5',
    everydayStory:
      'Sin `ORDER BY`, una base de datos no garantiza en qué orden devolverá las filas. Al añadir `ORDER BY precio DESC LIMIT 5`, le pides exactamente los 5 productos más caros. Y si solo quieres ver qué ciudades únicas existen sin repetir "Madrid" 40 veces, antepones `SELECT DISTINCT ciudad`.',
    takeaway:
      'El orden lógico al escribir es: `SELECT [DISTINCT] ... FROM ... WHERE ... ORDER BY ... LIMIT ...`.',
    diagramCaption:
      'Ajusta el límite (`LIMIT`) de filas devueltas para simular un Top N paginado.',
    controlLabel: 'Límite de filas (LIMIT)',
    controlMin: 1,
    controlMax: 20,
    controlDefault: 5,
    controlUnit: 'filas',
    threshold: 10,
    pseudoActionOk: 'Consulta ordenada y paginada (respuesta ligera)',
    pseudoActionWarn: 'Página grande: considera paginar con LIMIT/OFFSET',
    pseudoVarName: 'limite',
    pythonCode: [
      'sql = "SELECT nombre, precio FROM productos ORDER BY precio DESC LIMIT ?"',
      'top = cursor.execute(sql, (5,)).fetchall()',
    ],
    jsCode: [
      'const sql = "SELECT DISTINCT ciudad FROM clientes ORDER BY ciudad ASC LIMIT $1";',
      'const { rows } = await db.query(sql, [5]);',
    ],
    javaCode: [
      '// SELECT nombre, precio FROM productos ORDER BY precio DESC LIMIT 5;',
    ],
    csharpCode: [
      '// SELECT DISTINCT ciudad FROM clientes ORDER BY ciudad ASC;',
    ],
    okOutput: (val) =>
      `> ORDER BY precio DESC LIMIT ${val} -> Top ${val} producto(s) ordenados de mayor a menor`,
    errorTitle: 'Poner `LIMIT` antes de `ORDER BY`',
    errorDetail:
      'En SQL `ORDER BY` siempre debe ir antes de `LIMIT`; invertir el orden produce un error de sintaxis.',
    errorFix: 'Respeta siempre la secuencia: `WHERE` → `ORDER BY` → `LIMIT`.',
    level1Prompt:
      'Nivel 1 (Completar): Palabra clave después de `SELECT` para devolver únicamente valores únicos sin duplicados.',
    level1Before: 'SELECT ',
    level1Placeholder: '????????',
    level1After: ' ciudad FROM clientes;',
    level1Accepted: ['distinct'],
    level1Hint: 'Palabra en inglés para "distinto / único".',
    level2Prompt:
      'Nivel 2 (Encontrar el bug): Esta consulta quiere los 3 productos más caros, pero devuelve los 3 más baratos.',
    level2Lines: [
      { num: 1, text: 'SELECT nombre, precio FROM productos' },
      { num: 2, text: 'ORDER BY precio ASC LIMIT 3;', isBug: true },
    ],
    level2BugLine: 2,
    level2CorrectLabel: 'Cambiar `ASC` por `DESC` para ordenar de mayor a menor',
    level2WrongLabel: 'Quitar `LIMIT 3`',
    level2SuccessFeedback:
      '¡Exacto! `ASC` ordena de menor a mayor (por defecto); `DESC` ordena de mayor a menor.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe una consulta para obtener los 5 `productos` más caros usando `ORDER BY` y `LIMIT`.',
    level3Hints: ['`SELECT nombre, precio FROM productos ORDER BY precio DESC LIMIT 5;`'],
    level3RequiredTokens: ['order by', 'desc', 'limit'],
    proTitle: 'Paginación con `LIMIT` y `OFFSET`',
    proBody:
      'Para mostrar la página 2 de 10 resultados por página, usas `LIMIT 10 OFFSET 10` (siempre acompañado de un `ORDER BY` estable para que no salten filas).',
    proExample: 'SELECT id, titulo FROM lecciones ORDER BY id ASC LIMIT 10 OFFSET 10;',
    embeddedSimulator: {
      id: 'sql',
      preset: 'order-limit',
      caption:
        'Experimenta ordenando pedidos por total DESC y recortando con LIMIT para comprobar que ORDER BY y LIMIT ocurren al final del procesamiento.',
    },
    officialSources: [
      {
        label: 'PostgreSQL Documentation — Sorting Rows (ORDER BY) & LIMIT',
        url: 'https://www.postgresql.org/docs/current/queries-order.html',
      },
      {
        label: 'SQLite Official Documentation — SELECT',
        url: 'https://www.sqlite.org/lang_select.html',
      },
    ],
  }),

  // Lección 6
  buildLessonUnit({
    id: 'm13-l6-insert-update-delete',
    order: 6,
    title: 'Crear y modificar: INSERT, UPDATE y DELETE',
    shortSummary:
      'Agrega filas nuevas con `INSERT`, actualiza campos puntuales con `UPDATE ... WHERE` y borra de forma segura con `DELETE ... WHERE`.',
    durationMin: 12,
    analogyTitle: 'Editar una sola ficha del archivero sin tachar todo el cajón',
    everydayStory:
      'Leer con `SELECT` no modifica nada, pero `INSERT`, `UPDATE` y `DELETE` cambian tus datos reales en disco. La regla de oro en toda tu carrera de ingeniería: antes de correr un `UPDATE` o `DELETE`, escribe primero un `SELECT` con el mismo `WHERE` para ver exactamente cuántas filas vas a tocar.',
    takeaway:
      'Un `UPDATE` o `DELETE` sin `WHERE` afecta absolutamente TODAS las filas de la tabla. Verifica siempre tu `WHERE`.',
    diagramCaption:
      'Activa la cláusula `WHERE id = ?` para comparar cuántas filas se ven afectadas al actualizar.',
    predictionGate: {
      question: 'En una tabla `pedidos` con 8 filas (solo 2 en estado `"Pendiente"`), ¿qué filas modifica esta consulta?',
      codeLanguage: 'SQL',
      codeLines: [
        'UPDATE pedidos',
        "SET estado = 'Revisado'",
        "WHERE estado = 'Pendiente'",
        '  AND total >= 100;',
      ],
      options: [
        {
          id: 'opt-both',
          label: 'Solo los pedidos que sean Pendiente y además tengan total >= 100',
          isCorrect: true,
        },
        {
          id: 'opt-all-pending',
          label: 'Todos los pedidos Pendiente aunque su total sea menor a 100',
          isCorrect: false,
          whyTrap:
            'El operador `AND` exige que ambas condiciones se cumplan a la vez; solo `OR` permitiría que bastara una de ellas.',
        },
        {
          id: 'opt-all-rows',
          label: 'Las 8 filas de la tabla porque UPDATE siempre actualiza todo',
          isCorrect: false,
          whyTrap:
            '`UPDATE` solo toca todas las filas cuando omites la cláusula `WHERE`; aquí el `WHERE` acota exactamente qué filas se modifican.',
        },
      ],
      stepByStepTrace: [
        '1. El motor inspecciona las filas de la tabla `pedidos`.',
        '2. Evalúa el filtro `WHERE`: exige `estado = \'Pendiente\'` Y `total >= 100` simultáneamente.',
        '3. Aplica `SET estado = \'Revisado\'` únicamente sobre las filas que pasaron ambas condiciones.',
        '4. El resto de la tabla permanece intacto.',
      ],
      explanation:
        'La cláusula `WHERE` actúa como red de seguridad: con `AND` solo se actualizan las filas que satisfacen todas las condiciones a la vez.',
    },
    commonMistake: {
      title: 'Ejecutar UPDATE sin cláusula WHERE en una base de datos real',
      language: 'SQL',
      brokenCode:
        "1 | -- Objetivo: cambiar solo el plan del cliente 4\n2 | UPDATE clientes\n3 | SET plan = 'Pro';   -- <-- falta WHERE id = 4",
      symptomOutput:
        'UPDATE 6\n-- Advertencia: ¡6 filas actualizadas en vez de 1!\n-- Todos los clientes de la tabla ahora tienen plan = "Pro".',
      fixedCode:
        "1 | -- 1) Verifica primero con SELECT:\n2 | SELECT id, nombre, plan FROM clientes WHERE id = 4;\n3 | -- 2) Actualiza solo esa fila:\n4 | UPDATE clientes SET plan = 'Pro' WHERE id = 4;",
      whyItHappens:
        'En SQL no existe "Ctrl+Z" automático fuera de una transacción. Omitir `WHERE` es sintácticamente válido, por lo que el motor sobrescribe toda la tabla sin pedir confirmación.',
    },
    controlLabel: 'ID de fila objetivo',
    controlMin: 1,
    controlMax: 50,
    controlDefault: 12,
    controlUnit: '',
    threshold: 50,
    thresholdDirection: 'atMost',
    toggleLabel: 'Incluir cláusula WHERE id = ?',
    toggleDefault: true,
    pseudoActionOk: '1 sola fila actualizada de forma segura',
    pseudoActionWarn: 'PELIGRO: TODAS las filas de la tabla serían modificadas',
    pseudoVarName: 'filaId',
    pythonCode: [
      'cursor.execute("INSERT INTO tareas (titulo) VALUES (?)", ("Repasar SQL",))',
      'cursor.execute("UPDATE tareas SET hecha = 1 WHERE id = ?", (12,))',
      'cursor.execute("DELETE FROM tareas WHERE id = ?", (12,))',
    ],
    jsCode: [
      'await db.query("INSERT INTO tareas (titulo) VALUES ($1)", ["Repasar SQL"]);',
      'await db.query("UPDATE tareas SET hecha = true WHERE id = $1", [12]);',
      'await db.query("DELETE FROM tareas WHERE id = $1", [12]);',
    ],
    javaCode: [
      '// PreparedStatement para INSERT, UPDATE y DELETE siempre parametrizados',
    ],
    csharpCode: [
      '// UPDATE tareas SET hecha = 1 WHERE id = @id;',
    ],
    okOutput: (val, flag) =>
      flag
        ? `> UPDATE tareas SET hecha = 1 WHERE id = ${val} -> 1 fila afectada`
        : `> ¡PELIGRO! UPDATE sin WHERE sobrescribió las 10,000 filas de la tabla`,
    errorTitle: 'Ejecutar `DELETE` o `UPDATE` olvidando `WHERE`',
    errorDetail:
      'Sin un filtro `WHERE`, el motor cumple tu orden al pie de la letra sobre toda la tabla sin pedir confirmación.',
    errorFix:
      'Escribe siempre `WHERE id = ?` y prueba primero el filtro con `SELECT * FROM tabla WHERE ...`.',
    level1Prompt:
      'Nivel 1 (Completar): Comando SQL para insertar una fila nueva en una tabla.',
    level1Before: '',
    level1Placeholder: '??????',
    level1After: ' INTO productos (nombre, precio) VALUES ("Teclado", 55);',
    level1Accepted: ['insert'],
    level1Hint: 'Palabra en inglés para "insertar".',
    level2Prompt:
      'Nivel 2 (Encontrar el bug): Esta sentencia quería borrar solo al usuario 42, pero borra toda la tabla.',
    level2Lines: [
      { num: 1, text: 'DELETE FROM usuarios;', isBug: true },
      { num: 2, text: '-- Objetivo: eliminar únicamente el registro id = 42' },
    ],
    level2BugLine: 1,
    level2CorrectLabel: 'Agregar `WHERE id = 42;` antes del punto y coma',
    level2WrongLabel: 'Escribir `DELETE * FROM usuarios;`',
    level2SuccessFeedback:
      '¡Salvaste la base de datos! Nunca ejecutes `DELETE` sin `WHERE`.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe un `UPDATE` que cambie `precio = 30` en `productos` solo para `id = 5`.',
    level3Hints: ['`UPDATE productos SET precio = 30 WHERE id = 5;`'],
    level3RequiredTokens: ['update', 'set', 'where'],
    proTitle: 'Borrado lógico (*soft delete*)',
    proBody:
      'En muchos sistemas reales, en vez de borrar físicamente facturas con `DELETE`, se marca `activo = 0` o `eliminado_en = NOW()` para conservar auditoría.',
    proExample: 'UPDATE usuarios SET activo = 0 WHERE id = 42;',
  }),

  // Lección 7
  buildLessonUnit({
    id: 'm13-l7-count-sum-avg-group-by',
    order: 7,
    title: 'Resúmenes: COUNT, SUM, AVG y GROUP BY',
    shortSummary:
      'Convierte miles de filas en totales, promedios y conteos por categoría con `GROUP BY` y filtra grupos con `HAVING`.',
    durationMin: 12,
    analogyTitle: 'Agrupar recibos por categoría en sobres antes de sumar cada sobre',
    everydayStory:
      'Si tienes 500 recibos mezclados de comida, transporte y libros, primero los separas en 3 pilas por categoría (`GROUP BY categoria`) y luego cuentas cuántos hay (`COUNT(*)`) o sumas cuánto gastaste en cada pila (`SUM(total)`). Si además quieres ver solo las categorías donde gastaste más de $100, filtras los grupos ya resumidos con `HAVING`.',
    takeaway:
      '`WHERE` filtra filas individuales antes de agrupar; `HAVING` filtra grupos ya calculados después de `GROUP BY`.',
    diagramCaption:
      'Ajusta el gasto mínimo de `HAVING` para ver qué categorías superan el umbral.',
    controlLabel: 'Mínimo por categoría (HAVING)',
    controlMin: 0,
    controlMax: 300,
    controlStep: 50,
    controlDefault: 100,
    controlUnit: '$',
    threshold: 250,
    pseudoActionOk: 'Grupos resumidos y filtrados con HAVING',
    pseudoActionWarn: 'Ninguna categoría supera ese total',
    pseudoVarName: 'minimoGrupo',
    pythonCode: [
      'sql = """',
      '  SELECT ciudad, COUNT(*) AS pedidos, SUM(total) AS ventas',
      '  FROM pedidos',
      '  GROUP BY ciudad',
      '  HAVING SUM(total) >= ?',
      '"""',
    ],
    jsCode: [
      'const sql = `SELECT ciudad, COUNT(*) AS pedidos, AVG(total) AS ticket_medio',
      '  FROM pedidos GROUP BY ciudad HAVING SUM(total) >= $1;`;',
    ],
    javaCode: [
      '// WHERE filtra filas crudas · HAVING filtra el resultado de COUNT/SUM/AVG',
    ],
    csharpCode: [
      '// Toda columna en SELECT fuera de SUM/COUNT/AVG debe ir en GROUP BY',
    ],
    okOutput: (val) =>
      `> GROUP BY ciudad HAVING SUM(total) >= $${val} -> Madrid ($103), CDMX ($145) resumidas`,
    errorTitle: 'Usar `SUM(total) > 100` dentro de `WHERE`',
    errorDetail:
      '`WHERE` se ejecuta fila por fila antes de sumar, así que no puede evaluar funciones agregadas como `COUNT` o `SUM`.',
    errorFix: 'Mueve la condición agregada a `HAVING SUM(total) > 100` después de `GROUP BY`.',
    level1Prompt:
      'Nivel 1 (Completar): Cláusula SQL que filtra grupos después de aplicar `GROUP BY`.',
    level1Before: 'SELECT ciudad, SUM(total) FROM pedidos GROUP BY ciudad ',
    level1Placeholder: '??????',
    level1After: ' SUM(total) >= 100;',
    level1Accepted: ['having'],
    level1Hint: 'Palabra en inglés para "teniendo": HAVING.',
    level2Prompt:
      'Nivel 2 (Encontrar el bug): Esta consulta intenta filtrar categorías con más de 5 ventas usando `WHERE`.',
    level2Lines: [
      { num: 1, text: 'SELECT categoria, COUNT(*) FROM ventas' },
      { num: 2, text: 'WHERE COUNT(*) > 5 GROUP BY categoria;', isBug: true },
    ],
    level2BugLine: 2,
    level2CorrectLabel:
      'Colocar `GROUP BY categoria HAVING COUNT(*) > 5;` al final',
    level2WrongLabel: 'Cambiar `COUNT(*)` por `AVG(*)`',
    level2SuccessFeedback:
      '¡Exacto! Las condiciones sobre agregaciones (`COUNT`, `SUM`, `AVG`) siempre van en `HAVING`.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe una consulta que cuente (`COUNT(*)`) cuántos `productos` hay por cada `categoria` usando `GROUP BY`.',
    level3Hints: ['`SELECT categoria, COUNT(*) FROM productos GROUP BY categoria;`'],
    level3RequiredTokens: ['count', 'group by', 'categoria'],
    proTitle: 'Cuidado con `COUNT(*)` vs `COUNT(columna)`',
    proBody:
      '`COUNT(*)` cuenta todas las filas del grupo; `COUNT(telefono)` cuenta únicamente las filas donde `telefono` NO es `NULL`.',
    proExample: 'SELECT COUNT(*) AS total, COUNT(telefono) AS con_tel FROM clientes;',
  }),

  // Lección 8
  buildLessonUnit({
    id: 'm13-l8-inner-left-join',
    order: 8,
    title: 'Unir tablas: INNER JOIN y LEFT JOIN',
    shortSummary:
      'Combina datos repartidos en dos tablas relacionadas usando su clave foránea, eligiendo si conservar o no filas sin pareja.',
    durationMin: 13,
    analogyTitle: 'Cruzar la lista de clientes con la lista de pedidos por su número de credencial',
    everydayStory:
      'Tus usuarios viven en `usuarios` y sus compras en `pedidos`. Con `INNER JOIN` obtienes únicamente a los usuarios que SÍ tienen al menos un pedido (coincidencias en ambas tablas). Con `LEFT JOIN` conservas a TODOS los usuarios de la tabla izquierda, mostrando `NULL` en los campos de pedido para quienes aún no compran.',
    takeaway:
      'Usa `INNER JOIN` cuando necesitas parejas exactas; usa `LEFT JOIN` cuando quieres ver también registros sin actividad (por ejemplo, usuarios sin pedidos).',
    diagramCaption:
      'Alterna entre `INNER JOIN` y `LEFT JOIN` para ver si los usuarios sin compras aparecen en el resultado.',
    controlLabel: 'Usuarios en tabla izquierda',
    controlMin: 2,
    controlMax: 5,
    controlDefault: 5,
    controlUnit: 'usuarios',
    threshold: 5,
    thresholdDirection: 'atMost',
    toggleLabel: 'Usar LEFT JOIN (conservar usuarios sin pedidos)',
    toggleDefault: true,
    pseudoActionOk: 'LEFT JOIN: todos los usuarios + sus pedidos (o NULL)',
    pseudoActionWarn: 'INNER JOIN: solo usuarios con pedido coincidente',
    pseudoVarName: 'usuarios',
    pythonCode: [
      'sql = """',
      '  SELECT u.nombre, p.total',
      '  FROM usuarios u',
      '  LEFT JOIN pedidos p ON p.usuario_id = u.id',
      '"""',
    ],
    jsCode: [
      'const sql = `',
      '  SELECT u.nombre, p.id AS pedido_id, p.total',
      '  FROM usuarios u',
      '  INNER JOIN pedidos p ON p.usuario_id = u.id;`;',
    ],
    javaCode: [
      '// SELECT u.nombre, p.total FROM usuarios u JOIN pedidos p ON p.usuario_id = u.id;',
    ],
    csharpCode: [
      '// LEFT JOIN conserva todas las filas de la izquierda aunque no haya fila derecha',
    ],
    okOutput: (val, flag) =>
      flag
        ? `> LEFT JOIN sobre ${val} usuarios: muestra todos (${val} filas), con NULL donde no hay compra`
        : `> INNER JOIN sobre ${val} usuarios: devuelve solo los ${Math.max(1, val - 1)} usuarios con pedido registrado`,
    errorTitle: 'Hacer un `JOIN` sin cláusula `ON` (producto cartesiano)',
    errorDetail:
      'Olvidar `ON p.usuario_id = u.id` combina cada usuario con TODOS los pedidos de los demás (1,000 × 1,000 = 1,000,000 filas falsas).',
    errorFix:
      'Especifica siempre la condición exacta de cruce con `ON tabla_a.clave = tabla_b.id`.',
    level1Prompt:
      'Nivel 1 (Completar): Palabra clave que indica qué columnas se comparan para unir dos tablas en un `JOIN`.',
    level1Before: 'SELECT u.nombre, p.total FROM usuarios u INNER JOIN pedidos p ',
    level1Placeholder: '??',
    level1After: ' p.usuario_id = u.id;',
    level1Accepted: ['on'],
    level1Hint: 'Dos letras en inglés: ON.',
    level2Prompt:
      'Nivel 2 (Encontrar el bug): Queremos listar TODOS los clientes, incluso los que tienen 0 pedidos, pero desaparecen.',
    level2Lines: [
      { num: 1, text: 'SELECT u.nombre, COUNT(p.id) AS total_pedidos' },
      { num: 2, text: 'FROM usuarios u INNER JOIN pedidos p ON p.usuario_id = u.id', isBug: true },
      { num: 3, text: 'GROUP BY u.id;' },
    ],
    level2BugLine: 2,
    level2CorrectLabel:
      'Cambiar `INNER JOIN` por `LEFT JOIN` para conservar a los usuarios con 0 pedidos',
    level2WrongLabel: 'Quitar `ON p.usuario_id = u.id`',
    level2SuccessFeedback:
      '¡Perfecto! `LEFT JOIN` + `COUNT(p.id)` muestra `0` para clientes sin compras en vez de excluirlos.',
    level3Prompt:
      'Nivel 3 (Desde cero): Escribe un `INNER JOIN` entre `pedidos p` y `usuarios u` cruzando `p.usuario_id = u.id`.',
    level3Hints: [
      '`SELECT p.id, u.nombre FROM pedidos p INNER JOIN usuarios u ON p.usuario_id = u.id;`',
    ],
    level3RequiredTokens: ['join', 'on', 'usuario_id'],
    proTitle: 'Usa alias cortos y claros (`u`, `p`)',
    proBody:
      'Cuando ambas tablas tienen una columna `id`, escribir `u.id` y `p.id` elimina errores de "ambiguous column name" y hace la consulta mucho más legible.',
    proExample: 'SELECT u.nombre, p.total FROM usuarios u LEFT JOIN pedidos p ON p.usuario_id = u.id WHERE p.id IS NULL;',
    embeddedSimulator: {
      id: 'sql',
      preset: 'left-join',
      caption:
        'Alterna entre INNER JOIN y LEFT JOIN y observa cómo Diego Castro (cliente sin pedidos) aparece con valores NULL cuando usas LEFT JOIN.',
    },
    officialSources: [
      {
        label: 'PostgreSQL Documentation — Table Expressions & Joins',
        url: 'https://www.postgresql.org/docs/current/queries-table-expressions.html',
      },
      {
        label: 'SQLite Official Documentation — SELECT & Joins',
        url: 'https://www.sqlite.org/lang_select.html',
      },
    ],
  }),
];
