import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Database,
  Link2,
  Play,
  Sparkles,
} from '../../lib/icons';
import { LAB_BY_ID, LabCommonProps } from './labTypes';

interface SqlUsuario {
  id: number;
  nombre: string;
  ciudad: string;
}

interface SqlPedido {
  id: number;
  usuario_id: number;
  monto: number;
  estado: 'pagado' | 'pendiente' | 'cancelado';
}

const USUARIOS_TABLE: SqlUsuario[] = [
  { id: 1, nombre: 'Ana', ciudad: 'Bogotá' },
  { id: 2, nombre: 'Luis', ciudad: 'CDMX' },
  { id: 3, nombre: 'Sofía', ciudad: 'Lima' },
  { id: 4, nombre: 'Mateo', ciudad: 'Madrid' },
];

const PEDIDOS_TABLE: SqlPedido[] = [
  { id: 101, usuario_id: 1, monto: 85, estado: 'pagado' },
  { id: 102, usuario_id: 2, monto: 35, estado: 'pendiente' },
  { id: 103, usuario_id: 1, monto: 120, estado: 'pagado' },
  { id: 104, usuario_id: 3, monto: 60, estado: 'pagado' },
  { id: 105, usuario_id: 2, monto: 95, estado: 'cancelado' },
];

type JoinMode = 'INNER' | 'LEFT' | 'NONE';
type EstadoFilter = 'todos' | 'pagado' | 'pendiente' | 'cancelado';
type SortMode = 'monto_desc' | 'monto_asc' | 'id_asc';

export const SqlVisualLab: React.FC<LabCommonProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
}) => {
  const labMeta = LAB_BY_ID.sql;

  const [joinMode, setJoinMode] = useState<JoinMode>('INNER');
  const [estadoFilter, setEstadoFilter] = useState<EstadoFilter>('pagado');
  const [minMonto, setMinMonto] = useState<number>(50);
  const [groupByUser, setGroupByUser] = useState<boolean>(false);
  const [sortMode, setSortMode] = useState<SortMode>('monto_desc');

  const [customSql, setCustomSql] = useState<string>('');
  const [usingCustom, setUsingCustom] = useState<boolean>(false);
  const [pulseKey, setPulseKey] = useState<number>(0);

  // Build canonical SQL string from visual builder controls
  const builderSql = useMemo(() => {
    const whereParts: string[] = [];
    if (estadoFilter !== 'todos') whereParts.push(`p.estado = '${estadoFilter}'`);
    if (minMonto > 0) whereParts.push(`p.monto >= ${minMonto}`);
    const whereClause = whereParts.length ? `\nWHERE ${whereParts.join(' AND ')}` : '';

    if (joinMode === 'NONE') {
      const order =
        sortMode === 'monto_desc'
          ? 'p.monto DESC'
          : sortMode === 'monto_asc'
            ? 'p.monto ASC'
            : 'p.id ASC';
      return `SELECT p.id, p.usuario_id, p.monto, p.estado\nFROM pedidos p${whereClause}\nORDER BY ${order};`;
    }

    if (groupByUser) {
      const joinKw = joinMode === 'LEFT' ? 'LEFT JOIN' : 'INNER JOIN';
      return `SELECT u.nombre, COUNT(p.id) AS total_pedidos, COALESCE(SUM(p.monto), 0) AS suma_total\nFROM usuarios u\n${joinKw} pedidos p ON p.usuario_id = u.id${whereClause}\nGROUP BY u.nombre\nORDER BY suma_total DESC;`;
    }

    const joinKw = joinMode === 'LEFT' ? 'LEFT JOIN' : 'INNER JOIN';
    const order =
      sortMode === 'monto_desc'
        ? 'p.monto DESC'
        : sortMode === 'monto_asc'
          ? 'p.monto ASC'
          : 'u.id ASC';
    return `SELECT u.nombre, u.ciudad, p.id AS pedido_id, p.monto, p.estado\nFROM usuarios u\n${joinKw} pedidos p ON p.usuario_id = u.id${whereClause}\nORDER BY ${order};`;
  }, [joinMode, estadoFilter, minMonto, groupByUser, sortMode]);

  const activeSql = usingCustom ? customSql : builderSql;

  // Safely parse simple SQL overrides if user edits the SQL box directly
  const parsedConfig = useMemo(() => {
    if (!usingCustom) {
      return { joinMode, estadoFilter, minMonto, groupByUser, sortMode, error: null as string | null };
    }
    const q = customSql.trim();
    if (!/^select\b/i.test(q)) {
      return {
        joinMode,
        estadoFilter,
        minMonto,
        groupByUser,
        sortMode,
        error: 'La consulta debe comenzar con SELECT (este laboratorio es solo de lectura).',
      };
    }
    const detectedJoin: JoinMode = /left\s+join/i.test(q)
      ? 'LEFT'
      : /\bjoin\b/i.test(q)
        ? 'INNER'
        : 'NONE';

    let detectedEstado: EstadoFilter = 'todos';
    const estMatch = q.match(/estado\s*=\s*'?(pagado|pendiente|cancelado)'?/i);
    if (estMatch) detectedEstado = estMatch[1].toLowerCase() as EstadoFilter;

    let detectedMin = 0;
    const minMatch = q.match(/monto\s*(?:>=|>)\s*(\d+)/i);
    if (minMatch) detectedMin = Number(minMatch[1]);

    const detectedGroup = /group\s+by/i.test(q);
    const detectedSort: SortMode = /order\s+by[^\n]*asc/i.test(q)
      ? 'monto_asc'
      : 'monto_desc';

    return {
      joinMode: detectedJoin,
      estadoFilter: detectedEstado,
      minMonto: detectedMin,
      groupByUser: detectedGroup,
      sortMode: detectedSort,
      error: null as string | null,
    };
  }, [usingCustom, customSql, joinMode, estadoFilter, minMonto, groupByUser, sortMode]);

  // Execute query deterministically + track matched row IDs for live table highlights
  const queryOutput = useMemo(() => {
    const cfg = parsedConfig;
    const matchPedido = (p: SqlPedido) => {
      if (cfg.estadoFilter !== 'todos' && p.estado !== cfg.estadoFilter) return false;
      if (cfg.minMonto > 0 && p.monto < cfg.minMonto) return false;
      return true;
    };

    const matchedPedidoIds = new Set<number>();
    const matchedUserIds = new Set<number>();

    if (cfg.joinMode === 'NONE') {
      const rows = PEDIDOS_TABLE.filter(matchPedido).sort((a, b) =>
        cfg.sortMode === 'monto_desc'
          ? b.monto - a.monto
          : cfg.sortMode === 'monto_asc'
            ? a.monto - b.monto
            : a.id - b.id
      );
      rows.forEach((p) => matchedPedidoIds.add(p.id));
      return {
        columns: ['id', 'usuario_id', 'monto', 'estado'],
        rows: rows.map((p) => [p.id, p.usuario_id, `$${p.monto}`, p.estado]),
        matchedPedidoIds,
        matchedUserIds,
      };
    }

    if (cfg.groupByUser) {
      const rows: Array<Array<string | number>> = [];
      for (const u of USUARIOS_TABLE) {
        const userPedidos = PEDIDOS_TABLE.filter((p) => p.usuario_id === u.id && matchPedido(p));
        if (cfg.joinMode === 'INNER' && userPedidos.length === 0) continue;
        matchedUserIds.add(u.id);
        userPedidos.forEach((p) => matchedPedidoIds.add(p.id));
        const total = userPedidos.reduce((acc, p) => acc + p.monto, 0);
        rows.push([u.nombre, userPedidos.length, `$${total}`]);
      }
      rows.sort((a, b) => Number(String(b[2]).slice(1)) - Number(String(a[2]).slice(1)));
      return {
        columns: ['nombre', 'total_pedidos', 'suma_total'],
        rows,
        matchedPedidoIds,
        matchedUserIds,
      };
    }

    const joined: Array<{ u: SqlUsuario; p: SqlPedido | null }> = [];
    for (const u of USUARIOS_TABLE) {
      const userPedidos = PEDIDOS_TABLE.filter((p) => p.usuario_id === u.id && matchPedido(p));
      if (userPedidos.length > 0) {
        matchedUserIds.add(u.id);
        userPedidos.forEach((p) => {
          matchedPedidoIds.add(p.id);
          joined.push({ u, p });
        });
      } else if (cfg.joinMode === 'LEFT') {
        matchedUserIds.add(u.id);
        joined.push({ u, p: null });
      }
    }

    joined.sort((a, b) => {
      const am = a.p?.monto ?? -1;
      const bm = b.p?.monto ?? -1;
      if (cfg.sortMode === 'monto_desc') return bm - am;
      if (cfg.sortMode === 'monto_asc') return am - bm;
      return a.u.id - b.u.id;
    });

    return {
      columns: ['nombre', 'ciudad', 'pedido_id', 'monto', 'estado'],
      rows: joined.map(({ u, p }) => [
        u.nombre,
        u.ciudad,
        p ? p.id : 'NULL',
        p ? `$${p.monto}` : 'NULL',
        p ? p.estado : 'NULL',
      ]),
      matchedPedidoIds,
      matchedUserIds,
    };
  }, [parsedConfig]);

  // Plain-Spanish explanation of active SQL query
  const spanishTranslation = useMemo(() => {
    const cfg = parsedConfig;
    const filterBits: string[] = [];
    if (cfg.estadoFilter !== 'todos') filterBits.push(`con estado «${cfg.estadoFilter}»`);
    if (cfg.minMonto > 0) filterBits.push(`de $${cfg.minMonto} o más`);
    const filterText = filterBits.length ? ` ${filterBits.join(' y ')}` : '';

    if (cfg.joinMode === 'NONE') {
      return `Trae los pedidos${filterText} directamente de la tabla pedidos sin cruzar con el nombre del dueño.`;
    }
    if (cfg.groupByUser) {
      return cfg.joinMode === 'LEFT'
        ? `Agrupa por cada usuario (incluso quienes tienen 0 pedidos${filterText}) y calcula cuántos pedidos y cuánto dinero suman.`
        : `Une usuarios con sus pedidos${filterText}, agrupa por persona y calcula cuántos pedidos y cuánto dinero suman.`;
    }
    return cfg.joinMode === 'LEFT'
      ? `Trae a TODOS los usuarios y únelos con sus pedidos${filterText} usando usuario_id = usuarios.id (si alguien no tiene pedido, aparece NULL).`
      : `Trae solo los pedidos${filterText} y únelos con el nombre y ciudad de su dueño usando usuario_id = usuarios.id.`;
  }, [parsedConfig]);

  const triggerRunAnimation = () => {
    playSound('success');
    onMarkTried('sql');
    setPulseKey((k) => k + 1);
  };

  return (
    <div className="atlas-card rounded-3xl p-5 sm:p-7 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
            {labMeta.title}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#4A4370] dark:text-[#C5CEEA]">
            Observa las dos tablas relacionadas, ajusta las cláusulas o edita el SQL y mira qué filas se iluminan al unirse.
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={triggerRunAnimation}
          className="atlas-pastel-cta inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold self-start lg:self-auto whitespace-nowrap"
        >
          <Play className="w-4 h-4" />
          Ejecutar consulta
        </motion.button>
      </div>

      {/* Visual Query Builder Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0D1528] p-4">
        <label className="space-y-1">
          <span className="block text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
            Unión (JOIN)
          </span>
          <select
            value={joinMode}
            onChange={(e) => {
              playSound('click');
              onMarkTried('sql');
              setUsingCustom(false);
              setJoinMode(e.target.value as JoinMode);
              setPulseKey((k) => k + 1);
            }}
            className="w-full px-3 py-2 rounded-xl border border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#16213B] font-mono text-xs font-bold text-[#181432] dark:text-[#F8FAFC]"
          >
            <option value="INNER">INNER JOIN</option>
            <option value="LEFT">LEFT JOIN</option>
            <option value="NONE">Sin JOIN (solo pedidos)</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="block text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
            WHERE estado
          </span>
          <select
            value={estadoFilter}
            onChange={(e) => {
              playSound('click');
              onMarkTried('sql');
              setUsingCustom(false);
              setEstadoFilter(e.target.value as EstadoFilter);
              setPulseKey((k) => k + 1);
            }}
            className="w-full px-3 py-2 rounded-xl border border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#16213B] font-mono text-xs font-bold text-[#181432] dark:text-[#F8FAFC]"
          >
            <option value="todos">Todos</option>
            <option value="pagado">pagado</option>
            <option value="pendiente">pendiente</option>
            <option value="cancelado">cancelado</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="block text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
            WHERE monto ≥ (${minMonto})
          </span>
          <input
            type="range"
            min={0}
            max={120}
            step={10}
            value={minMonto}
            onChange={(e) => {
              onMarkTried('sql');
              setUsingCustom(false);
              setMinMonto(Number(e.target.value));
            }}
            className="w-full accent-[#A78BFA] mt-2"
          />
        </label>

        <label className="space-y-1">
          <span className="block text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
            ORDER BY
          </span>
          <select
            value={sortMode}
            onChange={(e) => {
              playSound('click');
              setUsingCustom(false);
              setSortMode(e.target.value as SortMode);
            }}
            className="w-full px-3 py-2 rounded-xl border border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#16213B] font-mono text-xs font-bold text-[#181432] dark:text-[#F8FAFC]"
          >
            <option value="monto_desc">Monto mayor → menor</option>
            <option value="monto_asc">Monto menor → mayor</option>
            <option value="id_asc">ID ascendente</option>
          </select>
        </label>

        <div className="flex flex-col justify-end">
          <button
            type="button"
            disabled={joinMode === 'NONE'}
            onClick={() => {
              playSound('toggle');
              onMarkTried('sql');
              setUsingCustom(false);
              setGroupByUser((v) => !v);
              setPulseKey((k) => k + 1);
            }}
            className={`w-full px-3 py-2 rounded-xl border font-mono text-xs font-bold transition-all disabled:opacity-40 ${
              groupByUser && joinMode !== 'NONE'
                ? 'atlas-pastel-active'
                : 'border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4]'
            }`}
          >
            GROUP BY usuario: {groupByUser && joinMode !== 'NONE' ? 'SÍ' : 'NO'}
          </button>
        </div>
      </div>

      {/* Two Visible Related Tables with Animated Highlight + FK Bridge */}
      <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-center">
        {/* Table 1: usuarios */}
        <div className="lg:col-span-5 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#111A2E] overflow-hidden">
          <div className="px-4 py-2.5 bg-[#F6F2FF] dark:bg-[#161F3E] border-b border-[#D6E4F5] dark:border-[#233252] flex items-center justify-between text-xs font-mono font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#7C6CF6] dark:text-[#A78BFA]">
              <Database className="w-3.5 h-3.5" />
              usuarios
            </span>
            <span className="text-[#4A4370] dark:text-[#A9B6DB]">PK: id</span>
          </div>
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[#ECE5FC] dark:border-[#242F56] text-[#5E5785] dark:text-[#A9B6DB]">
                <th className="py-2 px-3">id</th>
                <th className="py-2 px-3">nombre</th>
                <th className="py-2 px-3">ciudad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1ECFC] dark:divide-[#1E2949]">
              {USUARIOS_TABLE.map((u) => {
                const matched = queryOutput.matchedUserIds.has(u.id);
                return (
                  <motion.tr
                    key={`${u.id}-${pulseKey}`}
                    animate={{
                      backgroundColor: matched ? 'rgba(244, 165, 200, 0.18)' : 'rgba(0,0,0,0)',
                    }}
                    transition={{ duration: 0.3 }}
                    className={
                      matched
                        ? 'font-bold text-[#181432] dark:text-white'
                        : 'text-[#64748B] dark:text-[#64748B]'
                    }
                  >
                    <td className="py-2 px-3 text-[#0284C7] dark:text-[#38BDF8]">{u.id}</td>
                    <td className="py-2 px-3">{u.nombre}</td>
                    <td className="py-2 px-3">{u.ciudad}</td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Center JOIN Connector */}
        <div className="lg:col-span-1 flex lg:flex-col items-center justify-center gap-1.5 py-1">
          <motion.div
            key={pulseKey}
            animate={parsedConfig.joinMode !== 'NONE' ? { scale: [1, 1.15, 1] } : {}}
            className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
              parsedConfig.joinMode !== 'NONE'
                ? 'atlas-pastel-active'
                : 'border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#16213B] text-[#94A3B8]'
            }`}
          >
            <Link2 className="w-4 h-4" />
          </motion.div>
          <span className="font-mono text-xs font-bold text-center text-[#7C6CF6] dark:text-[#A78BFA]">
            {parsedConfig.joinMode === 'NONE' ? 'Sin JOIN' : 'u.id = p.usuario_id'}
          </span>
        </div>

        {/* Table 2: pedidos */}
        <div className="lg:col-span-5 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#111A2E] overflow-hidden">
          <div className="px-4 py-2.5 bg-[#E0F2FE] dark:bg-[#10243E] border-b border-[#D6E4F5] dark:border-[#233252] flex items-center justify-between text-xs font-mono font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#0284C7] dark:text-[#38BDF8]">
              <Database className="w-3.5 h-3.5" />
              pedidos
            </span>
            <span className="text-[#4A4370] dark:text-[#A9B6DB]">FK: usuario_id</span>
          </div>
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[#ECE5FC] dark:border-[#242F56] text-[#5E5785] dark:text-[#A9B6DB]">
                <th className="py-2 px-3">id</th>
                <th className="py-2 px-3">usuario_id</th>
                <th className="py-2 px-3">monto</th>
                <th className="py-2 px-3">estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1ECFC] dark:divide-[#1E2949]">
              {PEDIDOS_TABLE.map((p) => {
                const matched = queryOutput.matchedPedidoIds.has(p.id);
                return (
                  <motion.tr
                    key={`${p.id}-${pulseKey}`}
                    animate={{
                      backgroundColor: matched ? 'rgba(192, 132, 252, 0.16)' : 'rgba(0,0,0,0)',
                    }}
                    transition={{ duration: 0.3 }}
                    className={
                      matched
                        ? 'font-bold text-[#181432] dark:text-white'
                        : 'text-[#64748B] dark:text-[#64748B]'
                    }
                  >
                    <td className="py-2 px-3">{p.id}</td>
                    <td className="py-2 px-3 text-[#7C6CF6] dark:text-[#A78BFA]">{p.usuario_id}</td>
                    <td className="py-2 px-3">${p.monto}</td>
                    <td className="py-2 px-3">{p.estado}</td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editable SQL Box + Plain-Spanish Translation + Result Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-2xl border border-[#3B3062] bg-[#0B1120] overflow-hidden">
            <div className="px-4 py-2 border-b border-[#1E2949] flex items-center justify-between text-xs font-mono text-[#38BDF8]">
              <span>Consulta SQL editable</span>
              {usingCustom && (
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setUsingCustom(false);
                  }}
                  className="text-[#A78BFA] hover:underline"
                >
                  Volver al constructor visual
                </button>
              )}
            </div>
            <textarea
              value={activeSql}
              onChange={(e) => {
                onMarkTried('sql');
                setUsingCustom(true);
                setCustomSql(e.target.value);
              }}
              spellCheck={false}
              rows={5}
              aria-label="Consulta SQL"
              className="w-full p-4 bg-[#0B1120] font-mono text-[13px] leading-6 text-[#F8FAFC] focus:outline-none resize-y"
            />
          </div>

          {/* Plain-Spanish Explanation */}
          <div className="rounded-2xl border border-[#DDD2FA] dark:border-[#39426C] bg-gradient-to-r from-[#F6FAFF] to-[#E0F2FE] dark:from-[#171C3B] dark:to-[#10243E] p-4 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[#7C6CF6] dark:text-[#38BDF8] shrink-0 mt-0.5" />
            <div className="text-sm leading-relaxed text-[#241E45] dark:text-[#E2E8F0]">
              <strong className="font-extrabold">En español: </strong>
              {parsedConfig.error ? parsedConfig.error : spanishTranslation}
            </div>
          </div>
        </div>

        {/* Result Table */}
        <div className="lg:col-span-6 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#111A2E] overflow-hidden">
          <div className="px-4 py-2.5 bg-[#F8FAFC] dark:bg-[#16213B] border-b border-[#D6E4F5] dark:border-[#233252] flex items-center justify-between text-xs font-mono font-bold">
            <span className="text-[#498A73] dark:text-[#9EE6CA]">
              Resultado de la consulta
            </span>
            <span className="text-[#4A4370] dark:text-[#C5CEEA] tabular-nums">
              {queryOutput.rows.length} {queryOutput.rows.length === 1 ? 'fila' : 'filas'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[#ECE5FC] dark:border-[#242F56] text-[#5E5785] dark:text-[#A9B6DB]">
                  {queryOutput.columns.map((col) => (
                    <th key={col} className="py-2.5 px-3 font-bold">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1ECFC] dark:divide-[#1E2949]">
                {queryOutput.rows.length > 0 ? (
                  queryOutput.rows.map((row, idx) => (
                    <motion.tr
                      key={`${idx}-${pulseKey}`}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      className="text-[#181432] dark:text-[#F8FAFC]"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`py-2.5 px-3 ${
                            cell === 'NULL' ? 'text-[#94A3B8] italic' : 'font-semibold'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={queryOutput.columns.length}
                      className="py-6 px-4 text-center text-[#64748B]"
                    >
                      0 filas coinciden con tus filtros actuales. Baja el monto mínimo o cambia el estado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-[#D6E4F5] dark:border-[#233252] flex items-center justify-end">
        <button
          type="button"
          onClick={() => {
            playSound('step');
            onOpenModule(labMeta.moduleId);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#7C6CF6] dark:text-[#38BDF8] hover:underline"
        >
          <BookOpen className="w-3.5 h-3.5" />
          Ver explicación ({labMeta.moduleLabel})
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
