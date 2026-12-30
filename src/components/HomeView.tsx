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
import { InteractiveSpotlightCard } from './InteractiveSpotlightCard';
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

const STAGE_DOT_COLORS = [
  '#4F46E5',
  '#6366F1',
  '#8B5CF6',
  '#F59E0B',
  '#EC4899',
  '#10B981',
];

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

      {/* BAND 2: Modern Interactive SaaS Bento Command Hub */}
      <section aria-label="Ecosistema KoraBase Atlas" className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EEF2FF] dark:bg-[#4F46E5]/15 border border-[#E0E7FF] dark:border-[#4F46E5]/35 text-xs font-extrabold uppercase tracking-wider text-[#4338CA] dark:text-[#A5B4FC]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Todo tu aprendizaje en un ecosistema vivo</span>
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#13163B] dark:text-white">
            Una arquitectura clara de cero a producción
          </h2>
          <p className="text-[15px] sm:text-base text-[#47507A] dark:text-[#C5CEEA] leading-relaxed">
            Sigue las 6 etapas paso a paso, salta directo a un lenguaje o entrena en simuladores reales sin instalar nada.
          </p>
        </div>

        {/* Row 1 of Bento: 6-Stage Interactive Roadmap (7 cols) + Kora Progress Ring & Resume (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 7 Cols: Interactive 6-Stage Live Curriculum Map */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-7 rounded-[26px] border border-[#E5E7F5] dark:border-[#242B52] bg-white dark:bg-[#13162E] p-6 sm:p-7 shadow-[0_12px_34px_-16px_rgba(30,27,75,0.1)] flex flex-col justify-between gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#4F46E5] dark:text-[#A5B4FC]">
                  Mapa completo · 32 módulos · 178 lecciones
                </div>
                <h3 className="mt-1 text-xl sm:text-2xl font-extrabold text-[#13163B] dark:text-white">
                  6 Etapas Progresivas
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  onNavigate('ruta');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF2FF] dark:bg-[#4F46E5]/15 hover:bg-[#E0E7FF] text-xs font-extrabold text-[#4338CA] dark:text-[#A5B4FC] transition-colors cursor-pointer"
              >
                <span>Ver mapa visual</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {CURRICULUM_STAGES.map((stage, idx) => {
                const stats = stage.modules.reduce(
                  (acc, mod) => {
                    const c = getModuleCompletion(mod, completedLessonIds);
                    return { completed: acc.completed + c.completed, total: acc.total + c.total };
                  },
                  { completed: 0, total: 0 }
                );
                const pct = Math.round((stats.completed / Math.max(1, stats.total)) * 100);
                const dotColor = STAGE_DOT_COLORS[idx % STAGE_DOT_COLORS.length];

                return (
                  <motion.button
                    key={stage.number}
                    type="button"
                    whileHover={{ x: 4 }}
                    onClick={() => {
                      playSound('step');
                      const firstMod = stage.modules[0];
                      if (firstMod) {
                        onOpenModule(firstMod.id, firstMod.lessons[0]?.id, 1);
                      } else {
                        onNavigate('ruta');
                      }
                    }}
                    className="group w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-[#ECEEF9] dark:border-[#232A52] bg-[#FAFBFD] dark:bg-[#171C3B] hover:bg-white dark:hover:bg-[#1D234A] hover:border-[#C7D2FE] dark:hover:border-[#4F46E5]/50 transition-all text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span
                        className="w-8 h-8 rounded-xl flex items-center justify-center font-mono text-xs font-extrabold text-white shrink-0 shadow-xs"
                        style={{ backgroundColor: dotColor }}
                      >
                        0{stage.number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-extrabold text-[#13163B] dark:text-white truncate group-hover:text-[#4F46E5] dark:group-hover:text-[#A5B4FC] transition-colors">
                          {getStageTitle(stage.number, stage.title)}
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="h-1.5 flex-1 max-w-[140px] rounded-full bg-[#E5E7F5] dark:bg-[#28305E] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: `${Math.max(pct, 4)}%`, backgroundColor: dotColor }}
                            />
                          </div>
                          <span className="font-mono text-[11px] font-bold text-[#47507A] dark:text-[#9CA8CF] tabular-nums">
                            {stats.completed}/{stats.total} lecciones
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#4F46E5] dark:text-[#A5B4FC] shrink-0">
                      <span className="hidden sm:inline">Abrir</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Right 5 Cols: Kora Personal Coach + Animated Progress Ring + Local .db */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.3, delay: 0.06 }}
            className="lg:col-span-5 rounded-[26px] border border-[#DCE0F4] dark:border-[#2B3466] bg-gradient-to-br from-[#EEF2FF] via-white to-[#FFF1F2]/70 dark:from-[#161B3D] dark:via-[#13162E] dark:to-[#1F1638] p-6 sm:p-7 shadow-[0_12px_34px_-16px_rgba(79,70,229,0.16)] flex flex-col justify-between gap-6"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 dark:bg-[#1E2452] border border-[#C7D2FE] dark:border-[#394485] text-[11px] font-extrabold text-[#4338CA] dark:text-[#A5B4FC]">
                  Tu progreso en vivo
                </span>
                <h3 className="mt-2.5 text-xl font-extrabold text-[#13163B] dark:text-white leading-snug">
                  {completedCount > 0 ? '¡Vas por muy buen camino!' : 'Tu primera lección te espera'}
                </h3>
                <p className="mt-1 text-sm text-[#47507A] dark:text-[#C5CEEA]">
                  {completedCount > 0
                    ? `Siguiente paso: ${resumeInfo.lesson.title}`
                    : 'Aprende Entrada → Proceso → Salida con una guía visual interactiva.'}
                </p>
              </div>

              {/* Animated SVG Radial Progress Ring */}
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 92 92">
                  <circle
                    cx="46"
                    cy="46"
                    r="38"
                    stroke="#E0E7FF"
                    strokeWidth="8"
                    fill="none"
                    className="dark:stroke-[#232A58]"
                  />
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
                      <stop offset="0%" stopColor="#4F46E5" />
                      <stop offset="100%" stopColor="#EC4899" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-lg font-extrabold text-[#13163B] dark:text-white tabular-nums">
                    {overallPct}%
                  </span>
                  <span className="text-[10px] font-bold text-[#47507A] dark:text-[#9CA8CF]">
                    {completedCount}/{totalLessons}
                  </span>
                </div>
              </div>
            </div>

            {/* Kora 2.0 Interactive Companion Spotlight */}
            <div className="rounded-2xl bg-white/90 dark:bg-[#151A3B]/90 border border-[#E5E7F5] dark:border-[#2B3466] p-4 flex items-center gap-4">
              <KoraMascot mood={completedCount > 0 ? 'celebrating' : 'waving'} size="md" showOrbitals={false} />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold text-[#EC4899] dark:text-[#F472B6] uppercase tracking-wider">
                  Kora · Guía paso a paso
                </div>
                <p className="mt-0.5 text-sm font-bold text-[#13163B] dark:text-white leading-snug">
                  {resumeInfo.module.stageNumber}.{resumeInfo.module.orderInStage} · {resumeInfo.lesson.title}
                </p>
                <p className="mt-1 text-xs text-[#47507A] dark:text-[#C5CEEA]">
                  100% práctico · Con pruebas reales en tu navegador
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
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#DCE0F4] dark:border-[#2B3466] bg-white/85 dark:bg-[#151A3B] hover:border-[#4F46E5] text-xs font-bold text-[#333A5C] dark:text-[#D5DDF4] transition-colors cursor-pointer"
              >
                <Database className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A5B4FC]" />
                <span>
                  {dbState
                    ? `Archivo local activo: ${dbState.archivo_nombre}`
                    : 'Activar archivo .db local (sin cuentas)'}
                </span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Row 2 of Bento: 3 Airy Floating Feature Cards with Direct Clickable Chips */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: 15 Interactive Simulators (Amber) */}
          <InteractiveSpotlightCard
            glowColor="rgba(245, 158, 11, 0.16)"
            className="rounded-[24px] p-6 sm:p-7 border border-[#E5E7F5] dark:border-[#242B52] bg-white dark:bg-[#13162E] shadow-[0_10px_28px_-14px_rgba(30,27,75,0.1)] flex flex-col justify-between gap-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] dark:bg-[#F59E0B]/15 border border-[#FDE68A] dark:border-[#FBBF24]/35 flex items-center justify-center text-[#D97706] dark:text-[#FBBF24]">
                  <FlaskConical className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#FFFBEB] dark:bg-[#F59E0B]/10 text-[#B45309] dark:text-[#FDE68A]">
                  15 LABS
                </span>
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-[#13163B] dark:text-white">
                Simuladores interactivos
              </h3>
              <p className="mt-1.5 text-sm text-[#47507A] dark:text-[#CBD5E1] leading-relaxed">
                Practica sin romper nada en tu equipo. Toca cualquiera para abrirlo al instante:
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {FEATURED_LAB_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playSound('pop');
                      onOpenLab(chip.id);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#FFFBEB] dark:bg-[#F59E0B]/12 border border-[#FDE68A] dark:border-[#F59E0B]/30 text-xs font-bold text-[#B45309] dark:text-[#FDE68A] hover:bg-[#FEF3C7] transition-colors cursor-pointer"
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
              className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#FEF3C7] hover:bg-[#D97706] dark:bg-[#F59E0B]/15 dark:hover:bg-[#D97706] text-[#B45309] hover:text-white dark:text-[#FDE68A] font-extrabold text-sm transition-colors cursor-pointer"
            >
              <span>Abrir los 15 Simuladores</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </InteractiveSpotlightCard>

          {/* Card 2: 117 Languages & Tools Mini-Courses (Royal Indigo) */}
          <InteractiveSpotlightCard
            glowColor="rgba(79, 70, 229, 0.16)"
            className="rounded-[24px] p-6 sm:p-7 border border-[#E5E7F5] dark:border-[#242B52] bg-white dark:bg-[#13162E] shadow-[0_10px_28px_-14px_rgba(30,27,75,0.1)] flex flex-col justify-between gap-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] dark:bg-[#6366F1]/15 border border-[#C7D2FE] dark:border-[#818CF8]/35 flex items-center justify-center text-[#4F46E5] dark:text-[#A5B4FC]">
                  <Code2 className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#EEF2FF] dark:bg-[#6366F1]/10 text-[#4338CA] dark:text-[#C7D2FE]">
                  117 GUÍAS
                </span>
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-[#13163B] dark:text-white">
                Lenguajes y Herramientas
              </h3>
              <p className="mt-1.5 text-sm text-[#47507A] dark:text-[#CBD5E1] leading-relaxed">
                Mini-cursos directos con analogías claras, escenarios reales y retos interactivos:
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {FEATURED_TECH_CHIPS.map((tech) => (
                  <button
                    key={tech}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playSound('pop');
                      onOpenAtlasResource('lenguajes');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#EEF2FF] dark:bg-[#6366F1]/12 border border-[#C7D2FE] dark:border-[#6366F1]/30 text-xs font-bold text-[#4338CA] dark:text-[#C7D2FE] hover:bg-[#E0E7FF] transition-colors cursor-pointer"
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
              className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-extrabold text-sm transition-colors cursor-pointer"
            >
              <span>Explorar Catálogo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </InteractiveSpotlightCard>

          {/* Card 3: Practice Arena, Videos & Templates (Coral Pink) */}
          <InteractiveSpotlightCard
            glowColor="rgba(236, 72, 153, 0.16)"
            className="rounded-[24px] p-6 sm:p-7 border border-[#E5E7F5] dark:border-[#242B52] bg-white dark:bg-[#13162E] shadow-[0_10px_28px_-14px_rgba(30,27,75,0.1)] flex flex-col justify-between gap-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF1F2] dark:bg-[#EC4899]/15 border border-[#FECDD3] dark:border-[#EC4899]/35 flex items-center justify-center text-[#E11D48] dark:text-[#FB7185]">
                  <Terminal className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#FFF1F2] dark:bg-[#EC4899]/10 text-[#BE123C] dark:text-[#FDA4AF]">
                  PRÁCTICA
                </span>
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-[#13163B] dark:text-white">
                Retos, SRS y Biblioteca
              </h3>
              <p className="mt-1.5 text-sm text-[#47507A] dark:text-[#CBD5E1] leading-relaxed">
                Refuerza tu memoria con tarjetas SRS, plantillas reales de trabajo y videos seleccionados.
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    onNavigate('practicar', 'srs');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF1F2] dark:bg-[#EC4899]/12 border border-[#FECDD3] dark:border-[#EC4899]/30 text-xs font-bold text-[#BE123C] dark:text-[#FDA4AF] cursor-pointer"
                >
                  <Compass className="w-3 h-3" />
                  Repaso SRS
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    onNavigate('atlas', 'videos');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF1F2] dark:bg-[#EC4899]/12 border border-[#FECDD3] dark:border-[#EC4899]/30 text-xs font-bold text-[#BE123C] dark:text-[#FDA4AF] cursor-pointer"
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
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF1F2] dark:bg-[#EC4899]/12 border border-[#FECDD3] dark:border-[#EC4899]/30 text-xs font-bold text-[#BE123C] dark:text-[#FDA4AF] cursor-pointer"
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
              className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#FFF1F2] hover:bg-[#E11D48] dark:bg-[#EC4899]/15 dark:hover:bg-[#EC4899] text-[#BE123C] hover:text-white dark:text-[#FDA4AF] font-extrabold text-sm transition-colors cursor-pointer"
            >
              <span>Entrar a Practicar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </InteractiveSpotlightCard>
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
