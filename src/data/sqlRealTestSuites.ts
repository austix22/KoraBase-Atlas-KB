import { SqlTestCaseSpec } from '../lib/sqliteWasmRunner';

export interface LessonRealSqlSuite {
  moduleCode: '1.3' | '2.3' | '4.1';
  description: string;
  schemaSummary: string;
  setupSql: string;
  starterCode: string;
  tests: SqlTestCaseSpec[];
}

/**
 * 15 real executable SQLite WASM test suites across:
 * - Module 1.3 (8/8 lessons): SQL básico, DDL, PK/FK, SELECT/WHERE, ORDER/LIMIT, CRUD, GROUP BY, JOINs
 * - Module 2.3 (3 lessons): DBA Índices, Transacciones ACID y Migraciones
 * - Module 4.1 (4 lessons): Limpieza de datos, Estadística SQL, CTEs + CASE, Funciones de Ventana
 */
export const SQL_REAL_TEST_SUITES: Record<string, LessonRealSqlSuite> = {
  // =========================================================================
  // MÓDULO 1.3 · BASES DE DATOS SQL BÁSICO (8 lecciones)
  // =========================================================================
  'm13-l1-por-que-bd-no-excel': {
    moduleCode: '1.3',
    description:
      'Consulta la tabla `productos(id, nombre, precio, stock)` y devuelve `nombre, precio` de los productos con `stock > 0`, ordenados por `id ASC`.',
    schemaSummary: 'productos(id, nombre, precio, stock)',
    setupSql: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, precio REAL NOT NULL, stock INTEGER NOT NULL);
      INSERT INTO productos VALUES (1, 'Teclado', 45.0, 8), (2, 'Mouse', 20.0, 0), (3, 'Monitor', 180.0, 3);
    `,
    starterCode: `-- Devuelve nombre y precio de productos con stock > 0 ordenados por id ASC
SELECT nombre, precio
FROM productos
`,
    tests: [
      {
        id: 't1',
        label: 'Devuelve solo productos con stock > 0 en orden por id',
        requiredPattern: '\\bSELECT\\b[\\s\\S]+\\bWHERE\\b',
        expectedRows: [
          ['Teclado', 45],
          ['Monitor', 180],
        ],
      },
    ],
  },

  'm13-l2-tablas-filas-columnas-tipos': {
    moduleCode: '1.3',
    description:
      'Crea la tabla `estudiantes(id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, edad INTEGER NOT NULL)` e inserta 2 filas: `(1, \'Ana\', 21)` y `(2, \'Luis\', 24)`.',
    schemaSummary: 'Crea tabla estudiantes(id, nombre, edad) + 2 INSERT',
    setupSql: `-- Base limpia lista para tu CREATE TABLE + INSERT`,
    starterCode: `-- 1) Crea la tabla estudiantes con tipos estrictos y NOT NULL
-- 2) Inserta (1, 'Ana', 21) y (2, 'Luis', 24)
CREATE TABLE estudiantes (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  edad INTEGER NOT NULL
);
`,
    tests: [
      {
        id: 't1',
        label: 'La tabla `estudiantes` existe con las 2 filas exactas',
        requiredPattern: '\\bCREATE\\s+TABLE\\b[\\s\\S]+\\bINSERT\\s+INTO\\b',
        verifySql: 'SELECT id, nombre, edad FROM estudiantes ORDER BY id ASC;',
        expectedRows: [
          [1, 'Ana', 21],
          [2, 'Luis', 24],
        ],
      },
    ],
  },

  'm13-l3-llaves-primarias-foraneas': {
    moduleCode: '1.3',
    description:
      'Ya existe `clientes(id, nombre)` con `(1, \'Sofía\')`. Crea la tabla `pedidos(id INTEGER PRIMARY KEY, cliente_id INTEGER NOT NULL, total REAL NOT NULL, FOREIGN KEY (cliente_id) REFERENCES clientes(id))` e inserta `(10, 1, 95.5)`.',
    schemaSummary: 'clientes(id, nombre) existente · crea pedidos con FOREIGN KEY',
    setupSql: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT NOT NULL);
      INSERT INTO clientes VALUES (1, 'Sofía');
    `,
    starterCode: `-- Crea pedidos con PRIMARY KEY y FOREIGN KEY hacia clientes(id), e inserta (10, 1, 95.5)
CREATE TABLE pedidos (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER NOT NULL,
  total REAL NOT NULL,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);
`,
    tests: [
      {
        id: 't1',
        label: 'Define FOREIGN KEY hacia clientes(id) e inserta el pedido válido (10, 1, 95.5)',
        requiredPattern: '\\bFOREIGN\\s+KEY\\b[\\s\\S]+\\bREFERENCES\\b',
        verifySql: 'SELECT id, cliente_id, total FROM pedidos;',
        expectedRows: [[10, 1, 95.5]],
      },
      {
        id: 't2',
        label: 'La metadata de SQLite confirma la llave foránea hacia `clientes`',
        verifySql: "SELECT \"table\" FROM pragma_foreign_key_list('pedidos');",
        expectedRows: [['clientes']],
      },
    ],
  },

  'm13-l4-select-from-where': {
    moduleCode: '1.3',
    description:
      'De `usuarios(id, nombre, pais, email)` devuelve `nombre, pais` de quienes viven en `\'MX\'` y tienen `email IS NOT NULL`, ordenados por `id ASC`.',
    schemaSummary: 'usuarios(id, nombre, pais, email)',
    setupSql: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, pais TEXT, email TEXT);
      INSERT INTO usuarios VALUES
        (1, 'Carla', 'MX', 'carla@demo.com'),
        (2, 'Pedro', 'MX', NULL),
        (3, 'Elena', 'CO', 'elena@demo.com'),
        (4, 'Diego', 'MX', 'diego@demo.com');
    `,
    starterCode: `-- Filtra pais = 'MX' y email IS NOT NULL (no uses = NULL)
SELECT nombre, pais
FROM usuarios
`,
    tests: [
      {
        id: 't1',
        label: 'Filtra correctamente país MX y descarta email NULL con IS NOT NULL',
        requiredPattern: '\\bIS\\s+NOT\\s+NULL\\b',
        expectedRows: [
          ['Carla', 'MX'],
          ['Diego', 'MX'],
        ],
      },
    ],
  },

  'm13-l5-order-limit-distinct': {
    moduleCode: '1.3',
    description:
      'De `cursos(id, titulo, rating)` devuelve `titulo, rating` de los 2 cursos con mayor `rating` (`ORDER BY rating DESC LIMIT 2`).',
    schemaSummary: 'cursos(id, titulo, rating)',
    setupSql: `
      CREATE TABLE cursos (id INTEGER PRIMARY KEY, titulo TEXT, rating REAL);
      INSERT INTO cursos VALUES
        (1, 'SQL Básico', 4.9),
        (2, 'Git', 4.5),
        (3, 'Docker', 4.8),
        (4, 'HTML', 4.3);
    `,
    starterCode: `-- Devuelve el Top 2 de cursos por rating descendente
SELECT titulo, rating
FROM cursos
`,
    tests: [
      {
        id: 't1',
        label: 'Devuelve exactamente el Top 2 ordenado por rating DESC',
        requiredPattern: '\\bORDER\\s+BY\\b[\\s\\S]+\\bDESC\\b[\\s\\S]+\\bLIMIT\\s+2\\b',
        expectedRows: [
          ['SQL Básico', 4.9],
          ['Docker', 4.8],
        ],
      },
    ],
  },

  'm13-l6-insert-update-delete': {
    moduleCode: '1.3',
    description:
      'En `cuentas(id, titular, saldo)` actualiza SOLO la cuenta `id = 2` sumando `50` a su saldo (`UPDATE ... SET saldo = saldo + 50 WHERE id = 2`) y elimina la cuenta inactiva `id = 3`.',
    schemaSummary: 'cuentas(id, titular, saldo) · (1,Ana,100), (2,Luis,200), (3,Inactiva,0)',
    setupSql: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, titular TEXT, saldo REAL);
      INSERT INTO cuentas VALUES (1, 'Ana', 100), (2, 'Luis', 200), (3, 'Inactiva', 0);
    `,
    starterCode: `-- Actualiza saldo de id = 2 (+50) y elimina id = 3 usando WHERE en ambas sentencias
UPDATE cuentas
SET saldo = saldo + 50
WHERE id = 2;
`,
    tests: [
      {
        id: 't1',
        label: 'Actualizó solo id = 2 (250) sin tocar id = 1 (100) y eliminó id = 3',
        requiredPattern: '\\bUPDATE\\b[\\s\\S]+\\bWHERE\\b[\\s\\S]+\\bDELETE\\b[\\s\\S]+\\bWHERE\\b',
        verifySql: 'SELECT id, titular, saldo FROM cuentas ORDER BY id ASC;',
        expectedRows: [
          [1, 'Ana', 100],
          [2, 'Luis', 250],
        ],
      },
    ],
  },

  'm13-l7-count-sum-avg-group-by': {
    moduleCode: '1.3',
    description:
      'De `ventas(id, categoria, monto)` devuelve `categoria, SUM(monto)` agrupado por `categoria`, mostrando solo categorías con suma `> 100` (`HAVING`), ordenadas por suma descendente.',
    schemaSummary: 'ventas(id, categoria, monto)',
    setupSql: `
      CREATE TABLE ventas (id INTEGER PRIMARY KEY, categoria TEXT, monto REAL);
      INSERT INTO ventas VALUES
        (1, 'Libros', 60),
        (2, 'Libros', 80),
        (3, 'Café', 40),
        (4, 'Hardware', 200),
        (5, 'Hardware', 50);
    `,
    starterCode: `-- Agrupa por categoria, suma monto y filtra grupos > 100 con HAVING
SELECT categoria, SUM(monto) AS total
FROM ventas
`,
    tests: [
      {
        id: 't1',
        label: 'Agrupa con GROUP BY y filtra con HAVING SUM(monto) > 100',
        requiredPattern: '\\bGROUP\\s+BY\\b[\\s\\S]+\\bHAVING\\b',
        expectedRows: [
          ['Hardware', 250],
          ['Libros', 140],
        ],
      },
    ],
  },

  'm13-l8-inner-left-join': {
    moduleCode: '1.3',
    description:
      'Une `clientes(id, nombre)` con `pedidos(id, cliente_id, total)` usando `INNER JOIN` para devolver `clientes.nombre, pedidos.total` ordenados por `pedidos.id ASC`.',
    schemaSummary: 'clientes(id, nombre) + pedidos(id, cliente_id, total)',
    setupSql: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER, total REAL);
      INSERT INTO clientes VALUES (1, 'Ana'), (2, 'Bruno'), (3, 'Celia');
      INSERT INTO pedidos VALUES (10, 1, 120), (11, 3, 75);
    `,
    starterCode: `-- Une clientes y pedidos por cliente_id ordenados por pedidos.id ASC
SELECT c.nombre, p.total
FROM clientes c
`,
    tests: [
      {
        id: 't1',
        label: 'Une correctamente ambas tablas con JOIN ... ON sin producto cartesiano',
        requiredPattern: '\\bJOIN\\b[\\s\\S]+\\bON\\b',
        expectedRows: [
          ['Ana', 120],
          ['Celia', 75],
        ],
      },
    ],
  },

  // =========================================================================
  // MÓDULO 2.3 · ADMINISTRACIÓN DE BASES DE DATOS / DBA (3 lecciones SQL)
  // =========================================================================
  'm23-l3-indices-rendimiento': {
    moduleCode: '2.3',
    description:
      'Crea un índice llamado `idx_pedidos_email` sobre `pedidos(customer_email)` para acelerar búsquedas por correo en producción.',
    schemaSummary: 'pedidos(id, customer_email, total, created_at)',
    setupSql: `
      CREATE TABLE pedidos (id INTEGER PRIMARY KEY, customer_email TEXT, total REAL, created_at TEXT);
      INSERT INTO pedidos VALUES (1, 'ana@demo.com', 90, '2026-01-10'), (2, 'luis@demo.com', 45, '2026-01-11');
    `,
    starterCode: `-- Crea el índice idx_pedidos_email en pedidos(customer_email)
CREATE INDEX idx_pedidos_email
`,
    tests: [
      {
        id: 't1',
        label: 'El índice `idx_pedidos_email` existe en `sqlite_master` sobre `pedidos`',
        requiredPattern: '\\bCREATE\\s+INDEX\\b',
        verifySql: "SELECT name, tbl_name FROM sqlite_master WHERE type = 'index' AND name = 'idx_pedidos_email';",
        expectedRows: [['idx_pedidos_email', 'pedidos']],
      },
      {
        id: 't2',
        label: 'El índice cubre la columna `customer_email`',
        verifySql: "SELECT name FROM pragma_index_info('idx_pedidos_email');",
        expectedRows: [['customer_email']],
      },
    ],
  },

  'm23-l4-transacciones-bloqueos': {
    moduleCode: '2.3',
    description:
      'Ejecuta una transferencia atómica de `$100` desde la cuenta `id = 1` hacia `id = 2` dentro de `BEGIN TRANSACTION; ... COMMIT;`.',
    schemaSummary: 'cuentas(id, saldo) · inicial: (1, 500), (2, 200)',
    setupSql: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, saldo REAL NOT NULL);
      INSERT INTO cuentas VALUES (1, 500), (2, 200);
    `,
    starterCode: `-- Transfiere 100 de cuenta 1 a cuenta 2 dentro de BEGIN TRANSACTION ... COMMIT
BEGIN TRANSACTION;
`,
    tests: [
      {
        id: 't1',
        label: 'Usa transacción explícita (BEGIN ... COMMIT) y deja saldos exactos (400 y 300)',
        requiredPattern: '\\bBEGIN\\b[\\s\\S]+\\bCOMMIT\\b',
        verifySql: 'SELECT id, saldo FROM cuentas ORDER BY id ASC;',
        expectedRows: [
          [1, 400],
          [2, 300],
        ],
      },
    ],
  },

  'm23-l5-mantenimiento-dba': {
    moduleCode: '2.3',
    description:
      'Aplica una migración segura sin perder datos: agrega la columna `activo INTEGER NOT NULL DEFAULT 1` a `usuarios` con `ALTER TABLE` y marca `activo = 0` solo para `id = 2`.',
    schemaSummary: 'usuarios(id, nombre) · inicial: (1, Ana), (2, Luis)',
    setupSql: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT NOT NULL);
      INSERT INTO usuarios VALUES (1, 'Ana'), (2, 'Luis');
    `,
    starterCode: `-- 1) ALTER TABLE usuarios ADD COLUMN activo INTEGER NOT NULL DEFAULT 1;
-- 2) UPDATE usuarios SET activo = 0 WHERE id = 2;
ALTER TABLE usuarios
`,
    tests: [
      {
        id: 't1',
        label: 'Agrega columna `activo` con DEFAULT 1 y actualiza solo id = 2 a 0',
        requiredPattern: '\\bALTER\\s+TABLE\\b[\\s\\S]+\\bADD\\s+COLUMN\\b',
        verifySql: 'SELECT id, nombre, activo FROM usuarios ORDER BY id ASC;',
        expectedRows: [
          [1, 'Ana', 1],
          [2, 'Luis', 0],
        ],
      },
    ],
  },

  // =========================================================================
  // MÓDULO 4.1 · CIENCIA DE DATOS Y SQL ANALÍTICO (4 lecciones SQL)
  // =========================================================================
  'm41-l1-limpieza-datos': {
    moduleCode: '4.1',
    description:
      'Limpia `leads(id, nombre, ciudad)`: devuelve `TRIM(nombre), COALESCE(ciudad, \'Sin dato\')` descartando filas donde `nombre IS NULL`, ordenadas por `id ASC`.',
    schemaSummary: 'leads(id, nombre, ciudad)',
    setupSql: `
      CREATE TABLE leads (id INTEGER PRIMARY KEY, nombre TEXT, ciudad TEXT);
      INSERT INTO leads VALUES
        (1, '  Ana  ', 'CDMX'),
        (2, 'Luis', NULL),
        (3, NULL, 'Lima');
    `,
    starterCode: `-- Limpia espacios con TRIM, reemplaza ciudad NULL con COALESCE y filtra nombre IS NOT NULL
SELECT TRIM(nombre) AS nombre_limpio, COALESCE(ciudad, 'Sin dato') AS ciudad_limpia
FROM leads
`,
    tests: [
      {
        id: 't1',
        label: 'Aplica TRIM + COALESCE y descarta filas con nombre NULL',
        requiredPattern: '\\bTRIM\\s*\\([\\s\\S]+\\bCOALESCE\\s*\\(',
        expectedRows: [
          ['Ana', 'CDMX'],
          ['Luis', 'Sin dato'],
        ],
      },
    ],
  },

  'm41-l2-estadistica-basica': {
    moduleCode: '4.1',
    description:
      'Sobre `tickets(id, minutos)` devuelve una sola fila con `COUNT(*), ROUND(AVG(minutos), 2), MIN(minutos), MAX(minutos)` excluyendo valores `<= 0`.',
    schemaSummary: 'tickets(id, minutos) · datos: 10, 20, 30, -5, 60',
    setupSql: `
      CREATE TABLE tickets (id INTEGER PRIMARY KEY, minutos REAL);
      INSERT INTO tickets VALUES (1, 10), (2, 20), (3, 30), (4, -5), (5, 60);
    `,
    starterCode: `-- Calcula COUNT, AVG redondeado a 2 decimales, MIN y MAX solo para minutos > 0
SELECT COUNT(*), ROUND(AVG(minutos), 2), MIN(minutos), MAX(minutos)
FROM tickets
`,
    tests: [
      {
        id: 't1',
        label: 'Excluye valores inválidos (<= 0) y calcula 4, 30.0, 10, 60',
        requiredPattern: '\\bAVG\\s*\\([\\s\\S]+\\bWHERE\\b',
        expectedRows: [[4, 30, 10, 60]],
      },
    ],
  },

  'm41-l3-sql-analitico-ctes': {
    moduleCode: '4.1',
    description:
      'Usa un CTE (`WITH totales AS (...)`) para sumar `monto` por `cliente` en `ordenes(id, cliente, monto)` y devuelve `cliente, total, segmento` usando `CASE WHEN total >= 200 THEN \'VIP\' ELSE \'Regular\' END`, ordenado por `total DESC`.',
    schemaSummary: 'ordenes(id, cliente, monto)',
    setupSql: `
      CREATE TABLE ordenes (id INTEGER PRIMARY KEY, cliente TEXT, monto REAL);
      INSERT INTO ordenes VALUES
        (1, 'Ana', 150),
        (2, 'Ana', 100),
        (3, 'Luis', 90),
        (4, 'Sofía', 220);
    `,
    starterCode: `-- Define el CTE 'totales' sumando monto por cliente y clasifica con CASE WHEN
WITH totales AS (
  SELECT cliente, SUM(monto) AS total
  FROM ordenes
  GROUP BY cliente
)
SELECT
  cliente,
  total
  -- Agrega aquí la columna segmento con CASE WHEN total >= 200 THEN 'VIP' ELSE 'Regular' END
FROM totales
ORDER BY total DESC;
`,
    tests: [
      {
        id: 't1',
        label: 'Usa CTE (WITH) + CASE WHEN y devuelve ranking de clientes exacto',
        requiredPattern: '\\bWITH\\b[\\s\\S]+\\bCASE\\b[\\s\\S]+\\bWHEN\\b',
        expectedRows: [
          ['Ana', 250, 'VIP'],
          ['Sofía', 220, 'VIP'],
          ['Luis', 90, 'Regular'],
        ],
      },
    ],
  },

  'm41-l4-funciones-ventana': {
    moduleCode: '4.1',
    description:
      'Sobre `ventas_cat(id, categoria, producto, total)` usa `ROW_NUMBER() OVER (PARTITION BY categoria ORDER BY total DESC)` para devolver `categoria, producto, total, pos` ordenado por `categoria ASC, pos ASC`.',
    schemaSummary: 'ventas_cat(id, categoria, producto, total)',
    setupSql: `
      CREATE TABLE ventas_cat (id INTEGER PRIMARY KEY, categoria TEXT, producto TEXT, total REAL);
      INSERT INTO ventas_cat VALUES
        (1, 'Audio', 'Audífonos', 120),
        (2, 'Audio', 'Bocina', 200),
        (3, 'Video', 'Webcam', 150),
        (4, 'Video', 'Monitor', 300);
    `,
    starterCode: `-- Completa la función de ventana ROW_NUMBER() OVER (PARTITION BY categoria ORDER BY total DESC)
SELECT
  categoria,
  producto,
  total
  -- Agrega aquí: , ROW_NUMBER() OVER (...) AS pos
FROM ventas_cat
ORDER BY categoria ASC, total DESC;
`,
    tests: [
      {
        id: 't1',
        label: 'Calcula ROW_NUMBER() por partición de categoría ordenado por total DESC',
        requiredPattern: '\\bROW_NUMBER\\s*\\(\\s*\\)\\s*OVER\\s*\\([\\s\\S]+\\bPARTITION\\s+BY\\b',
        expectedRows: [
          ['Audio', 'Bocina', 200, 1],
          ['Audio', 'Audífonos', 120, 2],
          ['Video', 'Monitor', 300, 1],
          ['Video', 'Webcam', 150, 2],
        ],
      },
    ],
  },
};
