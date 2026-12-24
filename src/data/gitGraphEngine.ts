export interface GitSimulatedFile {
  path: string;
  status: 'A' | 'M' | 'R';
  summary: string;
}

export interface GitCommit {
  id: string;
  seq: number;
  message: string;
  parents: string[];
  branchOrigin: string;
  files: GitSimulatedFile[];
  configJs: string;
  isMerge?: boolean;
  isRevert?: boolean;
  revertedCommitId?: string;
}

export interface GitConflictState {
  sourceBranch: string;
  targetBranch: string;
  sourceCommitId: string;
  targetCommitId: string;
  fileName: string;
  beforeLines: string[];
  currentLines: string[];
  incomingLines: string[];
  afterLines: string[];
  resolvedChoice: 'current' | 'incoming' | 'both' | null;
}

export interface GitTerminalEntry {
  id: string;
  command: string;
  output: string[];
  tone: 'ok' | 'info' | 'warn' | 'error';
}

export interface GitMergeRecord {
  sourceBranch: string;
  targetBranch: string;
  commitId: string;
  fastForward: boolean;
  hadConflict: boolean;
  conflictChoice?: 'current' | 'incoming' | 'both';
}

export type GitPresetId = 'basic' | 'branch-merge' | 'conflict';

export interface GitRepoState {
  presetId: GitPresetId;
  commits: Record<string, GitCommit>;
  commitOrder: string[];
  branches: Record<string, string>;
  branchLanes: Record<string, number>;
  /** Records the commit where each non-main branch was originally created */
  branchBaseCommits: Record<string, string>;
  head: string;
  pendingConflict: GitConflictState | null;
  terminalHistory: GitTerminalEntry[];
  mergeRecords: GitMergeRecord[];
  seqCounter: number;
}

export interface GitBranchStyle {
  lane: number;
  name: string;
  stroke: string;
  fill: string;
  softBg: string;
  text: string;
  border: string;
}

const LANE_PALETTE: Omit<GitBranchStyle, 'lane' | 'name'>[] = [
  // Lane 0: main -> Azul
  {
    stroke: '#0284C7',
    fill: '#0284C7',
    softBg: '#E0F2FE',
    text: '#0369A1',
    border: '#7DD3FC',
  },
  // Lane 1: Verde
  {
    stroke: '#059669',
    fill: '#059669',
    softBg: '#D1FAE5',
    text: '#047857',
    border: '#6EE7B7',
  },
  // Lane 2: Ámbar
  {
    stroke: '#D97706',
    fill: '#D97706',
    softBg: '#FEF3C7',
    text: '#B45309',
    border: '#FCD34D',
  },
  // Lane 3+: Violeta
  {
    stroke: '#7C3AED',
    fill: '#7C3AED',
    softBg: '#EDE9FE',
    text: '#6D28D9',
    border: '#C4B5FD',
  },
];

export function getBranchStyle(branchName: string, lane: number): GitBranchStyle {
  const paletteIndex = lane === 0 ? 0 : ((lane - 1) % (LANE_PALETTE.length - 1)) + 1;
  return {
    lane,
    name: branchName,
    ...LANE_PALETTE[paletteIndex],
  };
}

export const GIT_MISSIONS_STORAGE_KEY = 'korabase_git_graph_missions_v1';

const BASE_CONFIG_JS = [
  '// config.js — Configuración global de la app',
  "export const APP_ENV = 'production';",
  'export const API_TIMEOUT = 3000;',
  'export const MAX_RETRIES = 2;',
].join('\n');

const MAIN_CONFLICT_LINES = [
  'export const API_TIMEOUT = 5000;',
  'export const MAX_RETRIES = 4;',
];

const FEATURE_CONFLICT_LINES = [
  'export const API_TIMEOUT = 8000;',
  'export const ENABLE_CACHE = true;',
];

function buildConfigFromLines(middleLines: string[]): string {
  return [
    '// config.js — Configuración global de la app',
    "export const APP_ENV = 'production';",
    ...middleLines,
  ].join('\n');
}

const HASH_POOL = [
  'a1b2',
  'c4d8',
  'e7f1',
  '9b3a',
  '4e6c',
  '7d2f',
  'f5a9',
  '2c8e',
  'b6d4',
  '8a1c',
  '3f9b',
  'd2e7',
  '6c4a',
  '1b8f',
  '5e2d',
  'a9c3',
  'e1b7',
  '4f8d',
  '9c2a',
  '7b5e',
];

function nextShortHash(seq: number, existing: Record<string, GitCommit>): string {
  if (seq < HASH_POOL.length && !existing[HASH_POOL[seq]]) {
    return HASH_POOL[seq];
  }
  let candidate = ((seq * 2654435761) >>> 0).toString(16).slice(0, 4).padStart(4, '0');
  let salt = 1;
  while (existing[candidate]) {
    candidate = (((seq + salt) * 2246822519) >>> 0)
      .toString(16)
      .slice(0, 4)
      .padStart(4, '0');
    salt += 1;
  }
  return candidate;
}

function inferSimulatedFiles(
  message: string,
  branchName: string,
  seq: number
): GitSimulatedFile[] {
  const lower = `${message} ${branchName}`.toLowerCase();
  if (lower.includes('login') || lower.includes('auth') || lower.includes('sesion')) {
    return [
      {
        path: 'src/auth/login.js',
        status: seq % 2 === 0 ? 'A' : 'M',
        summary: `Actualiza flujo de autenticación (${message})`,
      },
      {
        path: 'src/routes.js',
        status: 'M',
        summary: 'Registra ruta /login protegida',
      },
    ];
  }
  if (lower.includes('config') || lower.includes('timeout')) {
    return [
      {
        path: 'config.js',
        status: 'M',
        summary: `Ajusta parámetros de configuración (${message})`,
      },
    ];
  }
  if (lower.includes('test') || lower.includes('prueba')) {
    return [
      {
        path: 'tests/app.test.js',
        status: 'A',
        summary: `Añade cobertura de pruebas (${message})`,
      },
    ];
  }
  if (lower.includes('ui') || lower.includes('estilo') || lower.includes('css')) {
    return [
      {
        path: 'src/styles/theme.css',
        status: 'M',
        summary: `Refina estilos visuales (${message})`,
      },
    ];
  }
  const cleanBranch = branchName.replace(/[^a-z0-9]/gi, '-').toLowerCase();
  return [
    {
      path: branchName === 'main' ? 'src/app.js' : `src/${cleanBranch}.js`,
      status: 'M',
      summary: message,
    },
  ];
}

export function resolveGitPresetId(preset?: string): GitPresetId {
  if (preset === 'conflict' || preset === 'conflicto') return 'conflict';
  if (preset === 'branch-merge' || preset === 'ramas') return 'branch-merge';
  return 'basic';
}

export function createInitialGitRepo(presetId: GitPresetId = 'basic'): GitRepoState {
  if (presetId === 'conflict') {
    const root: GitCommit = {
      id: 'a1b2',
      seq: 0,
      message: 'Inicializa proyecto y config.js base',
      parents: [],
      branchOrigin: 'main',
      files: [
        { path: 'README.md', status: 'A', summary: 'Documentación inicial' },
        { path: 'config.js', status: 'A', summary: 'API_TIMEOUT = 3000, MAX_RETRIES = 2' },
      ],
      configJs: BASE_CONFIG_JS,
    };

    const featureCommit: GitCommit = {
      id: 'f4e1',
      seq: 1,
      message: 'Sube timeout a 8000ms y activa caché en config.js',
      parents: ['a1b2'],
      branchOrigin: 'feature/config',
      files: [
        {
          path: 'config.js',
          status: 'M',
          summary: 'API_TIMEOUT = 8000 + ENABLE_CACHE = true',
        },
      ],
      configJs: buildConfigFromLines(FEATURE_CONFLICT_LINES),
    };

    const mainCommit: GitCommit = {
      id: 'c4d8',
      seq: 2,
      message: 'Ajusta timeout a 5000ms y MAX_RETRIES = 4 en config.js',
      parents: ['a1b2'],
      branchOrigin: 'main',
      files: [
        {
          path: 'config.js',
          status: 'M',
          summary: 'API_TIMEOUT = 5000 + MAX_RETRIES = 4',
        },
      ],
      configJs: buildConfigFromLines(MAIN_CONFLICT_LINES),
    };

    return {
      presetId: 'conflict',
      commits: {
        a1b2: root,
        f4e1: featureCommit,
        c4d8: mainCommit,
      },
      commitOrder: ['a1b2', 'f4e1', 'c4d8'],
      branches: {
        main: 'c4d8',
        'feature/config': 'f4e1',
      },
      branchLanes: {
        main: 0,
        'feature/config': 1,
      },
      branchBaseCommits: {
        'feature/config': 'a1b2',
      },
      head: 'main',
      pendingConflict: null,
      terminalHistory: [
        {
          id: 'init-conflict',
          command: 'git status',
          output: [
            'En la rama main (commit c4d8).',
            'Escenario guiado listo: tanto main como feature/config editaron config.js.',
            'Ejecuta `git merge feature/config` o pulsa "Hacer Merge" para abrir el resolvedor de conflictos.',
          ],
          tone: 'info',
        },
      ],
      mergeRecords: [],
      seqCounter: 3,
    };
  }

  if (presetId === 'branch-merge') {
    const c0: GitCommit = {
      id: 'a1b2',
      seq: 0,
      message: 'Inicializa repositorio KoraBase',
      parents: [],
      branchOrigin: 'main',
      files: [
        { path: 'README.md', status: 'A', summary: 'Guía del repositorio' },
        { path: 'config.js', status: 'A', summary: 'Configuración inicial' },
      ],
      configJs: BASE_CONFIG_JS,
    };
    const c1: GitCommit = {
      id: 'c4d8',
      seq: 1,
      message: 'Configura enrutador principal',
      parents: ['a1b2'],
      branchOrigin: 'main',
      files: [{ path: 'src/routes.js', status: 'A', summary: 'Define rutas iniciales' }],
      configJs: BASE_CONFIG_JS,
    };
    return {
      presetId: 'branch-merge',
      commits: { a1b2: c0, c4d8: c1 },
      commitOrder: ['a1b2', 'c4d8'],
      branches: { main: 'c4d8' },
      branchLanes: { main: 0 },
      branchBaseCommits: {},
      head: 'main',
      pendingConflict: null,
      terminalHistory: [
        {
          id: 'init-bm',
          command: 'git status',
          output: [
            'En la rama main (2 commits). Árbol de trabajo limpio.',
            'Sugerencia: crea una rama nueva con `git branch feature/login` y cámbiate con `git switch feature/login`.',
          ],
          tone: 'info',
        },
      ],
      mergeRecords: [],
      seqCounter: 2,
    };
  }

  // Default 'basic'
  const root: GitCommit = {
    id: 'a1b2',
    seq: 0,
    message: 'Inicializa proyecto KoraBase',
    parents: [],
    branchOrigin: 'main',
    files: [
      { path: 'README.md', status: 'A', summary: 'Descripción del proyecto' },
      { path: 'src/app.js', status: 'A', summary: 'Punto de entrada inicial' },
      { path: 'config.js', status: 'A', summary: 'Configuración base del entorno' },
    ],
    configJs: BASE_CONFIG_JS,
  };

  return {
    presetId: 'basic',
    commits: { a1b2: root },
    commitOrder: ['a1b2'],
    branches: { main: 'a1b2' },
    branchLanes: { main: 0 },
    branchBaseCommits: {},
    head: 'main',
    pendingConflict: null,
    terminalHistory: [
      {
        id: 'init-basic',
        command: 'git init',
        output: [
          'Repositorio Git en memoria inicializado en rama main (commit inicial a1b2).',
          'Usa los botones guiados o escribe comandos reales abajo (ej. `git commit -m "Agrega navbar"`).',
        ],
        tone: 'info',
      },
    ],
    mergeRecords: [],
    seqCounter: 1,
  };
}

export function isAncestor(
  state: GitRepoState,
  possibleAncestorId: string,
  descendantId: string
): boolean {
  if (possibleAncestorId === descendantId) return true;
  const visited = new Set<string>();
  const queue = [descendantId];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr === possibleAncestorId) return true;
    if (visited.has(curr)) continue;
    visited.add(curr);
    const commit = state.commits[curr];
    if (commit) {
      for (const p of commit.parents) {
        if (!visited.has(p)) queue.push(p);
      }
    }
  }
  return false;
}

function findLowestCommonAncestor(
  state: GitRepoState,
  commitA: string,
  commitB: string
): string | null {
  const ancestorsA = new Set<string>();
  const queueA = [commitA];
  while (queueA.length > 0) {
    const curr = queueA.shift()!;
    if (ancestorsA.has(curr)) continue;
    ancestorsA.add(curr);
    const c = state.commits[curr];
    if (c) queueA.push(...c.parents);
  }
  const visitedB = new Set<string>();
  const queueB = [commitB];
  while (queueB.length > 0) {
    const curr = queueB.shift()!;
    if (ancestorsA.has(curr)) return curr;
    if (visitedB.has(curr)) continue;
    visitedB.add(curr);
    const c = state.commits[curr];
    if (c) queueB.push(...c.parents);
  }
  return null;
}

function appendLog(
  state: GitRepoState,
  command: string,
  output: string[],
  tone: GitTerminalEntry['tone']
): GitTerminalEntry[] {
  const entry: GitTerminalEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    command,
    output,
    tone,
  };
  return [...state.terminalHistory.slice(-18), entry];
}

export interface GitActionResult {
  state: GitRepoState;
  ok: boolean;
  feedback: string;
  openedConflict?: boolean;
  newCommitId?: string;
}

export function gitCreateCommit(
  state: GitRepoState,
  rawMessage: string,
  explicitCommand?: string
): GitActionResult {
  const command = explicitCommand ?? `git commit -m "${rawMessage.trim() || 'Actualiza código'}"`;
  if (state.pendingConflict) {
    const msg =
      'Hay un conflicto pendiente en config.js. Resuélvelo en el panel visual antes de hacer nuevos commits.';
    return {
      state: { ...state, terminalHistory: appendLog(state, command, [msg], 'error') },
      ok: false,
      feedback: msg,
    };
  }

  const message = rawMessage.trim() || `Actualiza ${state.head} (#${state.seqCounter})`;
  const parentId = state.branches[state.head];
  const parentCommit = state.commits[parentId];
  const newId = nextShortHash(state.seqCounter, state.commits);

  const newCommit: GitCommit = {
    id: newId,
    seq: state.seqCounter,
    message,
    parents: parentId ? [parentId] : [],
    branchOrigin: state.head,
    files: inferSimulatedFiles(message, state.head, state.seqCounter),
    configJs: parentCommit ? parentCommit.configJs : BASE_CONFIG_JS,
  };

  const nextState: GitRepoState = {
    ...state,
    commits: { ...state.commits, [newId]: newCommit },
    commitOrder: [...state.commitOrder, newId],
    branches: { ...state.branches, [state.head]: newId },
    seqCounter: state.seqCounter + 1,
    terminalHistory: appendLog(
      state,
      command,
      [
        `[${state.head} ${newId}] ${message}`,
        `${newCommit.files.length} archivo(s) guardado(s) en la instantánea.`,
      ],
      'ok'
    ),
  };

  return {
    state: nextState,
    ok: true,
    feedback: `Commit ${newId} creado en ${state.head}.`,
    newCommitId: newId,
  };
}

export function gitCreateBranch(
  state: GitRepoState,
  rawName: string,
  switchImmediately = false,
  explicitCommand?: string
): GitActionResult {
  const name = rawName.trim().replace(/\s+/g, '-');
  const command =
    explicitCommand ?? (switchImmediately ? `git switch -c ${name}` : `git branch ${name}`);

  if (state.pendingConflict) {
    const msg = 'Resuelve o aborta el conflicto de merge antes de crear otra rama.';
    return {
      state: { ...state, terminalHistory: appendLog(state, command, [msg], 'error') },
      ok: false,
      feedback: msg,
    };
  }

  if (!name || !/^[a-zA-Z0-9/_.-]+$/.test(name)) {
    const msg = 'Nombre de rama inválido. Usa letras, números, `/` o `-` (ej. feature/login).';
    return {
      state: { ...state, terminalHistory: appendLog(state, command, [msg], 'error') },
      ok: false,
      feedback: msg,
    };
  }

  if (state.branches[name]) {
    const msg = `La rama "${name}" ya existe. Usa \`git switch ${name}\` para moverte a ella.`;
    return {
      state: { ...state, terminalHistory: appendLog(state, command, [msg], 'warn') },
      ok: false,
      feedback: msg,
    };
  }

  const currentTip = state.branches[state.head];
  const nextLane = Math.max(0, ...Object.values(state.branchLanes)) + 1;

  const nextState: GitRepoState = {
    ...state,
    branches: { ...state.branches, [name]: currentTip },
    branchLanes: { ...state.branchLanes, [name]: nextLane },
    branchBaseCommits: { ...state.branchBaseCommits, [name]: currentTip },
    head: switchImmediately ? name : state.head,
    terminalHistory: appendLog(
      state,
      command,
      switchImmediately
        ? [`Rama "${name}" creada en ${currentTip} y HEAD movido a ${name}.`]
        : [
            `Rama "${name}" creada apuntando al commit ${currentTip}.`,
            `Ahora usa \`git switch ${name}\` o "Cambiar de Rama" para mover HEAD.`,
          ],
      'ok'
    ),
  };

  return {
    state: nextState,
    ok: true,
    feedback: switchImmediately
      ? `Rama ${name} creada y activa (HEAD → ${name}).`
      : `Rama ${name} creada en ${currentTip}.`,
  };
}

export function gitSwitchBranch(
  state: GitRepoState,
  targetBranch: string,
  explicitCommand?: string
): GitActionResult {
  const name = targetBranch.trim();
  const command = explicitCommand ?? `git switch ${name}`;

  if (state.pendingConflict) {
    const msg =
      'No puedes cambiar de rama mientras hay un conflicto abierto en config.js. Resuélvelo o usa `git merge --abort`.';
    return {
      state: { ...state, terminalHistory: appendLog(state, command, [msg], 'error') },
      ok: false,
      feedback: msg,
    };
  }

  if (!state.branches[name]) {
    const available = Object.keys(state.branches).join(', ');
    const msg = `No existe la rama "${name}". Ramas disponibles: ${available}.`;
    return {
      state: { ...state, terminalHistory: appendLog(state, command, [msg], 'error') },
      ok: false,
      feedback: msg,
    };
  }

  if (state.head === name) {
    const msg = `HEAD ya está en la rama "${name}" (${state.branches[name]}).`;
    return {
      state: { ...state, terminalHistory: appendLog(state, command, [msg], 'info') },
      ok: true,
      feedback: msg,
    };
  }

  const nextState: GitRepoState = {
    ...state,
    head: name,
    terminalHistory: appendLog(
      state,
      command,
      [`Cambiado a la rama "${name}" (HEAD → ${state.branches[name]}).`],
      'ok'
    ),
  };

  return {
    state: nextState,
    ok: true,
    feedback: `HEAD movido a ${name}.`,
  };
}

export function gitMergeBranch(
  state: GitRepoState,
  sourceBranch: string,
  explicitCommand?: string
): GitActionResult {
  const src = sourceBranch.trim();
  const command = explicitCommand ?? `git merge ${src}`;

  if (state.pendingConflict) {
    const msg = 'Ya existe un conflicto de merge pendiente en config.js.';
    return {
      state: { ...state, terminalHistory: appendLog(state, command, [msg], 'warn') },
      ok: false,
      feedback: msg,
    };
  }

  if (!state.branches[src]) {
    const available = Object.keys(state.branches)
      .filter((b) => b !== state.head)
      .join(', ');
    const msg = available
      ? `No existe la rama "${src}". Puedes fusionar: ${available}.`
      : `No existe la rama "${src}". Crea otra rama primero.`;
    return {
      state: { ...state, terminalHistory: appendLog(state, command, [msg], 'error') },
      ok: false,
      feedback: msg,
    };
  }

  if (src === state.head) {
    const msg = `No puedes fusionar "${src}" consigo misma. Cambia primero a la rama destino (ej. \`git switch main\`).`;
    return {
      state: { ...state, terminalHistory: appendLog(state, command, [msg], 'warn') },
      ok: false,
      feedback: msg,
    };
  }

  const targetBranch = state.head;
  const targetTip = state.branches[targetBranch];
  const sourceTip = state.branches[src];

  if (isAncestor(state, sourceTip, targetTip)) {
    const msg = `La rama "${targetBranch}" ya incluye todos los cambios de "${src}" (Already up to date).`;
    return {
      state: { ...state, terminalHistory: appendLog(state, command, [msg], 'info') },
      ok: true,
      feedback: msg,
    };
  }

  // Case 1: Fast-forward (target is ancestor of source)
  if (isAncestor(state, targetTip, sourceTip)) {
    // Create a clean merge commit OR fast-forward? Wait:
    // Moving target pointer directly is real fast-forward Git behavior!
    // Let's do authentic Fast-Forward so learners see HEAD + main slide forward onto feature's tip!
    const nextState: GitRepoState = {
      ...state,
      branches: { ...state.branches, [targetBranch]: sourceTip },
      mergeRecords: [
        ...state.mergeRecords,
        {
          sourceBranch: src,
          targetBranch,
          commitId: sourceTip,
          fastForward: true,
          hadConflict: false,
        },
      ],
      terminalHistory: appendLog(
        state,
        command,
        [
          `Actualizando ${targetTip}..${sourceTip} (Fast-forward)`,
          `La rama "${targetBranch}" avanzó limpiamente hasta ${sourceTip} incluyendo "${src}".`,
        ],
        'ok'
      ),
    };

    return {
      state: nextState,
      ok: true,
      feedback: `Merge (fast-forward) completado: ${targetBranch} ahora incluye ${src}.`,
      newCommitId: sourceTip,
    };
  }

  // Case 2: Diverged branches — check 3-way conflict on config.js!
  const lcaId = findLowestCommonAncestor(state, targetTip, sourceTip);
  const baseConfig = lcaId ? state.commits[lcaId]?.configJs ?? BASE_CONFIG_JS : BASE_CONFIG_JS;
  const targetConfig = state.commits[targetTip]?.configJs ?? BASE_CONFIG_JS;
  const sourceConfig = state.commits[sourceTip]?.configJs ?? BASE_CONFIG_JS;

  if (targetConfig !== baseConfig && sourceConfig !== baseConfig && targetConfig !== sourceConfig) {
    const targetBody = targetConfig.split('\n').slice(2);
    const sourceBody = sourceConfig.split('\n').slice(2);
    const conflict: GitConflictState = {
      sourceBranch: src,
      targetBranch,
      sourceCommitId: sourceTip,
      targetCommitId: targetTip,
      fileName: 'config.js',
      beforeLines: [
        '// config.js — Configuración global de la app',
        "export const APP_ENV = 'production';",
      ],
      currentLines: targetBody.length > 0 ? targetBody : MAIN_CONFLICT_LINES,
      incomingLines: sourceBody.length > 0 ? sourceBody : FEATURE_CONFLICT_LINES,
      afterLines: [],
      resolvedChoice: null,
    };

    const nextState: GitRepoState = {
      ...state,
      pendingConflict: conflict,
      terminalHistory: appendLog(
        state,
        command,
        [
          `Auto-fusionando config.js`,
          `CONFLICTO (contenido): Conflicto de fusión en config.js`,
          `Fusión automática detenida. Elige una resolución en el panel "Conflicto detectado" y confirma el commit.`,
        ],
        'warn'
      ),
    };

    return {
      state: nextState,
      ok: true,
      openedConflict: true,
      feedback: `Conflicto detectado en config.js entre ${targetBranch} y ${src}.`,
    };
  }

  // Case 3: Clean 3-way merge commit
  const newId = nextShortHash(state.seqCounter, state.commits);
  const mergedConfig = targetConfig !== baseConfig ? targetConfig : sourceConfig;
  const mergeCommit: GitCommit = {
    id: newId,
    seq: state.seqCounter,
    message: `Merge rama '${src}' en ${targetBranch}`,
    parents: [targetTip, sourceTip],
    branchOrigin: targetBranch,
    files: [
      {
        path: 'src/app.js',
        status: 'M',
        summary: `Integra cambios de ${src} (${sourceTip}) con ${targetBranch} (${targetTip})`,
      },
    ],
    configJs: mergedConfig,
    isMerge: true,
  };

  const nextState: GitRepoState = {
    ...state,
    commits: { ...state.commits, [newId]: mergeCommit },
    commitOrder: [...state.commitOrder, newId],
    branches: { ...state.branches, [targetBranch]: newId },
    seqCounter: state.seqCounter + 1,
    mergeRecords: [
      ...state.mergeRecords,
      {
        sourceBranch: src,
        targetBranch,
        commitId: newId,
        fastForward: false,
        hadConflict: false,
      },
    ],
    terminalHistory: appendLog(
      state,
      command,
      [
        `Merge realizado mediante estrategia 'ort'.`,
        `[${targetBranch} ${newId}] Merge rama '${src}' en ${targetBranch}`,
      ],
      'ok'
    ),
  };

  return {
    state: nextState,
    ok: true,
    feedback: `Merge completado: nuevo commit ${newId} une ${targetBranch} y ${src}.`,
    newCommitId: newId,
  };
}

export function gitResolveConflict(
  state: GitRepoState,
  choice: 'current' | 'incoming' | 'both'
): GitActionResult {
  const conflict = state.pendingConflict;
  if (!conflict) {
    return {
      state,
      ok: false,
      feedback: 'No hay ningún conflicto activo que resolver.',
    };
  }

  const chosenMiddleLines =
    choice === 'current'
      ? conflict.currentLines
      : choice === 'incoming'
        ? conflict.incomingLines
        : [
            // Combine intelligently keeping both MAX_RETRIES and ENABLE_CACHE without duplicate API_TIMEOUT
            'export const API_TIMEOUT = 8000;',
            'export const MAX_RETRIES = 4;',
            'export const ENABLE_CACHE = true;',
          ];

  const resolvedConfig = [
    ...conflict.beforeLines,
    ...chosenMiddleLines,
    ...conflict.afterLines,
  ].join('\n');

  const newId = nextShortHash(state.seqCounter, state.commits);
  const choiceLabel =
    choice === 'current'
      ? `Aceptar actual (${conflict.targetBranch})`
      : choice === 'incoming'
        ? `Aceptar entrante (${conflict.sourceBranch})`
        : 'Combinar ambas versiones';

  const resolutionCommit: GitCommit = {
    id: newId,
    seq: state.seqCounter,
    message: `Merge '${conflict.sourceBranch}' en ${conflict.targetBranch} (resuelve config.js)`,
    parents: [conflict.targetCommitId, conflict.sourceCommitId],
    branchOrigin: conflict.targetBranch,
    files: [
      {
        path: conflict.fileName,
        status: 'M',
        summary: `Conflicto resuelto: ${choiceLabel}`,
      },
    ],
    configJs: resolvedConfig,
    isMerge: true,
  };

  const nextState: GitRepoState = {
    ...state,
    commits: { ...state.commits, [newId]: resolutionCommit },
    commitOrder: [...state.commitOrder, newId],
    branches: { ...state.branches, [conflict.targetBranch]: newId },
    pendingConflict: null,
    seqCounter: state.seqCounter + 1,
    mergeRecords: [
      ...state.mergeRecords,
      {
        sourceBranch: conflict.sourceBranch,
        targetBranch: conflict.targetBranch,
        commitId: newId,
        fastForward: false,
        hadConflict: true,
        conflictChoice: choice,
      },
    ],
    terminalHistory: appendLog(
      state,
      `git add ${conflict.fileName} && git commit -m "Resuelve conflicto en ${conflict.fileName}"`,
      [
        `[${conflict.targetBranch} ${newId}] Conflicto resuelto (${choiceLabel}).`,
        choice === 'both'
          ? 'Se conservaron MAX_RETRIES y ENABLE_CACHE sin marcadores <<< === >>>.'
          : 'Merge finalizado sin marcadores de conflicto. Nota: la otra rama perdió su configuración exclusiva.',
      ],
      'ok'
    ),
  };

  return {
    state: nextState,
    ok: true,
    feedback: `Conflicto resuelto en commit ${newId} (${choiceLabel}).`,
    newCommitId: newId,
  };
}

export function gitAbortMerge(state: GitRepoState): GitActionResult {
  if (!state.pendingConflict) {
    const msg = 'No hay ningún merge en curso para abortar.';
    return {
      state: {
        ...state,
        terminalHistory: appendLog(state, 'git merge --abort', [msg], 'info'),
      },
      ok: false,
      feedback: msg,
    };
  }
  const nextState: GitRepoState = {
    ...state,
    pendingConflict: null,
    terminalHistory: appendLog(
      state,
      'git merge --abort',
      ['Fusión cancelada. El repositorio volvió al estado previo sin perder datos.'],
      'info'
    ),
  };
  return {
    state: nextState,
    ok: true,
    feedback: 'Merge cancelado de forma segura.',
  };
}

export function gitRevertHead(state: GitRepoState, explicitCommand?: string): GitActionResult {
  const command = explicitCommand ?? 'git revert HEAD';
  if (state.pendingConflict) {
    const msg = 'Resuelve o aborta el conflicto actual antes de ejecutar `git revert`.';
    return {
      state: { ...state, terminalHistory: appendLog(state, command, [msg], 'error') },
      ok: false,
      feedback: msg,
    };
  }

  const currentId = state.branches[state.head];
  const currentCommit = state.commits[currentId];
  if (!currentCommit || currentCommit.parents.length === 0) {
    const msg = 'No puedes revertir el commit inicial raíz del repositorio.';
    return {
      state: { ...state, terminalHistory: appendLog(state, command, [msg], 'warn') },
      ok: false,
      feedback: msg,
    };
  }

  const parentCommit = state.commits[currentCommit.parents[0]];
  const newId = nextShortHash(state.seqCounter, state.commits);
  const revertCommit: GitCommit = {
    id: newId,
    seq: state.seqCounter,
    message: `Revert "${currentCommit.message}"`,
    parents: [currentId],
    branchOrigin: state.head,
    files: currentCommit.files.map((f) => ({
      path: f.path,
      status: 'R',
      summary: `Revierte cambios del commit ${currentId}`,
    })),
    configJs: parentCommit ? parentCommit.configJs : BASE_CONFIG_JS,
    isRevert: true,
    revertedCommitId: currentId,
  };

  const nextState: GitRepoState = {
    ...state,
    commits: { ...state.commits, [newId]: revertCommit },
    commitOrder: [...state.commitOrder, newId],
    branches: { ...state.branches, [state.head]: newId },
    seqCounter: state.seqCounter + 1,
    terminalHistory: appendLog(
      state,
      command,
      [
        `[${state.head} ${newId}] Revert "${currentCommit.message}"`,
        `Commit ${currentId} revertido de forma segura sin borrar el historial.`,
      ],
      'ok'
    ),
  };

  return {
    state: nextState,
    ok: true,
    feedback: `Commit inverso ${newId} creado para revertir ${currentId}.`,
    newCommitId: newId,
  };
}

export function executeGitCommand(state: GitRepoState, rawInput: string): GitActionResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { state, ok: false, feedback: '' };
  }

  if (/^clear$/i.test(trimmed)) {
    return {
      state: { ...state, terminalHistory: [] },
      ok: true,
      feedback: 'Terminal limpiada.',
    };
  }

  if (/^(help|git\s+--help|git\s+help)$/i.test(trimmed)) {
    const lines = [
      'Comandos soportados en este simulador offline:',
      '  git status                      -> estado actual y rama HEAD',
      '  git commit -m "mensaje"         -> crea un nuevo commit en la rama actual',
      '  git branch <nombre>             -> crea una rama nueva (sin cambiar)',
      '  git switch <rama>               -> cambia HEAD a otra rama',
      '  git checkout <rama>             -> alternativa clásica a git switch',
      '  git switch -c <rama>            -> crea y cambia de rama en un paso',
      '  git merge <rama>                -> fusiona <rama> hacia la rama actual',
      '  git merge --abort               -> cancela un conflicto de merge activo',
      '  git log                         -> historial de commits desde HEAD',
      '  git revert HEAD                 -> revierte el último commit de forma segura',
    ];
    return {
      state: { ...state, terminalHistory: appendLog(state, trimmed, lines, 'info') },
      ok: true,
      feedback: 'Mostrando comandos disponibles.',
    };
  }

  // git status
  if (/^git\s+status$/i.test(trimmed)) {
    const currentId = state.branches[state.head];
    const lines = state.pendingConflict
      ? [
          `En la rama ${state.head}`,
          `Tienes rutas no fusionadas (CONFLICTO en ${state.pendingConflict.fileName}).`,
          `Usa el panel visual de resolución o ejecuta \`git merge --abort\`.`,
        ]
      : [
          `En la rama ${state.head} (HEAD -> ${currentId})`,
          `Ramas locales: ${Object.keys(state.branches).join(', ')}`,
          `Total de commits en el grafo: ${state.commitOrder.length}. Árbol limpio.`,
        ];
    return {
      state: { ...state, terminalHistory: appendLog(state, trimmed, lines, 'info') },
      ok: true,
      feedback: `Estado mostrado para ${state.head}.`,
    };
  }

  // git log / git log --oneline
  if (/^git\s+log(?:\s+--oneline)?$/i.test(trimmed)) {
    const visited = new Set<string>();
    const ordered: GitCommit[] = [];
    const stack = [state.branches[state.head]];
    while (stack.length > 0) {
      const id = stack.shift()!;
      if (!id || visited.has(id)) continue;
      visited.add(id);
      const c = state.commits[id];
      if (!c) continue;
      ordered.push(c);
      for (const p of c.parents) {
        if (!visited.has(p)) stack.push(p);
      }
    }
    ordered.sort((a, b) => b.seq - a.seq);
    const lines = ordered.slice(0, 8).map((c) => {
      const refs = Object.entries(state.branches)
        .filter(([, tip]) => tip === c.id)
        .map(([b]) => (b === state.head ? `HEAD -> ${b}` : b));
      const refStr = refs.length > 0 ? ` (${refs.join(', ')})` : '';
      return `${c.id}${refStr} ${c.message}`;
    });
    return {
      state: { ...state, terminalHistory: appendLog(state, trimmed, lines, 'info') },
      ok: true,
      feedback: `Historial de ${ordered.length} commit(s) mostrado.`,
    };
  }

  // git commit -m "..." or -am "..."
  const commitMatch = trimmed.match(/^git\s+commit\s+-(?:a?m)\s+(?:"([^"]+)"|'([^']+)'|(.+))$/i);
  if (commitMatch) {
    const msg = (commitMatch[1] ?? commitMatch[2] ?? commitMatch[3] ?? '').trim();
    return gitCreateCommit(state, msg, trimmed);
  }
  if (/^git\s+commit$/i.test(trimmed)) {
    const msg = 'Incluye un mensaje: ejemplo `git commit -m "Agrega pantalla de login"`.';
    return {
      state: { ...state, terminalHistory: appendLog(state, trimmed, [msg], 'warn') },
      ok: false,
      feedback: msg,
    };
  }

  // git branch (list)
  if (/^git\s+branch$/i.test(trimmed)) {
    const lines = Object.keys(state.branches).map((b) =>
      b === state.head ? `* ${b} (${state.branches[b]})` : `  ${b} (${state.branches[b]})`
    );
    return {
      state: { ...state, terminalHistory: appendLog(state, trimmed, lines, 'info') },
      ok: true,
      feedback: 'Ramas listadas.',
    };
  }

  // git branch <name>
  const branchCreateMatch = trimmed.match(/^git\s+branch\s+([^\s]+)$/i);
  if (branchCreateMatch) {
    return gitCreateBranch(state, branchCreateMatch[1], false, trimmed);
  }

  // git switch -c <name> or git checkout -b <name>
  const switchCreateMatch = trimmed.match(
    /^git\s+(?:switch\s+-c|checkout\s+-b)\s+([^\s]+)$/i
  );
  if (switchCreateMatch) {
    return gitCreateBranch(state, switchCreateMatch[1], true, trimmed);
  }

  // git switch <name> or git checkout <name>
  const switchMatch = trimmed.match(/^git\s+(?:switch|checkout)\s+([^\s]+)$/i);
  if (switchMatch) {
    return gitSwitchBranch(state, switchMatch[1], trimmed);
  }

  // git merge --abort
  if (/^git\s+merge\s+--abort$/i.test(trimmed)) {
    return gitAbortMerge(state);
  }

  // git merge <branch>
  const mergeMatch = trimmed.match(/^git\s+merge\s+([^\s]+)$/i);
  if (mergeMatch) {
    return gitMergeBranch(state, mergeMatch[1], trimmed);
  }

  // git revert HEAD
  if (/^git\s+revert\s+HEAD$/i.test(trimmed)) {
    return gitRevertHead(state, trimmed);
  }

  const errMsg =
    'Comando no reconocido. Prueba: `git status`, `git commit -m "mensaje"`, `git branch <nombre>`, `git switch <rama>`, `git checkout <rama>`, `git merge <rama>`, `git log` o `git revert HEAD`.';
  return {
    state: { ...state, terminalHistory: appendLog(state, trimmed, [errMsg], 'error') },
    ok: false,
    feedback: errMsg,
  };
}

export interface GitMission {
  id: string;
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  description: string;
  hint: string;
  requiresConflictPreset?: boolean;
  verify: (state: GitRepoState) => boolean;
}

export const GIT_MISSIONS: GitMission[] = [
  {
    id: 'g1-primer-commit-main',
    number: 1,
    title: 'Haz tu primer commit en main',
    description: 'Crea al menos un commit nuevo directamente sobre la rama principal main.',
    hint: 'Asegúrate de estar en main y pulsa "Nuevo Commit" o escribe `git commit -m "Primer avance"`.',
    verify: (state) => {
      if (state.presetId === 'conflict') return false;
      const mainCommits = state.commitOrder
        .map((id) => state.commits[id])
        .filter((c) => c && c.branchOrigin === 'main' && !c.isRevert);
      return mainCommits.length >= 2;
    },
  },
  {
    id: 'g2-crear-feature-login',
    number: 2,
    title: 'Crea una rama feature/login y cámbiate a ella',
    description: 'Crea la rama `feature/login` y mueve el puntero HEAD para trabajar dentro de ella.',
    hint: 'Usa `git branch feature/login` y `git switch feature/login` (o `git switch -c feature/login`).',
    verify: (state) =>
      Boolean(state.branches['feature/login']) && state.head === 'feature/login',
  },
  {
    id: 'g3-dos-commits-feature-login',
    number: 3,
    title: 'Haz 2 commits en feature/login sin tocar main',
    description:
      'Avanza 2 commits nuevos en la rama `feature/login` manteniendo a `main` intacta en su punto de partida.',
    hint: 'Con HEAD en `feature/login`, crea 2 commits seguidos sin cambiar a `main`.',
    verify: (state) => {
      const featureTip = state.branches['feature/login'];
      const mainTip = state.branches['main'];
      const baseCommit = state.branchBaseCommits['feature/login'];
      if (!featureTip || !mainTip || !baseCommit) return false;
      const featureCommits = state.commitOrder
        .map((id) => state.commits[id])
        .filter((c) => c && c.branchOrigin === 'feature/login');
      return featureCommits.length >= 2 && mainTip === baseCommit;
    },
  },
  {
    id: 'g4-merge-feature-login-main',
    number: 4,
    title: 'Regresa a main y fusiona (merge) feature/login',
    description:
      'Vuelve a `main` y ejecuta `git merge feature/login` para integrar los cambios de la rama.',
    hint: 'Ejecuta `git switch main` y luego `git merge feature/login` (o usa los botones guiados).',
    verify: (state) => {
      const hasFeatureCommits = state.commitOrder
        .map((id) => state.commits[id])
        .some((c) => c && c.branchOrigin === 'feature/login');
      const mergedFeatureIntoMain = state.mergeRecords.some(
        (m) => m.targetBranch === 'main' && m.sourceBranch === 'feature/login'
      );
      return state.head === 'main' && hasFeatureCommits && mergedFeatureIntoMain;
    },
  },
  {
    id: 'g5-resolver-conflicto-merge',
    number: 5,
    title: 'Resuelve un conflicto de merge sin perder cambios clave',
    description:
      'Carga el escenario de conflicto en `config.js`, ejecuta el merge de `feature/config` y conserva ambos cambios clave.',
    hint: 'Pulsa "Cargar escenario de conflicto", haz merge de `feature/config` y elige "Combinar ambas" para conservar MAX_RETRIES y ENABLE_CACHE.',
    requiresConflictPreset: true,
    verify: (state) =>
      state.mergeRecords.some(
        (m) => m.hadConflict && m.conflictChoice === 'both'
      ),
  },
];
