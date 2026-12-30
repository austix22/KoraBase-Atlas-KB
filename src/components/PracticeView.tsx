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
      {/* Airy SaaS Hero Banner for Practice */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="relative overflow-hidden rounded-[26px] border border-[#E5E7F5] dark:border-[#242B52] bg-gradient-to-br from-white via-[#F9FAFF] to-[#EEF0FF] dark:from-[#10132A] dark:via-[#121633] dark:to-[#171C40] p-6 sm:p-8 shadow-[0_12px_34px_-16px_rgba(30,27,75,0.1)]"
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-[660px]">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F3FF] dark:bg-[#8B5CF6]/15 border border-[#DDD6FE] dark:border-[#8B5CF6]/35 text-xs font-extrabold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
              Entrenamiento activo · Retos y SRS
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#13163B] dark:text-white">
              {t.practiceTitle}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-[#47507A] dark:text-[#D6DCF2]">
              {t.practiceDesc}
            </p>
          </div>

          {/* 2 Focused Tactile Tabs: Retos graduales + Tarjetas SRS */}
          <div
            role="tablist"
            aria-label={t.practiceTitle}
            className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-full bg-white/95 dark:bg-[#151A3B] border border-[#DCE0F4] dark:border-[#2B3466] self-start lg:self-auto max-w-full shadow-2xs"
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
                  className={`relative px-4 py-2 rounded-full text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#3730A3] dark:text-white'
                      : 'text-[#47507A] dark:text-[#C5CEEA] hover:text-[#13163B] dark:hover:text-white'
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
      </motion.div>

      {/* Quick shortcut banner to the dedicated Simulators section */}
      <div className="rounded-2xl border border-[#E0E7FF] dark:border-[#2C356B] bg-[#F6F7FF]/95 dark:bg-[#141936]/90 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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

      {/* Tab 1: Retos graduales (todos los 21 módulos agrupados por etapa) */}
      {activeTab === 'retos' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 1, 2, 3, 4, 5, 6] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  playSound('click');
                  setStageFilter(st);
                }}
                className={`btn-tactile-soft px-4 py-2 rounded-full text-sm font-bold border transition-all whitespace-nowrap ${
                  stageFilter === st
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] text-[#334155] dark:text-[#D5DDF4]'
                }`}
              >
                {st === 'all' ? t.practiceAllStages : `${stageWord} ${st}`}
              </button>
            ))}
          </div>

          <div className="space-y-8 relative z-10">
            {visibleStages.map((stage) => (
              <section key={stage.number} className="relative z-10 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF]/95 dark:bg-[#0F172A]/95 px-5 py-3.5 shadow-xs">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
                      {t.routeStageOf} {stage.number} / {CURRICULUM_STAGES.length}
                    </span>
                    <h2 className="mt-0.5 text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {getStageTitle(stage.number, stage.title)}
                    </h2>
                  </div>
                  <span className="text-sm font-mono font-semibold text-[#475569] dark:text-[#C5CEEA] tabular-nums">
                    {stage.modules.length} módulos · Predecir · Depurar · Construir
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {stage.modules.map((mod) => {
                    const solvedCount = solvedByModule.get(mod.id) || 0;
                    return (
                      <motion.button
                        key={mod.id}
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => {
                          playSound('step');
                          onOpenModuleChallenge(mod.id);
                        }}
                        className="surface-tactile atlas-card text-left rounded-2xl p-5 transition-all flex flex-col justify-between gap-4 group"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#475569] dark:text-[#C5CEEA]">
                            <span>
                              {mod.stageNumber}.{mod.orderInStage} · {mod.area}
                            </span>
                            <span className="font-mono text-[#0284C7] dark:text-[#38BDF8] tabular-nums shrink-0">
                              {mod.lessons.length}{' '}
                              {mod.lessons.length === 1 ? 'reto' : 'lecciones'}
                            </span>
                          </div>
                          <h3 className="mt-2.5 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors">
                            {getModuleTitle(mod.id, mod.title)}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#423B66] dark:text-[#C9D2EB] line-clamp-2">
                            {mod.shortDescription}
                          </p>
                        </div>

                        <div className="pt-3.5 border-t border-[#D6E4F5] dark:border-[#2A355B] flex items-center justify-between text-sm">
                          <span className="font-mono font-semibold tabular-nums text-[#475569] dark:text-[#C5CEEA]">
                            {solvedCount > 0 ? (
                              <span className="inline-flex items-center gap-1.5 text-[#55967F] dark:text-[#9EE6CA] font-bold">
                                <CheckCircle2 className="w-4 h-4" />
                                {solvedCount}/3
                              </span>
                            ) : (
                              '0/3'
                            )}
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-[#0284C7] dark:text-[#38BDF8]">
                            {t.practiceOpenChallenge}{' '}
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </section>
            ))}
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
