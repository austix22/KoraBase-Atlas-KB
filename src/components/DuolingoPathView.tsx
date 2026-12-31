import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Play } from '../lib/icons';
import { CURRICULUM_STAGES, getModuleCompletion } from '../data/curriculum';
import { CurriculumModule } from '../types/atlas';
import { SoundKind } from '../lib/sound';
import { KoraMascot } from './KoraMascot';
import { AnimatedProgressRing } from './MotionPrimitives';
import { getModuleEstimatedHours } from '../data/courseBlueprints';

interface DuolingoPathViewProps {
  trackFilter: 'all' | 'core' | 'specialty';
  completedLessonIds: Set<string>;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  playSound: (kind: SoundKind) => void;
}

const STAGE_BANNER_COLORS: Record<
  number,
  { bg: string; ring: string; nodeBg: string; pill: string; text: string }
> = {
  1: {
    bg: 'from-[#0EA5E9] to-[#0284C7]',
    ring: 'ring-[#7DD3FC]',
    nodeBg: 'bg-[#0EA5E9]',
    pill: 'text-[#0284C7]',
    text: 'text-[#0284C7] dark:text-[#38BDF8]',
  },
  2: {
    bg: 'from-[#6366F1] to-[#4F46E5]',
    ring: 'ring-[#C7D2FE]',
    nodeBg: 'bg-[#6366F1]',
    pill: 'text-[#4F46E5]',
    text: 'text-[#4F46E5] dark:text-[#A5B4FC]',
  },
  3: {
    bg: 'from-[#8B5CF6] to-[#7C3AED]',
    ring: 'ring-[#DDD6FE]',
    nodeBg: 'bg-[#8B5CF6]',
    pill: 'text-[#7C3AED]',
    text: 'text-[#7C3AED] dark:text-[#C4B5FD]',
  },
  4: {
    bg: 'from-[#F59E0B] to-[#D97706]',
    ring: 'ring-[#FDE68A]',
    nodeBg: 'bg-[#F59E0B]',
    pill: 'text-[#B45309]',
    text: 'text-[#D97706] dark:text-[#FBBF24]',
  },
  5: {
    bg: 'from-[#F43F5E] to-[#E11D48]',
    ring: 'ring-[#FECDD3]',
    nodeBg: 'bg-[#F43F5E]',
    pill: 'text-[#BE123C]',
    text: 'text-[#E11D48] dark:text-[#FDA4AF]',
  },
  6: {
    bg: 'from-[#14B8A6] to-[#0D9488]',
    ring: 'ring-[#99F6E4]',
    nodeBg: 'bg-[#14B8A6]',
    pill: 'text-[#0F766E]',
    text: 'text-[#0D9488] dark:text-[#5EEAD4]',
  },
};

// Smooth S-curve horizontal offsets (in px) for the winding Duolingo path
const ZIGZAG_OFFSETS = [0, -56, -84, -46, 0, 56, 84, 46];

export const DuolingoPathView: React.FC<DuolingoPathViewProps> = ({
  trackFilter,
  completedLessonIds,
  onOpenModule,
  playSound,
}) => {
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);

  // Find the first module with at least 1 uncompleted lesson to mark as the active node
  const nextActiveModuleId = useMemo(() => {
    for (const stage of CURRICULUM_STAGES) {
      for (const mod of stage.modules) {
        if (trackFilter !== 'all' && mod.track !== trackFilter) continue;
        const { completed, total } = getModuleCompletion(mod, completedLessonIds);
        if (completed < total) return mod.id;
      }
    }
    return CURRICULUM_STAGES[0]?.modules[0]?.id ?? null;
  }, [trackFilter, completedLessonIds]);

  const openNextLessonOfModule = (mod: CurriculumModule) => {
    playSound('step');
    const firstPending = mod.lessons.find((l) => !completedLessonIds.has(l.id)) ?? mod.lessons[0];
    onOpenModule(mod.id, firstPending?.id, 1);
  };

  return (
    <div className="space-y-10 pb-8">
      {CURRICULUM_STAGES.map((stage) => {
        const visibleModules =
          trackFilter === 'all'
            ? stage.modules
            : stage.modules.filter((m) => m.track === trackFilter);

        if (visibleModules.length === 0) return null;

        const theme = STAGE_BANNER_COLORS[stage.number] ?? STAGE_BANNER_COLORS[1];
        const stageLessonsTotal = visibleModules.reduce((acc, m) => acc + m.lessons.length, 0);
        const stageLessonsDone = visibleModules.reduce(
          (acc, m) => acc + getModuleCompletion(m, completedLessonIds).completed,
          0
        );
        const stagePct = Math.round((stageLessonsDone / Math.max(1, stageLessonsTotal)) * 100);
        const hasActiveNodeHere = visibleModules.some((m) => m.id === nextActiveModuleId);

        return (
          <section key={stage.number} className="space-y-6">
            {/* Duolingo-style Colorful Stage Unit Banner with Animated Progress Ring */}
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={`rounded-2xl p-5 sm:p-6 text-white bg-gradient-to-r ${theme.bg} shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
            >
              <div>
                <div className="text-xs font-extrabold uppercase tracking-widest opacity-90">
                  Etapa {stage.number} de {CURRICULUM_STAGES.length} · {stagePct}% completado
                </div>
                <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-white">
                  {stage.title}
                </h2>
                <p className="mt-1 text-sm text-white/90 max-w-2xl">{stage.subtitle}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <AnimatedProgressRing
                  percent={stagePct}
                  size={48}
                  strokeWidth={4.5}
                  strokeColor="#FFFFFF"
                  trackColor="rgba(255,255,255,0.25)"
                >
                  <span className="font-mono text-[11px] font-extrabold text-white">
                    {stagePct}%
                  </span>
                </AnimatedProgressRing>
                <div className="px-3.5 py-2 rounded-xl bg-white/15 backdrop-blur-xs border border-white/25 font-mono text-xs font-extrabold">
                  {stageLessonsDone}/{stageLessonsTotal} lecciones
                </div>
              </div>
            </motion.div>

            {/* Winding Interactive Node Path */}
            <div className="relative py-4 flex flex-col items-center">
              {hasActiveNodeHere && (
                <div className="hidden lg:flex flex-col items-center absolute right-6 xl:right-14 top-8 pointer-events-none">
                  <div className="mb-1 px-3 py-1 rounded-xl bg-white dark:bg-[#111A2E] border border-[#E2EAF4] dark:border-[#1E2D4A] text-xs font-extrabold text-[#0F172A] dark:text-[#E0F2FE] shadow-xs">
                    ¡Toca el nodo brillante! ✨
                  </div>
                  <KoraMascot mood="excited" size="md" />
                </div>
              )}

              <div className="flex flex-col items-center gap-7 w-full max-w-lg">
                {visibleModules.map((mod, idx) => {
                  const { completed, total } = getModuleCompletion(mod, completedLessonIds);
                  const isDone = completed >= total && total > 0;
                  const isActive = mod.id === nextActiveModuleId;
                  const isSelected = selectedModuleId === mod.id;
                  const offset = ZIGZAG_OFFSETS[idx % ZIGZAG_OFFSETS.length];
                  const modPct = Math.round((completed / Math.max(1, total)) * 100);
                  const hours = getModuleEstimatedHours(mod.id);

                  return (
                    <div
                      key={mod.id}
                      className="relative flex flex-col items-center w-full"
                    >
                      {/* Connector stem to previous node */}
                      {idx > 0 && (
                        <div
                          aria-hidden="true"
                          className="w-0.5 h-6 -mt-6 mb-1 border-l-2 border-dashed border-[#CBD5E1] dark:border-[#2A3B5E]"
                        />
                      )}

                      <div
                        className="flex flex-col items-center transition-transform"
                        style={{ transform: `translateX(${offset}px)` }}
                      >
                        {/* Floating EMPEZAR / CONTINUAR tooltip over active node */}
                        {isActive && (
                          <motion.div
                            animate={{ y: [0, -5, 0] }}
                            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                            className={`mb-2 px-3 py-1 rounded-full bg-white dark:bg-[#111A2E] border border-[#CBD5E1] dark:border-[#2A3F66] text-[11px] font-extrabold uppercase tracking-wider shadow-sm ${theme.pill} dark:text-[#7DD3FC]`}
                          >
                            {completed > 0 ? 'Continuar aquí' : 'Empezar aquí'}
                          </motion.div>
                        )}

                        {/* Circular Interactive Path Node */}
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.07 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            playSound('click');
                            setSelectedModuleId((prev) => (prev === mod.id ? null : mod.id));
                          }}
                          className={`relative w-20 h-20 rounded-full flex flex-col items-center justify-center font-extrabold transition-all cursor-pointer ${
                            isDone
                              ? 'bg-[#10B981] text-white ring-4 ring-[#A7F3D0] dark:ring-[#10B981]/30'
                              : isActive
                                ? `${theme.nodeBg} text-white ring-8 ${theme.ring} dark:ring-[#38BDF8]/30 shadow-lg`
                                : 'bg-white dark:bg-[#111A2E] text-[#0F172A] dark:text-[#F1F5F9] border-2 border-[#CBD5E1] dark:border-[#2A3E63] hover:border-[#0EA5E9]'
                          }`}
                          aria-label={`${stage.number}.${mod.orderInStage} ${mod.title}`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-7 h-7" />
                          ) : isActive ? (
                            <Play className="w-7 h-7 fill-current ml-0.5" />
                          ) : (
                            <span className={`font-mono text-base font-extrabold ${theme.text}`}>
                              {stage.number}.{mod.orderInStage}
                            </span>
                          )}

                          {/* Subtle progress pill on bottom of node */}
                          <span
                            className={`absolute -bottom-2 px-2 py-0.5 rounded-full text-[10px] font-mono font-extrabold border ${
                              isDone || isActive
                                ? 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white border-[#CBD5E1] dark:border-[#2A3F66]'
                                : 'bg-[#F8FAFC] dark:bg-[#0B1221] text-[#64748B] dark:text-[#94A3B8] border-[#E2E8F0] dark:border-[#1E2D4A]'
                            }`}
                          >
                            {completed}/{total}
                          </span>
                        </motion.button>

                        {/* Crisp Node Title Underneath */}
                        <div className="mt-3.5 text-center max-w-[200px]">
                          <div className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                            {mod.title}
                          </div>
                          <div className="mt-0.5 text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                            {mod.track === 'core' ? 'Troncal' : 'Especialidad'} · ~{hours} h
                          </div>
                        </div>
                      </div>

                      {/* Expandable Duolingo-style Start Card Popover */}
                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            initial={{ opacity: 0, y: -6, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.97 }}
                            transition={{ duration: 0.18 }}
                            className="mt-3 w-full max-w-md rounded-2xl border border-[#CBD5E1] dark:border-[#2B4370] bg-white dark:bg-[#111A2E] p-4 shadow-lg"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className={`text-xs font-extrabold font-mono ${theme.text}`}>
                                  Módulo {stage.number}.{mod.orderInStage} · {modPct}% completado
                                </div>
                                <h3 className="text-base font-extrabold text-[#0F172A] dark:text-white mt-0.5">
                                  {mod.title}
                                </h3>
                              </div>
                            </div>

                            <p className="mt-1.5 text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                              {mod.shortDescription}
                            </p>

                            <div className="mt-3.5 flex items-center justify-between gap-3">
                              <span className="text-xs font-mono font-bold text-[#64748B] dark:text-[#94A3B8]">
                                {total} lecciones · ~{hours} h
                              </span>
                              <button
                                type="button"
                                onClick={() => openNextLessonOfModule(mod)}
                                className="btn-tactile-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer"
                              >
                                <span>
                                  {isDone
                                    ? 'Repasar módulo'
                                    : completed > 0
                                      ? 'Continuar lección'
                                      : 'Empezar ahora'}
                                </span>
                                <ArrowRight className="w-4 h-4" />
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
};
