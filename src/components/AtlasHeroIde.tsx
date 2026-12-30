import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Compass,
  GitBranch,
  Pause,
  Play,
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
    <section className="relative rounded-[30px] overflow-hidden border border-[#E4E1F7] dark:border-[#252A54] bg-gradient-to-br from-[#FFFFFF] via-[#F7F6FF] to-[#EDE9FE]/75 dark:from-[#10132C] dark:via-[#121636] dark:to-[#1A1642] shadow-[0_18px_48px_-20px_rgba(20,22,58,0.14)]">
      {/* Subtle Lilac & Blue SVG orbital arcs */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-75 dark:opacity-30"
        viewBox="0 0 1200 540"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M -60 440 Q 240 230 520 350 T 1260 110"
          stroke="#C4B5FD"
          strokeWidth="1.6"
          strokeDasharray="5 7"
        />
        <circle cx="1050" cy="110" r="190" stroke="#93C5FD" strokeWidth="1.5" strokeDasharray="5 7" />
        <circle cx="530" cy="48" r="10" fill="#8B5CF6" opacity="0.35" />
        <circle cx="70" cy="340" r="8" fill="#3B82F6" opacity="0.35" />
      </svg>

      <div className="relative z-10 px-6 sm:px-9 lg:px-12 py-9 sm:py-12">
        {/* 50/50 Editorial Split Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT 50%: Giant Editorial Serif Protagonist */}
          <div className="lg:col-span-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-[#191E45] border border-[#DDD6FE] dark:border-[#312B66] text-xs font-extrabold text-[#5B4FE8] dark:text-[#C4B5FD] shadow-2xs">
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
                    <stop offset="0%" stopColor="#2563EB" />
                    <stop offset="55%" stopColor="#6366F1" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>
              </svg>
              <span>Academia Interactiva · 100% libre</span>
            </div>

            <h1 className="mt-5 text-4xl sm:text-5xl xl:text-[54px] font-bold tracking-tight leading-[1.06] text-[#14163A] dark:text-white">
              Aprende ingeniería de software{' '}
              <span className="italic bg-gradient-to-r from-[#2563EB] via-[#5B4FE8] to-[#7C3AED] bg-clip-text text-transparent">
                practicando real.
              </span>
            </h1>

            <p className="mt-4 text-base sm:text-[17px] text-[#454975] dark:text-[#C7CBE8] leading-relaxed max-w-xl mx-auto lg:mx-0">
              De tu primer algoritmo en español hasta Python, SQL, APIs, Docker y liderazgo técnico — con pruebas reales corriendo en tu navegador.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={onStartOrContinue}
                className="btn-tactile-primary group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-extrabold text-[15px] cursor-pointer"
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
                className="btn-tactile-soft inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white dark:bg-[#191E45] hover:bg-[#F5F2FF] dark:hover:bg-[#23295A] text-[#14163A] dark:text-[#EDE9FE] font-bold text-[15px] border border-[#DDD6FE] dark:border-[#343A72] hover:border-[#7C3AED] transition-all cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA]" />
                <span>Explorar 6 etapas</span>
              </button>
            </div>

            {hasProgress ? (
              <div className="mt-5 inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#EDE9FE] dark:bg-[#7C3AED]/20 border border-[#C4B5FD] dark:border-[#7C3AED]/40 text-xs font-extrabold text-[#5B21B6] dark:text-[#DDD6FE]">
                <span>⚡ {completedCount * 50} XP ganados</span>
                <span>·</span>
                <span>{completedCount}/{totalLessons} lecciones completadas</span>
              </div>
            ) : (
              <div className="mt-7 pt-5 border-t border-[#E4E1F7] dark:border-[#252A54] grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0">
                <div>
                  <div className="text-2xl font-bold text-[#14163A] dark:text-white tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>178</div>
                  <div className="text-xs font-semibold text-[#454975] dark:text-[#A5ACD4]">Lecciones reales</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#2563EB] dark:text-[#60A5FA] tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>15</div>
                  <div className="text-xs font-semibold text-[#454975] dark:text-[#A5ACD4]">Simuladores</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#7C3AED] dark:text-[#A78BFA] tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>117</div>
                  <div className="text-xs font-semibold text-[#454975] dark:text-[#A5ACD4]">Mini-cursos</div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT 50%: High-Contrast Midnight Blue-Indigo Interactive IDE + Floating Kora */}
          <div className="lg:col-span-6 relative">
            {/* Floating Kora 2.0 Pill */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              className="hidden sm:flex items-center gap-2.5 absolute -top-5 -right-2 z-20 px-3.5 py-1.5 rounded-2xl bg-white dark:bg-[#191E45] border border-[#DDD6FE] dark:border-[#3A357A] shadow-[0_12px_28px_-10px_rgba(91,79,232,0.35)]"
            >
              <div className="w-9 h-9 -my-1 flex items-center justify-center">
                <KoraMascot mood={hasProgress ? 'excited' : 'waving'} size="sm" showOrbitals={false} />
              </div>
              <div className="leading-tight pr-1">
                <div className="text-xs font-extrabold text-[#14163A] dark:text-white">
                  Kora · Tu guía dev
                </div>
                <div className="text-[11px] font-bold text-[#7C3AED] dark:text-[#C4B5FD]">
                  {isSlideFinished ? '✓ 4/4 tests OK' : 'Ejecutando en vivo…'}
                </div>
              </div>
            </motion.div>

            {/* Crisp Light-Mode Studio IDE Frame (Dark only in .dark mode) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="rounded-2xl border border-[#DDD6FE] dark:border-[#282E62] bg-white dark:bg-[#0F122B] text-[#14163A] dark:text-[#F4F5FF] shadow-[0_20px_48px_-18px_rgba(91,79,232,0.18)] dark:shadow-black/45 overflow-hidden"
            >
              {/* Title Bar */}
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#F5F4FF] dark:bg-[#15193B] border-b border-[#E6E4F8] dark:border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF24]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" />
                  <span className="ml-2 font-mono text-xs font-bold text-[#3D426B] dark:text-[#C7CBE8] hidden sm:inline">
                    mi-carrera-dev — Studio
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pausar animación' : 'Reanudar animación'}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-white/10 hover:bg-[#EDE9FE] dark:hover:bg-white/18 border border-[#DDD6FE] dark:border-white/15 text-xs font-bold text-[#5B4FE8] dark:text-[#DDD6FE] cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {isPlaying ? 'Pausar' : 'Animar'}
                </button>
              </div>

              {/* File Tabs Strip */}
              <div className="flex items-center overflow-x-auto border-b border-[#E6E4F8] dark:border-white/10 bg-[#FAF9FF] dark:bg-[#121633]">
                {IDE_WORKSPACE_FILES.map((item, idx) => {
                  const active = idx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectFile(idx)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-xs border-r border-[#E6E4F8] dark:border-white/10 whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-[#0F122B] text-[#5B4FE8] dark:text-[#C4B5FD] font-bold border-t-2 border-t-[#7C3AED]'
                          : 'text-[#525885] dark:text-[#94A3B8] hover:text-[#14163A] dark:hover:text-white hover:bg-[#F5F4FF] dark:hover:bg-white/5'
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

              {/* Breadcrumb */}
              <div className="flex items-center justify-between gap-2 px-4 py-1.5 border-b border-[#EFEFF9] dark:border-white/8 bg-[#FCFBFF] dark:bg-[#0C0F24] font-mono text-[11px] text-[#525885] dark:text-[#94A3B8]">
                <div className="flex items-center gap-1 truncate">
                  <span>mi-carrera-dev</span>
                  <ChevronRight className="w-3 h-3" />
                  <span>{file.folder}</span>
                  <ChevronRight className="w-3 h-3" />
                  <span className="font-bold text-[#14163A] dark:text-white">{file.fileName}</span>
                </div>
                <span className="text-[#2563EB] dark:text-[#93C5FD] font-semibold shrink-0 hidden sm:inline">
                  {file.stageTag}
                </span>
              </div>

              {/* Code Lines */}
              <div className="overflow-x-auto py-3.5 px-3 font-mono text-xs sm:text-[13px] leading-7 bg-white dark:bg-[#0F122B]">
                {renderedLines.map((line, idx) => (
                  <div
                    key={`${file.id}-${idx}`}
                    className={`flex items-center justify-between gap-3 px-2 rounded-md min-w-max ${
                      line.showCursor ? 'bg-[#F3EEFF] dark:bg-[#7C3AED]/20' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-5 pr-2 text-right text-[#94A3B8] dark:text-[#64748B] border-r border-[#EFEFF9] dark:border-white/10 select-none tabular-nums">
                        {idx + 1}
                      </span>
                      <span
                        className={`whitespace-pre ${
                          line.kind === 'comment'
                            ? 'text-[#7C3AED] dark:text-[#A78BFA] italic'
                            : line.kind === 'keyword'
                              ? 'text-[#2563EB] dark:text-[#60A5FA] font-semibold'
                              : 'text-[#14163A] dark:text-[#F4F5FF]'
                        }`}
                      >
                        {line.visibleText}
                        {line.showCursor && (
                          <span
                            aria-hidden="true"
                            className="inline-block ml-0.5 font-extrabold text-[#7C3AED] dark:text-[#C084FC] atlas-cursor-blink"
                          >
                            |
                          </span>
                        )}
                      </span>
                    </div>

                    {line.badge && line.isComplete && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#ECFDF5] dark:bg-[#10B981]/20 text-[10px] font-bold text-[#047857] dark:text-[#6EE7B7] shrink-0">
                        {line.badge}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Live Output Terminal */}
              <div className="border-t border-[#E6E4F8] dark:border-white/10 bg-[#F7F6FF] dark:bg-[#0A0D20] px-4 py-3 font-mono text-xs">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-bold text-[#525885] dark:text-[#94A3B8] mb-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Terminal className="w-3 h-3 text-[#7C3AED] dark:text-[#A78BFA]" />
                    TERMINAL EN VIVO
                  </span>
                  <span>{file.language}</span>
                </div>
                <div className="text-[#3D426B] dark:text-[#CBD5E1] truncate">{file.terminalCmd}</div>
                <div
                  className={`mt-0.5 font-bold truncate transition-opacity duration-200 ${
                    isSlideFinished ? 'text-[#059669] dark:text-[#34D399] opacity-100' : 'text-[#64748B] opacity-70'
                  }`}
                >
                  {isSlideFinished ? file.terminalOut : 'Ejecutando pruebas...'}
                </div>
              </div>

              {/* Status Bar */}
              <div className="px-4 py-1.5 bg-gradient-to-r from-[#2563EB] via-[#5B4FE8] to-[#7C3AED] text-white flex items-center justify-between gap-2 text-xs font-bold font-mono">
                <span className="inline-flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5" />
                  main · {file.folder}/{file.fileName}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  0 errores
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
