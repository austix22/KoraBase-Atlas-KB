export interface SqlClienteRow {
  id: number;
  nombre: string;
  ciudad: string;
  plan: 'Pro' | 'Básico' | 'Empresa';
}

export interface SqlPedidoRow {
  id: number;
  cliente_id: number;
  producto: string;
  total: number;
  estado: 'pagado' | 'pendiente' | 'cancelado';
}

export const CLIENTES_DATA: SqlClienteRow[] = [
  { id: 1, nombre: 'Ana Torres', ciudad: 'Bogotá', plan: 'Pro' },
  { id: 2, nombre: 'Luis Vega', ciudad: 'CDMX', plan: 'Básico' },
  { id: 3, nombre: 'Sofía Ruiz', ciudad: 'Lima', plan: 'Empresa' },
  { id: 4, nombre: 'Mateo Díaz', ciudad: 'Madrid', plan: 'Pro' },
  { id: 5, nombre: 'Valeria Mora', ciudad: 'Santiago', plan: 'Básico' },
  { id: 6, nombre: 'Diego Castro', ciudad: 'Bogotá', plan: 'Empresa' },
];

export const PEDIDOS_DATA: SqlPedidoRow[] = [
  { id: 101, cliente_id: 1, producto: 'Teclado Mecánico', total: 85, estado: 'pagado' },
  { id: 102, cliente_id: 2, producto: 'Mouse Inalámbrico', total: 35, estado: 'pendiente' },
  { id: 103, cliente_id: 1, producto: 'Monitor 27"', total: 240, estado: 'pagado' },
  { id: 104, cliente_id: 3, producto: 'Licencia Equipo', total: 180, estado: 'pagado' },
  { id: 105, cliente_id: 2, producto: 'Hub USB-C', total: 45, estado: 'cancelado' },
  { id: 106, cliente_id: 4, producto: 'Audífonos Studio', total: 120, estado: 'pagado' },
  { id: 107, cliente_id: 3, producto: 'Soporte Laptop', total: 40, estado: 'pendiente' },
  { id: 108, cliente_id: 5, producto: 'Alfombrilla XL', total: 28, estado: 'pagado' },
];

export type SqlTableName = 'clientes' | 'pedidos';
export type SqlJoinType = 'NONE' | 'INNER' | 'LEFT';
export type SqlOperator = '=' | '!=' | '>' | '>=' | '<' | '<=' | 'IS NULL' | 'IS NOT NULL';

export interface SqlColumnDef {
  table: SqlTableName;
  name: string;
  qualified: string; // e.g. 'clientes.id'
  type: 'number' | 'string';
  keyBadge?: 'PK' | 'FK';
  fkRef?: string;
}

export const CLIENTES_COLUMNS: SqlColumnDef[] = [
  { table: 'clientes', name: 'id', qualified: 'clientes.id', type: 'number', keyBadge: 'PK' },
  { table: 'clientes', name: 'nombre', qualified: 'clientes.nombre', type: 'string' },
  { table: 'clientes', name: 'ciudad', qualified: 'clientes.ciudad', type: 'string' },
  { table: 'clientes', name: 'plan', qualified: 'clientes.plan', type: 'string' },
];

export const PEDIDOS_COLUMNS: SqlColumnDef[] = [
  { table: 'pedidos', name: 'id', qualified: 'pedidos.id', type: 'number', keyBadge: 'PK' },
  {
    table: 'pedidos',
    name: 'cliente_id',
    qualified: 'pedidos.cliente_id',
    type: 'number',
    keyBadge: 'FK',
    fkRef: 'clientes.id',
  },
  { table: 'pedidos', name: 'producto', qualified: 'pedidos.producto', type: 'string' },
  { table: 'pedidos', name: 'total', qualified: 'pedidos.total', type: 'number' },
  { table: 'pedidos', name: 'estado', qualified: 'pedidos.estado', type: 'string' },
];

export const ALL_SCHEMA_COLUMNS: SqlColumnDef[] = [
  ...CLIENTES_COLUMNS,
  ...PEDIDOS_COLUMNS,
];

export interface SqlWhereCondition {
  column: string; // qualified e.g. 'pedidos.estado'
  operator: SqlOperator;
  value: string;
}

export interface SqlSelectProjection {
  qualified: string; // e.g. 'clientes.nombre'
  label: string; // e.g. 'nombre' or 'pedido_id'
}

export interface ParsedSqlQuery {
  fromTable: SqlTableName;
  joinType: SqlJoinType;
  joinTable: SqlTableName | null;
  selectAll: boolean;
  selectColumns: SqlSelectProjection[];
  whereConditions: Array<SqlWhereCondition & { combinator?: 'AND' | 'OR' }>;
  orderBy: { column: string; direction: 'ASC' | 'DESC' } | null;
  limit: number | null;
}

export interface WorkingRow {
  rowKey: string;
  clienteId: number | null;
  pedidoId: number | null;
  isLeftJoinNull: boolean;
  values: Record<string, string | number | null>;
}

export interface WhereEvaluatedRow extends WorkingRow {
  passed: boolean;
  reason: string;
}

export interface SqlExecutionPlan {
  parsed: ParsedSqlQuery;
  /** All columns present in working rows (before SELECT projection) */
  workingColumns: SqlColumnDef[];
  /** Columns selected by SELECT */
  selectedColumns: SqlSelectProjection[];
  /** Stage 1: FROM rows */
  fromRows: WorkingRow[];
  /** Stage 2: After JOIN (same as fromRows if NONE) */
  joinedRows: WorkingRow[];
  /** Stage 3: After WHERE (keeps ALL rows with passed true/false so discarded rows can be dimmed/struck through) */
  whereRows: WhereEvaluatedRow[];
  /** Stage 4: Surviving rows after WHERE (before ORDER BY / LIMIT) */
  survivingRows: WorkingRow[];
  /** Stage 5: Final sorted + limited rows */
  finalRows: WorkingRow[];
  /** Rows excluded only by LIMIT (for visual explanation) */
  limitCutCount: number;
  /** Matched IDs in source tables for live highlights */
  matchedClienteIds: Set<number>;
  matchedPedidoIds: Set<number>;
}

export interface SqlParseResult {
  ok: true;
  plan: SqlExecutionPlan;
}

export interface SqlParseError {
  ok: false;
  error: string;
}

export interface SqlVisualBuilderState {
  fromTable: SqlTableName;
  joinType: SqlJoinType;
  selectedColumns: string[]; // qualified column names; empty means '*'
  filter1Enabled: boolean;
  filter1: SqlWhereCondition;
  filter2Enabled: boolean;
  filter2: SqlWhereCondition;
  orderByCol: string; // '' means none
  orderByDir: 'ASC' | 'DESC';
  limit: number | null;
}

export interface SqlMission {
  id: string;
  number: number;
  title: string;
  description: string;
  hint: string;
  sampleSql: string;
  verify: (plan: SqlExecutionPlan) => boolean;
}

export const SQL_MISSIONS_STORAGE_KEY = 'korabase_sql_visual_missions_v1';

export const SQL_MISSIONS: SqlMission[] = [
  {
    id: 'm1-pagados-50',
    number: 1,
    title: 'Pedidos pagados mayores a $50',
    description:
      'Encuentra los pedidos con estado "pagado" cuyo total sea mayor a 50.',
    hint: 'Usa la tabla `pedidos` y combina dos filtros en `WHERE`: `estado = \'pagado\'` y `total > 50`.',
    sampleSql:
      "SELECT id, cliente_id, producto, total, estado\nFROM pedidos\nWHERE estado = 'pagado' AND total > 50;",
    verify: (plan) => {
      if (plan.parsed.fromTable !== 'pedidos' && plan.parsed.joinTable !== 'pedidos') {
        return false;
      }
      const ids = plan.finalRows
        .map((r) => r.pedidoId)
        .filter((id): id is number => id !== null)
        .sort((a, b) => a - b);
      // Expected paid orders > 50: 101 (85), 103 (240), 104 (180), 106 (120)
      return (
        ids.length === 4 &&
        ids[0] === 101 &&
        ids[1] === 103 &&
        ids[2] === 104 &&
        ids[3] === 106
      );
    },
  },
  {
    id: 'm2-clientes-bogota',
    number: 2,
    title: 'Clientes de Bogotá (solo nombre y plan)',
    description:
      'Muestra únicamente las columnas `nombre` y `plan` de los clientes que viven en Bogotá.',
    hint: 'Selecciona `clientes`, elige solo las columnas `nombre` y `plan` y filtra `ciudad = \'Bogotá\'`.',
    sampleSql:
      "SELECT nombre, plan\nFROM clientes\nWHERE ciudad = 'Bogotá';",
    verify: (plan) => {
      const colNames = plan.selectedColumns.map((c) => c.qualified).sort();
      const hasExactCols =
        colNames.length === 2 &&
        colNames[0] === 'clientes.nombre' &&
        colNames[1] === 'clientes.plan';
      if (!hasExactCols) return false;
      const clientIds = plan.finalRows
        .map((r) => r.clienteId)
        .filter((id): id is number => id !== null)
        .sort((a, b) => a - b);
      return clientIds.length === 2 && clientIds[0] === 1 && clientIds[1] === 6;
    },
  },
  {
    id: 'm3-top-3-caros',
    number: 3,
    title: 'Top 3 pedidos más caros',
    description:
      'Lista los 3 pedidos con mayor `total` ordenados de mayor a menor.',
    hint: 'En `pedidos`, ordena por `total DESC` y aplica `LIMIT 3` (sin filtros que oculten pedidos).',
    sampleSql:
      'SELECT id, producto, total, estado\nFROM pedidos\nORDER BY total DESC\nLIMIT 3;',
    verify: (plan) => {
      if (plan.finalRows.length !== 3) return false;
      const ids = plan.finalRows.map((r) => r.pedidoId);
      // Top 3 totals: 103 ($240), 104 ($180), 106 ($120)
      return ids[0] === 103 && ids[1] === 104 && ids[2] === 106;
    },
  },
  {
    id: 'm4-inner-join-pagados',
    number: 4,
    title: 'INNER JOIN de clientes con pedidos pagados',
    description:
      'Une `clientes` con `pedidos` usando `INNER JOIN` y muestra únicamente los pedidos pagados.',
    hint: 'Activa `INNER JOIN` entre `clientes` y `pedidos` y agrega `WHERE pedidos.estado = \'pagado\'`.',
    sampleSql:
      "SELECT clientes.nombre, pedidos.producto, pedidos.total, pedidos.estado\nFROM clientes\nINNER JOIN pedidos ON clientes.id = pedidos.cliente_id\nWHERE pedidos.estado = 'pagado'\nORDER BY pedidos.total DESC;",
    verify: (plan) => {
      if (plan.parsed.joinType !== 'INNER') return false;
      const pedidoIds = plan.finalRows
        .map((r) => r.pedidoId)
        .filter((id): id is number => id !== null)
        .sort((a, b) => a - b);
      // All 5 paid orders: 101, 103, 104, 106, 108
      return (
        pedidoIds.length === 5 &&
        pedidoIds[0] === 101 &&
        pedidoIds[1] === 103 &&
        pedidoIds[2] === 104 &&
        pedidoIds[3] === 106 &&
        pedidoIds[4] === 108
      );
    },
  },
  {
    id: 'm5-left-join-todos',
    number: 5,
    title: 'LEFT JOIN incluyendo clientes sin pedidos',
    description:
      'Une `clientes` con `pedidos` mostrando incluso a los clientes que todavía no tienen compras (`NULL`).',
    hint: 'Elige `FROM clientes` con `LEFT JOIN pedidos` y no pongas un `WHERE` que descarte los valores `NULL`.',
    sampleSql:
      'SELECT clientes.id, clientes.nombre, pedidos.producto, pedidos.total\nFROM clientes\nLEFT JOIN pedidos ON clientes.id = pedidos.cliente_id\nORDER BY clientes.id ASC;',
    verify: (plan) => {
      if (plan.parsed.joinType !== 'LEFT') return false;
      const hasUnmatchedClient6 = plan.finalRows.some(
        (r) => r.clienteId === 6 && r.isLeftJoinNull
      );
      const distinctClients = new Set(
        plan.finalRows
          .map((r) => r.clienteId)
          .filter((id): id is number => id !== null)
      );
      return hasUnmatchedClient6 && distinctClients.size === 6;
    },
  },
];

export type SqlPresetId = 'select-where' | 'order-limit' | 'inner-join' | 'left-join';

export const SQL_BUILDER_PRESETS: Record<
  SqlPresetId,
  { label: string; state: SqlVisualBuilderState }
> = {
  'select-where': {
    label: 'SELECT + WHERE',
    state: {
      fromTable: 'pedidos',
      joinType: 'NONE',
      selectedColumns: [
        'pedidos.id',
        'pedidos.cliente_id',
        'pedidos.producto',
        'pedidos.total',
        'pedidos.estado',
      ],
      filter1Enabled: true,
      filter1: { column: 'pedidos.estado', operator: '=', value: 'pagado' },
      filter2Enabled: true,
      filter2: { column: 'pedidos.total', operator: '>', value: '50' },
      orderByCol: 'pedidos.total',
      orderByDir: 'DESC',
      limit: null,
    },
  },
  'order-limit': {
    label: 'ORDER BY + LIMIT',
    state: {
      fromTable: 'pedidos',
      joinType: 'NONE',
      selectedColumns: ['pedidos.id', 'pedidos.producto', 'pedidos.total', 'pedidos.estado'],
      filter1Enabled: false,
      filter1: { column: 'pedidos.estado', operator: '=', value: 'pagado' },
      filter2Enabled: false,
      filter2: { column: 'pedidos.total', operator: '>', value: '50' },
      orderByCol: 'pedidos.total',
      orderByDir: 'DESC',
      limit: 3,
    },
  },
  'inner-join': {
    label: 'INNER JOIN',
    state: {
      fromTable: 'clientes',
      joinType: 'INNER',
      selectedColumns: [
        'clientes.nombre',
        'clientes.ciudad',
        'pedidos.producto',
        'pedidos.total',
        'pedidos.estado',
      ],
      filter1Enabled: true,
      filter1: { column: 'pedidos.estado', operator: '=', value: 'pagado' },
      filter2Enabled: false,
      filter2: { column: 'pedidos.total', operator: '>', value: '50' },
      orderByCol: 'pedidos.total',
      orderByDir: 'DESC',
      limit: null,
    },
  },
  'left-join': {
    label: 'LEFT JOIN (NULL)',
    state: {
      fromTable: 'clientes',
      joinType: 'LEFT',
      selectedColumns: [
        'clientes.id',
        'clientes.nombre',
        'clientes.plan',
        'pedidos.producto',
        'pedidos.total',
      ],
      filter1Enabled: false,
      filter1: { column: 'pedidos.estado', operator: '=', value: 'pagado' },
      filter2Enabled: false,
      filter2: { column: 'pedidos.total', operator: '>', value: '50' },
      orderByCol: 'clientes.id',
      orderByDir: 'ASC',
      limit: null,
    },
  },
};

export function resolveSqlPresetId(rawPreset?: string): SqlPresetId {
  if (rawPreset && rawPreset in SQL_BUILDER_PRESETS) {
    return rawPreset as SqlPresetId;
  }
  return 'inner-join';
}

export function getAvailableColumnsForState(
  fromTable: SqlTableName,
  joinType: SqlJoinType
): SqlColumnDef[] {
  if (joinType !== 'NONE') {
    return fromTable === 'clientes'
      ? [...CLIENTES_COLUMNS, ...PEDIDOS_COLUMNS]
      : [...PEDIDOS_COLUMNS, ...CLIENTES_COLUMNS];
  }
  return fromTable === 'clientes' ? CLIENTES_COLUMNS : PEDIDOS_COLUMNS;
}

function formatSqlValue(colDef: SqlColumnDef | undefined, raw: string): string {
  const trimmed = raw.trim();
  if (colDef?.type === 'number' && /^-?\d+(\.\d+)?$/.test(trimmed)) {
    return trimmed;
  }
  const clean = trimmed.replace(/^['"]|['"]$/g, '');
  return `'${clean}'`;
}

export function buildSqlFromBuilderState(state: SqlVisualBuilderState): string {
  const available = getAvailableColumnsForState(state.fromTable, state.joinType);
  const availableSet = new Set(available.map((c) => c.qualified));
  const usePrefix = state.joinType !== 'NONE';

  const validSelected = state.selectedColumns.filter((c) => availableSet.has(c));
  const selectPart =
    validSelected.length === 0 || validSelected.length === available.length
      ? '*'
      : validSelected
          .map((q) => (usePrefix ? q : q.split('.')[1]))
          .join(', ');

  const lines: string[] = [];
  lines.push(`SELECT ${selectPart}`);
  lines.push(`FROM ${state.fromTable}`);

  if (state.joinType !== 'NONE') {
    const joinTable: SqlTableName = state.fromTable === 'clientes' ? 'pedidos' : 'clientes';
    const joinKw = state.joinType === 'LEFT' ? 'LEFT JOIN' : 'INNER JOIN';
    lines.push(`${joinKw} ${joinTable} ON clientes.id = pedidos.cliente_id`);
  }

  const wherePieces: string[] = [];
  const pushCond = (cond: SqlWhereCondition) => {
    if (!availableSet.has(cond.column)) return;
    const colDef = available.find((c) => c.qualified === cond.column);
    const colLabel = usePrefix ? cond.column : cond.column.split('.')[1];
    if (cond.operator === 'IS NULL' || cond.operator === 'IS NOT NULL') {
      wherePieces.push(`${colLabel} ${cond.operator}`);
      return;
    }
    if (cond.value.trim() === '') return;
    wherePieces.push(`${colLabel} ${cond.operator} ${formatSqlValue(colDef, cond.value)}`);
  };

  if (state.filter1Enabled) pushCond(state.filter1);
  if (state.filter2Enabled) pushCond(state.filter2);

  if (wherePieces.length > 0) {
    lines.push(`WHERE ${wherePieces.join(' AND ')}`);
  }

  if (state.orderByCol && availableSet.has(state.orderByCol)) {
    const orderLabel = usePrefix ? state.orderByCol : state.orderByCol.split('.')[1];
    lines.push(`ORDER BY ${orderLabel} ${state.orderByDir}`);
  }

  if (state.limit !== null && state.limit > 0) {
    lines.push(`LIMIT ${state.limit}`);
  }

  return `${lines.join('\n')};`;
}

function normalizeColumnRef(
  rawToken: string,
  fromTable: SqlTableName,
  joinTable: SqlTableName | null,
  aliasMap: Record<string, SqlTableName>
): { ok: true; col: SqlColumnDef } | { ok: false; error: string } {
  const token = rawToken.trim().toLowerCase();
  const allowedTables: SqlTableName[] = joinTable ? [fromTable, joinTable] : [fromTable];

  if (token.includes('.')) {
    const [prefix, colName] = token.split('.');
    const resolvedTable = aliasMap[prefix] ?? (prefix === 'clientes' || prefix === 'pedidos' ? prefix : null);
    if (!resolvedTable || !allowedTables.includes(resolvedTable)) {
      return {
        ok: false,
        error: `Tabla o alias desconocido "${prefix}" en "${rawToken.trim()}". Usa "clientes" o "pedidos".`,
      };
    }
    const found = ALL_SCHEMA_COLUMNS.find(
      (c) => c.table === resolvedTable && c.name === colName
    );
    if (!found) {
      return {
        ok: false,
        error: `La columna "${colName}" no existe en la tabla "${resolvedTable}".`,
      };
    }
    return { ok: true, col: found };
  }

  const matches = ALL_SCHEMA_COLUMNS.filter(
    (c) => allowedTables.includes(c.table) && c.name === token
  );
  if (matches.length === 0) {
    return {
      ok: false,
      error: `Columna desconocida "${rawToken.trim()}". Columnas disponibles: ${allowedTables
        .flatMap((t) =>
          (t === 'clientes' ? CLIENTES_COLUMNS : PEDIDOS_COLUMNS).map((c) => c.name)
        )
        .join(', ')}.`,
    };
  }
  if (matches.length > 1) {
    // Ambiguous e.g. `id` when joining both tables -> prefer fromTable cleanly or warn
    const preferred = matches.find((m) => m.table === fromTable) ?? matches[0];
    return { ok: true, col: preferred };
  }
  return { ok: true, col: matches[0] };
}

function normalizeTextForCompare(val: string | number | null): string {
  if (val === null || val === undefined) return '';
  return String(val)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function evaluateCondition(
  row: WorkingRow,
  cond: SqlWhereCondition
): { passed: boolean; summary: string } {
  const actual = row.values[cond.column] ?? null;
  const colShort = cond.column.split('.')[1] ?? cond.column;

  if (cond.operator === 'IS NULL') {
    const passed = actual === null;
    return { passed, summary: `${colShort} ${passed ? 'es NULL' : `= ${actual}`}` };
  }
  if (cond.operator === 'IS NOT NULL') {
    const passed = actual !== null;
    return { passed, summary: `${colShort} ${passed ? `= ${actual}` : 'es NULL'}` };
  }

  if (actual === null) {
    return { passed: false, summary: `${colShort} es NULL` };
  }

  const colDef = ALL_SCHEMA_COLUMNS.find((c) => c.qualified === cond.column);
  const rawExpected = cond.value.trim().replace(/^['"]|['"]$/g, '');

  if (colDef?.type === 'number' || typeof actual === 'number') {
    const aNum = Number(actual);
    const eNum = Number(rawExpected);
    if (Number.isNaN(eNum)) {
      return { passed: false, summary: `${colShort} requiere un número` };
    }
    let passed = false;
    switch (cond.operator) {
      case '=':
        passed = aNum === eNum;
        break;
      case '!=':
        passed = aNum !== eNum;
        break;
      case '>':
        passed = aNum > eNum;
        break;
      case '>=':
        passed = aNum >= eNum;
        break;
      case '<':
        passed = aNum < eNum;
        break;
      case '<=':
        passed = aNum <= eNum;
        break;
    }
    return { passed, summary: `${colShort}=${aNum} ${cond.operator} ${eNum}` };
  }

  const aStr = normalizeTextForCompare(actual);
  const eStr = normalizeTextForCompare(rawExpected);
  let passed = false;
  switch (cond.operator) {
    case '=':
      passed = aStr === eStr;
      break;
    case '!=':
      passed = aStr !== eStr;
      break;
    case '>':
      passed = aStr > eStr;
      break;
    case '>=':
      passed = aStr >= eStr;
      break;
    case '<':
      passed = aStr < eStr;
      break;
    case '<=':
      passed = aStr <= eStr;
      break;
  }
  return { passed, summary: `${colShort}='${actual}'` };
}

export function parseAndExecuteSql(rawSql: string): SqlParseResult | SqlParseError {
  const cleaned = rawSql
    .replace(/--[^\n]*/g, ' ')
    .replace(/;\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    return { ok: false, error: 'Escribe una consulta SELECT para ejecutar.' };
  }

  if (/^(insert|update|delete|drop|alter|create|truncate)\b/i.test(cleaned)) {
    return {
      ok: false,
      error:
        'Este laboratorio ejecuta únicamente consultas de lectura (SELECT) sobre las tablas clientes y pedidos.',
    };
  }

  if (/\bgroup\s+by\b/i.test(cleaned)) {
    return {
      ok: false,
      error:
        'GROUP BY no está habilitado en este ejecutor paso a paso. Soporta SELECT, FROM, INNER/LEFT JOIN, WHERE, ORDER BY y LIMIT.',
    };
  }

  const mainRegex =
    /^SELECT\s+(.+?)\s+FROM\s+(clientes|pedidos)(?:\s+(?:AS\s+)?(?!(?:INNER|LEFT|RIGHT|FULL|CROSS|OUTER|JOIN|WHERE|ORDER|GROUP|LIMIT|ON)\b)([a-zA-Z_][a-zA-Z0-9_]*))?(?:\s+(?:(INNER|LEFT(?:\s+OUTER)?)\s+)?JOIN\s+(clientes|pedidos)(?:\s+(?:AS\s+)?(?!(?:INNER|LEFT|RIGHT|FULL|CROSS|OUTER|JOIN|WHERE|ORDER|GROUP|LIMIT|ON)\b)([a-zA-Z_][a-zA-Z0-9_]*))?(?:\s+ON\s+([a-zA-Z0-9_.]+)\s*=\s*([a-zA-Z0-9_.]+))?)?(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+([a-zA-Z0-9_.]+)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/i;

  const match = cleaned.match(mainRegex);
  if (!match) {
    return {
      ok: false,
      error:
        'Revisa la sintaxis SQL. Estructura soportada: SELECT columnas FROM clientes|pedidos [INNER|LEFT JOIN tabla ON ...] [WHERE ...] [ORDER BY col ASC|DESC] [LIMIT n].',
    };
  }

  const [
    ,
    rawSelect,
    rawFromTable,
    rawFromAlias,
    rawJoinKw,
    rawJoinTable,
    rawJoinAlias,
    rawOnLeft,
    rawOnRight,
    rawWhere,
    rawOrderCol,
    rawOrderDir,
    rawLimit,
  ] = match;

  const fromTable = rawFromTable.toLowerCase() as SqlTableName;
  const joinTable = rawJoinTable ? (rawJoinTable.toLowerCase() as SqlTableName) : null;

  // Guard against reserved words mistakenly captured as table aliases
  const reserved = new Set([
    'where',
    'join',
    'inner',
    'left',
    'order',
    'limit',
    'on',
  ]);
  const aliasMap: Record<string, SqlTableName> = {
    [fromTable]: fromTable,
  };
  if (rawFromAlias && !reserved.has(rawFromAlias.toLowerCase())) {
    aliasMap[rawFromAlias.toLowerCase()] = fromTable;
  }

  let joinType: SqlJoinType = 'NONE';
  if (joinTable) {
    if (joinTable === fromTable) {
      return {
        ok: false,
        error: 'Usa JOIN entre `clientes` y `pedidos` (tablas distintas).',
      };
    }
    joinType = rawJoinKw && /^left/i.test(rawJoinKw) ? 'LEFT' : 'INNER';
    aliasMap[joinTable] = joinTable;
    if (rawJoinAlias && !reserved.has(rawJoinAlias.toLowerCase())) {
      aliasMap[rawJoinAlias.toLowerCase()] = joinTable;
    }

    if (rawOnLeft && rawOnRight) {
      const leftCheck = normalizeColumnRef(rawOnLeft, fromTable, joinTable, aliasMap);
      const rightCheck = normalizeColumnRef(rawOnRight, fromTable, joinTable, aliasMap);
      if ('error' in leftCheck) return { ok: false, error: leftCheck.error };
      if ('error' in rightCheck) return { ok: false, error: rightCheck.error };
      const pair = [leftCheck.col.qualified, rightCheck.col.qualified].sort();
      if (pair[0] !== 'clientes.id' || pair[1] !== 'pedidos.cliente_id') {
        return {
          ok: false,
          error:
            'La unión entre tablas debe conectar la llave primaria y foránea: ON clientes.id = pedidos.cliente_id.',
        };
      }
    }
  }

  // Parse SELECT list
  const workingColumns = getAvailableColumnsForState(fromTable, joinType);
  let selectAll = false;
  const selectColumns: SqlSelectProjection[] = [];

  if (rawSelect.trim() === '*') {
    selectAll = true;
    for (const col of workingColumns) {
      selectColumns.push({
        qualified: col.qualified,
        label: joinType !== 'NONE' ? `${col.table}.${col.name}` : col.name,
      });
    }
  } else {
    const rawCols = rawSelect.split(',').map((s) => s.trim()).filter(Boolean);
    if (rawCols.length === 0) {
      return { ok: false, error: 'Indica al menos una columna después de SELECT.' };
    }
    for (const item of rawCols) {
      const aliasMatch = item.match(/^([a-zA-Z0-9_.]+)(?:\s+AS\s+([a-zA-Z_][a-zA-Z0-9_]*))?$/i);
      if (!aliasMatch) {
        return {
          ok: false,
          error: `Expresión no soportada en SELECT: "${item}". Usa nombres de columna o alias con AS.`,
        };
      }
      const colRes = normalizeColumnRef(aliasMatch[1], fromTable, joinTable, aliasMap);
      if ('error' in colRes) return { ok: false, error: colRes.error };
      const defaultLabel =
        joinType !== 'NONE' && colRes.col.name === 'id'
          ? `${colRes.col.table}.id`
          : colRes.col.name;
      selectColumns.push({
        qualified: colRes.col.qualified,
        label: aliasMatch[2] ?? defaultLabel,
      });
    }
  }

  // Parse WHERE clause (supports AND / OR)
  const whereConditions: Array<SqlWhereCondition & { combinator?: 'AND' | 'OR' }> = [];
  if (rawWhere && rawWhere.trim()) {
    const tokens = rawWhere.trim().split(/\s+(AND|OR)\s+/i);
    for (let i = 0; i < tokens.length; i += 2) {
      const expr = tokens[i].trim();
      const combinator =
        i > 0 ? (tokens[i - 1].toUpperCase() as 'AND' | 'OR') : undefined;

      const nullMatch = expr.match(/^([a-zA-Z0-9_.]+)\s+IS\s+(NOT\s+)?NULL$/i);
      if (nullMatch) {
        const colRes = normalizeColumnRef(nullMatch[1], fromTable, joinTable, aliasMap);
        if ('error' in colRes) return { ok: false, error: colRes.error };
        whereConditions.push({
          column: colRes.col.qualified,
          operator: nullMatch[2] ? 'IS NOT NULL' : 'IS NULL',
          value: '',
          combinator,
        });
        continue;
      }

      const compMatch = expr.match(
        /^([a-zA-Z0-9_.]+)\s*(=|!=|<>|>=|<=|>|<)\s*('([^']*)'|"([^"]*)"|([^\s]+))$/
      );
      if (!compMatch) {
        return {
          ok: false,
          error: `Condición WHERE no reconocida: "${expr}". Ejemplo válido: estado = 'pagado' AND total > 50.`,
        };
      }
      const colRes = normalizeColumnRef(compMatch[1], fromTable, joinTable, aliasMap);
      if ('error' in colRes) return { ok: false, error: colRes.error };
      const rawOp = compMatch[2] === '<>' ? '!=' : (compMatch[2] as SqlOperator);
      const val = compMatch[4] ?? compMatch[5] ?? compMatch[6] ?? '';
      whereConditions.push({
        column: colRes.col.qualified,
        operator: rawOp,
        value: val,
        combinator,
      });
    }
  }

  // Parse ORDER BY
  let orderBy: { column: string; direction: 'ASC' | 'DESC' } | null = null;
  if (rawOrderCol) {
    const colRes = normalizeColumnRef(rawOrderCol, fromTable, joinTable, aliasMap);
    if ('error' in colRes) return { ok: false, error: colRes.error };
    orderBy = {
      column: colRes.col.qualified,
      direction: rawOrderDir && rawOrderDir.toUpperCase() === 'DESC' ? 'DESC' : 'ASC',
    };
  }

  // Parse LIMIT
  const limit = rawLimit ? Math.max(0, Number(rawLimit)) : null;

  // =========================================================================
  // DETERMINISTIC 5-STAGE EXECUTION PIPELINE
  // =========================================================================

  // Stage 1: FROM
  const fromRows: WorkingRow[] =
    fromTable === 'clientes'
      ? CLIENTES_DATA.map((c) => ({
          rowKey: `c-${c.id}`,
          clienteId: c.id,
          pedidoId: null,
          isLeftJoinNull: false,
          values: {
            'clientes.id': c.id,
            'clientes.nombre': c.nombre,
            'clientes.ciudad': c.ciudad,
            'clientes.plan': c.plan,
          },
        }))
      : PEDIDOS_DATA.map((p) => ({
          rowKey: `p-${p.id}`,
          clienteId: p.cliente_id,
          pedidoId: p.id,
          isLeftJoinNull: false,
          values: {
            'pedidos.id': p.id,
            'pedidos.cliente_id': p.cliente_id,
            'pedidos.producto': p.producto,
            'pedidos.total': p.total,
            'pedidos.estado': p.estado,
          },
        }));

  // Stage 2: JOIN
  let joinedRows: WorkingRow[] = [];
  if (joinType === 'NONE') {
    joinedRows = fromRows;
  } else if (fromTable === 'clientes') {
    for (const c of CLIENTES_DATA) {
      const matchingOrders = PEDIDOS_DATA.filter((p) => p.cliente_id === c.id);
      if (matchingOrders.length > 0) {
        for (const p of matchingOrders) {
          joinedRows.push({
            rowKey: `c-${c.id}-p-${p.id}`,
            clienteId: c.id,
            pedidoId: p.id,
            isLeftJoinNull: false,
            values: {
              'clientes.id': c.id,
              'clientes.nombre': c.nombre,
              'clientes.ciudad': c.ciudad,
              'clientes.plan': c.plan,
              'pedidos.id': p.id,
              'pedidos.cliente_id': p.cliente_id,
              'pedidos.producto': p.producto,
              'pedidos.total': p.total,
              'pedidos.estado': p.estado,
            },
          });
        }
      } else if (joinType === 'LEFT') {
        joinedRows.push({
          rowKey: `c-${c.id}-p-null`,
          clienteId: c.id,
          pedidoId: null,
          isLeftJoinNull: true,
          values: {
            'clientes.id': c.id,
            'clientes.nombre': c.nombre,
            'clientes.ciudad': c.ciudad,
            'clientes.plan': c.plan,
            'pedidos.id': null,
            'pedidos.cliente_id': null,
            'pedidos.producto': null,
            'pedidos.total': null,
            'pedidos.estado': null,
          },
        });
      }
    }
  } else {
    // FROM pedidos JOIN clientes
    for (const p of PEDIDOS_DATA) {
      const client = CLIENTES_DATA.find((c) => c.id === p.cliente_id);
      if (client) {
        joinedRows.push({
          rowKey: `p-${p.id}-c-${client.id}`,
          clienteId: client.id,
          pedidoId: p.id,
          isLeftJoinNull: false,
          values: {
            'pedidos.id': p.id,
            'pedidos.cliente_id': p.cliente_id,
            'pedidos.producto': p.producto,
            'pedidos.total': p.total,
            'pedidos.estado': p.estado,
            'clientes.id': client.id,
            'clientes.nombre': client.nombre,
            'clientes.ciudad': client.ciudad,
            'clientes.plan': client.plan,
          },
        });
      } else if (joinType === 'LEFT') {
        joinedRows.push({
          rowKey: `p-${p.id}-c-null`,
          clienteId: null,
          pedidoId: p.id,
          isLeftJoinNull: true,
          values: {
            'pedidos.id': p.id,
            'pedidos.cliente_id': p.cliente_id,
            'pedidos.producto': p.producto,
            'pedidos.total': p.total,
            'pedidos.estado': p.estado,
            'clientes.id': null,
            'clientes.nombre': null,
            'clientes.ciudad': null,
            'clientes.plan': null,
          },
        });
      }
    }
  }

  // Stage 3: WHERE
  const whereRows: WhereEvaluatedRow[] = joinedRows.map((row) => {
    if (whereConditions.length === 0) {
      return { ...row, passed: true, reason: 'Sin filtro WHERE' };
    }
    let acc = evaluateCondition(row, whereConditions[0]).passed;
    const notes: string[] = [evaluateCondition(row, whereConditions[0]).summary];
    for (let i = 1; i < whereConditions.length; i++) {
      const cond = whereConditions[i];
      const res = evaluateCondition(row, cond);
      notes.push(res.summary);
      if (cond.combinator === 'OR') {
        acc = acc || res.passed;
      } else {
        acc = acc && res.passed;
      }
    }
    return {
      ...row,
      passed: acc,
      reason: notes.join(' · '),
    };
  });

  const survivingRows: WorkingRow[] = whereRows.filter((r) => r.passed);

  // Stage 5: ORDER BY + LIMIT
  const sortedRows = [...survivingRows];
  if (orderBy) {
    sortedRows.sort((a, b) => {
      const av = a.values[orderBy.column];
      const bv = b.values[orderBy.column];
      if (av === null && bv === null) return 0;
      if (av === null) return 1;
      if (bv === null) return -1;
      let cmp = 0;
      if (typeof av === 'number' && typeof bv === 'number') {
        cmp = av - bv;
      } else {
        cmp = String(av).localeCompare(String(bv), 'es');
      }
      return orderBy.direction === 'DESC' ? -cmp : cmp;
    });
  }

  const finalRows = limit !== null ? sortedRows.slice(0, limit) : sortedRows;
  const limitCutCount = Math.max(0, sortedRows.length - finalRows.length);

  const matchedClienteIds = new Set<number>();
  const matchedPedidoIds = new Set<number>();
  for (const row of finalRows) {
    if (row.clienteId !== null) matchedClienteIds.add(row.clienteId);
    if (row.pedidoId !== null) matchedPedidoIds.add(row.pedidoId);
  }

  return {
    ok: true,
    plan: {
      parsed: {
        fromTable,
        joinType,
        joinTable,
        selectAll,
        selectColumns,
        whereConditions,
        orderBy,
        limit,
      },
      workingColumns,
      selectedColumns: selectColumns,
      fromRows,
      joinedRows,
      whereRows,
      survivingRows,
      finalRows,
      limitCutCount,
      matchedClienteIds,
      matchedPedidoIds,
    },
  };
}
