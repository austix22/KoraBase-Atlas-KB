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
import { LiveEqualizerBars, MorphingBlob, PulseBeaconDot } from './MotionPrimitives';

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
    <section className="relative rounded-3xl overflow-hidden border border-[#C7DCF2] dark:border-[#243659] bg-gradient-to-b from-[#F2F8FF] via-[#FFFFFF] to-[#EEF5FC] dark:from-[#0E172A] dark:via-[#101A30] dark:to-[#0C1425] shadow-md shadow-sky-900/5">
      {/* Organic Morphing Blobs for lively ambient depth */}
      <MorphingBlob
        className="absolute -top-20 -right-16 w-72 h-72"
        colorClass="bg-gradient-to-br from-[#38BDF8]/22 via-[#6366F1]/14 to-[#0EA5E9]/18"
      />
      <MorphingBlob
        className="absolute -bottom-24 -left-16 w-64 h-64"
        colorClass="bg-gradient-to-tr from-[#6366F1]/15 via-[#38BDF8]/16 to-[#F59E0B]/10"
      />

      {/* Subtle architectural dot pattern for visual depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50 dark:opacity-35"
        style={{
          backgroundImage: 'radial-gradient(rgba(14, 165, 233, 0.2) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />

      <div className="relative z-10 px-5 sm:px-8 lg:px-10 pt-8 sm:pt-10 pb-8 sm:pb-10">
        {/* Playful Duolingo-Grade Hero Row: Kora Animated Mascot + Kinetic Headline + Self-Drawing Loop */}
        <div className="max-w-4xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8">
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-[#152544] border border-[#BAE6FD] dark:border-[#2B4C80] text-xs font-extrabold text-[#0369A1] dark:text-[#7DD3FC]">
              {/* Self-drawing SVG infinity micro-animation (SVGator style) */}
              <svg width="26" height="14" viewBox="0 0 56 26" fill="none" aria-hidden="true">
                <path
                  d="M15 21 C7 21 4 15 4 13 C4 11 7 5 15 5 C24 5 32 21 41 21 C49 21 52 15 52 13 C52 11 49 5 41 5 C32 5 24 21 15 21 Z"
                  stroke="#CBD5E1"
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
                    <stop offset="0%" stopColor="#0EA5E9" />
                    <stop offset="50%" stopColor="#6366F1" />
                    <stop offset="100%" stopColor="#F59E0B" />
                  </linearGradient>
                </defs>
              </svg>
              <span>KoraBase Atlas · Aprende jugando y programando</span>
            </div>

            <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#0F172A] dark:text-white">
              Aprende a programar,{' '}
              <span className="text-[#0EA5E9] dark:text-[#38BDF8]">practica real</span> y llega a producción.
            </h1>

            <p className="mt-3.5 text-base sm:text-lg text-[#334155] dark:text-[#CBD5E1] max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Ejecuta Python, SQL y JavaScript reales en tu navegador, entrena en 15 simuladores y sube de nivel con retos interactivos paso a paso.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
              <button
                type="button"
                onClick={onStartOrContinue}
                className="btn-tactile-primary group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-extrabold text-base transition-all cursor-pointer"
              >
                <span>
                  {hasProgress && resumeLabel
                    ? `Continuar: ${resumeLabel}`
                    : 'Empezar Lección 1.1 gratis'}
                </span>
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={onOpenRoute}
                className="btn-tactile-soft inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white dark:bg-[#16233D] hover:bg-[#F0F9FF] dark:hover:bg-[#1C2E50] text-[#0F172A] dark:text-[#E0F2FE] font-extrabold text-sm sm:text-base border-2 border-[#C7DCF2] dark:border-[#2B4370] hover:border-[#0EA5E9] transition-all cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[#6366F1] dark:text-[#A5B4FC]" />
                Ver toda la ruta (6 etapas)
              </button>
            </div>

            {hasProgress && (
              <div className="mt-3.5 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 border border-[#BAE6FD] dark:border-[#0EA5E9]/35 text-xs font-extrabold text-[#0369A1] dark:text-[#7DD3FC]">
                <span>✓ {completedCount}/{totalLessons} lecciones completadas</span>
              </div>
            )}
          </div>

          {/* Animated Floating Mascot Companion + Speech Bubble */}
          <div className="flex flex-col items-center shrink-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="relative"
            >
              <div className="mb-1 px-3.5 py-1.5 rounded-2xl bg-white dark:bg-[#16233D] border border-[#BAE6FD] dark:border-[#2B4C80] shadow-xs text-xs font-extrabold text-[#0369A1] dark:text-[#E0F2FE] text-center whitespace-nowrap">
                {hasProgress ? '¡Sigamos subiendo de nivel! 🚀' : '¡Hola! Soy Kora, tu guía dev ✨'}
              </div>
              <KoraMascot mood={hasProgress ? 'excited' : 'happy'} size="lg" />
            </motion.div>
          </div>
        </div>

        {/* Authentic IDE Window Frame (Titlebar + Activity Bar + Folder Tree + Tabs + Breadcrumbs + Gutter + Terminal) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-8 max-w-4xl mx-auto rounded-2xl border border-[#CBD5E1] dark:border-[#263B63] bg-white dark:bg-[#0D1526] text-[#0F172A] dark:text-[#F1F5F9] shadow-lg shadow-slate-900/5 dark:shadow-black/30 overflow-hidden"
        >
          {/* 1. IDE Top Window Title Bar */}
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#E6EFF9] dark:bg-[#131F36] border-b border-[#C8DCF0] dark:border-[#223454]">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#FB7185] border border-[#E11D48]/30" />
              <span className="w-3 h-3 rounded-full bg-[#FBBF24] border border-[#D97706]/30" />
              <span className="w-3 h-3 rounded-full bg-[#34D399] border border-[#059669]/30" />
              <span className="ml-2 font-mono text-xs font-bold text-[#334155] dark:text-[#CBD5E1] hidden sm:inline">
                mi-carrera-dev — KoraBase Studio
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/80 dark:bg-[#0D1526] border border-[#C8DCF0] dark:border-[#263B61] font-mono text-[11px] font-semibold text-[#0369A1] dark:text-[#7DD3FC]">
                {file.stageTag}
              </span>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pausar animación' : 'Reanudar animación'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#1A2B4C] hover:bg-[#E0F2FE] dark:hover:bg-[#233963] border border-[#BFD7EE] dark:border-[#2D4778] text-xs font-bold text-[#0369A1] dark:text-[#BAE6FD] cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {isPlaying ? 'Pausar' : 'Animar'}
              </button>
            </div>
          </div>

          {/* 2. IDE Main Body: Activity Bar + Folder Tree + Editor */}
          <div className="flex flex-col md:flex-row">
            {/* Left Activity Bar (VS Code style) */}
            <div
              aria-hidden="true"
              className="hidden md:flex flex-col items-center gap-4 w-11 py-3.5 bg-[#EDF4FC] dark:bg-[#0A1120] border-r border-[#D6E4F5] dark:border-[#1E2E4D] shrink-0"
            >
              <div className="w-full flex justify-center border-l-2 border-[#0EA5E9] py-1 text-[#0284C7] dark:text-[#38BDF8]">
                <Terminal className="w-4 h-4" />
              </div>
              <Search className="w-4 h-4 text-[#94A3B8]" />
              <GitBranch className="w-4 h-4 text-[#94A3B8]" />
              <FlaskConical className="w-4 h-4 text-[#94A3B8]" />
            </div>

            {/* Explorer Folder Tree Sidebar */}
            <aside className="md:w-56 lg:w-60 border-b md:border-b-0 md:border-r border-[#D6E4F5] dark:border-[#1E2E4D] bg-[#F5F9FE] dark:bg-[#0E1729] p-3 shrink-0">
              <div className="px-1.5 pb-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                EXPLORADOR
              </div>

              {/* Root Workspace Folder */}
              <div className="font-mono text-xs">
                <div className="flex items-center gap-1.5 px-1.5 py-1 font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                  <span className="text-[#0EA5E9]">▾</span>
                  <span>MI-CARRERA-DEV</span>
                </div>

                {/* Nested Folders & Clickable Files */}
                <div className="mt-1 space-y-1.5 pl-2.5 border-l border-[#D6E4F5] dark:border-[#223454] ml-2">
                  {IDE_WORKSPACE_FILES.map((item, idx) => {
                    const active = idx === activeIdx;
                    const done = idx < activeIdx;
                    return (
                      <div key={item.id} className="space-y-0.5">
                        <div className="flex items-center gap-1.5 px-1.5 py-0.5 text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                          <span>▾</span>
                          <span>{item.folder}/</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSelectFile(idx)}
                          className={`w-full flex items-center justify-between gap-2 pl-4 pr-2 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#DFF1FE] dark:bg-[#173056] text-[#0369A1] dark:text-[#E0F2FE] font-bold ring-1 ring-[#7DD3FC] dark:ring-[#38BDF8]/50'
                              : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#EAF3FC] dark:hover:bg-[#16233D]'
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
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#0EA5E9] dark:text-[#38BDF8] shrink-0" />
                          ) : active ? (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0EA5E9] animate-pulse shrink-0" />
                          ) : null}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* Right Code Editor + Breadcrumb + Terminal */}
            <div className="flex-1 min-w-0 flex flex-col justify-between bg-white dark:bg-[#0B1221]">
              {/* Open File Tabs Strip */}
              <div className="flex items-center overflow-x-auto border-b border-[#D6E4F5] dark:border-[#1E2E4D] bg-[#EEF4FB] dark:bg-[#101A2F]">
                {IDE_WORKSPACE_FILES.map((item, idx) => {
                  const active = idx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectFile(idx)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-xs border-r border-[#D6E4F5] dark:border-[#1E2E4D] whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-[#0B1221] text-[#0369A1] dark:text-[#7DD3FC] font-bold border-t-2 border-t-[#0EA5E9]'
                          : 'text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F5F9FE] dark:hover:bg-[#15223C]'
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
              <div className="flex items-center gap-1 px-4 py-1.5 border-b border-[#E8F0FA] dark:border-[#182540] bg-[#FAFDFE] dark:bg-[#0D1526] font-mono text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                <span>mi-carrera-dev</span>
                <ChevronRight className="w-3 h-3" />
                <span>{file.folder}</span>
                <ChevronRight className="w-3 h-3" />
                <span className="font-bold text-[#0F172A] dark:text-[#E2E8F0]">{file.fileName}</span>
              </div>

              {/* Code Lines with Numbered Gutter & Blinking | Cursor */}
              <div className="flex-1 overflow-x-auto py-3 px-2 sm:px-3 font-mono text-xs sm:text-[13.5px] leading-7 bg-white dark:bg-[#0B1221]">
                {renderedLines.map((line, idx) => (
                  <div
                    key={`${file.id}-${idx}`}
                    className={`flex items-center justify-between gap-4 px-2 rounded-md min-w-max ${
                      line.showCursor ? 'bg-[#E8F5FE] dark:bg-[#15294A]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 pr-2 text-right text-[#94A3B8] dark:text-[#475569] border-r border-[#E8F0FA] dark:border-[#1E2E4D] select-none tabular-nums">
                        {idx + 1}
                      </span>
                      <span
                        className={`whitespace-pre ${
                          line.kind === 'comment'
                            ? 'text-[#0284C7] dark:text-[#38BDF8] italic'
                            : line.kind === 'keyword'
                              ? 'text-[#4F46E5] dark:text-[#A5B4FC] font-semibold'
                              : 'text-[#0F172A] dark:text-[#E2E8F0]'
                        }`}
                      >
                        {line.visibleText}
                        {line.showCursor && (
                          <span
                            aria-hidden="true"
                            className="inline-block ml-0.5 font-extrabold text-[#0EA5E9] dark:text-[#38BDF8] atlas-cursor-blink"
                          >
                            |
                          </span>
                        )}
                      </span>
                    </div>

                    {line.badge && line.isComplete && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 text-[10px] font-bold text-[#0369A1] dark:text-[#7DD3FC] shrink-0">
                        {line.badge}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Integrated Output Terminal Strip */}
              <div className="border-t border-[#D6E4F5] dark:border-[#1E2E4D] bg-[#F5F9FE] dark:bg-[#0E1729] px-4 py-2.5 font-mono text-xs">
                {/* Progressive Typing Fill Line */}
                <div className="h-1 w-full rounded-full bg-[#DCE9F7] dark:bg-[#1E2E4D] overflow-hidden mb-2">
                  <motion.div
                    className="h-full bg-gradient-to-r from-[#0EA5E9] via-[#6366F1] to-[#38BDF8]"
                    animate={{ width: `${Math.round((typedChars / Math.max(1, fullChars)) * 100)}%` }}
                    transition={{ duration: 0.12, ease: 'linear' }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-bold text-[#64748B] dark:text-[#94A3B8] mb-1">
                  <span className="inline-flex items-center gap-2">
                    <PulseBeaconDot colorClass="bg-[#0EA5E9]" ringClass="bg-[#38BDF8]" />
                    <span>TERMINAL · SALIDA EN VIVO</span>
                    {isPlaying && !isSlideFinished && (
                      <LiveEqualizerBars colorClass="bg-[#0EA5E9]" />
                    )}
                  </span>
                  <span>{file.language}</span>
                </div>
                <div className="text-[#475569] dark:text-[#94A3B8] truncate">{file.terminalCmd}</div>
                <div
                  className={`mt-0.5 font-bold truncate transition-opacity duration-200 ${
                    isSlideFinished
                      ? 'text-[#0369A1] dark:text-[#7DD3FC] opacity-100'
                      : 'text-[#94A3B8] opacity-60'
                  }`}
                >
                  {isSlideFinished ? file.terminalOut : 'Ejecutando pruebas...'}
                </div>
              </div>
            </div>
          </div>

          {/* 3. IDE Bottom Status Bar */}
          <div className="px-4 py-1.5 bg-[#0284C7] dark:bg-[#0369A1] text-white flex flex-wrap items-center justify-between gap-2 text-xs font-bold font-mono">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <GitBranch className="w-3.5 h-3.5" />
                main
              </span>
              <span>·</span>
              <span>{file.folder}/{file.fileName}</span>
            </div>
            <div className="flex items-center gap-3">
              <span>0 errores</span>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">178 lecciones · 15 simuladores</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
