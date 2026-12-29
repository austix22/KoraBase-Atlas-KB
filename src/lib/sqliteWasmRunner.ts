/**
 * On-demand real SQLite WebAssembly engine (sql.js).
 * Loaded ONLY when the student opens the "SQLite Real (WASM)" tab in SqlVisualLab.
 * Supports full SQL: CREATE TABLE, INSERT, UPDATE, DELETE, JOIN, GROUP BY, CTEs, Window Functions.
 */

export interface SqliteResultTable {
  columns: string[];
  rows: Array<Array<string | number | null>>;
}

export interface SqliteRunResult {
  ok: boolean;
  tables: SqliteResultTable[];
  rowsModified: number;
  error?: string;
  durationMs: number;
}

export interface SqlTestCaseSpec {
  id: string;
  label: string;
  /** Optional SQL query run AFTER user SQL to verify table/index/state changes */
  verifySql?: string;
  /** Expected rows returned by user SQL (or by verifySql if set) */
  expectedRows: Array<Array<string | number | null>>;
  /** When true, row order is ignored during comparison */
  ignoreRowOrder?: boolean;
  /** Optional regex source checked against comment-stripped SQL */
  requiredPattern?: string;
}

export interface SqlTestCaseResult {
  id: string;
  label: string;
  passed: boolean;
  expectedDisplay: string;
  actualDisplay: string;
  error?: string;
}

export interface SqlSuiteRunResult {
  ok: boolean;
  previewTable?: SqliteResultTable;
  errorTitle?: string;
  errorMessage?: string;
  testResults?: SqlTestCaseResult[];
  durationMs: number;
}

interface SqlJsDatabase {
  run: (sql: string) => void;
  exec: (sql: string) => Array<{ columns: string[]; values: Array<Array<string | number | null>> }>;
  getRowsModified: () => number;
  close: () => void;
}

interface SqlJsStatic {
  Database: new () => SqlJsDatabase;
}

declare global {
  interface Window {
    initSqlJs?: (config?: { locateFile?: (file: string) => string }) => Promise<SqlJsStatic>;
  }
}

const SQLJS_CDN = 'https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist/';
let sqlStaticPromise: Promise<SqlJsStatic> | null = null;
let activeDb: SqlJsDatabase | null = null;

const SEED_SQL = `
CREATE TABLE clientes (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  ciudad TEXT NOT NULL,
  plan TEXT NOT NULL
);

CREATE TABLE pedidos (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER NOT NULL,
  producto TEXT NOT NULL,
  total REAL NOT NULL,
  estado TEXT NOT NULL,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

INSERT INTO clientes (id, nombre, ciudad, plan) VALUES
  (1, 'Ana Torres', 'CDMX', 'Pro'),
  (2, 'Luis Vega', 'Bogotá', 'Básico'),
  (3, 'Sofía Ruiz', 'Madrid', 'Empresa'),
  (4, 'Diego Lara', 'Lima', 'Pro'),
  (5, 'Valeria Soto', 'Santiago', 'Básico'),
  (6, 'Mateo Cruz', 'CDMX', 'Empresa');

INSERT INTO pedidos (id, cliente_id, producto, total, estado) VALUES
  (101, 1, 'Suscripción Pro', 120.0, 'pagado'),
  (102, 1, 'Soporte Extra', 45.0, 'pagado'),
  (103, 2, 'Plan Básico', 35.0, 'pendiente'),
  (104, 3, 'Licencia Empresa', 480.0, 'pagado'),
  (105, 4, 'Suscripción Pro', 120.0, 'cancelado'),
  (106, 3, 'Auditoría Cloud', 220.0, 'pagado'),
  (107, 6, 'Licencia Empresa', 480.0, 'pagado'),
  (108, 2, 'Add-on Analítica', 60.0, 'pagado');
`;

function loadSqlJsScript(): Promise<void> {
  const src = `${SQLJS_CDN}sql-wasm.js`;
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (window.initSqlJs) {
        resolve();
      } else {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('No se pudo cargar sql.js')), { once: true });
      }
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error('No se pudo descargar el motor SQLite WASM (requiere internet la 1.ª vez).'));
    document.head.appendChild(script);
  });
}

export function isSqliteLoaded(): boolean {
  return sqlStaticPromise !== null;
}

async function getSqlStatic(): Promise<SqlJsStatic> {
  if (!sqlStaticPromise) {
    sqlStaticPromise = (async () => {
      await loadSqlJsScript();
      if (!window.initSqlJs) {
        throw new Error('initSqlJs no está disponible en este navegador.');
      }
      return window.initSqlJs({
        locateFile: (file: string) => `${SQLJS_CDN}${file}`,
      });
    })().catch((err) => {
      sqlStaticPromise = null;
      throw err;
    });
  }
  return sqlStaticPromise;
}

async function getSqliteDb(): Promise<SqlJsDatabase> {
  if (activeDb) return activeDb;
  const SQL = await getSqlStatic();
  const db = new SQL.Database();
  db.run(SEED_SQL);
  activeDb = db;
  return db;
}

export async function resetSqliteWasmDb(): Promise<void> {
  if (activeDb) {
    activeDb.close();
    activeDb = null;
  }
  await getSqliteDb();
}

export async function runSqliteQuery(sql: string): Promise<SqliteRunResult> {
  const start = performance.now();
  try {
    const db = await getSqliteDb();
    const rawResults = db.exec(sql);
    const rowsModified = db.getRowsModified();
    return {
      ok: true,
      tables: rawResults.map((r) => ({
        columns: r.columns,
        rows: r.values,
      })),
      rowsModified,
      durationMs: Math.round(performance.now() - start),
    };
  } catch (err) {
    return {
      ok: false,
      tables: [],
      rowsModified: 0,
      error: err instanceof Error ? err.message : String(err),
      durationMs: Math.round(performance.now() - start),
    };
  }
}

function stripSqlComments(sql: string): string {
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/--[^\n]*/g, ' ')
    .trim();
}

function normalizeCell(val: string | number | null): string | number | null {
  if (val === null || val === undefined) return null;
  if (typeof val === 'number') return Math.round(val * 10000) / 10000;
  return String(val).trim();
}

function rowsEqual(
  actual: Array<Array<string | number | null>>,
  expected: Array<Array<string | number | null>>,
  ignoreRowOrder = false
): boolean {
  if (actual.length !== expected.length) return false;
  const normA = actual.map((r) => r.map(normalizeCell));
  const normE = expected.map((r) => r.map(normalizeCell));

  const rowMatch = (a: Array<string | number | null>, e: Array<string | number | null>) => {
    if (a.length !== e.length) return false;
    for (let i = 0; i < e.length; i += 1) {
      const av = a[i];
      const ev = e[i];
      if (typeof av === 'number' && typeof ev === 'number') {
        if (Math.abs(av - ev) > 1e-3) return false;
      } else if (av !== ev) {
        return false;
      }
    }
    return true;
  };

  if (!ignoreRowOrder) {
    return normA.every((row, idx) => rowMatch(row, normE[idx]));
  }

  const used = new Set<number>();
  for (const eRow of normE) {
    let found = false;
    for (let i = 0; i < normA.length; i += 1) {
      if (!used.has(i) && rowMatch(normA[i], eRow)) {
        used.add(i);
        found = true;
        break;
      }
    }
    if (!found) return false;
  }
  return true;
}

function formatRowsPreview(rows: Array<Array<string | number | null>>): string {
  if (rows.length === 0) return '0 filas []';
  const sample = rows.slice(0, 4).map((r) => `[${r.map((c) => (c === null ? 'NULL' : JSON.stringify(c))).join(', ')}]`);
  return `${rows.length} fila(s): ${sample.join(' · ')}${rows.length > 4 ? ' ...' : ''}`;
}

/**
 * Executes a student's SQL against a clean in-memory SQLite WASM database seeded with `setupSql`
 * and validates all test cases (SELECT rows or post-mutation verifySql).
 */
export async function runSqliteTestSuite(
  setupSql: string,
  userSql: string,
  tests: SqlTestCaseSpec[]
): Promise<SqlSuiteRunResult> {
  const start = performance.now();
  const stripped = stripSqlComments(userSql);
  if (!stripped) {
    return {
      ok: false,
      errorTitle: 'Consulta SQL vacía',
      errorMessage:
        'Tu editor está vacío o solo contiene comentarios (--). Escribe una sentencia SQL real para ejecutarla en SQLite.',
      durationMs: Math.round(performance.now() - start),
    };
  }

  let db: SqlJsDatabase | null = null;
  try {
    const SQL = await getSqlStatic();
    db = new SQL.Database();
    db.run('PRAGMA foreign_keys = ON;');
    db.run(setupSql);

    let userTables: SqliteResultTable[] = [];
    try {
      const raw = db.exec(userSql);
      userTables = raw.map((r) => ({ columns: r.columns, rows: r.values }));
    } catch (sqlErr) {
      return {
        ok: false,
        errorTitle: 'Error de sintaxis o ejecución en SQLite',
        errorMessage: sqlErr instanceof Error ? sqlErr.message : String(sqlErr),
        durationMs: Math.round(performance.now() - start),
      };
    }

    const lastUserTable = userTables[userTables.length - 1];
    const testResults: SqlTestCaseResult[] = [];
    let allPassed = true;

    for (const tc of tests) {
      if (tc.requiredPattern) {
        const re = new RegExp(tc.requiredPattern, 'i');
        if (!re.test(stripped)) {
          allPassed = false;
          testResults.push({
            id: tc.id,
            label: tc.label,
            passed: false,
            expectedDisplay: `Usar cláusula esperada (${tc.requiredPattern})`,
            actualDisplay: 'No encontrada fuera de comentarios',
            error: 'La consulta no incluye la cláusula SQL requerida por la lección.',
          });
          continue;
        }
      }

      try {
        let actualRows: Array<Array<string | number | null>> = [];
        if (tc.verifySql) {
          const vRes = db.exec(tc.verifySql);
          actualRows = vRes[vRes.length - 1]?.values ?? [];
        } else {
          if (!lastUserTable) {
            allPassed = false;
            testResults.push({
              id: tc.id,
              label: tc.label,
              passed: false,
              expectedDisplay: formatRowsPreview(tc.expectedRows),
              actualDisplay: 'Sin resultados (ningún SELECT ejecutado)',
            });
            continue;
          }
          actualRows = lastUserTable.rows;
        }

        const passed = rowsEqual(actualRows, tc.expectedRows, tc.ignoreRowOrder);
        if (!passed) allPassed = false;
        testResults.push({
          id: tc.id,
          label: tc.label,
          passed,
          expectedDisplay: formatRowsPreview(tc.expectedRows),
          actualDisplay: formatRowsPreview(actualRows),
        });
      } catch (verifyErr) {
        allPassed = false;
        testResults.push({
          id: tc.id,
          label: tc.label,
          passed: false,
          expectedDisplay: formatRowsPreview(tc.expectedRows),
          actualDisplay: 'Error al verificar',
          error: verifyErr instanceof Error ? verifyErr.message : String(verifyErr),
        });
      }
    }

    return {
      ok: allPassed && testResults.length > 0,
      previewTable: lastUserTable,
      testResults,
      durationMs: Math.round(performance.now() - start),
    };
  } catch (err) {
    return {
      ok: false,
      errorTitle: 'Motor SQLite WASM no disponible',
      errorMessage: err instanceof Error ? err.message : String(err),
      durationMs: Math.round(performance.now() - start),
    };
  } finally {
    if (db) {
      try {
        db.close();
      } catch {
        // ignore close error
      }
    }
  }
}
