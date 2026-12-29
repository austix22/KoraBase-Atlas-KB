import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Compass, Pause, Play, Terminal } from '../lib/icons';

interface IdeLessonSlide {
  id: string;
  fileName: string;
  tabLabel: string;
  stageTag: string;
  language: string;
  footerStatus: string;
  lines: Array<{
    text: string;
    kind: 'comment' | 'code' | 'result';
    badge?: string;
  }>;
}

const EDUCATIONAL_IDE_SLIDES: IdeLessonSlide[] = [
  {
    id: 'python',
    fileName: '01-logica.py',
    tabLabel: '01-logica.py',
    stageTag: 'Etapa 1 · Python real',
    language: 'Python (Pyodide)',
    footerStatus: 'Ejecutando Python real en tu navegador...',
    lines: [
      { text: '# Lección 1.1: Tu primer algoritmo real', kind: 'comment' },
      { text: 'def calcular_envio(subtotal, es_vip):', kind: 'code' },
      { text: '    if es_vip or subtotal >= 50:', kind: 'code' },
      { text: '        return 0  # Envío gratis', kind: 'code', badge: '✓ 4/4 tests OK' },
      { text: '    return 7.50', kind: 'code' },
      { text: '>>> calcular_envio(65, False)  # Salida: 0', kind: 'result', badge: '✓ Verificado' },
    ],
  },
  {
    id: 'sql',
    fileName: '02-consultas.sql',
    tabLabel: '02-consultas.sql',
    stageTag: 'Etapa 1–4 · SQLite WASM',
    language: 'SQL Real',
    footerStatus: 'Consultando base SQLite en memoria...',
    lines: [
      { text: '-- Lección 1.3: Consultar ventas reales con SQL', kind: 'comment' },
      { text: 'SELECT categoria, SUM(total) AS ingresos', kind: 'code' },
      { text: 'FROM pedidos', kind: 'code' },
      { text: "WHERE estado = 'pagado'", kind: 'code' },
      { text: 'GROUP BY categoria ORDER BY ingresos DESC;', kind: 'code', badge: '✓ 3 filas exactas' },
      { text: '-> Hardware: $4,820 | Cursos: $3,190 | Libros: $940', kind: 'result', badge: '✓ SQLite OK' },
    ],
  },
  {
    id: 'api',
    fileName: '03-api-rest.ts',
    tabLabel: '03-api-rest.ts',
    stageTag: 'Etapa 3 · Backend & APIs',
    language: 'TypeScript',
    footerStatus: 'Probando contrato HTTP + validación...',
    lines: [
      { text: '// Lección 3.4: Endpoint seguro con validación', kind: 'comment' },
      { text: 'app.post("/api/pagos", requireAuth, (req, res) => {', kind: 'code' },
      { text: '  const key = req.header("Idempotency-Key");', kind: 'code' },
      { text: '  if (!key) return res.status(400).json({ error: "Falta key" });', kind: 'code', badge: '✓ Sin doble cobro' },
      { text: '  return res.status(201).json({ status: "aprobado" });', kind: 'code' },
      { text: '}); // HTTP 201 Created · 42 ms', kind: 'result', badge: '✓ Contrato OK' },
    ],
  },
  {
    id: 'prod',
    fileName: '04-produccion.yml',
    tabLabel: '04-produccion.yml',
    stageTag: 'Etapa 4 · Docker & CI/CD',
    language: 'DevOps',
    footerStatus: 'Preparando despliegue limpio a producción...',
    lines: [
      { text: '# Lección 4.3: Pipeline seguro antes de publicar', kind: 'comment' },
      { text: 'steps:', kind: 'code' },
      { text: '  - run: npm ci && npm run test', kind: 'code', badge: '✓ 100% pass' },
      { text: '  - run: docker build --target=prod .', kind: 'code', badge: '✓ USER node' },
      { text: '  - deploy: https://mi-app.korabase.dev', kind: 'code' },
      { text: '-> Saludable (200 OK) · Cero secretos filtrados', kind: 'result', badge: '✓ En vivo' },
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
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [typedChars, setTypedChars] = useState(0);

  const slide = EDUCATIONAL_IDE_SLIDES[activeSlideIdx];
  const fullChars = slide.lines.reduce((acc, l) => acc + l.text.length, 0);

  useEffect(() => {
    if (!isPlaying) {
      setTypedChars(fullChars);
      return;
    }

    if (typedChars < fullChars) {
      const timer = window.setTimeout(() => {
        setTypedChars((prev) => prev + 1);
      }, 24);
      return () => window.clearTimeout(timer);
    }

    const holdTimer = window.setTimeout(() => {
      setActiveSlideIdx((prev) => (prev + 1) % EDUCATIONAL_IDE_SLIDES.length);
      setTypedChars(0);
    }, 2600);
    return () => window.clearTimeout(holdTimer);
  }, [isPlaying, typedChars, fullChars]);

  const handleSelectSlide = (idx: number) => {
    setActiveSlideIdx(idx);
    setTypedChars(
      isPlaying ? 0 : EDUCATIONAL_IDE_SLIDES[idx].lines.reduce((a, l) => a + l.text.length, 0)
    );
  };

  let remaining = typedChars;
  let cursorPlaced = false;
  const renderedLines = slide.lines.map((line, idx) => {
    const len = line.text.length;
    const take = Math.max(0, Math.min(len, remaining));
    remaining -= take;
    const isComplete = take >= len;
    const isActiveLine =
      !cursorPlaced && (take < len || (idx === slide.lines.length - 1 && isComplete));
    if (isActiveLine) cursorPlaced = true;
    return {
      ...line,
      visibleText: line.text.slice(0, take),
      isComplete,
      showCursor: isActiveLine,
    };
  });

  const progressPct = Math.round(
    ((activeSlideIdx + typedChars / Math.max(1, fullChars)) / EDUCATIONAL_IDE_SLIDES.length) * 100
  );

  return (
    <section className="surface-tactile atlas-card-lilac relative rounded-3xl overflow-hidden">
      {/* Subtle sky-blue dot texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(14, 165, 233, 0.14), transparent 60%), radial-gradient(rgba(14, 165, 233, 0.14) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 24px 24px',
        }}
      />

      <div className="relative z-10 px-5 sm:px-8 lg:px-10 pt-8 sm:pt-10 pb-8 sm:pb-10">
        {/* Top Centered Brand Headline & Unmistakable Primary CTA */}
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E0F2FE] dark:bg-[#13294B] border border-[#7DD3FC] dark:border-[#2B6CB0] text-xs font-bold text-[#0369A1] dark:text-[#7DD3FC] tracking-wide">
            <span className="w-2 h-2 rounded-full bg-[#0EA5E9] animate-pulse" />
            KoraBase Atlas · Academia Interactiva 100% Gratuita
          </div>

          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#0F172A] dark:text-white">
            Aprende a programar,{' '}
            <span className="text-[#0EA5E9] dark:text-[#38BDF8]">practica real</span> y llega a producción.
          </h1>

          <p className="mt-3.5 text-base sm:text-lg text-[#334155] dark:text-[#CBD5E1] max-w-2xl mx-auto leading-relaxed">
            Sin leer muros de texto aburridos: ejecuta código real en Python, SQL y JavaScript en tu navegador, practica en 15 simuladores y construye criterio de ingeniería desde cero.
          </p>

          {/* Unmistakable Primary CTA + Secondary Clear Action */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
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
              className="btn-tactile-soft inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white dark:bg-[#16233D] hover:bg-[#F0F9FF] dark:hover:bg-[#1C2E50] text-[#0F172A] dark:text-[#E0F2FE] font-bold text-sm sm:text-base border border-[#CBD5E1] dark:border-[#2B4370] hover:border-[#0EA5E9] transition-all cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              Ver toda la ruta (6 etapas)
            </button>
          </div>

          {hasProgress && (
            <p className="mt-3 text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
              Tu progreso guardado: {completedCount} de {totalLessons} lecciones completadas
            </p>
          )}
        </div>

        {/* Animated Educational IDE Workspace (Crisp Light in Light Mode, Sleek Slate in Dark Mode) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-8 max-w-4xl mx-auto rounded-2xl border border-[#CBD5E1] dark:border-[#263B63] bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9] shadow-lg shadow-sky-900/8 dark:shadow-slate-900/30 overflow-hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Explorer Sidebar */}
            <aside className="md:col-span-4 lg:col-span-3 border-b md:border-b-0 md:border-r border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] p-3.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between px-2 pb-2.5 text-[11px] font-mono uppercase tracking-wider text-[#64748B]">
                  <span>EXPLORADOR · APRENDE</span>
                </div>
                <div className="space-y-1">
                  {EDUCATIONAL_IDE_SLIDES.map((item, idx) => {
                    const active = idx === activeSlideIdx;
                    const done = idx < activeSlideIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectSlide(idx)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left font-mono text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#E0F2FE] dark:bg-[#172C4D] text-[#0369A1] dark:text-[#7DD3FC] border border-[#7DD3FC] dark:border-[#0EA5E9]/50 font-bold'
                            : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#EFF6FF] dark:hover:bg-[#131E33] hover:text-[#0F172A] dark:hover:text-[#E2E8F0] border border-transparent'
                        }`}
                      >
                        <span className="truncate">{item.fileName}</span>
                        {done || (active && typedChars >= fullChars) ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#0EA5E9] dark:text-[#38BDF8] shrink-0" />
                        ) : active ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0EA5E9] dark:bg-[#38BDF8] animate-pulse shrink-0" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="hidden md:block mt-5 pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] px-2">
                <div className="text-[11px] font-mono text-[#64748B]">Entorno activo</div>
                <div className="text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] mt-0.5">{slide.stageTag}</div>
              </div>
            </aside>

            {/* Editor Area */}
            <div className="md:col-span-8 lg:col-span-9 flex flex-col justify-between min-h-[268px]">
              {/* Tab Bar */}
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F1F5F9] dark:bg-[#111C33]">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-md border-b-2 border-[#0EA5E9] dark:border-[#38BDF8] bg-white dark:bg-[#172542] font-mono text-xs font-bold text-[#0369A1] dark:text-[#E0F2FE]">
                    <Terminal className="w-3.5 h-3.5 text-[#0EA5E9] dark:text-[#38BDF8]" />
                    {slide.tabLabel}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                    {activeSlideIdx + 1}/{EDUCATIONAL_IDE_SLIDES.length} módulos · {Math.min(100, progressPct)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'Pausar animación' : 'Reanudar animación'}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#1A2B4C] hover:bg-[#E0F2FE] dark:hover:bg-[#233963] border border-[#CBD5E1] dark:border-[#2D4778] text-xs font-bold text-[#0369A1] dark:text-[#BAE6FD] cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    {isPlaying ? 'Pausar' : 'Animar'}
                  </button>
                </div>
              </div>

              {/* Typewriter Code Lines */}
              <div className="p-4 sm:p-5 font-mono text-xs sm:text-[13.5px] leading-7 space-y-1 bg-[#FFFFFF] dark:bg-[#0D1526] flex-1">
                {renderedLines.map((line, idx) => (
                  <div
                    key={`${slide.id}-${idx}`}
                    className={`flex items-center justify-between gap-3 px-2 rounded ${
                      line.showCursor ? 'bg-[#E0F2FE]/65 dark:bg-[#172947]/80' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="w-5 text-right text-[#94A3B8] dark:text-[#475569] select-none shrink-0 tabular-nums">
                        {idx + 1}
                      </span>
                      <span
                        className={`break-words ${
                          line.kind === 'comment'
                            ? 'text-[#0284C7] dark:text-[#38BDF8] font-semibold'
                            : line.kind === 'result'
                              ? 'text-[#B45309] dark:text-[#FDE68A] font-semibold'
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
                      <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-[#0284C7] dark:text-[#7DD3FC] shrink-0">
                        {line.badge}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Subtle Runner Footer */}
              <div className="px-4 py-2 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] flex items-center justify-between text-[11px] font-mono text-[#64748B]">
                <span>{slide.footerStatus}</span>
                <span>{slide.language}</span>
              </div>
            </div>
          </div>

          {/* Bottom Sky-Blue Status Bar */}
          <div className="px-4 py-2 bg-[#0EA5E9] text-white flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
            <div className="flex items-center gap-3 font-mono">
              <span>main · {slide.fileName}</span>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">Python + SQLite + JS reales en tu navegador</span>
            </div>
            <div className="font-mono">
              178 lecciones · 15 simuladores · 117 mini-cursos
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
