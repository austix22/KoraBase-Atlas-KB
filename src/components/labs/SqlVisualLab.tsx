import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  KeyRound,
  Lightbulb,
  Link2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Trophy,
} from 'lucide-react';
import { LabCommonProps } from './labTypes';
import { SqliteWasmConsole } from './SqliteWasmConsole';
import {
  CLIENTES_COLUMNS,
  CLIENTES_DATA,
  PEDIDOS_COLUMNS,
  PEDIDOS_DATA,
  SQL_BUILDER_PRESETS,
  SQL_MISSIONS,
  SQL_MISSIONS_STORAGE_KEY,
  SqlExecutionPlan,
  SqlJoinType,
  SqlOperator,
  SqlPresetId,
  SqlTableName,
  SqlVisualBuilderState,
  SqlWhereCondition,
  buildSqlFromBuilderState,
  getAvailableColumnsForState,
  parseAndExecuteSql,
  resolveSqlPresetId,
} from '../../data/sqlVisualEngine';

export interface SqlVisualLabProps extends Partial<LabCommonProps> {
  embedded?: boolean;
  initialPreset?: string;
  caption?: string;
  onOpenFullSimulator?: () => void;
}

type EditorMode = 'builder' | 'console';
type PipelineStage = 1 | 2 | 3 | 4 | 5;

const PIPELINE_STEPS: Array<{
  stage: PipelineStage;
  clause: string;
  title: string;
}> = [
  { stage: 1, clause: 'FROM', title: '1. FROM' },
  { stage: 2, clause: 'JOIN', title: '2. JOIN' },
  { stage: 3, clause: 'WHERE', title: '3. WHERE' },
  { stage: 4, clause: 'SELECT', title: '4. SELECT' },
  { stage: 5, clause: 'ORDER BY', title: '5. ORDER BY' },
];

const OPERATORS: SqlOperator[] = [
  '=',
  '!=',
  '>',
  '>=',
  '<',
  '<=',
  'IS NULL',
  'IS NOT NULL',
];

const QUICK_VALUES_BY_COLUMN: Record<string, string[]> = {
  'clientes.ciudad': ['Bogotá', 'CDMX', 'Lima', 'Madrid', 'Santiago'],
  'clientes.plan': ['Pro', 'Básico', 'Empresa'],
  'pedidos.estado': ['pagado', 'pendiente', 'cancelado'],
  'pedidos.total': ['50', '100', '150', '40'],
};

/** Paired PK/FK highlight palette (sky/blue/teal/amber/emerald/cyan — zero lilac/purple) */
function getClientPairBadgeClass(clienteId: number | null): string {
  switch (clienteId) {
    case 1:
      return 'bg-[#E0F2FE] dark:bg-[#0EA5E9]/25 text-[#0369A1] dark:text-[#7DD3FC] border-[#7DD3FC] dark:border-[#0EA5E9]/50';
    case 2:
      return 'bg-[#CCFBF1] dark:bg-[#0D9488]/25 text-[#0F766E] dark:text-[#5EEAD4] border-[#5EEAD4] dark:border-[#0D9488]/50';
    case 3:
      return 'bg-[#DBEAFE] dark:bg-[#2563EB]/25 text-[#1D4ED8] dark:text-[#93C5FD] border-[#93C5FD] dark:border-[#2563EB]/50';
    case 4:
      return 'bg-[#FEF3C7] dark:bg-[#D97706]/25 text-[#B45309] dark:text-[#FCD34D] border-[#FCD34D] dark:border-[#D97706]/50';
    case 5:
      return 'bg-[#ECFDF5] dark:bg-[#10B981]/25 text-[#047857] dark:text-[#6EE7B7] border-[#6EE7B7] dark:border-[#10B981]/50';
    case 6:
      return 'bg-[#E2E8F0] dark:bg-[#334155]/60 text-[#334155] dark:text-[#E2E8F0] border-[#94A3B8] dark:border-[#475569]';
    default:
      return 'bg-[#F1F5F9] dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] border-[#CBD5E1] dark:border-[#334155]';
  }
}

function loadCompletedMissions(): Set<string> {
  try {
    const raw = localStorage.getItem(SQL_MISSIONS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((id): id is string => typeof id === 'string'));
    }
  } catch {
    // ignore malformed storage
  }
  return new Set();
}

function formatCellValue(colQualified: string, value: string | number | null): React.ReactNode {
  if (value === null || value === undefined) {
    return (
      <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-[#FEF3C7] dark:bg-[#D97706]/20 border border-[#FDE68A] dark:border-[#D97706]/40 font-mono text-[11px] font-extrabold text-[#B45309] dark:text-[#FCD34D]">
        NULL
      </span>
    );
  }
  if (colQualified === 'pedidos.total') {
    return <span className="font-mono font-bold tabular-nums">${value}</span>;
  }
  if (colQualified === 'pedidos.estado') {
    const tone =
      value === 'pagado'
        ? 'bg-[#ECFDF5] dark:bg-[#10B981]/18 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/35'
        : value === 'pendiente'
          ? 'bg-[#FEF3C7] dark:bg-[#F59E0B]/18 text-[#B45309] dark:text-[#FCD34D] border-[#FDE68A] dark:border-[#F59E0B]/35'
          : 'bg-[#FFF1F2] dark:bg-[#E11D48]/18 text-[#BE123C] dark:text-[#FDA4AF] border-[#FECDD3] dark:border-[#E11D48]/35';
    return (
      <span className={`inline-flex px-2 py-0.5 rounded-full border text-[11px] font-bold ${tone}`}>
        {value}
      </span>
    );
  }
  return <span>{String(value)}</span>;
}

export const SqlVisualLab: React.FC<SqlVisualLabProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
  embedded = false,
  initialPreset,
  caption,
  onOpenFullSimulator,
}) => {
  const [presetKey, setPresetKey] = useState<SqlPresetId>(() =>
    resolveSqlPresetId(initialPreset)
  );
  const [builder, setBuilder] = useState<SqlVisualBuilderState>(
    () => SQL_BUILDER_PRESETS[resolveSqlPresetId(initialPreset)].state
  );
  const [mode, setMode] = useState<EditorMode>('builder');
  const [consoleDraft, setConsoleDraft] = useState<string>(() =>
    buildSqlFromBuilderState(SQL_BUILDER_PRESETS[resolveSqlPresetId(initialPreset)].state)
  );
  const [consoleExecutedSql, setConsoleExecutedSql] = useState<string>(() =>
    buildSqlFromBuilderState(SQL_BUILDER_PRESETS[resolveSqlPresetId(initialPreset)].state)
  );

  // Step-by-step SQL real execution order animation
  const [pipelineStage, setPipelineStage] = useState<PipelineStage | null>(null);
  const [isPipelinePlaying, setIsPipelinePlaying] = useState<boolean>(false);

  // Missions state (persisted in localStorage)
  const [completedMissions, setCompletedMissions] = useState<Set<string>>(() =>
    loadCompletedMissions()
  );
  const [openHintMissionId, setOpenHintMissionId] = useState<string | null>(null);
  const [justSolvedTitle, setJustSolvedTitle] = useState<string | null>(null);

  // Sync when embedded lesson preset changes
  useEffect(() => {
    if (initialPreset) {
      const nextPreset = resolveSqlPresetId(initialPreset);
      const nextState = SQL_BUILDER_PRESETS[nextPreset].state;
      const nextSql = buildSqlFromBuilderState(nextState);
      setPresetKey(nextPreset);
      setBuilder(nextState);
      setConsoleDraft(nextSql);
      setConsoleExecutedSql(nextSql);
      setMode('builder');
      setPipelineStage(null);
      setIsPipelinePlaying(false);
    }
  }, [initialPreset]);

  const builderSql = useMemo(() => buildSqlFromBuilderState(builder), [builder]);
  const activeSql = mode === 'builder' ? builderSql : consoleExecutedSql;

  const execution = useMemo(() => parseAndExecuteSql(activeSql), [activeSql]);
  const plan: SqlExecutionPlan | null = execution.ok ? execution.plan : null;

  const availableColumns = useMemo(
    () => getAvailableColumnsForState(builder.fromTable, builder.joinType),
    [builder.fromTable, builder.joinType]
  );

  // Auto-verify the 5 missions whenever a valid SQL plan updates
  useEffect(() => {
    if (!plan) return;
    let newlySolved: string | null = null;
    setCompletedMissions((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const mission of SQL_MISSIONS) {
        if (!next.has(mission.id) && mission.verify(plan)) {
          next.add(mission.id);
          changed = true;
          newlySolved = mission.title;
        }
      }
      if (!changed) return prev;
      try {
        localStorage.setItem(
          SQL_MISSIONS_STORAGE_KEY,
          JSON.stringify(Array.from(next))
        );
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
    if (newlySolved) {
      setJustSolvedTitle(newlySolved);
      playSound?.('success');
      onMarkTried?.('sql');
    }
  }, [plan, playSound, onMarkTried]);

  // Clear celebration toast after 4s
  useEffect(() => {
    if (!justSolvedTitle) return;
    const t = window.setTimeout(() => setJustSolvedTitle(null), 4000);
    return () => window.clearTimeout(t);
  }, [justSolvedTitle]);

  // Pipeline autoplay interval
  useEffect(() => {
    if (!isPipelinePlaying || pipelineStage === null) return;
    const timer = window.setInterval(() => {
      setPipelineStage((prev) => {
        if (prev === null || prev >= 5) {
          setIsPipelinePlaying(false);
          return prev;
        }
        return (prev + 1) as PipelineStage;
      });
    }, 1700);
    return () => window.clearInterval(timer);
  }, [isPipelinePlaying, pipelineStage]);

  const markUsed = () => {
    onMarkTried?.('sql');
  };

  const applyPreset = (id: SqlPresetId) => {
    markUsed();
    playSound?.('click');
    const nextState = SQL_BUILDER_PRESETS[id].state;
    const nextSql = buildSqlFromBuilderState(nextState);
    setPresetKey(id);
    setBuilder(nextState);
    setConsoleDraft(nextSql);
    setConsoleExecutedSql(nextSql);
    setMode('builder');
    setIsPipelinePlaying(false);
  };

  const updateBuilder = (
    updater: (prev: SqlVisualBuilderState) => SqlVisualBuilderState
  ) => {
    markUsed();
    setBuilder((prev) => {
      const next = updater(prev);
      const nextAvailable = new Set(
        getAvailableColumnsForState(next.fromTable, next.joinType).map(
          (c) => c.qualified
        )
      );
      const filteredCols = next.selectedColumns.filter((c) => nextAvailable.has(c));
      const defaultCol =
        getAvailableColumnsForState(next.fromTable, next.joinType)[0]?.qualified ??
        'clientes.id';
      return {
        ...next,
        selectedColumns: filteredCols,
        filter1: nextAvailable.has(next.filter1.column)
          ? next.filter1
          : { column: defaultCol, operator: '=', value: '' },
        filter2: nextAvailable.has(next.filter2.column)
          ? next.filter2
          : { column: defaultCol, operator: '>', value: '' },
        orderByCol:
          next.orderByCol && nextAvailable.has(next.orderByCol)
            ? next.orderByCol
            : '',
      };
    });
  };

  const handleToggleColumn = (qualified: string) => {
    playSound?.('click');
    updateBuilder((prev) => {
      const exists = prev.selectedColumns.includes(qualified);
      if (exists) {
        return {
          ...prev,
          selectedColumns: prev.selectedColumns.filter((c) => c !== qualified),
        };
      }
      return {
        ...prev,
        selectedColumns: [...prev.selectedColumns, qualified],
      };
    });
  };

  const handleSelectFromTable = (table: SqlTableName) => {
    playSound?.('toggle');
    updateBuilder((prev) => {
      const nextJoin: SqlJoinType = prev.joinType;
      const defaultCols =
        nextJoin !== 'NONE'
          ? ['clientes.nombre', 'pedidos.producto', 'pedidos.total', 'pedidos.estado']
          : table === 'clientes'
            ? ['clientes.id', 'clientes.nombre', 'clientes.ciudad', 'clientes.plan']
            : ['pedidos.id', 'pedidos.cliente_id', 'pedidos.producto', 'pedidos.total', 'pedidos.estado'];
      return {
        ...prev,
        fromTable: table,
        selectedColumns: defaultCols,
      };
    });
  };

  const handleSelectJoin = (joinType: SqlJoinType) => {
    playSound?.('toggle');
    updateBuilder((prev) => {
      const nextFrom: SqlTableName =
        joinType !== 'NONE' ? 'clientes' : prev.fromTable;
      const nextCols =
        joinType === 'NONE'
          ? nextFrom === 'clientes'
            ? ['clientes.id', 'clientes.nombre', 'clientes.ciudad', 'clientes.plan']
            : ['pedidos.id', 'pedidos.cliente_id', 'pedidos.producto', 'pedidos.total', 'pedidos.estado']
          : joinType === 'LEFT'
            ? ['clientes.id', 'clientes.nombre', 'pedidos.producto', 'pedidos.total']
            : ['clientes.nombre', 'pedidos.producto', 'pedidos.total', 'pedidos.estado'];
      return {
        ...prev,
        fromTable: nextFrom,
        joinType,
        selectedColumns: nextCols,
        filter1Enabled: joinType === 'LEFT' ? false : prev.filter1Enabled,
        filter2Enabled: joinType === 'LEFT' ? false : prev.filter2Enabled,
      };
    });
  };

  const handleSwitchMode = (nextMode: EditorMode) => {
    playSound?.('toggle');
    if (nextMode === 'console') {
      setConsoleDraft(builderSql);
      setConsoleExecutedSql(builderSql);
    }
    setMode(nextMode);
  };

  const handleRunConsole = () => {
    markUsed();
    setConsoleExecutedSql(consoleDraft);
    const check = parseAndExecuteSql(consoleDraft);
    playSound?.(check.ok ? 'success' : 'error');
  };

  const handleStartPipelineAnimation = () => {
    if (!plan) return;
    markUsed();
    playSound?.('step');
    setPipelineStage(1);
    setIsPipelinePlaying(true);
  };

  const handleLoadMissionExample = (sql: string) => {
    markUsed();
    playSound?.('step');
    setMode('console');
    setConsoleDraft(sql);
    setConsoleExecutedSql(sql);
    setPipelineStage(1);
    setIsPipelinePlaying(false);
  };

  const getStageExplanation = (stage: PipelineStage, p: SqlExecutionPlan): string => {
    if (stage === 1) {
      return `1. FROM: La base de datos carga las ${p.fromRows.length} filas completas de la tabla origen "${p.parsed.fromTable}".`;
    }
    if (stage === 2) {
      if (p.parsed.joinType === 'NONE') {
        return `2. JOIN: Esta consulta no combina otra tabla, así que conserva las ${p.joinedRows.length} filas de "${p.parsed.fromTable}".`;
      }
      if (p.parsed.joinType === 'LEFT') {
        const nullCount = p.joinedRows.filter((r) => r.isLeftJoinNull).length;
        return `2. LEFT JOIN: Empareja clientes.id (PK) con pedidos.cliente_id (FK) y conserva ${nullCount} fila(s) sin pedidos rellenando sus columnas derechas con NULL.`;
      }
      return `2. INNER JOIN: Conecta solo las filas donde clientes.id (PK) coincide exactamente con pedidos.cliente_id (FK) (${p.joinedRows.length} pares). Los clientes sin pedidos quedan fuera.`;
    }
    if (stage === 3) {
      const discarded = p.whereRows.filter((r) => !r.passed).length;
      if (p.parsed.whereConditions.length === 0) {
        return `3. WHERE: No hay filtros activos, por lo que pasan las ${p.survivingRows.length} filas intactas.`;
      }
      return `3. WHERE: Evalúa cada fila una por una. Pasan ${p.survivingRows.length} fila(s) y se descartan (tachan) ${discarded} fila(s) que no cumplen la condición.`;
    }
    if (stage === 4) {
      return `4. SELECT: Recorta el ancho de la tabla proyectando únicamente las ${p.selectedColumns.length} columna(s) pedidas y ocultando el resto.`;
    }
    const orderDesc = p.parsed.orderBy
      ? `ordena por ${p.parsed.orderBy.column} (${p.parsed.orderBy.direction})`
      : 'mantiene el orden natural';
    const limitDesc =
      p.parsed.limit !== null
        ? ` y recorta el resultado con LIMIT ${p.parsed.limit}${
            p.limitCutCount > 0 ? ` (${p.limitCutCount} fila(s) cortadas)` : ''
          }`
        : '';
    return `5. ORDER BY${p.parsed.limit !== null ? ' + LIMIT' : ''}: Finalmente ${orderDesc}${limitDesc}, entregando ${p.finalRows.length} fila(s).`;
  };

  const isFromHighlightClientes =
    pipelineStage === 1 && plan?.parsed.fromTable === 'clientes';
  const isFromHighlightPedidos =
    pipelineStage === 1 && plan?.parsed.fromTable === 'pedidos';
  const isJoinStageActive = pipelineStage === 2 && plan?.parsed.joinType !== 'NONE';

  return (
    <div className="space-y-5">
      {/* TablePlus / Emerald DB Studio Header */}
      <div className="rounded-2xl border-l-4 border-l-[#0D9488] bg-[#F0FDFA]/80 dark:bg-[#0D9488]/10 px-5 py-4 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F766E] dark:text-[#5EEAD4]">
              <Database className="w-4 h-4" />
              <span>
                {embedded
                  ? 'Cliente SQL Interactivo · Módulo 1.3'
                  : 'SQL Studio · Motor SQLite 100% offline'}
              </span>
            </div>
            <h2
              className={`${
                embedded ? 'text-lg sm:text-xl' : 'text-2xl sm:text-[26px]'
              } font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-tight`}
            >
              Laboratorio SQL Visual
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1] max-w-3xl">
              {caption ??
                'Arma consultas con controles visuales o escríbelas en la Consola SQL, y anima el orden real en que la base de datos procesa FROM → JOIN → WHERE → SELECT → ORDER BY.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0F172A] font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
              <Trophy className="w-3.5 h-3.5 text-[#0D9488] dark:text-[#2DD4BF]" />
              {completedMissions.size}/{SQL_MISSIONS.length} misiones
            </span>
            {embedded && onOpenFullSimulator && (
              <button
                type="button"
                onClick={() => {
                  playSound?.('step');
                  onOpenFullSimulator();
                }}
                className="btn-tactile-soft inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#BAE6FD] dark:border-[#24426D] bg-[#F0F9FF] dark:bg-[#132544] text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] whitespace-nowrap"
              >
                Abrir en Simuladores
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {!embedded && onOpenModule && (
              <button
                type="button"
                onClick={() => {
                  playSound?.('click');
                  onOpenModule('etapa-1-bases-datos-sql', undefined, 1);
                }}
                className="text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
              >
                Ver Módulo 1.3 SQL →
              </button>
            )}
          </div>
        </div>

        {/* Newly solved mission celebration strip */}
        <AnimatePresence>
          {justSolvedTitle && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="rounded-xl border border-[#A7F3D0] dark:border-[#10B981]/40 bg-[#ECFDF5] dark:bg-[#10B981]/15 px-3.5 py-2.5 flex items-center gap-2.5 text-xs sm:text-sm font-extrabold text-[#047857] dark:text-[#6EE7B7]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>¡Misión completada: {justSolvedTitle}! Guardada en tu navegador.</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 1. In-Memory Tables Schema Panel (clientes 6 rows + pedidos 8 rows with PK/FK badges) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Table: clientes */}
        <div
          className={`surface-tactile rounded-2xl overflow-hidden transition-all ${
            isFromHighlightClientes || isJoinStageActive
              ? 'ring-2 ring-[#0EA5E9] shadow-[0_0_0_4px_rgba(14,165,233,0.14)]'
              : ''
          }`}
        >
          <div className="px-4 py-3 border-b border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#141E36] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                clientes
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#0F172A] border border-[#D6E4F5] dark:border-[#263659] font-mono text-[11px] font-bold text-[#475569] dark:text-[#CBD5E1]">
                {CLIENTES_DATA.length} filas
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {isFromHighlightClientes && (
                <span className="px-2 py-0.5 rounded-full bg-[#0284C7] text-white text-[10px] font-extrabold">
                  1. FROM origen
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 border border-[#BAE6FD] dark:border-[#0EA5E9]/40 font-mono text-[10px] font-extrabold text-[#0369A1] dark:text-[#7DD3FC]">
                <KeyRound className="w-3 h-3" />
                PK: id
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-left border-collapse text-xs sm:text-[13px]">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] text-[#475569] dark:text-[#94A3B8]">
                  {CLIENTES_COLUMNS.map((col) => (
                    <th key={col.qualified} className="px-3 py-2 font-mono font-bold whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <span>{col.name}</span>
                        {col.keyBadge === 'PK' && (
                          <span className="px-1.5 py-0.5 rounded bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 text-[#0284C7] dark:text-[#38BDF8] text-[9px] font-extrabold">
                            PK
                          </span>
                        )}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B] bg-white dark:bg-[#0D1528]">
                {CLIENTES_DATA.map((row) => {
                  const isMatched = plan?.matchedClienteIds.has(row.id) ?? false;
                  const hasOrders = PEDIDOS_DATA.some((p) => p.cliente_id === row.id);
                  return (
                    <tr
                      key={row.id}
                      className={`transition-colors ${
                        isJoinStageActive
                          ? !hasOrders && plan?.parsed.joinType === 'INNER'
                            ? 'opacity-40 line-through'
                            : 'bg-[#F0F9FF]/60 dark:bg-[#0EA5E9]/10'
                          : isMatched
                            ? 'bg-[#F0F9FF]/70 dark:bg-[#0EA5E9]/10'
                            : ''
                      }`}
                    >
                      <td className="px-3 py-2 font-mono whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-extrabold text-[11px] tabular-nums ${
                            isJoinStageActive
                              ? getClientPairBadgeClass(row.id)
                              : 'bg-[#F8FBFF] dark:bg-[#141E36] border-[#D6E4F5] dark:border-[#263659] text-[#0F172A] dark:text-[#F8FAFC]'
                          }`}
                        >
                          {row.id}
                          {isJoinStageActive && !hasOrders && (
                            <span className="text-[9px] font-bold">
                              {plan?.parsed.joinType === 'LEFT' ? '· NULL' : '· sin par'}
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-semibold text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap">
                        {row.nombre}
                      </td>
                      <td className="px-3 py-2 text-[#334155] dark:text-[#CBD5E1] whitespace-nowrap">
                        {row.ciudad}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#141E36] text-[11px] font-bold text-[#0369A1] dark:text-[#7DD3FC]">
                          {row.plan}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table: pedidos */}
        <div
          className={`surface-tactile rounded-2xl overflow-hidden transition-all ${
            isFromHighlightPedidos || isJoinStageActive
              ? 'ring-2 ring-[#0EA5E9] shadow-[0_0_0_4px_rgba(14,165,233,0.14)]'
              : ''
          }`}
        >
          <div className="px-4 py-3 border-b border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#141E36] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                pedidos
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#0F172A] border border-[#D6E4F5] dark:border-[#263659] font-mono text-[11px] font-bold text-[#475569] dark:text-[#CBD5E1]">
                {PEDIDOS_DATA.length} filas
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {isFromHighlightPedidos && (
                <span className="px-2 py-0.5 rounded-full bg-[#0284C7] text-white text-[10px] font-extrabold">
                  1. FROM origen
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 border border-[#BAE6FD] dark:border-[#0EA5E9]/40 font-mono text-[10px] font-extrabold text-[#0369A1] dark:text-[#7DD3FC]">
                <KeyRound className="w-3 h-3" />
                PK: id
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#CCFBF1] dark:bg-[#0D9488]/20 border border-[#99F6E4] dark:border-[#0D9488]/40 font-mono text-[10px] font-extrabold text-[#0F766E] dark:text-[#5EEAD4]">
                <Link2 className="w-3 h-3" />
                FK: cliente_id → clientes.id
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left border-collapse text-xs sm:text-[13px]">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] text-[#475569] dark:text-[#94A3B8]">
                  {PEDIDOS_COLUMNS.map((col) => (
                    <th key={col.qualified} className="px-3 py-2 font-mono font-bold whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <span>{col.name}</span>
                        {col.keyBadge === 'PK' && (
                          <span className="px-1.5 py-0.5 rounded bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 text-[#0284C7] dark:text-[#38BDF8] text-[9px] font-extrabold">
                            PK
                          </span>
                        )}
                        {col.keyBadge === 'FK' && (
                          <span className="px-1.5 py-0.5 rounded bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#5EEAD4] text-[9px] font-extrabold">
                            FK
                          </span>
                        )}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B] bg-white dark:bg-[#0D1528]">
                {PEDIDOS_DATA.map((row) => {
                  const isMatched = plan?.matchedPedidoIds.has(row.id) ?? false;
                  return (
                    <tr
                      key={row.id}
                      className={`transition-colors ${
                        isJoinStageActive || isMatched
                          ? 'bg-[#F0F9FF]/70 dark:bg-[#0EA5E9]/10'
                          : ''
                      }`}
                    >
                      <td className="px-3 py-2 font-mono font-bold text-[#475569] dark:text-[#CBD5E1] whitespace-nowrap tabular-nums">
                        {row.id}
                      </td>
                      <td className="px-3 py-2 font-mono whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md border font-extrabold text-[11px] tabular-nums ${
                            isJoinStageActive
                              ? getClientPairBadgeClass(row.cliente_id)
                              : 'bg-[#F0FDFA] dark:bg-[#0D9488]/15 border-[#99F6E4] dark:border-[#0D9488]/35 text-[#0F766E] dark:text-[#5EEAD4]'
                          }`}
                        >
                          {row.cliente_id}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-semibold text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap">
                        {row.producto}
                      </td>
                      <td className="px-3 py-2 font-mono font-bold text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap tabular-nums">
                        ${row.total}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        {formatCellValue('pedidos.estado', row.estado)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 2. Dual-Mode Query Workspace (Constructor Visual | Consola SQL) */}
      <div className="surface-tactile rounded-2xl overflow-hidden">
        {/* Top Mode Tabs + Presets */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#141E36] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Modo del Laboratorio SQL"
            className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#0F172A] self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'builder'}
              onClick={() => handleSwitchMode('builder')}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap ${
                mode === 'builder'
                  ? 'bg-[#0284C7] text-white'
                  : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F0F9FF] dark:hover:bg-[#16213B]'
              }`}
            >
              Constructor Visual
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'console'}
              onClick={() => handleSwitchMode('console')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap ${
                mode === 'console'
                  ? 'bg-[#0284C7] text-white'
                  : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F0F9FF] dark:hover:bg-[#16213B]'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              Consola SQL
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] mr-1">
              Ejemplos:
            </span>
            {(Object.keys(SQL_BUILDER_PRESETS) as SqlPresetId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => applyPreset(id)}
                className={`px-2.5 py-1 rounded-full border text-[11px] font-bold transition-colors whitespace-nowrap ${
                  mode === 'builder' && presetKey === id
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#0F172A] text-[#334155] dark:text-[#CBD5E1] hover:border-[#38BDF8]'
                }`}
              >
                {SQL_BUILDER_PRESETS[id].label}
              </button>
            ))}
          </div>
        </div>

        {/* Mode Body */}
        <div className="p-4 sm:p-5 space-y-5">
          {mode === 'builder' ? (
            <div className="space-y-4">
              {/* Row A: FROM + JOIN */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] p-3.5 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                    1. Tabla origen (FROM)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(['clientes', 'pedidos'] as const).map((tbl) => (
                      <button
                        key={tbl}
                        type="button"
                        onClick={() => handleSelectFromTable(tbl)}
                        className={`px-3 py-1.5 rounded-lg border font-mono text-xs font-extrabold transition-colors ${
                          builder.fromTable === tbl
                            ? 'bg-[#0284C7] border-[#0284C7] text-white'
                            : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#152038] text-[#334155] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {tbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] p-3.5 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0D9488] dark:text-[#2DD4BF]">
                    2. Unión entre tablas (JOIN)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'NONE', label: 'Sin JOIN' },
                        { id: 'INNER', label: 'INNER JOIN' },
                        { id: 'LEFT', label: 'LEFT JOIN' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectJoin(opt.id)}
                        className={`px-3 py-1.5 rounded-lg border font-mono text-xs font-extrabold transition-colors ${
                          builder.joinType === opt.id
                            ? 'bg-[#0D9488] border-[#0D9488] text-white'
                            : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#152038] text-[#334155] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row B: SELECT Columns Chips */}
              <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                    3. Columnas a mostrar (SELECT)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playSound?.('click');
                      updateBuilder((prev) => ({
                        ...prev,
                        selectedColumns:
                          prev.selectedColumns.length === availableColumns.length ||
                          prev.selectedColumns.length === 0
                            ? [availableColumns[0].qualified]
                            : availableColumns.map((c) => c.qualified),
                      }));
                    }}
                    className="text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                  >
                    {builder.selectedColumns.length === 0 ||
                    builder.selectedColumns.length === availableColumns.length
                      ? 'Seleccionar solo 1'
                      : 'Seleccionar todas (*)'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {availableColumns.map((col) => {
                    const checked =
                      builder.selectedColumns.length === 0 ||
                      builder.selectedColumns.includes(col.qualified);
                    const chipLabel =
                      builder.joinType !== 'NONE' ? col.qualified : col.name;
                    return (
                      <button
                        key={col.qualified}
                        type="button"
                        onClick={() => handleToggleColumn(col.qualified)}
                        className={`px-2.5 py-1.5 rounded-lg border font-mono text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                          checked
                            ? 'bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 border-[#38BDF8] text-[#0369A1] dark:text-[#7DD3FC]'
                            : 'bg-white dark:bg-[#152038] border-[#D6E4F5] dark:border-[#263659] text-[#64748B] dark:text-[#94A3B8]'
                        }`}
                      >
                        <span>{chipLabel}</span>
                        {col.keyBadge && (
                          <span className="text-[9px] font-extrabold opacity-80">
                            {col.keyBadge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row C: WHERE Filter Builder (up to 2 conditions) */}
              <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                    4. Filtros de filas (WHERE)
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#334155] dark:text-[#CBD5E1] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={builder.filter1Enabled}
                        onChange={(e) => {
                          playSound?.('click');
                          updateBuilder((prev) => ({
                            ...prev,
                            filter1Enabled: e.target.checked,
                            filter2Enabled: e.target.checked ? prev.filter2Enabled : false,
                          }));
                        }}
                        className="rounded border-[#94A3B8] text-[#0284C7]"
                      />
                      Activar WHERE
                    </label>
                    {builder.filter1Enabled && (
                      <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#334155] dark:text-[#CBD5E1] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={builder.filter2Enabled}
                          onChange={(e) => {
                            playSound?.('click');
                            updateBuilder((prev) => ({
                              ...prev,
                              filter2Enabled: e.target.checked,
                            }));
                          }}
                          className="rounded border-[#94A3B8] text-[#0284C7]"
                        />
                        + AND
                      </label>
                    )}
                  </div>
                </div>

                {builder.filter1Enabled && (
                  <div className="space-y-2.5">
                    {(
                      [
                        {
                          key: 'filter1' as const,
                          prefix: 'WHERE',
                          cond: builder.filter1,
                          enabled: builder.filter1Enabled,
                        },
                        {
                          key: 'filter2' as const,
                          prefix: 'AND',
                          cond: builder.filter2,
                          enabled: builder.filter2Enabled,
                        },
                      ] as const
                    )
                      .filter((f) => f.enabled)
                      .map((item) => {
                        const suggestions =
                          QUICK_VALUES_BY_COLUMN[item.cond.column] ?? [];
                        const needsValue =
                          item.cond.operator !== 'IS NULL' &&
                          item.cond.operator !== 'IS NOT NULL';
                        return (
                          <div
                            key={item.key}
                            className="flex flex-wrap items-center gap-2"
                          >
                            <span className="font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] w-12 shrink-0">
                              {item.prefix}
                            </span>

                            <select
                              aria-label={`Columna ${item.prefix}`}
                              value={item.cond.column}
                              onChange={(e) => {
                                const nextCol = e.target.value;
                                const firstSug =
                                  QUICK_VALUES_BY_COLUMN[nextCol]?.[0] ?? '';
                                updateBuilder((prev) => ({
                                  ...prev,
                                  [item.key]: {
                                    ...prev[item.key],
                                    column: nextCol,
                                    value: firstSug || prev[item.key].value,
                                  } as SqlWhereCondition,
                                }));
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#152038] font-mono text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                            >
                              {availableColumns.map((col) => (
                                <option key={col.qualified} value={col.qualified}>
                                  {builder.joinType !== 'NONE'
                                    ? col.qualified
                                    : col.name}
                                </option>
                              ))}
                            </select>

                            <select
                              aria-label={`Operador ${item.prefix}`}
                              value={item.cond.operator}
                              onChange={(e) =>
                                updateBuilder((prev) => ({
                                  ...prev,
                                  [item.key]: {
                                    ...prev[item.key],
                                    operator: e.target.value as SqlOperator,
                                  },
                                }))
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#152038] font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]"
                            >
                              {OPERATORS.map((op) => (
                                <option key={op} value={op}>
                                  {op}
                                </option>
                              ))}
                            </select>

                            {needsValue && (
                              <>
                                <input
                                  type="text"
                                  aria-label={`Valor ${item.prefix}`}
                                  value={item.cond.value}
                                  placeholder="Valor..."
                                  onChange={(e) =>
                                    updateBuilder((prev) => ({
                                      ...prev,
                                      [item.key]: {
                                        ...prev[item.key],
                                        value: e.target.value,
                                      },
                                    }))
                                  }
                                  className="w-36 sm:w-44 px-2.5 py-1.5 rounded-lg border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#152038] font-mono text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                                />
                                {suggestions.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-1">
                                    {suggestions.map((sug) => (
                                      <button
                                        key={sug}
                                        type="button"
                                        onClick={() => {
                                          playSound?.('click');
                                          updateBuilder((prev) => ({
                                            ...prev,
                                            [item.key]: {
                                              ...prev[item.key],
                                              value: sug,
                                            },
                                          }));
                                        }}
                                        className="px-2 py-1 rounded-md border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#141E36] hover:border-[#38BDF8] font-mono text-[11px] font-semibold text-[#475569] dark:text-[#CBD5E1]"
                                      >
                                        {sug}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* Row D: ORDER BY + LIMIT */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] p-3.5 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                    5. Ordenar resultado (ORDER BY)
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Columna para ordenar"
                      value={builder.orderByCol}
                      onChange={(e) =>
                        updateBuilder((prev) => ({
                          ...prev,
                          orderByCol: e.target.value,
                        }))
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#152038] font-mono text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                    >
                      <option value="">Sin ordenar</option>
                      {availableColumns.map((col) => (
                        <option key={col.qualified} value={col.qualified}>
                          {builder.joinType !== 'NONE' ? col.qualified : col.name}
                        </option>
                      ))}
                    </select>

                    {builder.orderByCol && (
                      <div className="inline-flex rounded-lg border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#152038] p-0.5">
                        {(['ASC', 'DESC'] as const).map((dir) => (
                          <button
                            key={dir}
                            type="button"
                            onClick={() => {
                              playSound?.('click');
                              updateBuilder((prev) => ({ ...prev, orderByDir: dir }));
                            }}
                            className={`px-2.5 py-1 rounded-md font-mono text-xs font-extrabold ${
                              builder.orderByDir === dir
                                ? 'bg-[#0284C7] text-white'
                                : 'text-[#475569] dark:text-[#CBD5E1]'
                            }`}
                          >
                            {dir}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] p-3.5 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                    6. Límite de filas (LIMIT)
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {([null, 2, 3, 5] as const).map((lim) => (
                      <button
                        key={String(lim)}
                        type="button"
                        onClick={() => {
                          playSound?.('click');
                          updateBuilder((prev) => ({ ...prev, limit: lim }));
                        }}
                        className={`px-3 py-1.5 rounded-lg border font-mono text-xs font-extrabold ${
                          builder.limit === lim
                            ? 'bg-[#0284C7] border-[#0284C7] text-white'
                            : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#152038] text-[#334155] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {lim === null ? 'Sin límite' : `LIMIT ${lim}`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Generated SQL Box */}
              <div className="rounded-2xl overflow-hidden border border-[#1E293B] bg-[#0B1120]">
                <div className="px-4 py-2.5 border-b border-[#1E293B] bg-[#0F172A] flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-[#7DD3FC]">
                    SQL generado en vivo
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('console')}
                    className="text-xs font-bold text-[#38BDF8] hover:underline"
                  >
                    Editar en Consola SQL →
                  </button>
                </div>
                <pre className="p-4 m-0 font-mono text-xs sm:text-[13px] leading-relaxed text-[#E2E8F0] overflow-x-auto">
                  {builderSql}
                </pre>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-[#BAE6FD] dark:border-[#24426D] bg-[#F0F9FF] dark:bg-[#0F1E36] px-3.5 py-2.5 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                <strong className="text-[#0369A1] dark:text-[#7DD3FC]">
                  Cláusulas soportadas (100% offline):{' '}
                </strong>
                <code className="font-mono">SELECT</code>,{' '}
                <code className="font-mono">FROM clientes|pedidos</code>,{' '}
                <code className="font-mono">INNER/LEFT JOIN ... ON</code>,{' '}
                <code className="font-mono">WHERE</code> (
                <code className="font-mono">AND/OR</code>,{' '}
                <code className="font-mono">= != &gt; &gt;= &lt; &lt;= IS NULL</code>),{' '}
                <code className="font-mono">ORDER BY</code> y{' '}
                <code className="font-mono">LIMIT</code>.
              </div>

              <div className="rounded-2xl overflow-hidden border border-[#1E293B] bg-[#0B1120]">
                <div className="px-4 py-2.5 border-b border-[#1E293B] bg-[#0F172A] flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-[#7DD3FC]">
                    Editor SQL (Ctrl+Enter para ejecutar)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playSound?.('click');
                      setConsoleDraft(builderSql);
                      setConsoleExecutedSql(builderSql);
                    }}
                    className="text-xs font-bold text-[#94A3B8] hover:text-[#38BDF8]"
                  >
                    Restaurar desde Constructor
                  </button>
                </div>
                <textarea
                  value={consoleDraft}
                  onChange={(e) => setConsoleDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault();
                      handleRunConsole();
                    }
                  }}
                  rows={5}
                  spellCheck={false}
                  aria-label="Editor de consulta SQL"
                  className="w-full p-4 bg-[#0B1120] text-[#F1F5F9] font-mono text-xs sm:text-[13px] leading-relaxed focus:outline-none resize-y"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleRunConsole}
                  className="btn-tactile-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold"
                >
                  <Play className="w-4 h-4" />
                  Ejecutar consulta
                </button>

                {'error' in execution && (
                  <div className="flex-1 min-w-[240px] rounded-xl border border-[#FECDD3] dark:border-[#E11D48]/40 bg-[#FFF1F2] dark:bg-[#E11D48]/15 px-3.5 py-2 text-xs font-bold text-[#BE123C] dark:text-[#FDA4AF]">
                    {execution.error}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Bar to Launch Real SQL Execution Order Animation */}
          {plan && (
            <div className="pt-4 border-t border-[#D6E4F5] dark:border-[#233252] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleStartPipelineAnimation}
                  className="btn-tactile-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold"
                >
                  <Sparkles className="w-4 h-4" />
                  Ver cómo lo procesa la base de datos
                </button>

                {pipelineStage !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      playSound?.('click');
                      setIsPipelinePlaying(false);
                      setPipelineStage(null);
                    }}
                    className="btn-tactile-soft inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#475569] dark:text-[#CBD5E1]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Ver solo resultado final
                  </button>
                )}
              </div>

              <span className="font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                Resultado final: {plan.finalRows.length}{' '}
                {plan.finalRows.length === 1 ? 'fila' : 'filas'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 3. Step-by-Step Real Execution Order Animator OR Final Result Table */}
      {plan && (
        <div className="surface-tactile rounded-2xl overflow-hidden">
          {pipelineStage !== null ? (
            <div className="space-y-0">
              {/* Pipeline Stepper Header */}
              <div className="px-4 sm:px-5 py-4 border-b border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#141E36] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                      Orden real de ejecución del motor SQL
                    </div>
                    <p className="mt-0.5 text-xs sm:text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {getStageExplanation(pipelineStage, plan)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        playSound?.('click');
                        setIsPipelinePlaying((v) => {
                          if (!v && pipelineStage === 5) setPipelineStage(1);
                          return !v;
                        });
                      }}
                      className="btn-tactile-soft inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#BAE6FD] dark:border-[#24426D] bg-white dark:bg-[#16213B] text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]"
                    >
                      {isPipelinePlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          Pausa
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          Auto
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={pipelineStage <= 1}
                      onClick={() => {
                        playSound?.('click');
                        setIsPipelinePlaying(false);
                        setPipelineStage((s) =>
                          s && s > 1 ? ((s - 1) as PipelineStage) : 1
                        );
                      }}
                      aria-label="Paso anterior SQL"
                      className="btn-tactile-soft p-1.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#0F172A] dark:text-[#F8FAFC] disabled:opacity-40"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={pipelineStage >= 5}
                      onClick={() => {
                        playSound?.('step');
                        setIsPipelinePlaying(false);
                        setPipelineStage((s) =>
                          s && s < 5 ? ((s + 1) as PipelineStage) : 5
                        );
                      }}
                      aria-label="Paso siguiente SQL"
                      className="btn-tactile-soft p-1.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#0F172A] dark:text-[#F8FAFC] disabled:opacity-40"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 5 Real Order Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {PIPELINE_STEPS.map((st) => {
                    const active = pipelineStage === st.stage;
                    const done = pipelineStage > st.stage;
                    return (
                      <button
                        key={st.stage}
                        type="button"
                        onClick={() => {
                          playSound?.('click');
                          setIsPipelinePlaying(false);
                          setPipelineStage(st.stage);
                        }}
                        className={`px-3 py-1.5 rounded-full border font-mono text-xs font-extrabold transition-all whitespace-nowrap ${
                          active
                            ? 'bg-[#0284C7] border-[#0284C7] text-white shadow-sm'
                            : done
                              ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#A7F3D0] dark:border-[#10B981]/35 text-[#047857] dark:text-[#6EE7B7]'
                              : 'bg-white dark:bg-[#0F172A] border-[#D6E4F5] dark:border-[#263659] text-[#475569] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {st.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Animated Stage Table */}
              <div className="overflow-x-auto bg-white dark:bg-[#0D1528]">
                {pipelineStage === 1 && (
                  <table className="w-full min-w-[520px] text-left border-collapse text-xs sm:text-[13px]">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] dark:border-[#233252] bg-[#F0F9FF] dark:bg-[#11223E] text-[#0369A1] dark:text-[#7DD3FC]">
                        {(plan.parsed.fromTable === 'clientes'
                          ? CLIENTES_COLUMNS
                          : PEDIDOS_COLUMNS
                        ).map((col) => (
                          <th key={col.qualified} className="px-3.5 py-2.5 font-mono font-extrabold whitespace-nowrap">
                            {col.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                      {plan.fromRows.map((row) => (
                        <motion.tr
                          key={row.rowKey}
                          initial={{ opacity: 0.5, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-[#F8FBFF]/60 dark:bg-[#0EA5E9]/5"
                        >
                          {(plan.parsed.fromTable === 'clientes'
                            ? CLIENTES_COLUMNS
                            : PEDIDOS_COLUMNS
                          ).map((col) => (
                            <td key={col.qualified} className="px-3.5 py-2.5 text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap">
                              {formatCellValue(col.qualified, row.values[col.qualified] ?? null)}
                            </td>
                          ))}
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {pipelineStage === 2 && (
                  <table className="w-full min-w-[680px] text-left border-collapse text-xs sm:text-[13px]">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] dark:border-[#233252] bg-[#F0FDFA] dark:bg-[#0F2429] text-[#0F766E] dark:text-[#5EEAD4]">
                        <th className="px-3 py-2.5 font-mono font-extrabold whitespace-nowrap">
                          Emparejamiento
                        </th>
                        {plan.workingColumns.map((col) => (
                          <th key={col.qualified} className="px-3 py-2.5 font-mono font-extrabold whitespace-nowrap">
                            {plan.parsed.joinType !== 'NONE' ? col.qualified : col.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                      {plan.joinedRows.map((row) => (
                        <motion.tr
                          key={row.rowKey}
                          initial={{ opacity: 0.4, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          className={
                            row.isLeftJoinNull
                              ? 'bg-[#FFFBEB] dark:bg-[#D97706]/10'
                              : ''
                          }
                        >
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            {plan.parsed.joinType === 'NONE' ? (
                              <span className="font-mono text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                                tabla única
                              </span>
                            ) : row.isLeftJoinNull ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FEF3C7] dark:bg-[#D97706]/25 border border-[#FCD34D] dark:border-[#D97706]/45 font-mono text-[11px] font-extrabold text-[#B45309] dark:text-[#FCD34D]">
                                LEFT · sin pedido (NULL)
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full border font-mono text-[11px] font-extrabold ${getClientPairBadgeClass(
                                  row.clienteId
                                )}`}
                              >
                                PK {row.clienteId} = FK {row.clienteId}
                              </span>
                            )}
                          </td>
                          {plan.workingColumns.map((col) => {
                            const isJoinKey =
                              col.qualified === 'clientes.id' ||
                              col.qualified === 'pedidos.cliente_id';
                            return (
                              <td key={col.qualified} className="px-3 py-2.5 text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap">
                                {isJoinKey && plan.parsed.joinType !== 'NONE' && row.values[col.qualified] !== null ? (
                                  <span
                                    className={`inline-flex px-2 py-0.5 rounded-md border font-mono text-[11px] font-extrabold ${getClientPairBadgeClass(
                                      row.clienteId
                                    )}`}
                                  >
                                    {row.values[col.qualified]}
                                  </span>
                                ) : (
                                  formatCellValue(col.qualified, row.values[col.qualified] ?? null)
                                )}
                              </td>
                            );
                          })}
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {pipelineStage === 3 && (
                  <table className="w-full min-w-[680px] text-left border-collapse text-xs sm:text-[13px]">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] text-[#475569] dark:text-[#94A3B8]">
                        <th className="px-3 py-2.5 font-mono font-extrabold whitespace-nowrap">
                          Filtro WHERE
                        </th>
                        {plan.workingColumns.map((col) => (
                          <th key={col.qualified} className="px-3 py-2.5 font-mono font-bold whitespace-nowrap">
                            {plan.parsed.joinType !== 'NONE' ? col.qualified : col.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                      {plan.whereRows.map((row) => (
                        <motion.tr
                          key={row.rowKey}
                          animate={{ opacity: row.passed ? 1 : 0.42 }}
                          transition={{ duration: 0.25 }}
                          className={
                            row.passed
                              ? 'bg-[#ECFDF5]/50 dark:bg-[#10B981]/8'
                              : 'bg-[#FFF1F2]/50 dark:bg-[#E11D48]/8 line-through'
                          }
                        >
                          <td className="px-3 py-2.5 whitespace-nowrap no-underline">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-extrabold ${
                                row.passed
                                  ? 'bg-[#ECFDF5] dark:bg-[#10B981]/20 border-[#A7F3D0] dark:border-[#10B981]/40 text-[#047857] dark:text-[#6EE7B7]'
                                  : 'bg-[#FFF1F2] dark:bg-[#E11D48]/20 border-[#FECDD3] dark:border-[#E11D48]/40 text-[#BE123C] dark:text-[#FDA4AF]'
                              }`}
                            >
                              {row.passed ? 'Pasa' : 'Descartada'}
                            </span>
                          </td>
                          {plan.workingColumns.map((col) => (
                            <td
                              key={col.qualified}
                              className={`px-3 py-2.5 whitespace-nowrap ${
                                row.passed
                                  ? 'text-[#0F172A] dark:text-[#F1F5F9]'
                                  : 'text-[#64748B] dark:text-[#94A3B8]'
                              }`}
                            >
                              {formatCellValue(col.qualified, row.values[col.qualified] ?? null)}
                            </td>
                          ))}
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {pipelineStage === 4 && (
                  <table className="w-full min-w-[640px] text-left border-collapse text-xs sm:text-[13px]">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A]">
                        {plan.workingColumns.map((col) => {
                          const isChosen = plan.selectedColumns.some(
                            (s) => s.qualified === col.qualified
                          );
                          return (
                            <th
                              key={col.qualified}
                              className={`px-3 py-2.5 font-mono whitespace-nowrap transition-colors ${
                                isChosen
                                  ? 'bg-[#E0F2FE] dark:bg-[#0EA5E9]/22 text-[#0369A1] dark:text-[#7DD3FC] font-extrabold'
                                  : 'text-[#94A3B8] dark:text-[#64748B] opacity-50 line-through font-semibold'
                              }`}
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <span>
                                  {plan.parsed.joinType !== 'NONE'
                                    ? col.qualified
                                    : col.name}
                                </span>
                                {isChosen && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#0284C7] text-white">
                                    SELECT
                                  </span>
                                )}
                              </span>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                      {plan.survivingRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={plan.workingColumns.length}
                            className="px-4 py-6 text-center text-sm text-[#64748B] dark:text-[#94A3B8]"
                          >
                            Ninguna fila sobrevivió al filtro WHERE.
                          </td>
                        </tr>
                      ) : (
                        plan.survivingRows.map((row) => (
                          <tr key={row.rowKey}>
                            {plan.workingColumns.map((col) => {
                              const isChosen = plan.selectedColumns.some(
                                (s) => s.qualified === col.qualified
                              );
                              return (
                                <td
                                  key={col.qualified}
                                  className={`px-3 py-2.5 whitespace-nowrap transition-opacity ${
                                    isChosen
                                      ? 'bg-[#F0F9FF]/70 dark:bg-[#0EA5E9]/10 text-[#0F172A] dark:text-[#F8FAFC] font-semibold'
                                      : 'opacity-30 text-[#94A3B8]'
                                  }`}
                                >
                                  {formatCellValue(
                                    col.qualified,
                                    row.values[col.qualified] ?? null
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}

                {pipelineStage === 5 && (
                  <table className="w-full min-w-[460px] text-left border-collapse text-xs sm:text-[13px]">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] dark:border-[#233252] bg-[#F0F9FF] dark:bg-[#11223E] text-[#0369A1] dark:text-[#7DD3FC]">
                        <th className="px-3 py-2.5 font-mono font-extrabold w-12">#</th>
                        {plan.selectedColumns.map((col) => {
                          const isOrderCol =
                            plan.parsed.orderBy?.column === col.qualified;
                          return (
                            <th
                              key={`${col.qualified}-${col.label}`}
                              className={`px-3.5 py-2.5 font-mono font-extrabold whitespace-nowrap ${
                                isOrderCol
                                  ? 'bg-[#BAE6FD]/60 dark:bg-[#0EA5E9]/25'
                                  : ''
                              }`}
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <span>{col.label}</span>
                                {isOrderCol && plan.parsed.orderBy && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#0284C7] text-white text-[9px]">
                                    {plan.parsed.orderBy.direction}
                                  </span>
                                )}
                              </span>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                      {plan.finalRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={plan.selectedColumns.length + 1}
                            className="px-4 py-6 text-center text-sm text-[#64748B] dark:text-[#94A3B8]"
                          >
                            0 filas devueltas por esta consulta.
                          </td>
                        </tr>
                      ) : (
                        plan.finalRows.map((row, idx) => (
                          <motion.tr
                            layout
                            key={row.rowKey}
                            initial={{ opacity: 0.4, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.22, delay: idx * 0.03 }}
                            className={
                              row.isLeftJoinNull
                                ? 'bg-[#FFFBEB]/80 dark:bg-[#D97706]/10'
                                : ''
                            }
                          >
                            <td className="px-3 py-2.5 font-mono text-[11px] font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                              {idx + 1}
                            </td>
                            {plan.selectedColumns.map((col) => (
                              <td
                                key={`${row.rowKey}-${col.qualified}-${col.label}`}
                                className="px-3.5 py-2.5 text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap"
                              >
                                {formatCellValue(
                                  col.qualified,
                                  row.values[col.qualified] ?? null
                                )}
                              </td>
                            ))}
                          </motion.tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          ) : (
            /* Default Clean Result Table (when animation stepper is closed) */
            <div>
              <div className="px-4 sm:px-5 py-3 border-b border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#141E36] flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                  Resultado de la consulta
                </span>
                <span className="font-mono text-xs font-bold text-[#475569] dark:text-[#CBD5E1] tabular-nums">
                  {plan.finalRows.length}{' '}
                  {plan.finalRows.length === 1 ? 'fila' : 'filas'} ·{' '}
                  {plan.selectedColumns.length}{' '}
                  {plan.selectedColumns.length === 1 ? 'columna' : 'columnas'}
                </span>
              </div>

              <div className="overflow-x-auto bg-white dark:bg-[#0D1528]">
                <table className="w-full min-w-[440px] text-left border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] text-[#0369A1] dark:text-[#7DD3FC]">
                      {plan.selectedColumns.map((col) => (
                        <th
                          key={`${col.qualified}-${col.label}`}
                          className="px-4 py-2.5 font-mono font-extrabold whitespace-nowrap"
                        >
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                    {plan.finalRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={Math.max(1, plan.selectedColumns.length)}
                          className="px-4 py-7 text-center text-sm text-[#64748B] dark:text-[#94A3B8]"
                        >
                          La consulta se ejecutó correctamente pero no devolvió filas. Prueba ajustar el filtro WHERE.
                        </td>
                      </tr>
                    ) : (
                      plan.finalRows.map((row) => (
                        <tr
                          key={row.rowKey}
                          className={
                            row.isLeftJoinNull
                              ? 'bg-[#FFFBEB]/70 dark:bg-[#D97706]/10'
                              : 'hover:bg-[#F8FBFF] dark:hover:bg-[#141E36]/60'
                          }
                        >
                          {plan.selectedColumns.map((col) => (
                            <td
                              key={`${row.rowKey}-${col.qualified}-${col.label}`}
                              className="px-4 py-2.5 text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap"
                            >
                              {formatCellValue(
                                col.qualified,
                                row.values[col.qualified] ?? null
                              )}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Five Verifiable Quick Missions (persisted in localStorage) */}
      <div className="surface-tactile rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0D9488] dark:text-[#2DD4BF]">
              <Trophy className="w-4 h-4" />
              <span>Misiones rápidas verificables · Guardadas localmente</span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1]">
              Resuélvelas usando el Constructor Visual o escribiendo en la Consola SQL; se marcan automáticamente al obtener el resultado correcto.
            </p>
          </div>
          {completedMissions.size > 0 && (
            <button
              type="button"
              onClick={() => {
                playSound?.('toggle');
                setCompletedMissions(new Set());
                try {
                  localStorage.removeItem(SQL_MISSIONS_STORAGE_KEY);
                } catch {
                  // ignore
                }
              }}
              className="self-start sm:self-auto text-xs font-bold text-[#64748B] dark:text-[#94A3B8] hover:text-[#0284C7] dark:hover:text-[#38BDF8]"
            >
              Reiniciar misiones
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {SQL_MISSIONS.map((mission) => {
            const solved = completedMissions.has(mission.id);
            const hintOpen = openHintMissionId === mission.id;

            return (
              <div
                key={mission.id}
                className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                  solved
                    ? 'border-[#A7F3D0] dark:border-[#10B981]/35 bg-[#ECFDF5]/60 dark:bg-[#10B981]/10'
                    : 'border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                      Misión {mission.number}
                    </span>
                    {solved ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] dark:bg-[#10B981]/20 border border-[#A7F3D0] dark:border-[#10B981]/40 text-[10px] font-extrabold text-[#047857] dark:text-[#6EE7B7]">
                        <CheckCircle2 className="w-3 h-3" />
                        Completada
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                        Pendiente
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                    {mission.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                    {mission.description}
                  </p>

                  {hintOpen && (
                    <div className="mt-2 rounded-lg border border-[#BAE6FD] dark:border-[#24426D] bg-[#F0F9FF] dark:bg-[#132544] p-2.5 text-[11px] leading-relaxed text-[#0C4A6E] dark:text-[#BAE6FD]">
                      {mission.hint}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#233252] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playSound?.('click');
                      setOpenHintMissionId(hintOpen ? null : mission.id);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    {hintOpen ? 'Ocultar pista' : 'Ver pista'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLoadMissionExample(mission.sampleSql)}
                    className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] hover:text-[#0284C7] dark:hover:text-[#38BDF8]"
                  >
                    Probar solución →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Real SQLite WebAssembly Free Console (DDL/DML/Window Functions) */}
      {!embedded && <SqliteWasmConsole playSound={playSound} />}
    </div>
  );
};
