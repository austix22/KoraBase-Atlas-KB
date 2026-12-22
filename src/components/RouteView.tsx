import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, CheckCircle2, ExternalLink } from '../lib/icons';
import {
  ALL_MODULES,
  CURRICULUM_AREAS,
  CURRICULUM_STAGES,
  getModuleCompletion,
} from '../data/curriculum';
import { CurriculumArea, KoraBaseDbState } from '../types/atlas';
import { SoundKind } from '../lib/sound';
import { useI18n } from '../lib/i18n';

interface RouteViewProps {
  dbState: KoraBaseDbState | null;
  completedLessonIds: Set<string>;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  playSound: (kind: SoundKind) => void;
}

export const RouteView: React.FC<RouteViewProps> = ({
  dbState,
  completedLessonIds,
  onOpenModule,
  playSound,
}) => {
  const { t, getStageTitle, getModuleTitle } = useI18n();
  const [viewMode, setViewMode] = useState<'guiado' | 'explorar'>('guiado');
  const [selectedArea, setSelectedArea] = useState<CurriculumArea>('Todos');

  const filteredModules = useMemo(() => {
    if (selectedArea === 'Todos') return ALL_MODULES;
    return ALL_MODULES.filter((m) => m.area === selectedArea);
  }, [selectedArea]);

  return (
    <div className="space-y-8 pb-16">
      {/* Header + Animated Pastel Double View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-[600px]">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
            {t.routeTitle}
          </h1>
          <p className="mt-2 text-base leading-relaxed text-[#332D57] dark:text-[#D5DDF4]">
            {t.routeDesc}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Modo de vista de la ruta"
          className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#F5F9FF] dark:bg-[#121936] border border-[#D6E4F5] dark:border-[#233252] self-start sm:self-auto shadow-xs"
        >
          {(
            [
              { id: 'guiado', label: t.routeGuided },
              { id: 'explorar', label: t.routeExplore },
            ] as const
          ).map((tab) => {
            const active = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  playSound('toggle');
                  setViewMode(tab.id);
                }}
                className={`relative px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                  active
                    ? 'text-[#181432]'
                    : 'text-[#3F3868] dark:text-[#C5CEEA] hover:text-[#181432] dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="routeViewTabBg"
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

      {/* View 1: Camino Guiado (5-stage vertical progression) */}
      {viewMode === 'guiado' && (
        <div className="space-y-8">
          {CURRICULUM_STAGES.map((stage, stageIdx) => {
            const stageLessonsTotal = stage.modules.reduce(
              (acc, m) => acc + m.lessons.length,
              0
            );
            const stageLessonsDone = stage.modules.reduce(
              (acc, m) => acc + getModuleCompletion(m, completedLessonIds).completed,
              0
            );
            const progressPct = Math.round(
              (stageLessonsDone / Math.max(1, stageLessonsTotal)) * 100
            );

            // Balanced 3-column grid for 3-module (Stage 1) and 6-module (Stage 5) stages
            const gridColsClass =
              stage.modules.length % 3 === 0
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-1 md:grid-cols-2';

            return (
              <motion.section
                key={stage.number}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: stageIdx * 0.03 }}
                className="atlas-card rounded-3xl p-6 sm:p-7"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-5 border-b border-[#D6E4F5] dark:border-[#233252]">
                  <div>
                    <div className="text-sm font-bold text-[#7C6CF6] dark:text-[#A78BFA]">
                      {t.routeStageOf} {stage.number} / 5
                    </div>
                    <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
                      {getStageTitle(stage.number, stage.title)}
                    </h2>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-[#332D57] dark:text-[#D5DDF4]">
                      {stage.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-mono font-bold text-[#4A4370] dark:text-[#D5DDF4] tabular-nums">
                      {stageLessonsDone}/{stageLessonsTotal} {t.lessonsLabel}
                    </span>
                    <div className="w-28 h-2 rounded-full bg-[#ECE5FC] dark:bg-[#232D54] overflow-hidden">
                      <div
                        className="h-full atlas-pastel-bar transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Module grid */}
                <div className={`mt-5 grid ${gridColsClass} gap-4`}>
                  {stage.modules.map((mod) => {
                    const { completed, total } = getModuleCompletion(
                      mod,
                      completedLessonIds
                    );
                    const isDone = completed >= total && total > 0;
                    const modPct = Math.round((completed / Math.max(1, total)) * 100);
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
                        className="text-left rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#18132C] p-5 hover:border-[#A78BFA] dark:hover:border-[#38BDF8] hover:bg-white dark:hover:bg-[#152042] transition-all flex flex-col justify-between gap-4 group shadow-xs"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-baseline gap-2.5">
                              <span className="font-mono text-sm font-extrabold text-[#7C6CF6] dark:text-[#A78BFA] tabular-nums">
                                {stage.number}.{mod.orderInStage}
                              </span>
                              <h3 className="text-base font-bold text-[#181432] dark:text-[#F8FAFC] group-hover:text-[#5F4FB8] dark:group-hover:text-[#A78BFA] transition-colors">
                                {getModuleTitle(mod.id, mod.title)}
                              </h3>
                            </div>
                            {isDone ? (
                              <CheckCircle2 className="w-5 h-5 text-[#55967F] dark:text-[#9EE6CA] shrink-0 mt-0.5" />
                            ) : (
                              <ArrowRight className="w-4 h-4 text-[#5E5785] dark:text-[#A9B6DB] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] group-hover:translate-x-1 transition-all shrink-0 mt-1" />
                            )}
                          </div>

                          <p className="mt-2 text-sm leading-relaxed text-[#433D66] dark:text-[#C5CEEA] line-clamp-2">
                            {mod.shortDescription}
                          </p>
                        </div>

                        <div className="space-y-2.5">
                          {(total > 1 || completed > 0) && (
                            <div className="h-1.5 w-full rounded-full bg-[#ECE5FC] dark:bg-[#232D54] overflow-hidden">
                              <div
                                className={`h-full transition-all duration-300 ${
                                  isDone
                                    ? 'bg-[#6CB59B] dark:bg-[#9EE6CA]'
                                    : 'atlas-pastel-bar'
                                }`}
                                style={{ width: `${modPct}%` }}
                              />
                            </div>
                          )}

                          <div className="text-xs font-semibold text-[#4A4370] dark:text-[#C5CEEA] flex items-center justify-between gap-2">
                            <span className="truncate">
                              {mod.area} · {mod.tags.slice(0, 2).join(' · ')}
                            </span>
                            <span
                              className={`font-mono font-bold tabular-nums shrink-0 ${
                                isDone
                                  ? 'text-[#55967F] dark:text-[#9EE6CA]'
                                  : 'text-[#7C6CF6] dark:text-[#A78BFA]'
                              }`}
                            >
                              {lessonLabel}
                            </span>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Discreet Open-Source Readings per Stage */}
                {stage.openReadings && stage.openReadings.references.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-[#D6E4F5] dark:border-[#233252]">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#3F3868] dark:text-[#D5DDF4]">
                      <BookOpen className="w-4 h-4 text-[#7C6CF6] dark:text-[#A78BFA]" />
                      <span>{t.routeOpenReadings} {stage.number}</span>
                    </div>
                    <p className="mt-1 text-sm text-[#4A4370] dark:text-[#C5CEEA]">
                      {stage.openReadings.disclaimer}
                    </p>
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {stage.openReadings.references.map((ref) => (
                        <a
                          key={ref.title}
                          href={ref.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#18132C] px-4 py-3 hover:border-[#A78BFA] hover:bg-[#F5F1FF] dark:hover:bg-[#172144] transition-colors group"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#181432] dark:text-[#F8FAFC] group-hover:text-[#5F4FB8] dark:group-hover:text-[#A78BFA] truncate">
                              {ref.title}
                            </span>
                            <ExternalLink className="w-3.5 h-3.5 text-[#5E5785] dark:text-[#C5CEEA] shrink-0" />
                          </div>
                          <div className="mt-1 text-xs font-medium text-[#4A4370] dark:text-[#C5CEEA] truncate">
                            {ref.author} · {ref.license}
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </motion.section>
            );
          })}
        </div>
      )}

      {/* View 2: Explorar todo (filterable by area, 3-col desktop grid) */}
      {viewMode === 'explorar' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {CURRICULUM_AREAS.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setSelectedArea(area);
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all whitespace-nowrap ${
                    selectedArea === area
                      ? 'atlas-pastel-active'
                      : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4] hover:border-[#A78BFA]'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
            <span className="text-sm font-bold text-[#4A4370] dark:text-[#C5CEEA] tabular-nums">
              {filteredModules.length} {t.routeModulesAvailable}
              {dbState ? ' · .db' : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredModules.map((mod) => {
              const { completed, total } = getModuleCompletion(
                mod,
                completedLessonIds
              );
              const isDone = completed >= total && total > 0;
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
                  className="atlas-card text-left rounded-3xl p-5 hover:border-[#A78BFA] dark:hover:border-[#38BDF8] transition-all flex flex-col justify-between gap-4 group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#7C6CF6] dark:text-[#A78BFA]">
                      <span>
                        {t.routeStageOf} {mod.stageNumber} · {mod.area}
                      </span>
                      <span
                        className={`font-mono tabular-nums ${
                          isDone
                            ? 'text-[#55967F] dark:text-[#9EE6CA]'
                            : 'text-[#0284C7] dark:text-[#38BDF8]'
                        }`}
                      >
                        {lessonLabel}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-lg font-extrabold text-[#181432] dark:text-[#F8FAFC] group-hover:text-[#5F4FB8] dark:group-hover:text-[#A78BFA] transition-colors">
                      {mod.stageNumber}.{mod.orderInStage} {getModuleTitle(mod.id, mod.title)}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#433D66] dark:text-[#C5CEEA] line-clamp-2">
                      {mod.shortDescription}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-[#D6E4F5] dark:border-[#233252] flex items-center justify-between text-xs font-semibold text-[#4A4370] dark:text-[#C5CEEA]">
                    <span className="truncate">{mod.tags.slice(0, 3).join(' · ')}</span>
                    <span className="font-mono font-bold tabular-nums shrink-0">
                      {mod.durationMin} min
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
