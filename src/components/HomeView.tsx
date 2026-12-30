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

  return (
    <div className="space-y-8 pb-16">
      {/* KoraBase Dark-Emerald Hero + Animated Educational IDE with blinking | cursor */}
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

      {/* 3 Airy QuickSpace-Inspired SaaS Entry Cards (Centered Header + Pure White Floating Cards) */}
      <section aria-label="Puertas de entrada rápidas" className="pt-2 space-y-7">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EEF2FF] dark:bg-[#4F46E5]/15 border border-[#E0E7FF] dark:border-[#4F46E5]/35 text-xs font-extrabold uppercase tracking-wider text-[#4338CA] dark:text-[#A5B4FC]">
            3 formas de aprender · 100% interactivo
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#13163B] dark:text-white">
            Una plataforma clara para aprender de verdad
          </h2>
          <p className="text-[15px] sm:text-base text-[#47507A] dark:text-[#C5CEEA] leading-relaxed">
            Elige tu punto de entrada según tu nivel actual: sigue el mapa guiado, salta a un lenguaje concreto o entrena en simuladores reales.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Door 1: Guided Route (Coral Pink Pastel Well) */}
          <InteractiveSpotlightCard
            glowColor="rgba(236, 72, 153, 0.14)"
            onClick={() => {
              playSound('pop');
              onNavigate('ruta');
            }}
            className="group text-left rounded-[22px] p-7 border border-[#E5E7F5] dark:border-[#242B52] bg-white dark:bg-[#13162E] hover:border-[#F472B6] dark:hover:border-[#EC4899]/60 shadow-[0_10px_28px_-14px_rgba(30,27,75,0.1)] hover:shadow-[0_18px_36px_-14px_rgba(236,72,153,0.18)] transition-all cursor-pointer flex flex-col justify-between gap-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-13 h-13 rounded-2xl bg-[#FFF1F2] dark:bg-[#EC4899]/15 border border-[#FECDD3] dark:border-[#EC4899]/35 flex items-center justify-center text-[#E11D48] dark:text-[#FB7185]">
                  <Compass className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#FFF1F2] dark:bg-[#EC4899]/10 text-[#BE123C] dark:text-[#FDA4AF]">
                  01 · RUTA
                </span>
              </div>
              <h3 className="mt-5 text-xl font-extrabold text-[#13163B] dark:text-white group-hover:text-[#BE123C] dark:group-hover:text-[#FB7185] transition-colors">
                Seguir la ruta paso a paso
              </h3>
              <p className="mt-2 text-[15px] text-[#47507A] dark:text-[#CBD5E1] leading-relaxed">
                Ideal si empiezas desde cero o quieres orden: 6 etapas progresivas con filtro de ruta esencial (Troncal).
              </p>
            </div>
            <span className="inline-flex items-center justify-between w-full px-4 py-3 rounded-xl bg-[#FFF1F2] group-hover:bg-[#E11D48] dark:bg-[#EC4899]/15 dark:group-hover:bg-[#EC4899] text-[#BE123C] group-hover:text-white dark:text-[#FDA4AF] font-extrabold text-sm transition-colors">
              <span>Abrir Ruta Guiada</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </InteractiveSpotlightCard>

          {/* Door 2: Languages & Tools (Royal Indigo Pastel Well) */}
          <InteractiveSpotlightCard
            glowColor="rgba(79, 70, 229, 0.16)"
            onClick={() => {
              playSound('pop');
              onOpenAtlasResource('lenguajes');
            }}
            className="group text-left rounded-[22px] p-7 border border-[#E5E7F5] dark:border-[#242B52] bg-white dark:bg-[#13162E] hover:border-[#6366F1] dark:hover:border-[#818CF8]/60 shadow-[0_10px_28px_-14px_rgba(30,27,75,0.1)] hover:shadow-[0_18px_36px_-14px_rgba(79,70,229,0.2)] transition-all cursor-pointer flex flex-col justify-between gap-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-13 h-13 rounded-2xl bg-[#EEF2FF] dark:bg-[#6366F1]/15 border border-[#C7D2FE] dark:border-[#818CF8]/35 flex items-center justify-center text-[#4F46E5] dark:text-[#A5B4FC]">
                  <Code2 className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#EEF2FF] dark:bg-[#6366F1]/10 text-[#4338CA] dark:text-[#C7D2FE]">
                  02 · CATÁLOGO
                </span>
              </div>
              <h3 className="mt-5 text-xl font-extrabold text-[#13163B] dark:text-white group-hover:text-[#4F46E5] dark:group-hover:text-[#A5B4FC] transition-colors">
                Ir directo a un lenguaje o tool
              </h3>
              <p className="mt-2 text-[15px] text-[#47507A] dark:text-[#CBD5E1] leading-relaxed">
                Python, JavaScript, SQL, Git, Docker, FastAPI, Postman y 117 mini-cursos prácticos sin rodeos.
              </p>
            </div>
            <span className="inline-flex items-center justify-between w-full px-4 py-3 rounded-xl bg-[#4F46E5] group-hover:bg-[#4338CA] text-white font-extrabold text-sm shadow-xs transition-colors">
              <span>Explorar Lenguajes y Tools</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </InteractiveSpotlightCard>

          {/* Door 3: Interactive Simulators (Warm Amber Pastel Well) */}
          <InteractiveSpotlightCard
            glowColor="rgba(245, 158, 11, 0.16)"
            onClick={() => {
              playSound('pop');
              onNavigate('simuladores');
            }}
            className="group text-left rounded-[22px] p-7 border border-[#E5E7F5] dark:border-[#242B52] bg-white dark:bg-[#13162E] hover:border-[#F59E0B] dark:hover:border-[#FBBF24]/60 shadow-[0_10px_28px_-14px_rgba(30,27,75,0.1)] hover:shadow-[0_18px_36px_-14px_rgba(245,158,11,0.18)] transition-all cursor-pointer flex flex-col justify-between gap-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-13 h-13 rounded-2xl bg-[#FEF3C7] dark:bg-[#F59E0B]/15 border border-[#FDE68A] dark:border-[#FBBF24]/35 flex items-center justify-center text-[#D97706] dark:text-[#FBBF24]">
                  <FlaskConical className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#FFFBEB] dark:bg-[#F59E0B]/10 text-[#B45309] dark:text-[#FDE68A]">
                  03 · LABS
                </span>
              </div>
              <h3 className="mt-5 text-xl font-extrabold text-[#13163B] dark:text-white group-hover:text-[#B45309] dark:group-hover:text-[#FBBF24] transition-colors">
                Abrir simuladores interactivos
              </h3>
              <p className="mt-2 text-[15px] text-[#47507A] dark:text-[#CBD5E1] leading-relaxed">
                15 laboratorios reales en tu navegador: SQLite, Terminal Git, Redes CCNA, HTTP, Docker y Finanzas.
              </p>
            </div>
            <span className="inline-flex items-center justify-between w-full px-4 py-3 rounded-xl bg-[#FEF3C7] group-hover:bg-[#D97706] dark:bg-[#F59E0B]/15 dark:group-hover:bg-[#D97706] text-[#B45309] group-hover:text-white dark:text-[#FDE68A] font-extrabold text-sm transition-colors">
              <span>Abrir 15 Simuladores</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </InteractiveSpotlightCard>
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
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#4F46E5] dark:text-[#A5B4FC] mb-1">
                  <span>Laboratorio rápido en vivo</span>
                  <span>·</span>
                  <span className="font-mono">{formattedInput}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#13163B] dark:text-[#F8FAFC]">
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

              {/* Right: Python / JS */}
              <div className="rounded-2xl border border-[#233252] bg-[#0F172A] p-4">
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
                            ? 'bg-gradient-to-r from-[#38BDF8] to-[#0EA5E9] text-[#0F172A]'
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
                        className={`px-2.5 py-0.5 rounded-lg whitespace-pre transition-colors duration-200 ${
                          row.active
                            ? 'bg-[#0EA5E9]/20 text-white font-semibold ring-1 ring-inset ring-[#38BDF8]/35'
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
              <div className="text-sm font-bold text-[#4F46E5] dark:text-[#A5B4FC]">
                {t.homeStage1Tag}
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-[#13163B] dark:text-[#F8FAFC]">
                {getStageTitle(stage1.number, stage1.title)}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onNavigate('ruta');
              }}
              className="text-sm font-bold text-[#4F46E5] dark:text-[#A5B4FC] hover:underline whitespace-nowrap"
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
                    <div className="h-2 w-full rounded-full bg-[#E2E8F0] dark:bg-[#222B50] overflow-hidden">
                      <div
                        className="h-full atlas-pastel-bar transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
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
              <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] dark:bg-[#4F46E5]/15 border border-[#C7D2FE] dark:border-[#6366F1]/35 text-[#4F46E5] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                <FlaskConical className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-[#13163B] dark:text-[#F8FAFC]">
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
              <div className="w-12 h-12 rounded-2xl bg-[#FFF1F2] dark:bg-[#EC4899]/15 border border-[#FECDD3] dark:border-[#EC4899]/35 text-[#E11D48] dark:text-[#FB7185] flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-[#13163B] dark:text-[#F8FAFC]">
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
  );
};
