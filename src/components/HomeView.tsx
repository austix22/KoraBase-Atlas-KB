import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  Database,
  FlaskConical,
  Pause,
  Play,
  Sparkles,
  Terminal,
  Video,
} from '../lib/icons';
import { AtlasHeroIde } from './AtlasHeroIde';
import { QuickPlayChallenge } from './QuickPlayChallenge';
import { KoraMascot } from './KoraMascot';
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

const FEATURED_LAB_CHIPS: Array<{ id: LabId; label: string }> = [
  { id: 'sql', label: 'SQLite WASM' },
  { id: 'terminal', label: 'Terminal Git' },
  { id: 'netcli', label: 'Redes CCNA' },
  { id: 'docker', label: 'Docker' },
  { id: 'http', label: 'API HTTP' },
];

const FEATURED_TECH_CHIPS = [
  'Python',
  'JavaScript',
  'FastAPI',
  'React',
  'Docker',
  'Postman',
];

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
  const { t, getStageTitle } = useI18n();
  const [playgroundTab, setPlaygroundTab] = useState<'quickplay' | 'translator'>('quickplay');
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = HOME_DEMO_SCENARIOS[scenarioIdx];

  const [demoInput, setDemoInput] = useState<number>(scenario.defaultInput);
  const [demoToggle, setDemoToggle] = useState<boolean>(scenario.defaultToggle);
  const [demoLang, setDemoLang] = useState<'python' | 'javascript'>('python');
  const [liveAutoPlay, setLiveAutoPlay] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!liveAutoPlay || playgroundTab !== 'translator') return;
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
  }, [liveAutoPlay, scenarioIdx, playgroundTab]);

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

  // Resume info from .db or next uncompleted lesson in Modo Libre
  const resumeInfo = useMemo(() => {
    if (dbState) {
      const sorted = [...dbState.lecciones_completadas].sort(
        (a, b) => new Date(b.ultima_visita).getTime() - new Date(a.ultima_visita).getTime()
      );
      const latest = sorted[0];
      const loc = latest ? findLessonLocation(latest.leccion_id) : null;
      const targetModule = loc?.module || ALL_MODULES[0];
      const targetLesson = loc?.lesson || targetModule.lessons[0];
      return {
        module: targetModule,
        lesson: targetLesson,
        step: latest?.paso_actual || 1,
        completedCount: dbState.lecciones_completadas.filter((l) => l.completada).length,
      };
    }

    for (const mod of ALL_MODULES) {
      for (const lesson of mod.lessons) {
        if (!completedLessonIds.has(lesson.id)) {
          return {
            module: mod,
            lesson,
            step: 1,
            completedCount: completedLessonIds.size,
          };
        }
      }
    }

    return {
      module: ALL_MODULES[0],
      lesson: ALL_MODULES[0].lessons[0],
      step: 1,
      completedCount: completedLessonIds.size,
    };
  }, [dbState, completedLessonIds]);

  const totalLessons = ALL_LESSONS.length;
  const completedCount = resumeInfo.completedCount;
  const overallPct = Math.round((completedCount / Math.max(1, totalLessons)) * 100);
  const ringCircumference = 2 * Math.PI * 38;
  const ringDashOffset = ringCircumference * (1 - overallPct / 100);

  const formattedInput =
    scenario.inputUnit === '$'
      ? `$${demoInput}`
      : `${demoInput}${scenario.inputUnit ? ` ${scenario.inputUnit}` : ''}`;

  return (
    <div className="space-y-12 pb-16">
      {/* BAND 1: Asymmetric SaaS Split Hero + Live Interactive IDE */}
      <AtlasHeroIde
        hasProgress={completedCount > 0}
        resumeLabel={completedCount > 0 ? resumeInfo.lesson.title : undefined}
        completedCount={completedCount}
        totalLessons={totalLessons}
        onStartOrContinue={() => {
          playSound('step');
          onOpenModule(resumeInfo.module.id, resumeInfo.lesson.id, resumeInfo.step);
        }}
        onOpenRoute={() => {
          playSound('click');
          onNavigate('ruta');
        }}
      />

      {/* BAND 2: 100% BRIGHT LIGHT-MODE LILAC & BLUE BENTO HUB (Dark only in .dark mode) */}
      <section aria-label="Ecosistema KoraBase Atlas" className="space-y-8">
        {/* Clean Centered Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EDE9FE] dark:bg-[#7C3AED]/20 border border-[#DDD6FE] dark:border-[#7C3AED]/40 text-xs font-extrabold uppercase tracking-wider text-[#5B21B6] dark:text-[#DDD6FE]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>3 formas directas de empezar hoy</span>
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#14163A] dark:text-white">
            Todo tu aprendizaje organizado con claridad
          </h2>
          <p className="text-base text-[#454975] dark:text-[#C7CBE8] leading-relaxed">
            Entra directo a los simuladores interactivos, elige un lenguaje o sigue tu mapa de 6 etapas paso a paso.
          </p>
        </div>

        {/* 3 Airy Pure-White Entry Cards (Blue · Lilac · Indigo) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-[26px] border border-[#E4E1F7] dark:border-[#252A54] bg-white dark:bg-[#131632] p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(37,99,235,0.14)] flex flex-col justify-between gap-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="w-12 h-12 rounded-2xl bg-[#EFF6FF] dark:bg-[#2563EB]/20 border border-[#BFDBFE] dark:border-[#60A5FA]/35 flex items-center justify-center text-[#2563EB] dark:text-[#60A5FA]">
                  <FlaskConical className="w-6 h-6" />
                </span>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#1D4ED8] dark:text-[#93C5FD]">
                  15 LABS
                </span>
              </div>
              <h3 className="mt-5 text-xl font-extrabold text-[#14163A] dark:text-white">
                Simuladores en vivo
              </h3>
              <p className="mt-1.5 text-sm text-[#454975] dark:text-[#C2C7E8]">
                Practica sin romper nada en tu PC. Toca cualquiera para abrirlo al instante:
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {FEATURED_LAB_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => {
                      playSound('pop');
                      onOpenLab(chip.id);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] dark:bg-[#2563EB]/15 hover:bg-[#DBEAFE] border border-[#BFDBFE] dark:border-[#60A5FA]/30 text-xs font-bold text-[#1D4ED8] dark:text-[#BFDBFE] transition-colors cursor-pointer"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onNavigate('simuladores');
              }}
              className="w-full inline-flex items-center justify-between px-4 py-3 rounded-xl bg-[#EFF6FF] hover:bg-[#2563EB] dark:bg-[#2563EB]/20 dark:hover:bg-[#2563EB] text-[#1D4ED8] hover:text-white dark:text-[#BFDBFE] font-extrabold text-sm transition-colors cursor-pointer"
            >
              <span>Abrir los 15 Simuladores</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-[26px] border border-[#E4E1F7] dark:border-[#252A54] bg-white dark:bg-[#131632] p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(124,58,237,0.14)] flex flex-col justify-between gap-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="w-12 h-12 rounded-2xl bg-[#F5F3FF] dark:bg-[#7C3AED]/20 border border-[#DDD6FE] dark:border-[#A78BFA]/35 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD]">
                  <Code2 className="w-6 h-6" />
                </span>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#F5F3FF] dark:bg-[#7C3AED]/15 text-[#6D28D9] dark:text-[#DDD6FE]">
                  117 GUÍAS
                </span>
              </div>
              <h3 className="mt-5 text-xl font-extrabold text-[#14163A] dark:text-white">
                Lenguajes y Herramientas
              </h3>
              <p className="mt-1.5 text-sm text-[#454975] dark:text-[#C2C7E8]">
                Mini-cursos prácticos con analogías simples, escenarios reales y retos:
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {FEATURED_TECH_CHIPS.map((tech) => (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => {
                      playSound('pop');
                      onOpenAtlasResource('lenguajes');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#F5F3FF] dark:bg-[#7C3AED]/15 hover:bg-[#EDE9FE] border border-[#DDD6FE] dark:border-[#A78BFA]/30 text-xs font-bold text-[#6D28D9] dark:text-[#DDD6FE] transition-colors cursor-pointer"
                  >
                    {tech}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onOpenAtlasResource('lenguajes');
              }}
              className="btn-tactile-primary w-full inline-flex items-center justify-between px-4 py-3 rounded-xl font-extrabold text-sm cursor-pointer"
            >
              <span>Explorar Catálogo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-[26px] border border-[#E4E1F7] dark:border-[#252A54] bg-white dark:bg-[#131632] p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(79,70,229,0.14)] flex flex-col justify-between gap-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="w-12 h-12 rounded-2xl bg-[#EEF2FF] dark:bg-[#4F46E5]/20 border border-[#C7D2FE] dark:border-[#818CF8]/35 flex items-center justify-center text-[#4F46E5] dark:text-[#A5B4FC]">
                  <Terminal className="w-6 h-6" />
                </span>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#EEF2FF] dark:bg-[#4F46E5]/15 text-[#4338CA] dark:text-[#C7D2FE]">
                  PRÁCTICA
                </span>
              </div>
              <h3 className="mt-5 text-xl font-extrabold text-[#14163A] dark:text-white">
                Retos, SRS y Biblioteca
              </h3>
              <p className="mt-1.5 text-sm text-[#454975] dark:text-[#C2C7E8]">
                Refuerza tu memoria con tarjetas SRS, plantillas profesionales y videos curados:
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    onNavigate('practicar', 'srs');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF2FF] dark:bg-[#4F46E5]/15 border border-[#C7D2FE] dark:border-[#818CF8]/30 text-xs font-bold text-[#4338CA] dark:text-[#C7D2FE] cursor-pointer"
                >
                  <Compass className="w-3 h-3" />
                  SRS
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    onNavigate('atlas', 'videos');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF2FF] dark:bg-[#4F46E5]/15 border border-[#C7D2FE] dark:border-[#818CF8]/30 text-xs font-bold text-[#4338CA] dark:text-[#C7D2FE] cursor-pointer"
                >
                  <Video className="w-3 h-3" />
                  Videos
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    onNavigate('atlas', 'plantillas');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF2FF] dark:bg-[#4F46E5]/15 border border-[#C7D2FE] dark:border-[#818CF8]/30 text-xs font-bold text-[#4338CA] dark:text-[#C7D2FE] cursor-pointer"
                >
                  <BookOpen className="w-3 h-3" />
                  Plantillas
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onNavigate('practicar', 'retos');
              }}
              className="w-full inline-flex items-center justify-between px-4 py-3 rounded-xl bg-[#EEF2FF] hover:bg-[#4F46E5] dark:bg-[#4F46E5]/20 dark:hover:bg-[#4F46E5] text-[#4338CA] hover:text-white dark:text-[#C7D2FE] font-extrabold text-sm transition-colors cursor-pointer"
            >
              <span>Entrar a Practicar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>

        {/* Light Editorial 6-Stage Roadmap + Personal Progress Ring (100% Bright White & Soft Lavender) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-[26px] border border-[#E4E1F7] dark:border-[#252A54] bg-white dark:bg-[#131632] p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(20,22,58,0.1)] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#6366F1] dark:text-[#A78BFA]">
                  Plan completo · 32 módulos · 178 lecciones
                </span>
                <h3 className="mt-1 text-2xl font-bold text-[#14163A] dark:text-white" style={{ fontFamily: 'var(--font-display)' }}>
                  6 Etapas de cero a producción
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  onNavigate('ruta');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5F4FF] dark:bg-white/8 hover:bg-[#EDE9FE] border border-[#DDD6FE] dark:border-white/15 text-xs font-extrabold text-[#5B4FE8] dark:text-[#C4B5FD] transition-colors cursor-pointer"
              >
                <span>Ver Camino Visual</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CURRICULUM_STAGES.map((stage, idx) => {
                const stats = stage.modules.reduce(
                  (acc, mod) => {
                    const c = getModuleCompletion(mod, completedLessonIds);
                    return { completed: acc.completed + c.completed, total: acc.total + c.total };
                  },
                  { completed: 0, total: 0 }
                );
                const pct = Math.round((stats.completed / Math.max(1, stats.total)) * 100);
                const dotColor = ['#2563EB', '#4F46E5', '#7C3AED', '#6366F1', '#3B82F6', '#8B5CF6'][idx % 6];

                return (
                  <motion.button
                    key={stage.number}
                    type="button"
                    whileHover={{ y: -2 }}
                    onClick={() => {
                      playSound('step');
                      const firstMod = stage.modules[0];
                      if (firstMod) {
                        onOpenModule(firstMod.id, firstMod.lessons[0]?.id, 1);
                      } else {
                        onNavigate('ruta');
                      }
                    }}
                    className="group p-4 rounded-2xl border border-[#ECEAF9] dark:border-[#232854] bg-[#FAF9FF] dark:bg-[#171B3D] hover:bg-white dark:hover:bg-[#1E234E] hover:border-[#C4B5FD] transition-all text-left cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="w-8 h-8 rounded-xl flex items-center justify-center font-mono text-xs font-extrabold text-white shrink-0"
                        style={{ backgroundColor: dotColor }}
                      >
                        0{stage.number}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA] group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-[#14163A] dark:text-white leading-snug group-hover:text-[#5B4FE8] dark:group-hover:text-[#C4B5FD] transition-colors">
                        {getStageTitle(stage.number, stage.title)}
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 flex-1 rounded-full bg-[#E6E4F8] dark:bg-[#282E62] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{ width: `${Math.max(pct, 5)}%`, backgroundColor: dotColor }}
                          />
                        </div>
                        <span className="font-mono text-[11px] font-bold text-[#525885] dark:text-[#A5ACD4] tabular-nums">
                          {stats.completed}/{stats.total}
                        </span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Right 5 Cols: Soft Lavender Light Progress & Kora 2.0 Card */}
          <div className="lg:col-span-5 rounded-[26px] border border-[#DDD6FE] dark:border-[#312B66] bg-gradient-to-br from-[#F5F3FF] via-white to-[#EFF6FF] dark:from-[#181B40] dark:via-[#131632] dark:to-[#1C1842] p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(124,58,237,0.16)] flex flex-col justify-between gap-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white dark:bg-[#232052] border border-[#DDD6FE] dark:border-[#3A357A] text-[11px] font-extrabold text-[#5B4FE8] dark:text-[#C4B5FD]">
                  Tu avance en vivo
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-[#14163A] dark:text-white leading-snug">
                  {completedCount > 0 ? '¡Sigue tu ritmo!' : 'Empieza hoy mismo'}
                </h3>
                <p className="mt-1 text-sm text-[#454975] dark:text-[#C2C7E8]">
                  {resumeInfo.lesson.title}
                </p>
              </div>

              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 92 92">
                  <circle cx="46" cy="46" r="38" stroke="#E4E1F7" strokeWidth="8" fill="none" className="dark:stroke-[#282E62]" />
                  <motion.circle
                    cx="46"
                    cy="46"
                    r="38"
                    stroke="url(#homeRingGrad)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    whileInView={{ strokeDashoffset: ringDashOffset }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                  />
                  <defs>
                    <linearGradient id="homeRingGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#2563EB" />
                      <stop offset="100%" stopColor="#7C3AED" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-lg font-extrabold text-[#14163A] dark:text-white tabular-nums">{overallPct}%</span>
                  <span className="text-[10px] font-bold text-[#5B4FE8] dark:text-[#C4B5FD]">{completedCount}/{totalLessons}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white/95 dark:bg-[#171B3D] border border-[#E4E1F7] dark:border-[#2B2F5E] p-4 flex items-center gap-3.5 shadow-2xs">
              <KoraMascot mood={completedCount > 0 ? 'celebrating' : 'waving'} size="md" showOrbitals={false} />
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#7C3AED] dark:text-[#C4B5FD]">Kora · Asistente</div>
                <p className="mt-0.5 text-sm font-semibold text-[#14163A] dark:text-white/95 leading-snug">
                  Cada lección tiene escena visual, código comparado y tests reales.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  playSound('step');
                  onOpenModule(resumeInfo.module.id, resumeInfo.lesson.id, resumeInfo.step);
                }}
                className="btn-tactile-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-[15px] font-extrabold cursor-pointer"
              >
                <span>{completedCount > 0 ? 'Continuar donde quedaste' : 'Empezar Lección 1.1 gratis'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  onOpenDbModal();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#DDD6FE] dark:border-white/15 bg-white dark:bg-white/8 hover:border-[#7C3AED] text-xs font-bold text-[#3D426B] dark:text-[#DDD6FE] transition-colors cursor-pointer"
              >
                <Database className="w-3.5 h-3.5 text-[#5B4FE8] dark:text-[#93C5FD]" />
                <span>
                  {dbState ? `Archivo local: ${dbState.archivo_nombre}` : 'Activar archivo .db local (sin cuentas)'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 3: Unified Interactive Playground (QuickPlay +25 XP OR Live Pseudocode↔Python/JS Translator) */}
      <section aria-label="Zona interactiva instantánea" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#4F46E5] dark:text-[#A5B4FC]">
              Aprende tocando · Prueba en vivo
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#13163B] dark:text-white">
              Pruébalo ahora en 10 segundos
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Modo de prueba rápida"
            className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-white dark:bg-[#13162E] border border-[#DCE0F4] dark:border-[#2B3466] self-start sm:self-auto shadow-2xs"
          >
            {(
              [
                { id: 'quickplay', label: '⚡ Reto Relámpago (+25 XP)' },
                { id: 'translator', label: '💻 Lógica ↔ Python / JS' },
              ] as const
            ).map((tab) => {
              const active = playgroundTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    playSound('toggle');
                    setPlaygroundTab(tab.id);
                  }}
                  className={`relative px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                    active
                      ? 'text-[#3730A3] dark:text-white'
                      : 'text-[#47507A] dark:text-[#C5CEEA] hover:text-[#13163B] dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="homePlaygroundTab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="atlas-pastel-active absolute inset-0 rounded-xl"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {playgroundTab === 'quickplay' ? (
            <motion.div
              key="quickplay"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <QuickPlayChallenge playSound={playSound} />
            </motion.div>
          ) : (
            <motion.div
              key="translator"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="rounded-[26px] border border-[#E5E7F5] dark:border-[#242B52] bg-white dark:bg-[#13162E] p-6 sm:p-7 shadow-[0_12px_34px_-16px_rgba(30,27,75,0.1)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#F4F5FF] dark:bg-[#0F132B] border border-[#E5E7F5] dark:border-[#242B52]">
                  {HOME_DEMO_SCENARIOS.map((sc, idx) => {
                    const active = scenarioIdx === idx;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => handleSelectScenario(idx)}
                        className={`relative px-3.5 py-1.5 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                          active
                            ? 'text-[#3730A3] dark:text-white'
                            : 'text-[#47507A] dark:text-[#C5CEEA]'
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

                <button
                  type="button"
                  onClick={() => {
                    playSound('toggle');
                    setLiveAutoPlay((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#DCE0F4] dark:border-[#2B3466] bg-[#F8F9FF] dark:bg-[#191F45] text-xs font-bold text-[#4338CA] dark:text-[#A5B4FC] cursor-pointer"
                >
                  {liveAutoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {liveAutoPlay ? t.homeAutoOn : t.homeAutoOff}
                </button>
              </div>

              {/* Interactive Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F6F7FF] dark:bg-[#0F132B] border border-[#E5E7F5] dark:border-[#242B52] px-4 py-3 mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[#333A5C] dark:text-[#D5DDF4]">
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
                      className="w-8 h-8 rounded-full border border-[#DCE0F4] dark:border-[#2B3466] bg-white dark:bg-[#191F45] font-mono text-base font-bold text-[#13163B] dark:text-white cursor-pointer"
                    >
                      −
                    </button>
                    <span className="min-w-[54px] text-center font-mono text-base font-extrabold text-[#4F46E5] dark:text-[#A5B4FC] tabular-nums">
                      {formattedInput}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setLiveAutoPlay(false);
                        setDemoInput((v) => Math.min(scenario.inputMax, v + scenario.inputStep));
                      }}
                      className="w-8 h-8 rounded-full border border-[#DCE0F4] dark:border-[#2B3466] bg-white dark:bg-[#191F45] font-mono text-base font-bold text-[#13163B] dark:text-white cursor-pointer"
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
                  className={`px-4 py-1.5 rounded-full border text-sm font-bold transition-all cursor-pointer ${
                    demoToggle
                      ? 'atlas-pastel-active'
                      : 'border-[#DCE0F4] dark:border-[#2B3466] bg-white dark:bg-[#191F45] text-[#333A5C] dark:text-[#D5DDF4]'
                  }`}
                >
                  {scenario.toggleLabel}: {demoToggle ? 'Sí' : 'No'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#E5E7F5] dark:border-[#242B52] bg-[#FAFBFD] dark:bg-[#0D1126] p-4">
                  <div className="text-sm font-bold text-[#4F46E5] dark:text-[#A5B4FC] mb-2.5">
                    1. Tu lógica en pseudocódigo
                  </div>
                  <div className="font-mono text-[13px] leading-6 space-y-1 overflow-x-auto">
                    {evaluated.pseudocode.map((row, i) => (
                      <div
                        key={i}
                        className={`px-2.5 py-0.5 rounded-lg whitespace-pre transition-colors ${
                          row.active
                            ? 'bg-[#EEF2FF] dark:bg-[#232A5C] text-[#3730A3] dark:text-white font-semibold'
                            : 'text-[#64748B] dark:text-[#9AA8CC]'
                        }`}
                      >
                        {row.line}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#242B52] bg-[#13163B] p-4">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-sm font-bold text-[#A5B4FC]">2. Código real</span>
                    <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#1E2452]">
                      {(['python', 'javascript'] as const).map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => {
                            playSound('toggle');
                            setDemoLang(lang);
                          }}
                          className={`px-2.5 py-0.5 rounded-md text-xs font-mono font-bold cursor-pointer ${
                            demoLang === lang
                              ? 'bg-[#4F46E5] text-white'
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
                          className={`px-2.5 py-0.5 rounded-lg whitespace-pre transition-colors ${
                            row.active
                              ? 'bg-[#4F46E5]/35 text-white font-semibold'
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

              <div className="mt-4 pt-4 border-t border-[#E5E7F5] dark:border-[#242B52] flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-sm font-bold text-[#059669] dark:text-[#34D399]">
                  ▶ {evaluated.resultLabel}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playSound('step');
                    onOpenModule('etapa-1-logica-pseudocodigo', 'm11-l4-condicionales-si-sino', 2);
                  }}
                  className="text-sm font-extrabold text-[#4F46E5] dark:text-[#A5B4FC] hover:underline cursor-pointer"
                >
                  {t.homeOpenLesson}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* BAND 4: Guided Offline Diagnostic */}
      <StartHereDiagnostic
        onOpenModule={onOpenModule}
        onOpenLab={onOpenLab}
        onOpenAtlasResource={onOpenAtlasResource}
        playSound={playSound}
      />
    </div>
  );
};
