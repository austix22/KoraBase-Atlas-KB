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

async function getSqliteDb(): Promise<SqlJsDatabase> {
  if (activeDb) return activeDb;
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
  const SQL = await sqlStaticPromise;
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
