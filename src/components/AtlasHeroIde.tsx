import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Compass,
  FlaskConical,
  GitBranch,
  Pause,
  Play,
  Search,
  Terminal,
} from '../lib/icons';
import { KoraMascot } from './KoraMascot';

interface CodeTokenLine {
  text: string;
  kind: 'comment' | 'keyword' | 'code' | 'blank';
  badge?: string;
}

interface IdeFileNode {
  id: string;
  folder: string;
  fileName: string;
  extBadge: string;
  extColorClass: string;
  stageTag: string;
  language: string;
  terminalCmd: string;
  terminalOut: string;
  lines: CodeTokenLine[];
}

const IDE_WORKSPACE_FILES: IdeFileNode[] = [
  {
    id: 'python',
    folder: 'fundamentos',
    fileName: 'algoritmo.py',
    extBadge: 'PY',
    extColorClass: 'bg-[#E0F2FE] text-[#0369A1] dark:bg-[#0EA5E9]/20 dark:text-[#7DD3FC]',
    stageTag: 'Etapa 1 · Python real',
    language: 'Python 3 (Pyodide)',
    terminalCmd: '$ python fundamentos/algoritmo.py',
    terminalOut: '✓ calcular_envio(65, False) => 0  |  4/4 tests pasados (11 ms)',
    lines: [
      { text: '# Paso 1: piensa en Entrada -> Proceso -> Salida', kind: 'comment' },
      { text: 'def calcular_envio(subtotal: float, es_vip: bool):', kind: 'keyword' },
      { text: '    if es_vip or subtotal >= 50:', kind: 'code' },
      { text: '        return 0  # Envío gratis', kind: 'code', badge: '✓ Caso normal' },
      { text: '    return 7.50', kind: 'code', badge: '✓ Caso borde' },
      { text: 'print(calcular_envio(65, False))', kind: 'keyword' },
    ],
  },
  {
    id: 'sql',
    folder: 'datos',
    fileName: 'ventas.sql',
    extBadge: 'SQL',
    extColorClass: 'bg-[#EEF2FF] text-[#4338CA] dark:bg-[#6366F1]/20 dark:text-[#C7D2FE]',
    stageTag: 'Etapa 1–4 · SQLite WASM',
    language: 'SQLite 3',
    terminalCmd: '$ sqlite3 tienda.db < datos/ventas.sql',
    terminalOut: '✓ 3 filas exactas: Hardware ($4,820) · Cursos ($3,190) · Libros ($940)',
    lines: [
      { text: '-- Paso 2: consulta datos reales sin hojas rotas', kind: 'comment' },
      { text: 'SELECT categoria, SUM(total) AS ingresos', kind: 'keyword' },
      { text: 'FROM pedidos', kind: 'code' },
      { text: "WHERE estado = 'pagado'", kind: 'code' },
      { text: 'GROUP BY categoria', kind: 'code' },
      { text: 'ORDER BY ingresos DESC;', kind: 'keyword', badge: '✓ Índice OK' },
    ],
  },
  {
    id: 'api',
    folder: 'backend',
    fileName: 'pagos.ts',
    extBadge: 'TS',
    extColorClass: 'bg-[#F5F3FF] text-[#6D28D9] dark:bg-[#8B5CF6]/20 dark:text-[#DDD6FE]',
    stageTag: 'Etapa 3 · Backend & APIs',
    language: 'TypeScript',
    terminalCmd: '$ curl -X POST /api/pagos -H "Idempotency-Key: k91"',
    terminalOut: '✓ HTTP 201 Created · {"status":"aprobado"} · Sin doble cobro',
    lines: [
      { text: '// Paso 3: protege tu API contra reintentos', kind: 'comment' },
      { text: 'app.post("/api/pagos", requireAuth, (req, res) => {', kind: 'keyword' },
      { text: '  const key = req.header("Idempotency-Key");', kind: 'code' },
      { text: '  if (!key) return res.status(400).json({ err: "key" });', kind: 'code', badge: '✓ Validado' },
      { text: '  return res.status(201).json({ status: "aprobado" });', kind: 'code' },
      { text: '});', kind: 'keyword' },
    ],
  },
  {
    id: 'prod',
    folder: 'despliegue',
    fileName: 'ci-cd.yml',
    extBadge: 'YML',
    extColorClass: 'bg-[#FEF3C7] text-[#B45309] dark:bg-[#F59E0B]/20 dark:text-[#FDE68A]',
    stageTag: 'Etapa 4 · Producción',
    language: 'YAML · CI/CD',
    terminalCmd: '$ korabase deploy --env=production --verify',
    terminalOut: '✓ Build OK · Contenedor USER node · https://mi-app.dev (200 OK)',
    lines: [
      { text: '# Paso 4: automatiza pruebas antes de publicar', kind: 'comment' },
      { text: 'jobs:', kind: 'keyword' },
      { text: '  publicar:', kind: 'code' },
      { text: '    - run: npm ci && npm test', kind: 'code', badge: '✓ 100% pass' },
      { text: '    - run: docker build --target=prod .', kind: 'code', badge: '✓ Seguro' },
      { text: '    - deploy: https://mi-app.dev', kind: 'keyword' },
    ],
  },
];

interface AtlasHeroIdeProps {
  hasProgress: boolean;
  resumeLabel?: string;
  completedCount: number;
  totalLessons: number;
  onStartOrContinue: () => void;
  onOpenRoute: () => void;
}

export const AtlasHeroIde: React.FC<AtlasHeroIdeProps> = ({
  hasProgress,
  resumeLabel,
  completedCount,
  totalLessons,
  onStartOrContinue,
  onOpenRoute,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [typedChars, setTypedChars] = useState(0);

  const file = IDE_WORKSPACE_FILES[activeIdx];
  const fullChars = file.lines.reduce((acc, l) => acc + l.text.length, 0);

  useEffect(() => {
    if (!isPlaying) {
      setTypedChars(fullChars);
      return;
    }

    if (typedChars < fullChars) {
      const timer = window.setTimeout(() => {
        setTypedChars((prev) => prev + 1);
      }, 22);
      return () => window.clearTimeout(timer);
    }

    const holdTimer = window.setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % IDE_WORKSPACE_FILES.length);
      setTypedChars(0);
    }, 2800);
    return () => window.clearTimeout(holdTimer);
  }, [isPlaying, typedChars, fullChars]);

  const handleSelectFile = (idx: number) => {
    setActiveIdx(idx);
    setTypedChars(
      isPlaying ? 0 : IDE_WORKSPACE_FILES[idx].lines.reduce((a, l) => a + l.text.length, 0)
    );
  };

  let remaining = typedChars;
  let cursorPlaced = false;
  const renderedLines = file.lines.map((line, idx) => {
    const len = line.text.length;
    const take = Math.max(0, Math.min(len, remaining));
    remaining -= take;
    const isComplete = take >= len;
    const isActiveLine =
      !cursorPlaced && (take < len || (idx === file.lines.length - 1 && isComplete));
    if (isActiveLine) cursorPlaced = true;
    return {
      ...line,
      visibleText: line.text.slice(0, take),
      isComplete,
      showCursor: isActiveLine,
    };
  });

  const isSlideFinished = typedChars >= fullChars;

  return (
    <section className="relative rounded-[28px] overflow-hidden border border-[#E5E7F5] dark:border-[#242B52] bg-gradient-to-br from-[#FFFFFF] via-[#F8F9FF] to-[#EEF0FF] dark:from-[#10132A] dark:via-[#121633] dark:to-[#161B3D] shadow-[0_14px_40px_-18px_rgba(30,27,75,0.12)]">
      {/* Delicate QuickSpace-inspired SVG dotted orbital arcs & soft pastel geometric shapes */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-75 dark:opacity-30"
        viewBox="0 0 1200 540"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M -60 440 Q 240 240 520 350 T 1260 120"
          stroke="#C7D2FE"
          strokeWidth="1.6"
          strokeDasharray="5 7"
        />
        <circle
          cx="1040"
          cy="110"
          r="185"
          stroke="#C7D2FE"
          strokeWidth="1.5"
          strokeDasharray="5 7"
        />
        <circle
          cx="120"
          cy="490"
          r="130"
          stroke="#DDD6FE"
          strokeWidth="1.5"
          strokeDasharray="4 7"
        />
        {/* Coral pink half-circle accent */}
        <path
          d="M 520 42 A 16 16 0 0 0 552 42 Z"
          fill="#F472B6"
          opacity="0.72"
          transform="rotate(14 536 42)"
        />
        {/* Warm amber crescent accent */}
        <path
          d="M 54 318 A 14 14 0 0 1 78 334 A 11 11 0 0 0 54 318 Z"
          fill="#FBBF24"
          opacity="0.85"
        />
        {/* Soft indigo floating dot */}
        <circle cx="1138" cy="462" r="7" fill="#6366F1" opacity="0.45" />
      </svg>

      {/* Soft radial pastel glow behind IDE */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-6 w-80 h-80 rounded-full bg-[#6366F1]/12 dark:bg-[#6366F1]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-12 w-72 h-72 rounded-full bg-[#EC4899]/8 dark:bg-[#EC4899]/10 blur-3xl"
      />

      <div className="relative z-10 px-5 sm:px-8 lg:px-11 py-8 sm:py-11">
        {/* Asymmetric 2-Column SaaS Split Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT COLUMN: Editorial Headline + CTAs + Metrics */}
          <div className="lg:col-span-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-[#191E42] border border-[#E0E7FF] dark:border-[#2E3668] text-xs font-extrabold text-[#4338CA] dark:text-[#A5B4FC] shadow-2xs">
              {/* Self-drawing SVG infinity micro-animation */}
              <svg width="26" height="14" viewBox="0 0 56 26" fill="none" aria-hidden="true">
                <path
                  d="M15 21 C7 21 4 15 4 13 C4 11 7 5 15 5 C24 5 32 21 41 21 C49 21 52 15 52 13 C52 11 49 5 41 5 C32 5 24 21 15 21 Z"
                  stroke="#E2E8F0"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <path
                  d="M15 21 C7 21 4 15 4 13 C4 11 7 5 15 5 C24 5 32 21 41 21 C49 21 52 15 52 13 C52 11 49 5 41 5 C32 5 24 21 15 21 Z"
                  stroke="url(#koraInfGrad)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  className="kora-svg-draw"
                />
                <defs>
                  <linearGradient id="koraInfGrad" x1="0" y1="0" x2="56" y2="26" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#4F46E5" />
                    <stop offset="55%" stopColor="#EC4899" />
                    <stop offset="100%" stopColor="#F59E0B" />
                  </linearGradient>
                </defs>
              </svg>
              <span>KoraBase Atlas · Academia Interactiva</span>
            </div>

            <h1 className="mt-5 text-3xl sm:text-4xl xl:text-[46px] font-extrabold tracking-tight leading-[1.09] text-[#13163B] dark:text-white">
              Aprende a programar,{' '}
              <span className="bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#EC4899] bg-clip-text text-transparent">
                practica real
              </span>{' '}
              y llega a producción.
            </h1>

            <p className="mt-4 text-base sm:text-[17px] text-[#333A5C] dark:text-[#CBD5E1] leading-relaxed max-w-xl mx-auto lg:mx-0">
              Ejecuta Python, SQL y JavaScript reales en tu navegador, entrena en 15 simuladores interactivos y avanza paso a paso con retos claros.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={onStartOrContinue}
                className="btn-tactile-primary group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-extrabold text-[15px] transition-all cursor-pointer"
              >
                <span>
                  {hasProgress && resumeLabel
                    ? `Continuar: ${resumeLabel}`
                    : 'Empezar Lección 1.1 gratis'}
                </span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={onOpenRoute}
                className="btn-tactile-soft inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white dark:bg-[#191E42] hover:bg-[#F5F7FF] dark:hover:bg-[#232A58] text-[#13163B] dark:text-[#E0E7FF] font-bold text-[15px] border border-[#DCE0F4] dark:border-[#2E3668] hover:border-[#6366F1] transition-all cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[#4F46E5] dark:text-[#A5B4FC]" />
                <span>Ver ruta (6 etapas)</span>
              </button>
            </div>

            {/* Clean SaaS Metrics Strip / Progress Pill */}
            {hasProgress ? (
              <div className="mt-5 inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#FEF3C7] dark:bg-[#F59E0B]/15 border border-[#FDE68A] dark:border-[#F59E0B]/35 text-xs font-extrabold text-[#B45309] dark:text-[#FDE68A]">
                <span>⚡ {completedCount * 50} XP ganados</span>
                <span>·</span>
                <span>{completedCount}/{totalLessons} lecciones completadas</span>
              </div>
            ) : (
              <div className="mt-7 pt-5 border-t border-[#E5E7F5] dark:border-[#242B52] grid grid-cols-3 gap-3 max-w-md mx-auto lg:mx-0">
                <div>
                  <div className="text-xl font-extrabold text-[#13163B] dark:text-white tabular-nums">178</div>
                  <div className="text-xs font-semibold text-[#47507A] dark:text-[#9CA8CF]">Lecciones reales</div>
                </div>
                <div>
                  <div className="text-xl font-extrabold text-[#4F46E5] dark:text-[#A5B4FC] tabular-nums">15</div>
                  <div className="text-xs font-semibold text-[#47507A] dark:text-[#9CA8CF]">Simuladores</div>
                </div>
                <div>
                  <div className="text-xl font-extrabold text-[#EC4899] dark:text-[#F472B6] tabular-nums">117</div>
                  <div className="text-xs font-semibold text-[#47507A] dark:text-[#9CA8CF]">Mini-cursos</div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Floating Interactive IDE + Kora Companion & Live Stat Pill */}
          <div className="lg:col-span-7 relative">
            {/* Floating Kora Companion Pill (top-right overlap) */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              className="hidden sm:flex items-center gap-2.5 absolute -top-5 -right-2 z-20 px-3.5 py-1.5 rounded-2xl bg-white dark:bg-[#191E42] border border-[#E0E7FF] dark:border-[#313A70] shadow-[0_10px_28px_-10px_rgba(79,70,229,0.28)]"
            >
              <div className="w-9 h-9 -my-1 flex items-center justify-center">
                <KoraMascot mood={hasProgress ? 'excited' : 'happy'} size="sm" />
              </div>
              <div className="leading-tight pr-1">
                <div className="text-xs font-extrabold text-[#13163B] dark:text-white">
                  {hasProgress ? '¡Sigamos subiendo!' : 'Kora · Tu guía dev'}
                </div>
                <div className="text-[11px] font-bold text-[#4F46E5] dark:text-[#A5B4FC]">
                  {isSlideFinished ? '✓ 4/4 tests OK' : 'Ejecutando en vivo…'}
                </div>
              </div>
            </motion.div>

            {/* Authentic IDE Window Frame */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="rounded-2xl border border-[#DCE0F4] dark:border-[#2B3363] bg-white dark:bg-[#0D1126] text-[#13163B] dark:text-[#F1F5F9] shadow-[0_18px_46px_-18px_rgba(30,27,75,0.2)] dark:shadow-black/40 overflow-hidden"
            >
              {/* 1. IDE Top Window Title Bar */}
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#F4F5FF] dark:bg-[#141936] border-b border-[#E5E7F5] dark:border-[#252D58]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF24]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" />
                  <span className="ml-2 font-mono text-xs font-bold text-[#333A5C] dark:text-[#CBD5E1] hidden sm:inline">
                    mi-carrera-dev — KoraBase Studio
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white dark:bg-[#0D1126] border border-[#DCE0F4] dark:border-[#2B3363] font-mono text-[11px] font-semibold text-[#4338CA] dark:text-[#A5B4FC]">
                    {file.stageTag}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'Pausar animación' : 'Reanudar animación'}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#1E244D] hover:bg-[#EEF2FF] dark:hover:bg-[#283066] border border-[#D4D8F2] dark:border-[#343E78] text-xs font-bold text-[#4338CA] dark:text-[#C7D2FE] cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    {isPlaying ? 'Pausar' : 'Animar'}
                  </button>
                </div>
              </div>

              {/* 2. IDE Main Body: Activity Bar + Folder Tree + Editor */}
              <div className="flex flex-col md:flex-row">
                {/* Left Activity Bar */}
                <div
                  aria-hidden="true"
                  className="hidden sm:flex flex-col items-center gap-4 w-10 py-3.5 bg-[#F8F9FF] dark:bg-[#0A0E20] border-r border-[#E5E7F5] dark:border-[#222952] shrink-0"
                >
                  <div className="w-full flex justify-center border-l-2 border-[#4F46E5] py-1 text-[#4F46E5] dark:text-[#818CF8]">
                    <Terminal className="w-4 h-4" />
                  </div>
                  <Search className="w-4 h-4 text-[#94A3B8]" />
                  <GitBranch className="w-4 h-4 text-[#94A3B8]" />
                  <FlaskConical className="w-4 h-4 text-[#94A3B8]" />
                </div>

                {/* Explorer Folder Tree Sidebar */}
                <aside className="md:w-48 border-b md:border-b-0 md:border-r border-[#E5E7F5] dark:border-[#222952] bg-[#FAFBFD] dark:bg-[#0F132B] p-2.5 shrink-0">
                  <div className="px-1.5 pb-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    EXPLORADOR
                  </div>

                  <div className="font-mono text-xs">
                    <div className="flex items-center gap-1.5 px-1.5 py-1 font-extrabold text-[#13163B] dark:text-[#E2E8F0]">
                      <span className="text-[#4F46E5]">▾</span>
                      <span className="truncate">MI-CARRERA-DEV</span>
                    </div>

                    <div className="mt-1 space-y-1 pl-2 border-l border-[#E5E7F5] dark:border-[#252D58] ml-1.5">
                      {IDE_WORKSPACE_FILES.map((item, idx) => {
                        const active = idx === activeIdx;
                        const done = idx < activeIdx;
                        return (
                          <div key={item.id} className="space-y-0.5">
                            <div className="flex items-center gap-1 px-1 py-0.5 text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                              <span>▾</span>
                              <span>{item.folder}/</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSelectFile(idx)}
                              className={`w-full flex items-center justify-between gap-1.5 pl-3 pr-2 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#EEF2FF] dark:bg-[#232A5C] text-[#3730A3] dark:text-[#E0E7FF] font-bold ring-1 ring-[#C7D2FE] dark:ring-[#6366F1]/50'
                                  : 'text-[#333A5C] dark:text-[#CBD5E1] hover:bg-[#F3F4FF] dark:hover:bg-[#191F45]'
                              }`}
                            >
                              <span className="flex items-center gap-1.5 min-w-0">
                                <span
                                  className={`px-1 py-0.2 rounded text-[9px] font-extrabold shrink-0 ${item.extColorClass}`}
                                >
                                  {item.extBadge}
                                </span>
                                <span className="truncate">{item.fileName}</span>
                              </span>
                              {done || (active && isSlideFinished) ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8] shrink-0" />
                              ) : active ? (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#EC4899] animate-pulse shrink-0" />
                              ) : null}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </aside>

                {/* Right Code Editor + Breadcrumb + Terminal */}
                <div className="flex-1 min-w-0 flex flex-col justify-between bg-white dark:bg-[#0B0F22]">
                  {/* Open File Tabs Strip */}
                  <div className="flex items-center overflow-x-auto border-b border-[#E5E7F5] dark:border-[#222952] bg-[#F4F5FF] dark:bg-[#111630]">
                    {IDE_WORKSPACE_FILES.map((item, idx) => {
                      const active = idx === activeIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectFile(idx)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 font-mono text-xs border-r border-[#E5E7F5] dark:border-[#222952] whitespace-nowrap transition-colors cursor-pointer ${
                            active
                              ? 'bg-white dark:bg-[#0B0F22] text-[#3730A3] dark:text-[#A5B4FC] font-bold border-t-2 border-t-[#4F46E5]'
                              : 'text-[#64748B] dark:text-[#94A3B8] hover:bg-[#FAFBFD] dark:hover:bg-[#171D3D]'
                          }`}
                        >
                          <span className={`px-1 rounded text-[9px] font-extrabold ${item.extColorClass}`}>
                            {item.extBadge}
                          </span>
                          <span>{item.fileName}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Breadcrumb Bar */}
                  <div className="flex items-center gap-1 px-3.5 py-1.5 border-b border-[#EEF0FA] dark:border-[#1B2246] bg-[#FCFDFF] dark:bg-[#0D1126] font-mono text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    <span>mi-carrera-dev</span>
                    <ChevronRight className="w-3 h-3" />
                    <span>{file.folder}</span>
                    <ChevronRight className="w-3 h-3" />
                    <span className="font-bold text-[#13163B] dark:text-[#E2E8F0]">{file.fileName}</span>
                  </div>

                  {/* Code Lines with Numbered Gutter & Blinking | Cursor */}
                  <div className="flex-1 overflow-x-auto py-3 px-2 font-mono text-xs sm:text-[13px] leading-7 bg-white dark:bg-[#0B0F22]">
                    {renderedLines.map((line, idx) => (
                      <div
                        key={`${file.id}-${idx}`}
                        className={`flex items-center justify-between gap-3 px-2 rounded-md min-w-max ${
                          line.showCursor ? 'bg-[#EEF2FF] dark:bg-[#1B2252]' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-5 pr-2 text-right text-[#94A3B8] dark:text-[#475569] border-r border-[#EEF0FA] dark:border-[#222952] select-none tabular-nums">
                            {idx + 1}
                          </span>
                          <span
                            className={`whitespace-pre ${
                              line.kind === 'comment'
                                ? 'text-[#6366F1] dark:text-[#818CF8] italic'
                                : line.kind === 'keyword'
                                  ? 'text-[#3730A3] dark:text-[#C7D2FE] font-semibold'
                                  : 'text-[#13163B] dark:text-[#E2E8F0]'
                            }`}
                          >
                            {line.visibleText}
                            {line.showCursor && (
                              <span
                                aria-hidden="true"
                                className="inline-block ml-0.5 font-extrabold text-[#EC4899] dark:text-[#F472B6] atlas-cursor-blink"
                              >
                                |
                              </span>
                            )}
                          </span>
                        </div>

                        {line.badge && line.isComplete && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#EEF2FF] dark:bg-[#4F46E5]/25 text-[10px] font-bold text-[#4338CA] dark:text-[#C7D2FE] shrink-0">
                            {line.badge}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Integrated Output Terminal Strip */}
                  <div className="border-t border-[#E5E7F5] dark:border-[#222952] bg-[#F8F9FF] dark:bg-[#0F132B] px-3.5 py-2.5 font-mono text-xs">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-bold text-[#64748B] dark:text-[#94A3B8] mb-1">
                      <span>TERMINAL · SALIDA EN VIVO</span>
                      <span>{file.language}</span>
                    </div>
                    <div className="text-[#47507A] dark:text-[#94A3B8] truncate">{file.terminalCmd}</div>
                    <div
                      className={`mt-0.5 font-bold truncate transition-opacity duration-200 ${
                        isSlideFinished
                          ? 'text-[#059669] dark:text-[#34D399] opacity-100'
                          : 'text-[#94A3B8] opacity-60'
                      }`}
                    >
                      {isSlideFinished ? file.terminalOut : 'Ejecutando pruebas...'}
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. IDE Bottom Status Bar */}
              <div className="px-4 py-1.5 bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white flex flex-wrap items-center justify-between gap-2 text-xs font-bold font-mono">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1">
                    <GitBranch className="w-3.5 h-3.5" />
                    main
                  </span>
                  <span>·</span>
                  <span>{file.folder}/{file.fileName}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span>0 errores</span>
                  <span className="hidden sm:inline">·</span>
                  <span className="hidden sm:inline">100% en navegador</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
