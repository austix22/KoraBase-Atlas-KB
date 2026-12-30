import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Briefcase, CheckCircle2, Clock, Code2, ExternalLink, Layers, MessageSquare, Search } from '../lib/icons';
import {
  ALL_MODULES,
  CURRICULUM_AREAS,
  CURRICULUM_STAGES,
  getModuleCompletion,
} from '../data/curriculum';
import {
  getCourseBlueprint,
  getModuleEstimatedHours,
  getModuleRecommendedWeeks,
  getTotalCurriculumHours,
  getTotalPracticeProjectsCount,
} from '../data/courseBlueprints';
import { CurriculumArea, KoraBaseDbState } from '../types/atlas';
import { SoundKind } from '../lib/sound';
import { useI18n } from '../lib/i18n';
import { StudyPlansView } from './StudyPlansView';
import { LAB_CATALOG, LabId } from './labs/labTypes';
import { LANGUAGE_PROFILES } from '../data/atlasData';
import { PRODUCTION_TECH_GUIDES, TECH_CATEGORIES, TECH_CATEGORY_MAP } from '../data/techEncyclopedia';
import { TechCategoryId } from '../types/atlas';
import { ActiveSkillCourse, SkillCourseStudio } from './SkillCourseStudio';
import { DuolingoPathView } from './DuolingoPathView';

const COMPLETED_SKILLS_STORAGE_KEY = 'korabase_completed_skills_v1';

interface StageVisualTheme {
  accentHex: string;
  borderTopClass: string;
  badgeClass: string;
  barClass: string;
  ctaClass: string;
  codeTextClass: string;
}

const STAGE_VISUAL_THEMES: Record<number, StageVisualTheme> = {
  1: {
    accentHex: '#0EA5E9',
    borderTopClass: 'border-t-4 border-t-[#0EA5E9]',
    badgeClass: 'bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 text-[#0369A1] dark:text-[#38BDF8] border-[#7DD3FC] dark:border-[#0EA5E9]/35',
    barClass: 'bg-[#0EA5E9]',
    ctaClass: 'bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 group-hover:bg-[#0EA5E9] text-[#0369A1] dark:text-[#7DD3FC] group-hover:text-white border-[#7DD3FC] dark:border-[#0EA5E9]/40',
    codeTextClass: 'text-[#0284C7] dark:text-[#38BDF8]',
  },
  2: {
    accentHex: '#6366F1',
    borderTopClass: 'border-t-4 border-t-[#6366F1]',
    badgeClass: 'bg-[#EEF2FF] dark:bg-[#6366F1]/15 text-[#4338CA] dark:text-[#A5B4FC] border-[#C7D2FE] dark:border-[#6366F1]/35',
    barClass: 'bg-[#6366F1]',
    ctaClass: 'bg-[#EEF2FF] dark:bg-[#6366F1]/15 group-hover:bg-[#6366F1] text-[#4338CA] dark:text-[#C7D2FE] group-hover:text-white border-[#C7D2FE] dark:border-[#6366F1]/40',
    codeTextClass: 'text-[#4F46E5] dark:text-[#A5B4FC]',
  },
  3: {
    accentHex: '#8B5CF6',
    borderTopClass: 'border-t-4 border-t-[#8B5CF6]',
    badgeClass: 'bg-[#F5F3FF] dark:bg-[#8B5CF6]/15 text-[#6D28D9] dark:text-[#C4B5FD] border-[#DDD6FE] dark:border-[#8B5CF6]/35',
    barClass: 'bg-[#8B5CF6]',
    ctaClass: 'bg-[#F5F3FF] dark:bg-[#8B5CF6]/15 group-hover:bg-[#8B5CF6] text-[#6D28D9] dark:text-[#DDD6FE] group-hover:text-white border-[#DDD6FE] dark:border-[#8B5CF6]/40',
    codeTextClass: 'text-[#7C3AED] dark:text-[#C4B5FD]',
  },
  4: {
    accentHex: '#F59E0B',
    borderTopClass: 'border-t-4 border-t-[#F59E0B]',
    badgeClass: 'bg-[#FEF3C7] dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FBBF24] border-[#FDE68A] dark:border-[#F59E0B]/35',
    barClass: 'bg-[#F59E0B]',
    ctaClass: 'bg-[#FEF3C7] dark:bg-[#F59E0B]/15 group-hover:bg-[#F59E0B] text-[#B45309] dark:text-[#FDE68A] group-hover:text-[#1A1002] border-[#FDE68A] dark:border-[#F59E0B]/40',
    codeTextClass: 'text-[#D97706] dark:text-[#FBBF24]',
  },
  5: {
    accentHex: '#F43F5E',
    borderTopClass: 'border-t-4 border-t-[#F43F5E]',
    badgeClass: 'bg-[#FFE4E6] dark:bg-[#F43F5E]/15 text-[#BE123C] dark:text-[#FDA4AF] border-[#FECDD3] dark:border-[#F43F5E]/35',
    barClass: 'bg-[#F43F5E]',
    ctaClass: 'bg-[#FFE4E6] dark:bg-[#F43F5E]/15 group-hover:bg-[#F43F5E] text-[#BE123C] dark:text-[#FECDD3] group-hover:text-white border-[#FECDD3] dark:border-[#F43F5E]/40',
    codeTextClass: 'text-[#E11D48] dark:text-[#FDA4AF]',
  },
  6: {
    accentHex: '#0D9488',
    borderTopClass: 'border-t-4 border-t-[#0D9488]',
    badgeClass: 'bg-[#CCFBF1] dark:bg-[#14B8A6]/15 text-[#0F766E] dark:text-[#5EEAD4] border-[#99F6E4] dark:border-[#14B8A6]/35',
    barClass: 'bg-[#0D9488]',
    ctaClass: 'bg-[#CCFBF1] dark:bg-[#14B8A6]/15 group-hover:bg-[#0D9488] text-[#0F766E] dark:text-[#99F6E4] group-hover:text-white border-[#99F6E4] dark:border-[#14B8A6]/40',
    codeTextClass: 'text-[#0D9488] dark:text-[#5EEAD4]',
  },
};

function loadCompletedSkills(): Set<string> {
  try {
    const raw = localStorage.getItem(COMPLETED_SKILLS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is string => typeof item === 'string'));
    }
  } catch {
    // ignore malformed storage
  }
  return new Set();
}

interface RouteViewProps {
  dbState: KoraBaseDbState | null;
  completedLessonIds: Set<string>;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  onOpenLab?: (labId: LabId) => void;
  onOpenPortfolio?: () => void;
  playSound: (kind: SoundKind) => void;
}

export const RouteView: React.FC<RouteViewProps> = ({
  dbState,
  completedLessonIds,
  onOpenModule,
  onOpenLab,
  onOpenPortfolio,
  playSound,
}) => {
  const { t, getStageTitle, getModuleTitle } = useI18n();
  const [viewMode, setViewMode] = useState<'camino' | 'guiado' | 'planes' | 'explorar'>('camino');
  const [trackFilter, setTrackFilter] = useState<'all' | 'core' | 'specialty'>('all');
  const [selectedArea, setSelectedArea] = useState<CurriculumArea>('Todos');
  const [exploreScope, setExploreScope] = useState<'modulos' | 'lenguajes' | 'herramientas'>('modulos');
  const [exploreQuery, setExploreQuery] = useState('');
  const [selectedTechCategory, setSelectedTechCategory] = useState<'all' | TechCategoryId>('all');
  const [activeSkillCourse, setActiveSkillCourse] = useState<ActiveSkillCourse | null>(null);
  const [completedSkillIds, setCompletedSkillIds] = useState<Set<string>>(() =>
    loadCompletedSkills()
  );

  const handleToggleCompleteSkill = (skillId: string) => {
    setCompletedSkillIds((prev) => {
      const next = new Set(prev);
      if (next.has(skillId)) next.delete(skillId);
      else next.add(skillId);
      try {
        localStorage.setItem(COMPLETED_SKILLS_STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const totalCurriculumHours = useMemo(() => getTotalCurriculumHours(), []);
  const totalProjectsCount = useMemo(() => getTotalPracticeProjectsCount(), []);
  const coreModulesCount = useMemo(
    () => ALL_MODULES.filter((m) => m.track === 'core').length,
    []
  );
  const specialtyModulesCount = useMemo(
    () => ALL_MODULES.filter((m) => m.track === 'specialty').length,
    []
  );

  const filteredModules = useMemo(() => {
    const q = exploreQuery.trim().toLowerCase();
    return ALL_MODULES.filter((m) => {
      if (selectedArea !== 'Todos' && m.area !== selectedArea) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.shortDescription.toLowerCase().includes(q) ||
        m.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [selectedArea, exploreQuery]);

  const filteredLanguages = useMemo(() => {
    const q = exploreQuery.trim().toLowerCase();
    if (!q) return LANGUAGE_PROFILES;
    return LANGUAGE_PROFILES.filter(
      (lang) =>
        lang.name.toLowerCase().includes(q) ||
        lang.bestFor.toLowerCase().includes(q) ||
        lang.paradigm.toLowerCase().includes(q) ||
        lang.ecosystem.some((e) => e.toLowerCase().includes(q))
    );
  }, [exploreQuery]);

  const filteredTechGuides = useMemo(() => {
    const q = exploreQuery.trim().toLowerCase();
    return PRODUCTION_TECH_GUIDES.filter((g) => {
      if (selectedTechCategory !== 'all' && g.categoryId !== selectedTechCategory) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        g.productionPurpose.toLowerCase().includes(q) ||
        g.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [selectedTechCategory, exploreQuery]);

  if (activeSkillCourse) {
    const activeSkillId = `${activeSkillCourse.kind}:${activeSkillCourse.item.id}`;
    return (
      <SkillCourseStudio
        course={activeSkillCourse}
        isCompleted={completedSkillIds.has(activeSkillId)}
        onToggleComplete={handleToggleCompleteSkill}
        onBack={() => setActiveSkillCourse(null)}
        onOpenModule={onOpenModule}
        onOpenLab={onOpenLab}
        playSound={playSound}
      />
    );
  }

  return (
    <div className="space-y-8 pb-16">
      {/* Airy SaaS Hero Banner for RouteView */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="relative overflow-hidden rounded-[26px] border border-[#E5E7F5] dark:border-[#242B52] bg-gradient-to-br from-white via-[#F9FAFF] to-[#EEF0FF] dark:from-[#10132A] dark:via-[#121633] dark:to-[#171C40] p-6 sm:p-8 shadow-[0_12px_34px_-16px_rgba(30,27,75,0.1)]"
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-70 dark:opacity-25"
          viewBox="0 0 1100 220"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <path d="M -40 190 Q 320 50 740 140 T 1140 40" stroke="#C7D2FE" strokeWidth="1.5" strokeDasharray="5 7" />
          <circle cx="980" cy="45" r="78" stroke="#DDD6FE" strokeWidth="1.5" strokeDasharray="4 6" />
          <path d="M 860 28 A 12 12 0 0 0 884 28 Z" fill="#F472B6" opacity="0.7" />
          <circle cx="1038" cy="176" r="6" fill="#FBBF24" opacity="0.8" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-[660px]">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/95 dark:bg-[#191E42] border border-[#E0E7FF] dark:border-[#2E3668] text-xs font-extrabold uppercase tracking-wider text-[#4338CA] dark:text-[#A5B4FC]">
              Mapa guiado · 6 etapas progresivas
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#13163B] dark:text-white">
              {t.routeTitle}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-[#47507A] dark:text-[#D5DDF4]">
              {t.routeDesc}
            </p>
            <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-extrabold text-[#4F46E5] dark:text-[#A5B4FC]">
              <span>{CURRICULUM_STAGES.length} etapas prácticas</span>
              <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
              <span>{ALL_MODULES.length} módulos</span>
              <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
              <span>{LAB_CATALOG.length} laboratorios y {totalProjectsCount} proyectos</span>
              <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#EC4899] dark:text-[#F472B6]">
                <Clock className="w-3.5 h-3.5" />
                ~{totalCurriculumHours} h de práctica
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            <div
              role="tablist"
              aria-label="Modo de vista de la ruta"
              className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-white/95 dark:bg-[#151A3B] border border-[#DCE0F4] dark:border-[#2B3466] shadow-2xs"
            >
              {(
                [
                  { id: 'camino', label: 'Camino visual' },
                  { id: 'guiado', label: 'Tarjetas' },
                  { id: 'planes', label: 'Planes y guías' },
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
                    className={`relative px-3.5 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'text-[#3730A3] dark:text-white'
                        : 'text-[#47507A] dark:text-[#C5CEEA] hover:text-[#13163B] dark:hover:text-white'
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

            {onOpenPortfolio && (
              <button
                type="button"
                onClick={() => {
                  playSound('step');
                  onOpenPortfolio();
                }}
                className="btn-tactile-soft inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#DCE0F4] dark:border-[#2B3466] bg-white dark:bg-[#151A3B] text-sm font-bold text-[#4F46E5] dark:text-[#A5B4FC] hover:border-[#6366F1] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Briefcase className="w-4 h-4" />
                {t.navPortfolio}
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* View 0: Camino Visual Interactivo tipo Duolingo */}
      {(viewMode === 'camino' || viewMode === 'guiado') && (
        <div className="space-y-6">
          {/* Quick Track Filter: All | Core (Essential) | Specialties */}
          <div className="surface-tactile rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all' as const, label: `Todos los módulos (${ALL_MODULES.length})` },
                  { id: 'core' as const, label: `Solo ruta esencial (Troncal · ${coreModulesCount})` },
                  { id: 'specialty' as const, label: `Especialidades (${specialtyModulesCount})` },
                ] as const
              ).map((opt) => {
                const active = trackFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playSound('toggle');
                      setTrackFilter(opt.id);
                    }}
                    className={`btn-tactile-soft px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border transition-all whitespace-nowrap ${
                      active
                        ? 'atlas-pastel-active'
                        : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              {trackFilter === 'core'
                ? 'Mostrando solo los módulos esenciales para ir de cero a producción sin abrumarte.'
                : trackFilter === 'specialty'
                  ? 'Mostrando especialidades opcionales para profundizar según tu perfil.'
                  : 'Usa "Solo ruta esencial" si quieres enfocarte primero en lo troncal.'}
            </p>
          </div>

          {viewMode === 'camino' ? (
            <DuolingoPathView
              trackFilter={trackFilter}
              completedLessonIds={completedLessonIds}
              onOpenModule={onOpenModule}
              playSound={playSound}
            />
          ) : (
            <>
          {CURRICULUM_STAGES.map((stage, stageIdx) => {
            const visibleModules =
              trackFilter === 'all'
                ? stage.modules
                : stage.modules.filter((m) => m.track === trackFilter);

            if (visibleModules.length === 0) {
              return null;
            }

            const stageHoursTotal = visibleModules.reduce(
              (acc, m) => acc + getModuleEstimatedHours(m.id),
              0
            );
            const stageLessonsTotal = visibleModules.reduce(
              (acc, m) => acc + m.lessons.length,
              0
            );
            const stageLessonsDone = visibleModules.reduce(
              (acc, m) => acc + getModuleCompletion(m, completedLessonIds).completed,
              0
            );
            const progressPct = Math.round(
              (stageLessonsDone / Math.max(1, stageLessonsTotal)) * 100
            );

            // Balanced 3-column grid for 3-module (Stage 1) and 6-module stages
            const gridColsClass =
              visibleModules.length % 3 === 0
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-1 md:grid-cols-2';

            const stageTheme = STAGE_VISUAL_THEMES[stage.number] ?? STAGE_VISUAL_THEMES[1];

            return (
              <motion.section
                key={stage.number}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: stageIdx * 0.03 }}
                className={`surface-tactile atlas-card rounded-2xl p-6 sm:p-7 ${stageTheme.borderTopClass}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-5 border-b border-[#D6E4F5] dark:border-[#233252]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${stageTheme.badgeClass}`}>
                        {t.routeStageOf} {stage.number} / {CURRICULUM_STAGES.length}
                      </span>
                      <span aria-hidden="true" className="text-[#94A3B8]">·</span>
                      <span className={`font-mono tabular-nums ${stageTheme.codeTextClass}`}>~{stageHoursTotal} h estimadas de práctica</span>
                    </div>
                    <h2 className="mt-1.5 text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {getStageTitle(stage.number, stage.title)}
                    </h2>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                      {stage.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-mono font-bold text-[#475569] dark:text-[#D5DDF4] tabular-nums">
                      {stageLessonsDone}/{stageLessonsTotal} {t.lessonsLabel}
                    </span>
                    <div className="w-28 h-2.5 rounded-full bg-[#E2E8F0] dark:bg-[#232D54] overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${stageTheme.barClass}`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Module grid */}
                <div className={`mt-5 grid ${gridColsClass} gap-4`}>
                  {visibleModules.map((mod) => {
                    const { completed, total } = getModuleCompletion(
                      mod,
                      completedLessonIds
                    );
                    const isDone = completed >= total && total > 0;
                    const modPct = Math.round((completed / Math.max(1, total)) * 100);
                    const lessonLabel = `${completed}/${total} ${t.lessonsLabel}`;

                    const modHours = getModuleEstimatedHours(mod.id);
                    const modWeeks = getModuleRecommendedWeeks(mod.id);
                    const modProjectsCount =
                      getCourseBlueprint(mod.id)?.practiceProjects.length ?? 0;

                    return (
                      <motion.button
                        key={mod.id}
                        type="button"
                        whileHover={{ y: -3 }}
                        onClick={() => {
                          playSound('step');
                          onOpenModule(mod.id, mod.lessons[0]?.id, 1);
                        }}
                        className="text-left rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0F172A] p-5 hover:border-[#0EA5E9] dark:hover:border-[#38BDF8] hover:bg-white dark:hover:bg-[#152042] flex flex-col justify-between gap-4 group shadow-xs cursor-pointer transition-all"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-baseline gap-2.5 min-w-0">
                              <span className={`font-mono text-sm font-extrabold tabular-nums shrink-0 ${stageTheme.codeTextClass}`}>
                                {stage.number}.{mod.orderInStage}
                              </span>
                              <div className="min-w-0">
                                <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] transition-colors">
                                  {getModuleTitle(mod.id, mod.title)}
                                </h3>
                                <span
                                  className={`mt-1 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                    mod.track === 'core'
                                      ? 'bg-slate-100/90 dark:bg-white/5 text-slate-600 dark:text-[#CBD5E1] border-slate-200 dark:border-white/10'
                                      : 'bg-slate-100/60 dark:bg-white/[0.03] text-slate-500 dark:text-[#94A3B8] border-slate-200/80 dark:border-white/10'
                                  }`}
                                >
                                  {mod.track === 'core' ? 'Troncal' : 'Especialidad'}
                                </span>
                              </div>
                            </div>
                            {isDone && (
                              <CheckCircle2 className="w-5 h-5 text-[#0EA5E9] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                            )}
                          </div>

                          <p className="mt-2.5 text-sm leading-relaxed text-[#475569] dark:text-[#C5CEEA] line-clamp-2">
                            {mod.shortDescription}
                          </p>
                        </div>

                        <div className="space-y-3">
                          {(total > 1 || completed > 0) && (
                            <div className="h-1.5 w-full rounded-full bg-[#E2E8F0] dark:bg-[#232D54] overflow-hidden">
                              <div
                                className={`h-full transition-all duration-300 ${stageTheme.barClass}`}
                                style={{ width: `${modPct}%` }}
                              />
                            </div>
                          )}

                          <div className="text-xs font-semibold text-[#475569] dark:text-[#C5CEEA] flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono font-bold tabular-nums">
                              {modHours} h · {modWeeks}
                            </span>
                            <span className="font-mono font-bold tabular-nums shrink-0">
                              {lessonLabel}
                              {modProjectsCount > 0 ? ` · ${modProjectsCount} proy.` : ''}
                            </span>
                          </div>

                          {/* Clear, high-contrast clickable action bar */}
                          <div
                            className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl border text-xs font-extrabold transition-colors ${stageTheme.ctaClass}`}
                          >
                            <span>
                              {isDone
                                ? 'Repasar módulo'
                                : completed > 0
                                  ? 'Continuar módulo'
                                  : 'Entrar al módulo'}
                            </span>
                            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Direct shortcut to Workplace Scenarios Simulator inside Stage 6 */}
                {stage.number === 6 && onOpenLab && (
                  <div className="mt-5 rounded-2xl border border-[#BAE6FD] dark:border-[#24426D] bg-[#F0F9FF] dark:bg-[#0F1E36] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-2xl border border-[#99F6E4] dark:border-[#0D9488]/35 bg-[#CCFBF1] dark:bg-[#0D9488]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
                          Simulador práctico de Etapa 6 · 100% offline
                        </div>
                        <h3 className="mt-0.5 text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                          Simulador de Escenarios Laborales
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                          Entrena 8 conversaciones reales de los módulos 6.1 a 6.4 (Code Reviews, clientes, scope creep, bloqueos, límites de horario, IA con código privado y entrevistas) midiendo confianza, proyecto y bienestar.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playSound('step');
                        onOpenLab('laboral');
                      }}
                      className="btn-tactile-primary self-start sm:self-center shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-extrabold whitespace-nowrap"
                    >
                      Abrir simulador
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Discreet Open-Source Readings per Stage */}
                {stage.openReadings && stage.openReadings.references.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-[#D6E4F5] dark:border-[#233252]">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#334155] dark:text-[#D5DDF4]">
                      <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                      <span>{t.routeOpenReadings} {stage.number}</span>
                    </div>
                    <p className="mt-1 text-sm text-[#475569] dark:text-[#C5CEEA]">
                      {stage.openReadings.disclaimer}
                    </p>
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {stage.openReadings.references.map((ref) => (
                        <a
                          key={ref.title}
                          href={ref.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0F172A] px-4 py-3 hover:bg-white dark:hover:bg-[#172144] transition-colors group flex flex-col justify-between"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-sm font-bold leading-snug text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] line-clamp-2">
                              {ref.title}
                            </span>
                            <ExternalLink className="w-3.5 h-3.5 text-[#64748B] dark:text-[#C5CEEA] shrink-0 mt-1" />
                          </div>
                          <div className="mt-1.5 text-xs font-medium leading-snug text-[#475569] dark:text-[#C5CEEA]">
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
            </>
          )}
        </div>
      )}

      {/* View 2: Planes de estudio preestablecidos y guías */}
      {viewMode === 'planes' && (
        <StudyPlansView
          completedLessonIds={completedLessonIds}
          onOpenModule={onOpenModule}
          playSound={playSound}
        />
      )}

      {/* View 3: Explorar todo (Módulos troncales + 14 Lenguajes + 103 Herramientas de Producción) */}
      {viewMode === 'explorar' && (
        <div className="space-y-6">
          {/* Catalog Scope Switcher + Search */}
          <div className="surface-tactile rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'modulos' as const, label: `Módulos de Ingeniería (${ALL_MODULES.length})` },
                    { id: 'lenguajes' as const, label: `Cursos por Lenguaje (${LANGUAGE_PROFILES.length})` },
                    { id: 'herramientas' as const, label: `Herramientas y Producción (${PRODUCTION_TECH_GUIDES.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playSound('toggle');
                      setExploreScope(tab.id);
                    }}
                    className={`btn-tactile-soft px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold border transition-all whitespace-nowrap ${
                      exploreScope === tab.id
                        ? 'atlas-pastel-active'
                        : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={exploreQuery}
                  onChange={(e) => setExploreQuery(e.target.value)}
                  placeholder="Buscar Python, Postman, Firebase, GitHub..."
                  aria-label="Buscar cursos, lenguajes o herramientas"
                  className="w-full pl-10 pr-3.5 py-2 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0B1120] text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B]"
                />
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1]">
              Entra a cualquier módulo troncal, lenguaje específico o herramienta real (Postman, Firebase, GitHub, Git, Docker, Rust, Spring, etc.) con retos interactivos de criterio, secuencia paso a paso, trampas de producción y práctica en tu PC.
            </p>
          </div>

          {/* Sub-view A: 25 Core Engineering Modules */}
          {exploreScope === 'modulos' && (
            <div className="space-y-5">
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
                      className={`btn-tactile-soft px-4 py-2 rounded-full text-sm font-bold border transition-all whitespace-nowrap ${
                        selectedArea === area
                          ? 'atlas-pastel-active'
                          : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4]'
                      }`}
                    >
                      {area}
                    </button>
                  ))}
                </div>
                <span className="text-sm font-bold text-[#475569] dark:text-[#C5CEEA] tabular-nums">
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

                  const modHours = getModuleEstimatedHours(mod.id);
                  const modWeeks = getModuleRecommendedWeeks(mod.id);

                  return (
                    <motion.button
                      key={mod.id}
                      type="button"
                      whileHover={{ y: -3 }}
                      onClick={() => {
                        playSound('step');
                        onOpenModule(mod.id, mod.lessons[0]?.id, 1);
                      }}
                      className="surface-tactile atlas-card text-left rounded-2xl p-5 flex flex-col justify-between gap-4 group"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
                          <span className="inline-flex flex-wrap items-center gap-1.5">
                            <span>
                              {t.routeStageOf} {mod.stageNumber} · {mod.area}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                                mod.track === 'core'
                                  ? 'bg-[#E0F2FE]/80 dark:bg-[#0EA5E9]/15 text-[#0369A1] dark:text-[#7DD3FC] border-[#BAE6FD] dark:border-[#0EA5E9]/30'
                                  : 'bg-[#F3E8FF]/80 dark:bg-[#A855F7]/15 text-[#7E22CE] dark:text-[#D8B4FE] border-[#E9D5FF] dark:border-[#A855F7]/30'
                              }`}
                            >
                              {mod.track === 'core' ? 'Troncal' : 'Especialidad'}
                            </span>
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

                        <h3 className="mt-2.5 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0369A1] dark:group-hover:text-[#38BDF8] transition-colors">
                          {mod.stageNumber}.{mod.orderInStage} {getModuleTitle(mod.id, mod.title)}
                        </h3>

                        <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#C5CEEA] line-clamp-2">
                          {mod.shortDescription}
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-[#D6E4F5] dark:border-[#233252] flex items-center justify-between gap-2 text-xs font-semibold text-[#475569] dark:text-[#C5CEEA]">
                        <span className="leading-snug">{mod.tags.slice(0, 2).join(' · ')}</span>
                        <span className="font-mono font-bold text-[#0F172A] dark:text-[#E2E8F0] tabular-nums shrink-0">
                          {modHours} h · {modWeeks}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sub-view B: 14 Language-Specific Interactive Courses */}
          {exploreScope === 'lenguajes' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredLanguages.map((lang) => {
                const done = completedSkillIds.has(`language:${lang.id}`);
                return (
                  <motion.button
                    key={lang.id}
                    type="button"
                    whileHover={{ y: -3 }}
                    onClick={() => {
                      playSound('step');
                      setActiveSkillCourse({ kind: 'language', item: lang });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="surface-tactile atlas-card text-left rounded-2xl p-5 flex flex-col justify-between gap-4 group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
                        <span className="inline-flex items-center gap-1.5">
                          <Code2 className="w-3.5 h-3.5" />
                          {lang.category}
                        </span>
                        {done ? (
                          <span className="inline-flex items-center gap-1 text-[#047857] dark:text-[#6EE7B7]">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Completado
                          </span>
                        ) : (
                          <span className="font-mono">Curva {lang.curve}</span>
                        )}
                      </div>
                      <h3 className="mt-2.5 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors">
                        Aprende {lang.name}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1] line-clamp-2">
                        {lang.bestFor}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-[#D6E4F5] dark:border-[#233252] flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="text-[#475569] dark:text-[#94A3B8] truncate">
                        {lang.ecosystem.slice(0, 3).join(' · ')}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#0284C7] dark:text-[#38BDF8] shrink-0">
                        Entrar <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}

          {/* Sub-view C: 103 Production Tool & Framework Interactive Courses */}
          {exploreScope === 'herramientas' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setSelectedTechCategory('all');
                  }}
                  className={`btn-tactile-soft px-3.5 py-1.5 rounded-full text-xs font-bold border ${
                    selectedTechCategory === 'all'
                      ? 'atlas-pastel-active'
                      : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4]'
                  }`}
                >
                  Todas ({PRODUCTION_TECH_GUIDES.length})
                </button>
                {TECH_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setSelectedTechCategory(cat.id);
                    }}
                    className={`btn-tactile-soft px-3.5 py-1.5 rounded-full text-xs font-bold border ${
                      selectedTechCategory === cat.id
                        ? 'atlas-pastel-active'
                        : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4]'
                    }`}
                  >
                    {cat.shortLabel}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredTechGuides.map((guide) => {
                  const done = completedSkillIds.has(`tech:${guide.id}`);
                  const catLabel = TECH_CATEGORY_MAP[guide.categoryId]?.shortLabel ?? 'Producción';
                  return (
                    <motion.button
                      key={guide.id}
                      type="button"
                      whileHover={{ y: -3 }}
                      onClick={() => {
                        playSound('step');
                        setActiveSkillCourse({ kind: 'tech', item: guide });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="surface-tactile atlas-card text-left rounded-2xl p-5 flex flex-col justify-between gap-4 group"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0D9488] dark:text-[#2DD4BF]">
                          <span className="inline-flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5" />
                            {catLabel}
                          </span>
                          {done ? (
                            <span className="inline-flex items-center gap-1 text-[#047857] dark:text-[#6EE7B7]">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Completado
                            </span>
                          ) : (
                            <span className="font-mono text-[#0284C7] dark:text-[#38BDF8]">4 pasos</span>
                          )}
                        </div>
                        <h3 className="mt-2 text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors">
                          {guide.name}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1] line-clamp-2">
                          {guide.subtitle}
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-[#D6E4F5] dark:border-[#233252] flex items-center justify-between gap-2 text-xs font-bold">
                        <span className="text-[#475569] dark:text-[#94A3B8] truncate">
                          Criterio · Flujo · Código · PC
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#0284C7] dark:text-[#38BDF8] shrink-0">
                          Aprender <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
