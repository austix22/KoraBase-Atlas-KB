import React, { useEffect, useMemo, useState } from 'react';
import { motion, Reorder } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Database,
  FlaskConical,
  GripVertical,
  Pause,
  Play,
  RotateCcw,
  StickyNote,
  Video,
} from '../lib/icons';
import { HOME_DEMO_SCENARIOS } from '../data/atlasData';
import {
  ALL_LESSONS,
  ALL_MODULES,
  CURRICULUM_STAGES,
  findLessonLocation,
  getModuleCompletion,
} from '../data/curriculum';
import { KoraBaseDbState, NavSection } from '../types/atlas';
import { SoundKind } from '../lib/sound';
import { useI18n } from '../lib/i18n';

interface HomeViewProps {
  dbState: KoraBaseDbState | null;
  completedLessonIds: Set<string>;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  onNavigate: (section: NavSection, subTab?: string) => void;
  onOpenDbModal: () => void;
  onOpenFloatingDock: () => void;
  playSound: (kind: SoundKind) => void;
}

type HomePanelId = 'etapa1' | 'labs' | 'atlas';
const DEFAULT_PANEL_ORDER: HomePanelId[] = ['etapa1', 'labs', 'atlas'];
const PANEL_ORDER_KEY = 'korabase_home_panel_order';

export const HomeView: React.FC<HomeViewProps> = ({
  dbState,
  completedLessonIds,
  onOpenModule,
  onNavigate,
  onOpenDbModal,
  onOpenFloatingDock,
  playSound,
}) => {
  const { t, getStageTitle, getModuleTitle } = useI18n();
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = HOME_DEMO_SCENARIOS[scenarioIdx];

  const [demoInput, setDemoInput] = useState<number>(scenario.defaultInput);
  const [demoToggle, setDemoToggle] = useState<boolean>(scenario.defaultToggle);
  const [demoLang, setDemoLang] = useState<'python' | 'javascript'>('python');

  // Autonomous live demo cycle (respects reduced motion and pauses when user interacts)
  const [liveAutoPlay, setLiveAutoPlay] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // User-reorderable panels on Home
  const [panelOrder, setPanelOrder] = useState<HomePanelId[]>(() => {
    try {
      const saved = localStorage.getItem(PANEL_ORDER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          Array.isArray(parsed) &&
          parsed.length === 3 &&
          DEFAULT_PANEL_ORDER.every((id) => parsed.includes(id))
        ) {
          return parsed as HomePanelId[];
        }
      }
    } catch {
      // fallback to default order
    }
    return DEFAULT_PANEL_ORDER;
  });

  useEffect(() => {
    try {
      localStorage.setItem(PANEL_ORDER_KEY, JSON.stringify(panelOrder));
    } catch {
      // ignore storage errors
    }
  }, [panelOrder]);

  // Autonomous subtle cycling through demo inputs to keep the workspace alive
  useEffect(() => {
    if (!liveAutoPlay) return;
    let tick = 0;
    const timer = window.setInterval(() => {
      tick += 1;
      const sc = HOME_DEMO_SCENARIOS[scenarioIdx];
      if (tick % 3 === 0) {
        setDemoToggle((prev) => !prev);
      } else {
        setDemoInput((prev) => {
          const next = prev + sc.inputStep;
          return next > sc.inputMax ? sc.inputMin : next;
        });
      }
    }, 3400);
    return () => window.clearInterval(timer);
  }, [liveAutoPlay, scenarioIdx]);

  const handleSelectScenario = (idx: number) => {
    playSound('click');
    setLiveAutoPlay(false);
    const next = HOME_DEMO_SCENARIOS[idx];
    setScenarioIdx(idx);
    setDemoInput(next.defaultInput);
    setDemoToggle(next.defaultToggle);
  };

  const evaluated = useMemo(
    () => scenario.evaluate(demoInput, demoToggle),
    [scenario, demoInput, demoToggle]
  );

  // Determine resume target ONLY when .db is active
  const resumeInfo = useMemo(() => {
    if (!dbState) return null;
    const sorted = [...dbState.lecciones_completadas].sort(
      (a, b) => new Date(b.ultima_visita).getTime() - new Date(a.ultima_visita).getTime()
    );
    const latest = sorted[0];
    const loc = latest ? findLessonLocation(latest.leccion_id) : null;
    const targetModule = loc?.module || ALL_MODULES[0];
    const targetLesson = loc?.lesson || targetModule.lessons[0];
    const completedCount = dbState.lecciones_completadas.filter((l) => l.completada).length;
    return {
      module: targetModule,
      lesson: targetLesson,
      step: latest?.paso_actual || 1,
      completedCount,
      totalCount: ALL_LESSONS.length,
      challengesCount: dbState.retos_resueltos.length,
    };
  }, [dbState]);

  const stage1 = CURRICULUM_STAGES[0];
  const isDefaultOrder =
    panelOrder.join(',') === DEFAULT_PANEL_ORDER.join(',');

  const movePanel = (id: HomePanelId, dir: -1 | 1) => {
    playSound('click');
    setPanelOrder((prev) => {
      const idx = prev.indexOf(id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const formattedInput =
    scenario.inputUnit === '$'
      ? `$${demoInput}`
      : `${demoInput}${scenario.inputUnit ? ` ${scenario.inputUnit}` : ''}`;

  return (
    <div className="space-y-8 pb-16">
      {/* Asymmetric Editorial Bento Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Hero editorial block (5 cols) with animated pastel lilac-sky surface */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
          className="atlas-card-lilac lg:col-span-5 rounded-3xl p-7 sm:p-8 flex flex-col justify-between relative overflow-hidden"
        >
          <div className="absolute inset-x-0 top-0 h-1.5 atlas-pastel-bar" />
          <div>
            <div className="text-sm font-bold text-[#7C6CF6] dark:text-[#A78BFA]">
              {t.homeEyebrow}
            </div>

            <h1 className="mt-3 text-3xl sm:text-[38px] leading-[1.1] font-extrabold text-[#181432] dark:text-[#F8FAFC]">
              {t.homeTitle}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#332D57] dark:text-[#D5DDF4]">
              {t.homeDesc}
            </p>

            {/* Autonomous Animated Pastel SVG Logic Flow Strip */}
            <div className="mt-6 rounded-2xl border border-[#DDD2FA] dark:border-[#39426C] bg-white/95 dark:bg-[#18132C]/95 p-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#7C6CF6] dark:text-[#A78BFA] mb-2">
                <span>{t.homeFlowTitle}</span>
                <span className="font-mono text-[#0284C7] dark:text-[#38BDF8]">
                  {formattedInput}
                </span>
              </div>
              <svg
                viewBox="0 0 360 54"
                className="w-full h-auto"
                role="img"
                aria-label="Flujo animado Entrada, Proceso y Salida"
              >
                <defs>
                  <linearGradient id="pastelFlowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#C4B5FD" />
                    <stop offset="50%" stopColor="#FFD4BE" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </linearGradient>
                  <linearGradient id="pastelNodeFill" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#E6D3FF" />
                    <stop offset="100%" stopColor="#E0F2FE" />
                  </linearGradient>
                </defs>
                {/* Animated dashed connectors */}
                <line
                  x1="96"
                  y1="27"
                  x2="124"
                  y2="27"
                  stroke="url(#pastelFlowGrad)"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  className="atlas-flow-dash"
                />
                <line
                  x1="236"
                  y1="27"
                  x2="264"
                  y2="27"
                  stroke="url(#pastelFlowGrad)"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  className="atlas-flow-dash"
                />
                {/* Nodes */}
                <rect
                  x="4"
                  y="7"
                  width="92"
                  height="40"
                  rx="11"
                  className="fill-[#F0F9FF] dark:fill-[#222048] stroke-[#D4C2FC]"
                  strokeWidth="1.5"
                />
                <text
                  x="50"
                  y="32"
                  textAnchor="middle"
                  className="fill-[#352C66] dark:fill-[#E9D5FF] text-[13.5px] font-bold"
                >
                  Entrada
                </text>

                <rect
                  x="124"
                  y="7"
                  width="112"
                  height="40"
                  rx="11"
                  fill="url(#pastelNodeFill)"
                  stroke="#C4B5FD"
                  strokeWidth="1.5"
                />
                <text
                  x="180"
                  y="32"
                  textAnchor="middle"
                  className="fill-[#181432] text-[13.5px] font-extrabold"
                >
                  Regla lógica
                </text>

                <rect
                  x="264"
                  y="7"
                  width="92"
                  height="40"
                  rx="11"
                  className="fill-[#FFF4F8] dark:fill-[#10243E] stroke-[#38BDF8]"
                  strokeWidth="1.5"
                />
                <text
                  x="310"
                  y="32"
                  textAnchor="middle"
                  className="fill-[#7C486C] dark:fill-[#FFD8E8] text-[13.5px] font-bold"
                >
                  Salida
                </text>
              </svg>
            </div>
          </div>

          <div className="mt-7 space-y-4">
            {/* Primary Animated Pastel CTA + Quick Action */}
            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  playSound('step');
                  onOpenModule('etapa-1-logica-pseudocodigo', 'm11-l1-algoritmo-eps', 1);
                }}
                className="atlas-pastel-cta inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-[15px] font-extrabold hover:brightness-103 transition-all whitespace-nowrap"
              >
                {t.homeStartStage1}
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              {!dbState && (
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    onOpenDbModal();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl border border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#16213B] text-sm font-bold text-[#352C66] dark:text-[#E9D5FF] hover:border-[#A78BFA] hover:bg-[#F7F2FF] dark:hover:bg-[#1E274E] transition-colors whitespace-nowrap"
                >
                  <Database className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                  {t.enableDb}
                </button>
              )}
            </div>

            <div className="pt-4 border-t border-[#D6E4F5] dark:border-[#2E3861] flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-[#4A4370] dark:text-[#C5CEEA]">
              <span>{t.homeStats}</span>
            </div>
          </div>
        </motion.div>

        {/* Live Interactive Demo Focal Anchor (7 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.05 }}
          className="atlas-card lg:col-span-7 rounded-3xl p-6 sm:p-7 flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
                  {t.homeDemoTitle}
                </h2>
                <p className="text-sm font-medium text-[#4A4370] dark:text-[#C5CEEA] mt-1">
                  {t.homeDemoDesc}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  playSound('toggle');
                  setLiveAutoPlay((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap ${
                  liveAutoPlay
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#16213B] text-[#433D66] dark:text-[#C5CEEA]'
                }`}
              >
                {liveAutoPlay ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    {t.homeAutoOn}
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    {t.homeAutoOff}
                  </>
                )}
              </button>
            </div>

            {/* Scenario switcher with animated pastel pill */}
            <div className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-[#F6F2FF] dark:bg-[#18132C] border border-[#D6E4F5] dark:border-[#233252] mb-4">
              {HOME_DEMO_SCENARIOS.map((sc, idx) => {
                const active = scenarioIdx === idx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSelectScenario(idx)}
                    className={`relative px-3.5 py-1.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                      active
                        ? 'text-[#181432]'
                        : 'text-[#3F3868] dark:text-[#C5CEEA] hover:text-[#181432] dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="homeScenarioTab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="atlas-pastel-active absolute inset-0 rounded-xl"
                      />
                    )}
                    <span className="relative z-10">{sc.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Interactive Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F8F5FF] dark:bg-[#18132C] border border-[#D6E4F5] dark:border-[#3B3062] px-4 py-3 mb-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-[#332D57] dark:text-[#D5DDF4]">
                  {scenario.inputLabel}:
                </span>
                <div className="inline-flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      playSound('click');
                      setLiveAutoPlay(false);
                      setDemoInput((v) => Math.max(scenario.inputMin, v - scenario.inputStep));
                    }}
                    aria-label="Disminuir valor"
                    className="w-8 h-8 rounded-xl border border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#172145] font-mono text-base font-bold text-[#181432] dark:text-[#F8FAFC] hover:border-[#A78BFA]"
                  >
                    −
                  </motion.button>
                  <motion.span
                    key={demoInput}
                    initial={{ scale: 0.88, opacity: 0.6 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="min-w-[54px] text-center font-mono text-base font-extrabold text-[#5F4FB8] dark:text-[#A78BFA] tabular-nums"
                  >
                    {formattedInput}
                  </motion.span>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      playSound('click');
                      setLiveAutoPlay(false);
                      setDemoInput((v) => Math.min(scenario.inputMax, v + scenario.inputStep));
                    }}
                    aria-label="Aumentar valor"
                    className="w-8 h-8 rounded-xl border border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#172145] font-mono text-base font-bold text-[#181432] dark:text-[#F8FAFC] hover:border-[#A78BFA]"
                  >
                    +
                  </motion.button>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                role="switch"
                aria-checked={demoToggle}
                onClick={() => {
                  playSound('toggle');
                  setLiveAutoPlay(false);
                  setDemoToggle((v) => !v);
                }}
                className={`px-3.5 py-1.5 rounded-xl border text-sm font-bold transition-all whitespace-nowrap ${
                  demoToggle
                    ? 'atlas-pastel-active'
                    : 'border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#172145] text-[#332D57] dark:text-[#D5DDF4]'
                }`}
              >
                {scenario.toggleLabel}: {demoToggle ? 'Sí' : 'No'}
              </motion.button>
            </div>

            {/* 1. Pseudocode -> 2. Real Code */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Left: Pseudocode */}
              <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#3B3062] bg-[#F5F9FF] dark:bg-[#0D1528] p-4">
                <div className="text-sm font-bold text-[#7C6CF6] dark:text-[#A78BFA] mb-2.5">
                  1. Tu lógica en pseudocódigo
                </div>
                <div className="font-mono text-[13px] leading-6 space-y-1 overflow-x-auto">
                  {evaluated.pseudocode.map((row, i) => (
                    <div
                      key={i}
                      className={`px-2.5 py-0.5 rounded-lg whitespace-pre transition-all duration-200 ${
                        row.active
                          ? 'bg-gradient-to-r from-[#EDE2FF] to-[#FFF0F6] dark:from-[#302A63] dark:to-[#3A2754] text-[#181432] dark:text-white font-semibold border-l-2 border-[#A78BFA] dark:border-[#38BDF8]'
                          : 'text-[#5E5785] dark:text-[#9AA8CC]'
                      }`}
                    >
                      {row.line}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Python / JS */}
              <div className="rounded-2xl border border-[#3B3062] bg-[#18132B] p-4">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-sm font-bold text-[#38BDF8]">
                    2. Código real
                  </span>
                  <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#172040]">
                    {(['python', 'javascript'] as const).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => {
                          playSound('toggle');
                          setDemoLang(lang);
                        }}
                        className={`px-2.5 py-0.5 rounded-md text-xs font-mono font-bold transition-colors ${
                          demoLang === lang
                            ? 'bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#0F172A]'
                            : 'text-[#CBD5E1] hover:text-white'
                        }`}
                      >
                        {lang === 'python' ? 'Python' : 'JS'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="font-mono text-[13px] leading-6 space-y-1 overflow-x-auto">
                  {(demoLang === 'python' ? evaluated.python : evaluated.javascript).map(
                    (row, i) => (
                      <div
                        key={i}
                        className={`px-2.5 py-0.5 rounded-lg whitespace-pre transition-all duration-200 ${
                          row.active
                            ? 'bg-gradient-to-r from-[#A78BFA]/22 to-[#38BDF8]/22 text-white font-semibold border-l-2 border-[#38BDF8]'
                            : 'text-[#A2B3D8]'
                        }`}
                      >
                        {row.line}
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Instant evaluated result bar */}
          <div className="mt-5 pt-4 border-t border-[#D6E4F5] dark:border-[#233252] flex flex-wrap items-center justify-between gap-3">
            <motion.div
              key={evaluated.resultLabel}
              initial={{ opacity: 0.5, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-sm font-mono"
            >
              <Play className="w-4 h-4 text-[#55967F] dark:text-[#9EE6CA] shrink-0" />
              <span
                className={
                  evaluated.resultTone === 'ok'
                    ? 'text-[#498A73] dark:text-[#9EE6CA] font-bold'
                    : evaluated.resultTone === 'warn'
                      ? 'text-[#B55C76] dark:text-[#F5A4BC] font-bold'
                      : 'text-[#181432] dark:text-[#F8FAFC] font-bold'
                }
              >
                {evaluated.resultLabel}
              </span>
            </motion.div>
            <button
              type="button"
              onClick={() => {
                playSound('step');
                onOpenModule('etapa-1-logica-pseudocodigo', 'm11-l4-condicionales-si-sino', 2);
              }}
              className="text-sm font-bold text-[#7C6CF6] dark:text-[#A78BFA] hover:underline whitespace-nowrap"
            >
              {t.homeOpenLesson}
            </button>
          </div>
        </motion.div>
      </section>

      {/* Block "Continuar donde lo dejaste" — STRICTLY visible ONLY when .db is active */}
      {resumeInfo && (
        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="atlas-card-lilac rounded-3xl p-6"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#7C6CF6] dark:text-[#A78BFA]">
                <Database className="w-4 h-4" />
                <span>Continuar donde lo dejaste · {dbState?.archivo_nombre}</span>
              </div>
              <h2 className="text-xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
                {resumeInfo.module.stageNumber}.{resumeInfo.module.orderInStage}{' '}
                {resumeInfo.module.lessons.length > 1
                  ? `${resumeInfo.lesson.order}. ${resumeInfo.lesson.title}`
                  : resumeInfo.module.title}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-[#4A4370] dark:text-[#C5CEEA] tabular-nums">
                <span>Paso {resumeInfo.step} de 4</span>
                <span aria-hidden="true">·</span>
                <span>
                  {resumeInfo.completedCount}/{resumeInfo.totalCount} lecciones completadas
                </span>
                <span aria-hidden="true">·</span>
                <span>{resumeInfo.challengesCount} micro-retos resueltos</span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  playSound('step');
                  onOpenModule(resumeInfo.module.id, resumeInfo.lesson.id, resumeInfo.step);
                }}
                className="atlas-pastel-cta inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold whitespace-nowrap"
              >
                Reanudar Paso {resumeInfo.step}
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </motion.section>
      )}

      {/* Movable & Reorderable Interactive Workspace Deck */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 className="text-lg font-extrabold text-[#181432] dark:text-[#F8FAFC]">
              {t.homeWorkspaceTitle}
            </h2>
            <p className="text-sm font-medium text-[#4A4370] dark:text-[#C5CEEA]">
              {t.homeWorkspaceDesc}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playSound('toggle');
                onOpenFloatingDock();
              }}
              className="atlas-pastel-active inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold hover:brightness-103 transition-all whitespace-nowrap"
            >
              <StickyNote className="w-4 h-4" />
              {t.homeOpenFloating}
            </button>
            {!isDefaultOrder && (
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setPanelOrder(DEFAULT_PANEL_ORDER);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-semibold text-[#4A4370] dark:text-[#C5CEEA] hover:text-[#181432] dark:hover:text-white transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.homeResetOrder}
              </button>
            )}
          </div>
        </div>

        <Reorder.Group
          axis="y"
          values={panelOrder}
          onReorder={setPanelOrder}
          className="space-y-5"
        >
          {panelOrder.map((panelId, idx) => {
            const controls = (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => movePanel(panelId, -1)}
                  disabled={idx === 0}
                  aria-label="Subir panel"
                  title="Subir panel"
                  className="w-8 h-8 rounded-lg border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#16213B] text-[#433D66] dark:text-[#D5DDF4] hover:border-[#A78BFA] disabled:opacity-35 flex items-center justify-center transition-colors"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => movePanel(panelId, 1)}
                  disabled={idx === panelOrder.length - 1}
                  aria-label="Bajar panel"
                  title="Bajar panel"
                  className="w-8 h-8 rounded-lg border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#16213B] text-[#433D66] dark:text-[#D5DDF4] hover:border-[#A78BFA] disabled:opacity-35 flex items-center justify-center transition-colors"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <span
                  title="Arrastra para mover este panel"
                  className="w-8 h-8 rounded-lg bg-[#F4EEFF] dark:bg-[#20264C] text-[#7C6CF6] dark:text-[#A78BFA] flex items-center justify-center cursor-grab active:cursor-grabbing"
                >
                  <GripVertical className="w-4 h-4" />
                </span>
              </div>
            );

            if (panelId === 'etapa1') {
              return (
                <Reorder.Item
                  key="etapa1"
                  value="etapa1"
                  whileDrag={{
                    scale: 1.015,
                    boxShadow: '0 22px 45px -16px rgba(139, 122, 214, 0.34)',
                  }}
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="atlas-card rounded-3xl p-6 sm:p-7 cursor-grab active:cursor-grabbing"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                    <div>
                      <div className="text-sm font-bold text-[#7C6CF6] dark:text-[#A78BFA]">
                        {t.homeStage1Tag}
                      </div>
                      <h3 className="mt-1 text-xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
                        {getStageTitle(stage1.number, stage1.title)}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          playSound('click');
                          onNavigate('ruta');
                        }}
                        className="text-sm font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
                      >
                        {t.homeViewAllStages}
                      </button>
                      {controls}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {stage1.modules.map((mod) => {
                      const { completed, total } = getModuleCompletion(mod, completedLessonIds);
                      const done = completed >= total && total > 0;
                      const pct = Math.round((completed / Math.max(1, total)) * 100);
                      const lessonLabel = `${completed}/${total} ${t.lessonsLabel}`;

                      return (
                        <motion.button
                          key={mod.id}
                          type="button"
                          whileHover={{ y: -3 }}
                          whileTap={{ scale: 0.985 }}
                          onClick={() => {
                            playSound('step');
                            onOpenModule(mod.id, mod.lessons[0]?.id, 1);
                          }}
                          className="text-left rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#18132C] p-5 hover:border-[#A78BFA] dark:hover:border-[#38BDF8] hover:bg-white dark:hover:bg-[#152042] transition-all flex flex-col justify-between gap-4 group"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-mono text-sm font-extrabold text-[#7C6CF6] dark:text-[#A78BFA] tabular-nums">
                                1.{mod.orderInStage}
                              </span>
                              {done ? (
                                <CheckCircle2 className="w-5 h-5 text-[#55967F] dark:text-[#9EE6CA] shrink-0" />
                              ) : (
                                <ArrowRight className="w-4 h-4 text-[#5E5785] dark:text-[#A9B6DB] group-hover:text-[#7C6CF6] dark:group-hover:text-[#38BDF8] group-hover:translate-x-1 transition-all shrink-0" />
                              )}
                            </div>
                            <div className="mt-2 text-base font-bold text-[#181432] dark:text-[#F8FAFC] group-hover:text-[#5F4FB8] dark:group-hover:text-[#A78BFA] transition-colors">
                              {getModuleTitle(mod.id, mod.title)}
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#433D66] dark:text-[#C5CEEA] line-clamp-2">
                              {mod.shortDescription}
                            </p>
                          </div>

                          <div className="space-y-2">
                            <div className="h-2 w-full rounded-full bg-[#ECE5FC] dark:bg-[#222B50] overflow-hidden">
                              <div
                                className="h-full atlas-pastel-bar transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-xs font-semibold text-[#4A4370] dark:text-[#C5CEEA] tabular-nums">
                              <span className="truncate">{mod.tags.slice(0, 2).join(' · ')}</span>
                              <span className="font-mono font-bold text-[#7C6CF6] dark:text-[#A78BFA] shrink-0">
                                {lessonLabel}
                              </span>
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </Reorder.Item>
              );
            }

            if (panelId === 'labs') {
              return (
                <Reorder.Item
                  key="labs"
                  value="labs"
                  whileDrag={{
                    scale: 1.015,
                    boxShadow: '0 22px 45px -16px rgba(139, 122, 214, 0.34)',
                  }}
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="atlas-card-lilac rounded-3xl p-6 sm:p-7 cursor-grab active:cursor-grabbing"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4 max-w-2xl">
                      <div className="atlas-pastel-cta w-12 h-12 rounded-2xl flex items-center justify-center shrink-0">
                        <FlaskConical className="w-6 h-6 text-[#181432]" />
                      </div>
                      <div>
                        <h3 className="text-xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
                          {t.homeLabsTitle}
                        </h3>
                        <p className="mt-1.5 text-[15px] leading-relaxed text-[#332D57] dark:text-[#D5DDF4]">
                          {t.homeLabsDesc}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <motion.button
                        type="button"
                        whileHover={{ x: 2 }}
                        onClick={() => {
                          playSound('click');
                          onNavigate('practicar', 'laboratorios');
                        }}
                        className="atlas-pastel-cta inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-extrabold hover:brightness-103 transition-all whitespace-nowrap"
                      >
                        {t.homeOpenLabs}
                        <ArrowRight className="w-4 h-4" />
                      </motion.button>
                      {controls}
                    </div>
                  </div>
                </Reorder.Item>
              );
            }

            return (
              <Reorder.Item
                key="atlas"
                value="atlas"
                whileDrag={{
                  scale: 1.015,
                  boxShadow: '0 22px 45px -16px rgba(244, 165, 200, 0.34)',
                }}
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                className="atlas-card rounded-3xl p-6 sm:p-7 cursor-grab active:cursor-grabbing"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4 max-w-2xl">
                    <div className="atlas-pastel-active w-12 h-12 rounded-2xl flex items-center justify-center shrink-0">
                      <BookOpen className="w-6 h-6 text-[#181432]" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
                        {t.homeAtlasTitle}
                      </h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#332D57] dark:text-[#D5DDF4]">
                        {t.homeAtlasDesc}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        onNavigate('atlas', 'videos');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#DDD2FA] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#16213B] text-sm font-bold text-[#352C66] dark:text-[#E9D5FF] hover:border-[#A78BFA] whitespace-nowrap"
                    >
                      <Video className="w-4 h-4" />
                      {t.homeVideosCta}
                    </button>
                    <motion.button
                      type="button"
                      whileHover={{ x: 2 }}
                      onClick={() => {
                        playSound('click');
                        onNavigate('atlas', 'enciclopedia');
                      }}
                      className="atlas-pastel-active inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-extrabold hover:brightness-103 transition-all whitespace-nowrap"
                    >
                      {t.homeOpenAtlas}
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                    {controls}
                  </div>
                </div>
              </Reorder.Item>
            );
          })}
        </Reorder.Group>
      </section>
    </div>
  );
};
