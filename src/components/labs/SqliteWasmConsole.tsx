import React, { useState } from 'react';
import { Database, Play, RotateCcw, Terminal } from 'lucide-react';
import {
  SqliteRunResult,
  resetSqliteWasmDb,
  runSqliteQuery,
} from '../../lib/sqliteWasmRunner';
import { SoundKind } from '../../lib/sound';

interface SqliteWasmConsoleProps {
  playSound?: (kind: SoundKind) => void;
}

const SAMPLE_QUERIES: Array<{ label: string; sql: string }> = [
  {
    label: 'JOIN + GROUP BY',
    sql: `SELECT c.nombre, c.ciudad, COUNT(p.id) AS total_pedidos, ROUND(SUM(p.total), 2) AS monto
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.estado = 'pagado'
GROUP BY c.id
ORDER BY monto DESC;`,
  },
  {
    label: 'Window Function (RANK)',
    sql: `SELECT c.nombre, p.producto, p.total,
       RANK() OVER (ORDER BY p.total DESC) AS ranking_monto
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
WHERE p.estado = 'pagado';`,
  },
  {
    label: 'CREATE + INSERT libre',
    sql: `CREATE TABLE IF NOT EXISTS cupones (
  codigo TEXT PRIMARY KEY,
  descuento_pct INTEGER NOT NULL
);
INSERT OR REPLACE INTO cupones VALUES ('KORA20', 20), ('BIENVENIDA', 10);
SELECT * FROM cupones;`,
  },
];

export const SqliteWasmConsole: React.FC<SqliteWasmConsoleProps> = ({ playSound }) => {
  const [sqlDraft, setSqlDraft] = useState<string>(SAMPLE_QUERIES[0].sql);
  const [result, setResult] = useState<SqliteRunResult | null>(null);
  const [running, setRunning] = useState(false);

  const handleRun = async () => {
    setRunning(true);
    const res = await runSqliteQuery(sqlDraft);
    setRunning(false);
    setResult(res);
    playSound?.(res.ok ? 'success' : 'error');
  };

  const handleReset = async () => {
    setRunning(true);
    await resetSqliteWasmDb();
    setRunning(false);
    setResult(null);
    playSound?.('click');
  };

  return (
    <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0D9488] dark:text-[#2DD4BF]">
            <Database className="w-4 h-4" />
            <span>Motor SQLite Real en el Navegador (sql.js WebAssembly)</span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            Consola SQL Libre (CREATE, INSERT, UPDATE, DELETE, CTEs y Window Functions)
          </h3>
          <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
            Ejecuta cualquier consulta SQL real sobre SQLite en memoria con las tablas <code className="font-mono">clientes</code> y <code className="font-mono">pedidos</code> precargadas.
          </p>
        </div>

        <button
          type="button"
          disabled={running}
          onClick={handleReset}
          className="btn-tactile-soft self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#475569] dark:text-[#CBD5E1]"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reiniciar BD SQLite
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {SAMPLE_QUERIES.map((q) => (
          <button
            key={q.label}
            type="button"
            onClick={() => {
              playSound?.('click');
              setSqlDraft(q.sql);
            }}
            className="px-3 py-1 rounded-full border border-[#BAE6FD] dark:border-[#233D63] bg-[#F0F9FF] dark:bg-[#10233E] text-xs font-bold text-[#0369A1] dark:text-[#7DD3FC]"
          >
            {q.label}
          </button>
        ))}
      </div>

      <textarea
        value={sqlDraft}
        onChange={(e) => setSqlDraft(e.target.value)}
        rows={5}
        spellCheck={false}
        aria-label="Editor SQL real SQLite"
        className="w-full rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 font-mono text-xs sm:text-[13px] leading-6 text-[#F1F5F9]"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={running}
          onClick={handleRun}
          className="btn-tactile-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold disabled:opacity-60"
        >
          <Play className="w-4 h-4" />
          {running ? 'Ejecutando SQLite WASM...' : 'Ejecutar en SQLite real'}
        </button>

        {result && (
          <span className="font-mono text-xs font-bold text-[#475569] dark:text-[#94A3B8] tabular-nums">
            {result.ok
              ? `OK · ${result.durationMs} ms · filas modificadas: ${result.rowsModified}`
              : `Error · ${result.durationMs} ms`}
          </span>
        )}
      </div>

      {result && !result.ok && result.error && (
        <div className="rounded-xl border border-[#F43F5E]/40 bg-[#FFF1F2] dark:bg-[#E11D48]/15 p-3.5 font-mono text-xs text-[#BE123C] dark:text-[#FDA4AF]">
          <Terminal className="w-3.5 h-3.5 inline mr-1.5" />
          {result.error}
        </div>
      )}

      {result && result.ok && result.tables.length > 0 && (
        <div className="space-y-3">
          {result.tables.map((tbl, tIdx) => (
            <div
              key={tIdx}
              className="overflow-x-auto rounded-xl border border-[#D6E4F5] dark:border-[#233252]"
            >
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead className="bg-[#F1F5F9] dark:bg-[#0F172A] text-[#0F172A] dark:text-[#38BDF8]">
                  <tr>
                    {tbl.columns.map((col) => (
                      <th key={col} className="px-3 py-2 font-extrabold border-b border-[#D6E4F5] dark:border-[#233252]">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B] bg-white dark:bg-[#111A2E]">
                  {tbl.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((val, cIdx) => (
                        <td key={cIdx} className="px-3 py-2 text-[#334155] dark:text-[#E2E8F0]">
                          {val === null ? (
                            <span className="text-[#D97706] font-bold">NULL</span>
                          ) : (
                            String(val)
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
