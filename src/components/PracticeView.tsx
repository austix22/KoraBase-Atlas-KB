import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Globe,
  RotateCcw,
  Terminal,
} from '../lib/icons';
import { ALL_MODULES, CURRICULUM_STAGES } from '../data/curriculum';
import { SRS_CARDS } from '../data/atlasData';
import { KoraBaseDbState } from '../types/atlas';
import { SoundKind } from '../lib/sound';
import { LAB_CATALOG, LabId } from './labs/labTypes';
import { FlowSequenceLab } from './labs/FlowSequenceLab';
import { MemorySandboxLab } from './labs/MemorySandboxLab';
import { WebBuilderLab } from './labs/WebBuilderLab';
import { TerminalGitLab } from './labs/TerminalGitLab';
import { SqlVisualLab } from './labs/SqlVisualLab';
import { ApiConnectedLab } from './labs/ApiConnectedLab';
import { DockerVisualLab } from './labs/DockerVisualLab';
import { useI18n } from '../lib/i18n';

export type PracticeTab = 'retos' | 'laboratorios' | 'srs';

interface PracticeViewProps {
  activeTab: PracticeTab;
  onTabChange: (tab: PracticeTab) => void;
  dbState: KoraBaseDbState | null;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  onOpenModuleChallenge: (moduleId: string) => void;
  onRecordSrsReview: (cardId: string, rating: 'again' | 'good' | 'easy') => void;
  triedLabIds: Set<LabId>;
  onMarkLabTried: (labId: LabId) => void;
  initialLabId?: LabId | null;
  onClearInitialLab?: () => void;
  playSound: (kind: SoundKind) => void;
}

const LAB_ICONS: Record<LabId, React.ComponentType<{ className?: string }>> = {
  flujo: GitBranch,
  memoria: Cpu,
  web: Code2,
  terminal: Terminal,
  sql: Database,
  http: Globe,
  docker: Box,
};

export const PracticeView: React.FC<PracticeViewProps> = ({
  activeTab,
  onTabChange,
  dbState,
  onOpenModule,
  onOpenModuleChallenge,
  onRecordSrsReview,
  triedLabIds,
  onMarkLabTried,
  initialLabId,
  onClearInitialLab,
  playSound,
}) => {
  const { t, getStageTitle, getModuleTitle } = useI18n();
  const stageWord = t.routeStageOf.split(' ')[0];

  // Retos filter by stage
  const [stageFilter, setStageFilter] = useState<'all' | 1 | 2 | 3 | 4 | 5>('all');

  // Active Interactive Simulation Lab (lazy-rendered)
  const [activeLab, setActiveLab] = useState<LabId>('flujo');

  // Sync deep-link from Atlas or elsewhere into a specific laboratory
  useEffect(() => {
    if (initialLabId && activeTab === 'laboratorios') {
      setActiveLab(initialLabId);
      onClearInitialLab?.();
    }
  }, [initialLabId, activeTab, onClearInitialLab]);

  // Tab 3: SRS State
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

  // Compute solved micro-levels per module
  const solvedByModule = useMemo(() => {
    const counts = new Map<string, number>();
    if (!dbState) return counts;
    for (const mod of ALL_MODULES) {
      const lessonIds = new Set(mod.lessons.map((l) => l.id));
      const matched = dbState.retos_resueltos.filter(
        (r) => r.reto_id === mod.id || lessonIds.has(r.reto_id)
      );
      if (matched.length > 0) {
        const maxPerLesson = Math.min(3, matched.length);
        counts.set(mod.id, maxPerLesson);
      }
    }
    return counts;
  }, [dbState]);

  const visibleStages = useMemo(() => {
    if (stageFilter === 'all') return CURRICULUM_STAGES;
    return CURRICULUM_STAGES.filter((s) => s.number === stageFilter);
  }, [stageFilter]);

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-[620px]">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#110D26] dark:text-[#F8FAFC]">
            {t.practiceTitle}
          </h1>
          <p className="mt-2 text-base leading-relaxed text-[#2F2952] dark:text-[#D6DCF2]">
            {t.practiceDesc}
          </p>
        </div>

        {/* 3 Animated Tabs */}
        <div
          role="tablist"
          aria-label={t.practiceTitle}
          className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#FCFAFF] dark:bg-[#121936] border border-[#D6E4F5] dark:border-[#233252] self-start sm:self-auto overflow-x-auto max-w-full shadow-xs"
        >
          {[
            { id: 'retos' as const, label: t.practiceTabChallenges },
            { id: 'laboratorios' as const, label: t.practiceTabLabs },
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
                className={`relative px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#181432]'
                    : 'text-[#4A4370] dark:text-[#C5CEEA] hover:text-[#181432] dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="practiceMainTabBg"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl atlas-pastel-active"
                  />
                )}
                <span className="relative z-10">{tabItem.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Retos graduales (todos los 21 módulos agrupados por etapa) */}
      {activeTab === 'retos' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 1, 2, 3, 4, 5] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  playSound('click');
                  setStageFilter(st);
                }}
                className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all whitespace-nowrap ${
                  stageFilter === st
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] text-[#332D57] dark:text-[#D5DDF4] hover:border-[#C4B5FD] dark:hover:border-[#38BDF8]'
                }`}
              >
                {st === 'all' ? t.practiceAllStages : `${stageWord} ${st}`}
              </button>
            ))}
          </div>

          <div className="space-y-8">
            {visibleStages.map((stage) => (
              <section key={stage.number} className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D6E4F5] dark:border-[#2A355B] pb-3">
                  <div>
                    <span className="font-mono text-sm font-bold text-[#7C6CF6] dark:text-[#A78BFA]">
                      {t.routeStageOf.replace('{n}', String(stage.number))}
                    </span>
                    <h2 className="text-xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
                      {getStageTitle(stage.number, stage.title)}
                    </h2>
                  </div>
                  <span className="text-sm font-mono font-semibold text-[#4A4370] dark:text-[#C5CEEA] tabular-nums">
                    {stage.modules.length} módulos con 3 micro-niveles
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
                        className="atlas-card text-left rounded-3xl p-5 hover:border-[#7C6CF6] dark:hover:border-[#38BDF8] transition-all flex flex-col justify-between gap-4 group"
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
                            <span>
                              {mod.stageNumber}.{mod.orderInStage} · {mod.area}
                            </span>
                            <span className="font-mono text-[#7C6CF6] dark:text-[#A78BFA] tabular-nums">
                              {mod.lessons.length}{' '}
                              {mod.lessons.length === 1 ? 'reto' : 'lecciones'}
                            </span>
                          </div>
                          <h3 className="mt-2.5 text-lg font-extrabold text-[#181432] dark:text-[#F8FAFC] group-hover:text-[#7C6CF6] dark:group-hover:text-[#38BDF8] transition-colors">
                            {getModuleTitle(mod.id, mod.title)}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#423B66] dark:text-[#C9D2EB] line-clamp-2">
                            1. Completar · 2. Detectar bug · 3. Resolver desde cero con pistas desbloqueables.
                          </p>
                        </div>

                        <div className="pt-3.5 border-t border-[#D6E4F5] dark:border-[#2A355B] flex items-center justify-between text-sm">
                          <span className="font-mono font-semibold tabular-nums text-[#4A4370] dark:text-[#C5CEEA]">
                            {solvedCount > 0 ? (
                              <span className="inline-flex items-center gap-1.5 text-[#55967F] dark:text-[#9EE6CA] font-bold">
                                <CheckCircle2 className="w-4 h-4" />
                                {solvedCount}/3
                              </span>
                            ) : (
                              '0/3'
                            )}
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-[#7C6CF6] dark:text-[#A78BFA]">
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

      {/* Tab 2: Centro de Simulación en Tiempo Real (6 laboratorios + Docker visual) */}
      {activeTab === 'laboratorios' && (
        <div className="space-y-5">
          {/* Compact Top Selector Bar + Discrete Tried Counter */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="text-sm font-bold text-[#4A4370] dark:text-[#C5CEEA]">
                {t.practiceLabsBanner}
              </div>
              <div className="font-mono text-xs font-bold text-[#7C6CF6] dark:text-[#A78BFA] tabular-nums">
                {triedLabIds.size}/{LAB_CATALOG.length} {t.practiceLabsTried}
                {dbState ? ' · .db' : ''}
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Seleccionar laboratorio interactivo"
              className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2"
            >
              {LAB_CATALOG.map((lab) => {
                const Icon = LAB_ICONS[lab.id];
                const active = activeLab === lab.id;
                const tried = triedLabIds.has(lab.id);
                return (
                  <motion.button
                    key={lab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      playSound('click');
                      setActiveLab(lab.id);
                    }}
                    className={`relative rounded-2xl border px-3 py-2.5 text-left transition-all flex items-center gap-2 ${
                      active
                        ? 'atlas-pastel-active'
                        : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] text-[#332D57] dark:text-[#D5DDF4] hover:border-[#7C6CF6] dark:hover:border-[#38BDF8]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active
                          ? 'text-[#181432]'
                          : 'text-[#7C6CF6] dark:text-[#38BDF8]'
                      }`}
                    />
                    <span className="text-xs font-extrabold leading-tight truncate flex-1">
                      {lab.shortLabel}
                    </span>
                    {tried && (
                      <CheckCircle2
                        aria-label="Probado"
                        className={`w-3.5 h-3.5 shrink-0 ${
                          active
                            ? 'text-[#181432]'
                            : 'text-[#55967F] dark:text-[#9EE6CA]'
                        }`}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Lazy-Mounted Active Laboratory */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeLab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              {activeLab === 'flujo' && (
                <FlowSequenceLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {activeLab === 'memoria' && (
                <MemorySandboxLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {activeLab === 'web' && (
                <WebBuilderLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {activeLab === 'terminal' && (
                <TerminalGitLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {activeLab === 'sql' && (
                <SqlVisualLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {activeLab === 'http' && (
                <ApiConnectedLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {activeLab === 'docker' && (
                <DockerVisualLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Tab 3: Repaso rápido (SRS) */}
      {activeTab === 'srs' && (
        <div className="max-w-[720px] space-y-5">
          <div className="flex items-center justify-between text-sm font-bold text-[#4A4370] dark:text-[#C5CEEA]">
            <span>
              Tarjeta {(srsIdx % SRS_CARDS.length) + 1} de {SRS_CARDS.length} ·{' '}
              {currentSrsCard.area}
            </span>
            <span className="font-mono text-[#7C6CF6] dark:text-[#A78BFA] tabular-nums">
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
              className="atlas-card-lilac relative overflow-hidden rounded-3xl p-7 sm:p-9 min-h-[320px] flex flex-col justify-between"
            >
              <div className="absolute top-0 inset-x-0 h-1.5 atlas-pastel-bar" />
              <div>
                <div className="text-sm font-extrabold text-[#7C6CF6] dark:text-[#A78BFA]">
                  {currentSrsCard.term}
                </div>
                <h2 className="mt-2.5 text-2xl font-extrabold text-[#181432] dark:text-[#F8FAFC] leading-snug">
                  {currentSrsCard.question}
                </h2>

                {srsFlipped && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 pt-6 border-t border-[#DDD2FA] dark:border-[#39366B] space-y-4"
                  >
                    <div className="rounded-2xl bg-white/95 dark:bg-[#121936] border border-[#D6E4F5] dark:border-[#233252] p-4">
                      <div className="text-sm font-bold text-[#7C6CF6] dark:text-[#A78BFA]">
                        Analogía rápida
                      </div>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#262044] dark:text-[#E2E8F0]">
                        {currentSrsCard.analogy}
                      </p>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-[#4A4370] dark:text-[#C5CEEA]">
                        Definición técnica
                      </div>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#181432] dark:text-[#F8FAFC]">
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
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => {
                      playSound('step');
                      setSrsFlipped(true);
                    }}
                    className="atlas-pastel-cta w-full py-3.5 rounded-2xl text-base font-extrabold hover:brightness-[1.03] transition-all"
                  >
                    Mostrar respuesta
                  </motion.button>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleRateSrs('again')}
                      className="py-3 rounded-2xl border border-[#FFB8CC] bg-[#FFF3F6] dark:bg-[#F5A4BC]/15 text-sm font-bold text-[#B55C76] dark:text-[#FFB8CC] hover:bg-[#FFE4E6] transition-colors"
                    >
                      Difícil · 1d
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleRateSrs('good')}
                      className="py-3 rounded-2xl border border-[#C4B5FD] dark:border-[#A78BFA]/60 bg-gradient-to-r from-[#F5EEFF] to-[#E0F2FE] dark:from-[#8B5CF6]/20 dark:to-[#0EA5E9]/20 text-sm font-bold text-[#4C3B99] dark:text-[#E9D5FF] hover:brightness-[0.98] transition-all"
                    >
                      Bien · 4d
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleRateSrs('easy')}
                      className="py-3 rounded-2xl border border-[#6EE7B7] bg-[#F1FBF6] dark:bg-[#9EE6CA]/15 text-sm font-bold text-[#498A73] dark:text-[#9EE6CA] hover:bg-[#D1FAE5] transition-colors"
                    >
                      Fácil · 9d
                    </motion.button>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between gap-3 text-sm font-medium text-[#4A4370] dark:text-[#C5CEEA]">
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
              className="inline-flex items-center gap-1.5 font-bold text-[#7C6CF6] dark:text-[#A78BFA] hover:underline shrink-0"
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
