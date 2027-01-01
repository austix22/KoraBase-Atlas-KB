import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Compass,
  Database,
  FlaskConical,
  Pause,
  Play,
  Video,
} from '../lib/icons';
import { AtlasHeroIde } from './AtlasHeroIde';
import { QuickPlayChallenge } from './QuickPlayChallenge';
import { InteractiveSpotlightCard } from './InteractiveSpotlightCard';
import { KoraMascot } from './KoraMascot';
import {
  AnimatedFillBar,
  AnimatedGradientText,
  AnimatedProgressRing,
  LiveEqualizerBars,
  PulseBeaconDot,
  ScrollReveal,
} from './MotionPrimitives';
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
import { LabId } from './labs/labTypes';
import { AtlasTab } from './AtlasView';
import { StartHereDiagnostic } from './StartHereDiagnostic';

interface HomeViewProps {
  dbState: KoraBaseDbState | null;
  completedLessonIds: Set<string>;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenAtlasResource: (tab: AtlasTab, techGuideId?: string) => void;
  onNavigate: (section: NavSection, subTab?: string) => void;
  onOpenDbModal: () => void;
  onOpenFloatingDock?: () => void;
  playSound: (kind: SoundKind) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  dbState,
  completedLessonIds,
  onOpenModule,
  onOpenLab,
  onOpenAtlasResource,
  onNavigate,
  onOpenDbModal,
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

  const formattedInput =
    scenario.inputUnit === '$'
      ? `$${demoInput}`
      : `${demoInput}${scenario.inputUnit ? ` ${scenario.inputUnit}` : ''}`;

  const doneLessonsCount = resumeInfo ? resumeInfo.completedCount : completedLessonIds.size;
  const totalPct = Math.round((doneLessonsCount / Math.max(1, ALL_LESSONS.length)) * 100);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start pb-16">
      <div className="xl:col-span-8 space-y-8 min-w-0">
        {/* KoraBase Duolingo-Grade Hero + Animated Educational IDE with blinking | cursor */}
      <AtlasHeroIde
        hasProgress={completedLessonIds.size > 0 || Boolean(resumeInfo && resumeInfo.completedCount > 0)}
        resumeLabel={
          resumeInfo
            ? resumeInfo.lesson.title
            : completedLessonIds.size > 0
              ? 'Tu siguiente lección'
              : undefined
        }
        completedCount={
          resumeInfo ? resumeInfo.completedCount : completedLessonIds.size
        }
        totalLessons={ALL_LESSONS.length}
        onStartOrContinue={() => {
          playSound('step');
          if (resumeInfo) {
            onOpenModule(resumeInfo.module.id, resumeInfo.lesson.id, resumeInfo.step);
          } else {
            onOpenModule('etapa-1-logica-pseudocodigo', 'm11-l1-algoritmo-eps', 1);
          }
        }}
        onOpenRoute={() => {
          playSound('click');
          onNavigate('ruta');
        }}
      />

      {/* 3 Unmistakable Entry Doors — Distinct Top Accents, Step Numbers & Clear Clickable Buttons */}
      <section aria-label="Puertas de entrada rápidas" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#D6E4F5] dark:border-[#233252]">
          <div className="flex items-center gap-2.5">
            <span className="w-1.5 h-6 rounded-full bg-[#0EA5E9]" aria-hidden="true" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              <AnimatedGradientText>¿Cómo quieres empezar hoy?</AnimatedGradientText>
            </h2>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-white dark:bg-[#111A2E] border border-[#D6E4F5] dark:border-[#263659] text-[#475569] dark:text-[#94A3B8]">
            3 accesos directos · 100% interactivo
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Bento Tile 1: Guided Route (Sky Blue Color-Blocked) */}
          <ScrollReveal variant="zoom" delay={0.02} className="h-full">
          <InteractiveSpotlightCard
            glowColor="rgba(14, 165, 233, 0.2)"
            onClick={() => {
              playSound('pop');
              onNavigate('ruta');
            }}
            className="h-full flex flex-col justify-between gap-5 group text-left rounded-3xl p-6 border-2 border-[#7DD3FC] border-b-[5px] bg-gradient-to-br from-[#E0F2FE] to-[#F0F9FF] dark:from-[#0F2442] dark:to-[#132C50] dark:border-[#264C7D] transition-colors cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#16365F] border-2 border-[#7DD3FC] dark:border-[#38BDF8]/40 flex items-center justify-center text-[#0284C7] dark:text-[#38BDF8]">
                  <Compass className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-white/90 dark:bg-[#0EA5E9]/20 text-[#0284C7] dark:text-[#7DD3FC]">
                  01 · RUTA
                </span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#0C4A6E] dark:text-white">
                Seguir la ruta paso a paso
              </h3>
              <p className="mt-1.5 text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                6 etapas claras con camino visual interactivo y filtro esencial (Troncal).
              </p>
            </div>
            <span className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-2xl bg-[#0284C7] text-white font-extrabold text-sm shadow-xs">
              <span>Abrir Ruta Guiada</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </InteractiveSpotlightCard>
          </ScrollReveal>

          {/* Bento Tile 2: Languages & Tools (Soft Lavender-Violet Color-Blocked) */}
          <ScrollReveal variant="zoom" delay={0.07} className="h-full">
          <InteractiveSpotlightCard
            glowColor="rgba(124, 58, 237, 0.22)"
            onClick={() => {
              playSound('pop');
              onOpenAtlasResource('lenguajes');
            }}
            className="h-full flex flex-col justify-between gap-5 group text-left rounded-3xl p-6 border-2 border-[#C4B5FD] border-b-[5px] bg-gradient-to-br from-[#EDE9FE] to-[#F5F3FF] dark:from-[#21174A] dark:to-[#291C59] dark:border-[#4C398F] transition-colors cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#2F2166] border-2 border-[#C4B5FD] dark:border-[#A78BFA]/40 flex items-center justify-center text-[#6D28D9] dark:text-[#C4B5FD]">
                  <Code2 className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-white/90 dark:bg-[#7C3AED]/25 text-[#6D28D9] dark:text-[#DDD6FE]">
                  02 · CATÁLOGO
                </span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#4C1D95] dark:text-white">
                117 lenguajes y herramientas
              </h3>
              <p className="mt-1.5 text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                Python, JavaScript, SQL, Git, Docker, FastAPI y Postman en mini-cursos prácticos.
              </p>
            </div>
            <span className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-2xl bg-[#7C3AED] text-white font-extrabold text-sm shadow-xs">
              <span>Explorar Lenguajes y Tools</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </InteractiveSpotlightCard>
          </ScrollReveal>

          {/* Bento Tile 3: Interactive Simulators (Warm Tangerine-Peach Color-Blocked) */}
          <ScrollReveal variant="zoom" delay={0.12} className="h-full">
          <InteractiveSpotlightCard
            glowColor="rgba(249, 115, 22, 0.22)"
            onClick={() => {
              playSound('pop');
              onNavigate('simuladores');
            }}
            className="h-full flex flex-col justify-between gap-5 group text-left rounded-3xl p-6 border-2 border-[#FDBA74] border-b-[5px] bg-gradient-to-br from-[#FFEDD5] to-[#FFF7ED] dark:from-[#3D1D0D] dark:to-[#4A2411] dark:border-[#7C3B19] transition-colors cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#572912] border-2 border-[#FDBA74] dark:border-[#FB923C]/40 flex items-center justify-center text-[#EA580C] dark:text-[#FDBA74]">
                  <FlaskConical className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-white/90 dark:bg-[#EA580C]/25 text-[#C2410C] dark:text-[#FED7AA]">
                  03 · LABS
                </span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#7C2D12] dark:text-white">
                Abrir 15 simuladores reales
              </h3>
              <p className="mt-1.5 text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                SQLite, Terminal Git, Redes CCNA, HTTP, Docker y Finanzas en tu navegador.
              </p>
            </div>
            <span className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-2xl bg-[#EA580C] text-white font-extrabold text-sm shadow-xs">
              <span>Abrir 15 Simuladores</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </InteractiveSpotlightCard>
          </ScrollReveal>

          {/* Bento Tile 4: Practice & SRS (Fresh Mint-Emerald Color-Blocked) */}
          <ScrollReveal variant="zoom" delay={0.17} className="h-full">
          <InteractiveSpotlightCard
            glowColor="rgba(0, 196, 140, 0.22)"
            onClick={() => {
              playSound('pop');
              onNavigate('practicar');
            }}
            className="h-full flex flex-col justify-between gap-5 group text-left rounded-3xl p-6 border-2 border-[#6EE7B7] border-b-[5px] bg-gradient-to-br from-[#D1FAE5] to-[#ECFDF5] dark:from-[#0B2E24] dark:to-[#0F3B2E] dark:border-[#1B6650] transition-colors cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#134737] border-2 border-[#6EE7B7] dark:border-[#34D399]/40 flex items-center justify-center text-[#059669] dark:text-[#6EE7B7]">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-white/90 dark:bg-[#059669]/25 text-[#047857] dark:text-[#A7F3D0]">
                  04 · PRÁCTICA
                </span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#064E3B] dark:text-white">
                Retos graduales y repaso SRS
              </h3>
              <p className="mt-1.5 text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                Pon a prueba lo aprendido con desafíos en 3 niveles y tarjetas de memoria espaciada.
              </p>
            </div>
            <span className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-2xl bg-[#00A878] text-white font-extrabold text-sm shadow-xs">
              <span>Entrar a Practicar</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </InteractiveSpotlightCard>
          </ScrollReveal>
        </div>
      </section>

      {/* Duolingo-style Instant Interactive Quick Play Challenge (+25 XP right on Home) */}
      <QuickPlayChallenge playSound={playSound} />

      {/* Full-Width Modern Interactive Logic Demo (no duplicate old hero block, zero text clipping) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.05 }}
          className="surface-tactile atlas-card lg:col-span-12 rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8] mb-1">
                  <PulseBeaconDot />
                  <span>Laboratorio rápido en vivo</span>
                  {liveAutoPlay && <LiveEqualizerBars />}
                  <span>·</span>
                  <span className="font-mono">{formattedInput}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {t.homeDemoTitle}
                </h2>
                <p className="text-sm font-medium text-[#475569] dark:text-[#C5CEEA] mt-1">
                  {t.homeDemoDesc}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!dbState && (
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      onOpenDbModal();
                    }}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#1E293B] dark:text-[#BAE6FD] hover:border-[#0EA5E9] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
                    {t.enableDb}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    playSound('toggle');
                  setLiveAutoPlay((v) => !v);
                }}
                className={`btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold transition-all whitespace-nowrap ${
                  liveAutoPlay
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#16213B] text-[#475569] dark:text-[#C5CEEA]'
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
            </div>

            {/* Scenario switcher with tactile pill */}
            <div className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-full bg-[#F1F5F9] dark:bg-[#0F172A] border border-[#D6E4F5] dark:border-[#233252] mb-4">
              {HOME_DEMO_SCENARIOS.map((sc, idx) => {
                const active = scenarioIdx === idx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSelectScenario(idx)}
                    className={`relative px-3.5 py-1.5 rounded-full text-sm font-bold transition-colors whitespace-nowrap ${
                      active
                        ? 'text-[#0C4A6E]'
                        : 'text-[#334155] dark:text-[#C5CEEA] hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="homeScenarioTab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="atlas-pastel-active absolute inset-0 rounded-full"
                      />
                    )}
                    <span className="relative z-10">{sc.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Interactive Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F3F6FB] dark:bg-[#0F172A] border border-[#D6E4F5] dark:border-[#233252] px-4 py-3 mb-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-[#334155] dark:text-[#D5DDF4]">
                  {scenario.inputLabel}:
                </span>
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setLiveAutoPlay(false);
                      setDemoInput((v) => Math.max(scenario.inputMin, v - scenario.inputStep));
                    }}
                    aria-label="Disminuir valor"
                    className="btn-tactile-soft w-8 h-8 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#172145] font-mono text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    −
                  </button>
                  <motion.span
                    key={demoInput}
                    initial={{ scale: 0.88, opacity: 0.6 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="min-w-[54px] text-center font-mono text-base font-extrabold text-[#0369A1] dark:text-[#38BDF8] tabular-nums"
                  >
                    {formattedInput}
                  </motion.span>
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setLiveAutoPlay(false);
                      setDemoInput((v) => Math.min(scenario.inputMax, v + scenario.inputStep));
                    }}
                    aria-label="Aumentar valor"
                    className="btn-tactile-soft w-8 h-8 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#172145] font-mono text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={demoToggle}
                onClick={() => {
                  playSound('toggle');
                  setLiveAutoPlay(false);
                  setDemoToggle((v) => !v);
                }}
                className={`btn-tactile-soft px-4 py-1.5 rounded-full border text-sm font-bold transition-all whitespace-nowrap ${
                  demoToggle
                    ? 'atlas-pastel-active'
                    : 'border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#172145] text-[#334155] dark:text-[#D5DDF4]'
                }`}
              >
                {scenario.toggleLabel}: {demoToggle ? 'Sí' : 'No'}
              </button>
            </div>

            {/* 1. Pseudocode -> 2. Real Code */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Left: Pseudocode */}
              <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0D1528] p-4">
                <div className="text-sm font-bold text-[#0284C7] dark:text-[#38BDF8] mb-2.5">
                  1. Tu lógica en pseudocódigo
                </div>
                <div className="font-mono text-[13px] leading-6 space-y-1 overflow-x-auto">
                  {evaluated.pseudocode.map((row, i) => (
                    <div
                      key={i}
                      className={`px-2.5 py-0.5 rounded-lg whitespace-pre transition-colors duration-200 ${
                        row.active
                          ? 'bg-[#E0F2FE] dark:bg-[#142D4F] text-[#0C4A6E] dark:text-[#F0F9FF] font-semibold ring-1 ring-inset ring-[#BAE6FD] dark:ring-[#2B6CB0]/60'
                          : 'text-[#64748B] dark:text-[#9AA8CC]'
                      }`}
                    >
                      {row.line}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Python / JS (Light-first + Dark mode) */}
              <div className="rounded-2xl border border-[#C7DCF2] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] p-4">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-sm font-bold text-[#0284C7] dark:text-[#38BDF8]">
                    2. Código real
                  </span>
                  <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#E2E8F0] dark:bg-[#172040]">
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
                            ? 'bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] dark:from-[#38BDF8] dark:to-[#0EA5E9] text-white dark:text-[#0F172A]'
                            : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-white'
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
                        className={`px-2.5 py-0.5 rounded-lg whitespace-pre transition-colors duration-200 ${
                          row.active
                            ? 'bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 text-[#0C4A6E] dark:text-white font-semibold ring-1 ring-inset ring-[#BAE6FD] dark:ring-[#38BDF8]/35'
                            : 'text-[#475569] dark:text-[#A2B3D8]'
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
                      : 'text-[#0F172A] dark:text-[#F8FAFC] font-bold'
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
              className="text-sm font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
            >
              {t.homeOpenLesson}
            </button>
          </div>
        </motion.div>
      </section>

      {/* Interactive "¿Por dónde empiezo?" 4-question offline diagnostic */}
      <StartHereDiagnostic
        onOpenModule={onOpenModule}
        onOpenLab={onOpenLab}
        onOpenAtlasResource={onOpenAtlasResource}
        playSound={playSound}
      />

      {/* Block "Continuar donde lo dejaste" — STRICTLY visible ONLY when .db is active */}
      {resumeInfo && (
        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface-tactile atlas-card-lilac rounded-2xl p-6"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0284C7] dark:text-[#38BDF8]">
                <Database className="w-4 h-4" />
                <span>Continuar donde lo dejaste · {dbState?.archivo_nombre}</span>
              </div>
              <h2 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                {resumeInfo.module.stageNumber}.{resumeInfo.module.orderInStage}{' '}
                {resumeInfo.module.lessons.length > 1
                  ? `${resumeInfo.lesson.order}. ${resumeInfo.lesson.title}`
                  : resumeInfo.module.title}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-[#475569] dark:text-[#C5CEEA] tabular-nums">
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
              <button
                type="button"
                onClick={() => {
                  playSound('step');
                  onOpenModule(resumeInfo.module.id, resumeInfo.lesson.id, resumeInfo.step);
                }}
                className="btn-tactile-primary inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold whitespace-nowrap"
              >
                Reanudar Paso {resumeInfo.step}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.section>
      )}

      {/* Clean Editorial Feature Deck: Stage 1 + Interactive Labs + Atlas */}
      <section className="space-y-5">
        {/* Stage 1 Starting Point */}
        <div className="surface-tactile atlas-card rounded-2xl p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <div className="text-sm font-bold text-[#0284C7] dark:text-[#38BDF8]">
                {t.homeStage1Tag}
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                {getStageTitle(stage1.number, stage1.title)}
              </h2>
            </div>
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
                  whileHover={{ y: -2 }}
                  onClick={() => {
                    playSound('step');
                    onOpenModule(mod.id, mod.lessons[0]?.id, 1);
                  }}
                  className="text-left rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0F172A] p-5 hover:bg-white dark:hover:bg-[#152042] flex flex-col justify-between gap-4 group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-sm font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                        1.{mod.orderInStage}
                      </span>
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-[#55967F] dark:text-[#9EE6CA] shrink-0" />
                      ) : (
                        <ArrowRight className="w-4 h-4 text-[#64748B] dark:text-[#A9B6DB] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] group-hover:translate-x-1 transition-all shrink-0" />
                      )}
                    </div>
                    <div className="mt-2 text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors">
                      {getModuleTitle(mod.id, mod.title)}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#475569] dark:text-[#C5CEEA] line-clamp-2">
                      {mod.shortDescription}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <AnimatedProgressRing percent={pct} size={36} strokeWidth={4} strokeColor="#0EA5E9">
                        <span className="font-mono text-[10px] font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                          {pct}%
                        </span>
                      </AnimatedProgressRing>
                      <div className="flex-1">
                        <AnimatedFillBar percent={pct} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#475569] dark:text-[#C5CEEA] tabular-nums">
                      <span className="font-mono font-bold text-[#0F172A] dark:text-[#E2E8F0]">
                        {mod.estimatedHours ?? 24} h · {mod.recommendedWeeks ?? '3 sem'}
                      </span>
                      <span className="font-mono font-bold text-[#0284C7] dark:text-[#38BDF8] shrink-0">
                        {lessonLabel}
                      </span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Interactive Labs Card */}
        <div className="surface-tactile atlas-card-lilac rounded-2xl p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="w-12 h-12 rounded-2xl bg-[#E0F2FE] dark:bg-[#142A4A] border border-[#BAE6FD] dark:border-[#23436E] text-[#0284C7] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                <FlaskConical className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {t.homeLabsTitle}
                </h2>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                  {t.homeLabsDesc}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playSound('click');
                onNavigate('simuladores');
              }}
              className="btn-tactile-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold transition-all whitespace-nowrap"
            >
              {t.homeOpenLabs}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Reference Atlas & Videos Card */}
        <div className="surface-tactile atlas-card rounded-2xl p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="w-12 h-12 rounded-2xl bg-[#E0F2FE] dark:bg-[#142A4A] border border-[#BAE6FD] dark:border-[#23436E] text-[#0284C7] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {t.homeAtlasTitle}
                </h2>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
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
                className="btn-tactile-soft inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#16213B] text-sm font-bold text-[#1E293B] dark:text-[#BAE6FD] whitespace-nowrap"
              >
                <Video className="w-4 h-4" />
                {t.homeVideosCta}
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  onNavigate('atlas', 'enciclopedia');
                }}
                className="btn-tactile-soft atlas-pastel-active inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-extrabold transition-all whitespace-nowrap"
              >
                {t.homeOpenAtlas}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
      </div>

      {/* Right Sticky Duolingo-Style Coach & Live Progress Rail (Desktop 2-column Hub) */}
      <aside className="xl:col-span-4 space-y-5 xl:sticky xl:top-24">
        {/* Card 1: Tu Progreso Real (Zero XP/points, 100% real lesson progress) */}
        <div className="surface-tactile rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                Tu avance real
              </span>
              <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
                {doneLessonsCount}/{ALL_LESSONS.length} lecciones
              </h2>
            </div>
            <AnimatedProgressRing
              percent={totalPct}
              size={54}
              strokeWidth={5}
              strokeColor="#58CC02"
            >
              <span className="font-mono text-xs font-extrabold text-[#46A302] dark:text-[#6EE7B7]">
                {totalPct}%
              </span>
            </AnimatedProgressRing>
          </div>

          <AnimatedFillBar percent={totalPct} />

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                playSound('step');
                if (resumeInfo) {
                  onOpenModule(resumeInfo.module.id, resumeInfo.lesson.id, resumeInfo.step);
                } else {
                  onOpenModule('etapa-1-logica-pseudocodigo', 'm11-l1-algoritmo-eps', 1);
                }
              }}
              className="btn-duo-green w-full py-3 px-4 rounded-2xl font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{doneLessonsCount > 0 ? 'Continuar mi lección' : 'Empezar Lección 1.1'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onOpenDbModal();
              }}
              className="btn-tactile-soft w-full py-2.5 px-4 rounded-2xl border-2 border-[#DCE7F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#16233D] text-xs font-extrabold text-[#334155] dark:text-[#E2E8F0] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Database className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              <span>{dbState ? `Guardando en ${dbState.archivo_nombre}` : 'Guardar avance en archivo .db'}</span>
            </button>
          </div>
        </div>

        {/* Card 2: Kora Coach Bubble */}
        <div className="surface-tactile rounded-3xl p-5 space-y-3.5">
          <div className="flex items-center gap-3.5">
            <div className="shrink-0">
              <KoraMascot mood={doneLessonsCount > 0 ? 'excited' : 'happy'} size="sm" showOrbitals={false} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#4F46E5] dark:text-[#A5B4FC]">
                Kora · Tu Coach
              </div>
              <p className="mt-1 text-sm font-bold text-[#0F172A] dark:text-white leading-snug">
                {doneLessonsCount > 0
                  ? '¡Buen ritmo! Cada lección combina analogía visual, código real y reto.'
                  : 'Empieza por Lógica 1.1 o prueba un simulador sin instalar nada.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onNavigate('ruta');
              }}
              className="btn-tactile-soft px-3 py-2.5 rounded-2xl border-2 border-[#DCE7F5] dark:border-[#263659] bg-white dark:bg-[#16233D] text-xs font-extrabold text-[#0F172A] dark:text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#1CB0F6]" />
              <span>Camino visual</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onNavigate('practicar');
              }}
              className="btn-tactile-soft px-3 py-2.5 rounded-2xl border-2 border-[#DCE7F5] dark:border-[#263659] bg-white dark:bg-[#16233D] text-xs font-extrabold text-[#0F172A] dark:text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-[#58CC02]" />
              <span>Retos y SRS</span>
            </button>
          </div>
        </div>

        {/* Card 3: Acceso Rápido a las 6 Etapas */}
        <div className="surface-tactile rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
              6 Etapas del Camino
            </span>
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onNavigate('ruta');
              }}
              className="text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] hover:underline cursor-pointer"
            >
              Ver todas →
            </button>
          </div>

          <div className="space-y-2">
            {CURRICULUM_STAGES.map((stage) => {
              const stageLessons = stage.modules.reduce((acc, m) => acc + m.lessons.length, 0);
              const stageDone = stage.modules.reduce(
                (acc, m) => acc + getModuleCompletion(m, completedLessonIds).completed,
                0
              );
              const firstMod = stage.modules[0];
              return (
                <button
                  key={stage.number}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    if (firstMod) onOpenModule(firstMod.id, firstMod.lessons[0]?.id, 1);
                  }}
                  className="btn-tactile-soft w-full px-3.5 py-2.5 rounded-2xl border-2 border-[#E2EAF4] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#131F36] hover:border-[#1CB0F6] flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <span className="text-xs font-extrabold text-[#0F172A] dark:text-white truncate">
                    {stage.number}. {stage.title}
                  </span>
                  <span className="font-mono text-[11px] font-extrabold text-[#0284C7] dark:text-[#38BDF8] shrink-0">
                    {stageDone}/{stageLessons}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
};
