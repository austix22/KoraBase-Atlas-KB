import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  RotateCcw,
} from '../lib/icons';
import { ALL_MODULES, CURRICULUM_STAGES } from '../data/curriculum';
import { SRS_CARDS } from '../data/atlasData';
import { KoraBaseDbState, RetoResueltoRow } from '../types/atlas';
import { SoundKind } from '../lib/sound';
import { LAB_CATALOG } from './labs/labTypes';
import { useI18n } from '../lib/i18n';
import { AnimatedFillBar, AnimatedGradientText, AnimatedTextLine } from './MotionPrimitives';

const PRACTICE_STAGE_ACCENTS: Record<number, { borderLeft: string; badge: string; bar: string }> = {
  1: { borderLeft: 'border-l-4 border-l-[#0EA5E9]', badge: 'text-[#0284C7] dark:text-[#38BDF8]', bar: 'bg-[#0EA5E9]' },
  2: { borderLeft: 'border-l-4 border-l-[#6366F1]', badge: 'text-[#4F46E5] dark:text-[#A5B4FC]', bar: 'bg-[#6366F1]' },
  3: { borderLeft: 'border-l-4 border-l-[#8B5CF6]', badge: 'text-[#7C3AED] dark:text-[#C4B5FD]', bar: 'bg-[#8B5CF6]' },
  4: { borderLeft: 'border-l-4 border-l-[#F59E0B]', badge: 'text-[#D97706] dark:text-[#FBBF24]', bar: 'bg-[#F59E0B]' },
  5: { borderLeft: 'border-l-4 border-l-[#F43F5E]', badge: 'text-[#E11D48] dark:text-[#FDA4AF]', bar: 'bg-[#F43F5E]' },
  6: { borderLeft: 'border-l-4 border-l-[#0D9488]', badge: 'text-[#0D9488] dark:text-[#5EEAD4]', bar: 'bg-[#0D9488]' },
};

export type PracticeTab = 'retos' | 'srs';

interface PracticeViewProps {
  activeTab: PracticeTab;
  onTabChange: (tab: PracticeTab) => void;
  dbState: KoraBaseDbState | null;
  solvedChallenges?: RetoResueltoRow[];
  onOpenModuleChallenge: (moduleId: string) => void;
  onRecordSrsReview: (cardId: string, rating: 'again' | 'good' | 'easy') => void;
  onOpenSimulators: () => void;
  triedLabsCount: number;
  playSound: (kind: SoundKind) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  activeTab,
  onTabChange,
  dbState,
  solvedChallenges,
  onOpenModuleChallenge,
  onRecordSrsReview,
  onOpenSimulators,
  triedLabsCount,
  playSound,
}) => {
  const { t, getStageTitle, getModuleTitle } = useI18n();
  const stageWord = t.routeStageOf.split(' ')[0];

  // Retos filter by stage
  const [stageFilter, setStageFilter] = useState<'all' | 1 | 2 | 3 | 4 | 5 | 6>('all');

  // SRS State
  const [srsIdx, setSrsIdx] = useState(0);
  const [srsFlipped, setSrsFlipped] = useState(false);
  const [srsSessionCount, setSrsSessionCount] = useState(0);

  const currentSrsCard = SRS_CARDS[srsIdx % SRS_CARDS.length];

  const handleRateSrs = (rating: 'again' | 'good' | 'easy') => {
    onRecordSrsReview(currentSrsCard.id, rating);
    playSound(rating === 'again' ? 'click' : 'success');
    setSrsSessionCount((c) => c + 1);
    setSrsFlipped(false);
    setSrsIdx((i) => (i + 1) % SRS_CARDS.length);
  };

  // Compute solved micro-levels per module (works in both Modo Libre and .db mode)
  const solvedByModule = useMemo(() => {
    const counts = new Map<string, number>();
    const rows = solvedChallenges ?? dbState?.retos_resueltos ?? [];
    if (rows.length === 0) return counts;
    for (const mod of ALL_MODULES) {
      const lessonIds = new Set(mod.lessons.map((l) => l.id));
      const matched = rows.filter(
        (r) => r.reto_id === mod.id || lessonIds.has(r.reto_id)
      );
      if (matched.length > 0) {
        const distinctLevels = new Set(matched.map((r) => r.nivel)).size;
        counts.set(mod.id, Math.min(3, distinctLevels));
      }
    }
    return counts;
  }, [dbState, solvedChallenges]);

  const visibleStages = useMemo(() => {
    if (stageFilter === 'all') return CURRICULUM_STAGES;
    return CURRICULUM_STAGES.filter((s) => s.number === stageFilter);
  }, [stageFilter]);

  return (
    <div className="space-y-7 pb-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            <AnimatedGradientText>{t.practiceTitle}</AnimatedGradientText>
          </h1>
          <p className="mt-2 text-base leading-relaxed text-[#334155] dark:text-[#D6DCF2]">
            <AnimatedTextLine>{t.practiceDesc}</AnimatedTextLine>
          </p>
        </div>

        {/* 2 Focused Tactile Tabs: Retos graduales + Tarjetas SRS */}
        <div
          role="tablist"
          aria-label={t.practiceTitle}
          className="surface-tactile inline-flex flex-wrap items-center gap-1 p-1.5 rounded-full self-start lg:self-auto max-w-full"
        >
          {[
            { id: 'retos' as const, label: t.practiceTabChallenges },
            { id: 'srs' as const, label: t.practiceTabSrs },
          ].map((tabItem) => {
            const active = activeTab === tabItem.id;
            return (
              <button
                key={tabItem.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  playSound('toggle');
                  onTabChange(tabItem.id);
                }}
                className={`relative px-4 py-2 rounded-full text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#0C4A6E] dark:text-[#F0F9FF]'
                    : 'text-[#475569] dark:text-[#C5CEEA] hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="practiceMainTabBg"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full atlas-pastel-active"
                  />
                )}
                <span className="relative z-10">{tabItem.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick shortcut banner to the dedicated Simulators section */}
      <div className="rounded-2xl border border-[#BAE6FD] dark:border-[#233D63] bg-[#F0F9FF]/90 dark:bg-[#101E38]/90 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-white dark:bg-[#162848] border border-[#BAE6FD] dark:border-[#2B4874] text-[#0284C7] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
            <FlaskConical className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#0C4A6E] dark:text-[#E0F2FE]">
              ¿Buscas los {LAB_CATALOG.length} laboratorios interactivos offline?
            </div>
            <p className="text-xs text-[#334155] dark:text-[#94A3B8]">
              Ahora tienen su propia galería dedicada en Simuladores ({triedLabsCount}/{LAB_CATALOG.length} probados).
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            playSound('click');
            onOpenSimulators();
          }}
          className="btn-tactile-soft self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#7DD3FC] dark:border-[#38BDF8]/40 bg-white dark:bg-[#162848] text-xs sm:text-sm font-extrabold text-[#0284C7] dark:text-[#38BDF8] hover:bg-[#E0F2FE] dark:hover:bg-[#1C3359] transition-colors whitespace-nowrap"
        >
          Ir a Simuladores
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Tab 1: 2-Column Mission Board (Stage Rail on Left + Challenge Rows on Right) */}
      {activeTab === 'retos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Rail: Stage Filter Selector */}
          <div className="lg:col-span-4 surface-tactile rounded-3xl p-3.5 space-y-1.5">
            <div className="px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#C2410C] dark:text-[#FDBA74]">
              Selecciona una etapa
            </div>
            {(['all', 1, 2, 3, 4, 5, 6] as const).map((st) => {
              const stageObj = st === 'all' ? null : CURRICULUM_STAGES.find((s) => s.number === st);
              const active = stageFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setStageFilter(st);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-extrabold border-2 transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    active
                      ? 'bg-[#FFEDD5] dark:bg-[#F97316]/20 border-[#F97316] text-[#9A3412] dark:text-[#FED7AA]'
                      : 'border-transparent hover:bg-[#FFF7ED] dark:hover:bg-[#2B2017] text-[#5C493A] dark:text-[#D6C4B4]'
                  }`}
                >
                  <span className="truncate">
                    {st === 'all'
                      ? t.practiceAllStages
                      : `${stageWord} ${st} · ${stageObj ? getStageTitle(stageObj.number, stageObj.title) : ''}`}
                  </span>
                  {stageObj && (
                    <span className="font-mono text-[11px] opacity-75 shrink-0">
                      {stageObj.modules.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Stage: Compact Interactive Challenge Rows */}
          <div className="lg:col-span-8 space-y-4">
            {visibleStages.map((stage) => {
              const stAccent = PRACTICE_STAGE_ACCENTS[stage.number] ?? PRACTICE_STAGE_ACCENTS[1];
              return (
                <div key={stage.number} className="surface-tactile rounded-3xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b-2 border-[#F1ECFF] dark:border-[#241E46]">
                    <div>
                      <span className={`font-mono text-xs font-extrabold ${stAccent.badge}`}>
                        {t.routeStageOf} {stage.number} / {CURRICULUM_STAGES.length}
                      </span>
                      <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                        {getStageTitle(stage.number, stage.title)}
                      </h2>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#64748B] dark:text-[#94A3B8]">
                      Predecir · Depurar · Construir
                    </span>
                  </div>

                  <div className="space-y-2">
                    {stage.modules.map((mod) => {
                      const solvedCount = solvedByModule.get(mod.id) || 0;
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => {
                            playSound('step');
                            onOpenModuleChallenge(mod.id);
                          }}
                          className="w-full text-left rounded-2xl border-2 border-[#F2E2CC] dark:border-[#382B22] bg-[#FFFDF9] dark:bg-[#211A14] hover:border-[#F97316] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all group cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#78614E] dark:text-[#A89482]">
                              {mod.stageNumber}.{mod.orderInStage} · {mod.area}
                            </div>
                            <div className="text-sm font-extrabold text-[#291D14] dark:text-white group-hover:text-[#EA580C] dark:group-hover:text-[#FDBA74] truncate">
                              {getModuleTitle(mod.id, mod.title)}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="flex items-center gap-1" title={`${solvedCount}/3 niveles`}>
                              {[1, 2, 3].map((lvl) => (
                                <span
                                  key={lvl}
                                  className={`w-2.5 h-2.5 rounded-full ${
                                    solvedCount >= lvl
                                      ? 'bg-[#00C48C]'
                                      : 'bg-[#E2DCFA] dark:bg-[#2B2552]'
                                  }`}
                                />
                              ))}
                              <span className="ml-1 font-mono text-xs font-extrabold text-[#475569] dark:text-[#CBD5E1]">
                                {solvedCount}/3
                              </span>
                            </div>
                            <span className="px-3 py-1.5 rounded-xl bg-[#F97316] text-white text-xs font-extrabold inline-flex items-center gap-1">
                              <span>Reto</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Repaso rápido (SRS) */}
      {activeTab === 'srs' && (
        <div className="max-w-[720px] space-y-5">
          <div className="flex items-center justify-between text-sm font-bold text-[#475569] dark:text-[#C5CEEA]">
            <span>
              Tarjeta {(srsIdx % SRS_CARDS.length) + 1} de {SRS_CARDS.length} ·{' '}
              {currentSrsCard.area}
            </span>
            <span className="font-mono text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
              Repasadas hoy: {srsSessionCount}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentSrsCard.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                rotateX: srsFlipped ? [0, -7, 0] : 0,
              }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="surface-tactile atlas-card-lilac relative overflow-hidden rounded-2xl p-7 sm:p-9 min-h-[320px] flex flex-col justify-between"
            >
              <div>
                <div className="text-sm font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                  {currentSrsCard.term}
                </div>
                <h2 className="mt-2.5 text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                  {currentSrsCard.question}
                </h2>

                {srsFlipped && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 pt-6 border-t border-[#CBD5E1] dark:border-[#233252] space-y-4"
                  >
                    <div className="rounded-2xl bg-white/95 dark:bg-[#121936] border border-[#D6E4F5] dark:border-[#233252] p-4">
                      <div className="text-sm font-bold text-[#0284C7] dark:text-[#38BDF8]">
                        Analogía rápida
                      </div>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
                        {currentSrsCard.analogy}
                      </p>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-[#475569] dark:text-[#C5CEEA]">
                        Definición técnica
                      </div>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#0F172A] dark:text-[#F8FAFC]">
                        {currentSrsCard.answer}
                      </p>
                    </div>

                    {currentSrsCard.codeHint && (
                      <pre className="rounded-2xl bg-[#0B1024] border border-[#233252] px-4 py-3 font-mono text-[13px] text-[#38BDF8] overflow-x-auto">
                        {currentSrsCard.codeHint}
                      </pre>
                    )}
                  </motion.div>
                )}
              </div>

              <div className="mt-8">
                {!srsFlipped ? (
                  <button
                    type="button"
                    onClick={() => {
                      playSound('step');
                      setSrsFlipped(true);
                    }}
                    className="btn-tactile-primary w-full py-3.5 rounded-2xl text-base font-extrabold transition-all"
                  >
                    Mostrar respuesta
                  </button>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => handleRateSrs('again')}
                      className="btn-tactile-soft py-3 rounded-2xl border border-[#FFB8CC] bg-[#FFF3F6] dark:bg-[#F5A4BC]/15 text-sm font-bold text-[#B55C76] dark:text-[#FFB8CC] hover:bg-[#FFE4E6] transition-colors"
                    >
                      Difícil · 1d
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRateSrs('good')}
                      className="btn-tactile-soft py-3 rounded-2xl border border-[#7DD3FC] dark:border-[#38BDF8]/60 bg-gradient-to-r from-[#F0F9FF] to-[#E0F2FE] dark:from-[#0EA5E9]/20 dark:to-[#0EA5E9]/20 text-sm font-bold text-[#0C4A6E] dark:text-[#BAE6FD] transition-all"
                    >
                      Bien · 4d
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRateSrs('easy')}
                      className="btn-tactile-soft py-3 rounded-2xl border border-[#6EE7B7] bg-[#F1FBF6] dark:bg-[#9EE6CA]/15 text-sm font-bold text-[#498A73] dark:text-[#9EE6CA] hover:bg-[#D1FAE5] transition-colors"
                    >
                      Fácil · 9d
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between gap-3 text-sm font-medium text-[#475569] dark:text-[#C5CEEA]">
            <span>
              {dbState
                ? 'Cada calificación se registra en la tabla repasos_srs de tu archivo .db.'
                : 'En Modo libre el repaso es temporal. Activa .db para conservar intervalos.'}
            </span>
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setSrsIdx(0);
                setSrsFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Reiniciar mazo
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
