import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  Layers,
  Lightbulb,
  ShieldCheck,
} from '../lib/icons';
import {
  ALL_MODULES,
  findModuleById,
  getModuleCompletion,
} from '../data/curriculum';
import {
  getModuleEstimatedHours,
  getTotalCurriculumHours,
  getTotalPracticeProjectsCount,
} from '../data/courseBlueprints';
import {
  GLOBAL_OPEN_LIBRARY,
  STUDY_METHODOLOGY_PILLARS,
  STUDY_PLAN_PRESETS,
} from '../data/studyPlans';
import { SoundKind } from '../lib/sound';

interface StudyPlansViewProps {
  completedLessonIds: Set<string>;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  playSound: (kind: SoundKind) => void;
}

const PLAN_STORAGE_KEY = 'korabase_selected_study_plan_v1';
const HOURS_STORAGE_KEY = 'korabase_custom_weekly_hours_v1';

export const StudyPlansView: React.FC<StudyPlansViewProps> = ({
  completedLessonIds,
  onOpenModule,
  playSound,
}) => {
  const [selectedPlanId, setSelectedPlanId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(PLAN_STORAGE_KEY);
      if (saved && STUDY_PLAN_PRESETS.some((p) => p.id === saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return STUDY_PLAN_PRESETS[0].id;
  });

  const activePlan = useMemo(
    () =>
      STUDY_PLAN_PRESETS.find((p) => p.id === selectedPlanId) ??
      STUDY_PLAN_PRESETS[0],
    [selectedPlanId]
  );

  const [weeklyHours, setWeeklyHours] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(HOURS_STORAGE_KEY));
      if (Number.isFinite(saved) && saved >= 4 && saved <= 35) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return activePlan.hoursPerWeek;
  });

  useEffect(() => {
    try {
      localStorage.setItem(PLAN_STORAGE_KEY, selectedPlanId);
    } catch {
      // ignore storage errors
    }
  }, [selectedPlanId]);

  useEffect(() => {
    try {
      localStorage.setItem(HOURS_STORAGE_KEY, String(weeklyHours));
    } catch {
      // ignore storage errors
    }
  }, [weeklyHours]);

  const handleSelectPlan = (planId: string, defaultHours: number) => {
    playSound('toggle');
    setSelectedPlanId(planId);
    setWeeklyHours(defaultHours);
  };

  const planMetrics = useMemo(() => {
    const uniqueModuleIds = Array.from(
      new Set(activePlan.phases.flatMap((phase) => phase.moduleIds))
    );
    const totalHours = uniqueModuleIds.reduce(
      (sum, id) => sum + getModuleEstimatedHours(id),
      0
    );
    const totalWeeks = Math.max(1, Math.ceil(totalHours / Math.max(1, weeklyHours)));
    const approxMonths = Math.max(1, Math.round((totalWeeks / 4.3) * 10) / 10);

    let lessonsTotal = 0;
    let lessonsDone = 0;
    uniqueModuleIds.forEach((id) => {
      const mod = findModuleById(id);
      if (!mod) return;
      const comp = getModuleCompletion(mod, completedLessonIds);
      lessonsTotal += comp.total;
      lessonsDone += comp.completed;
    });

    return {
      moduleCount: uniqueModuleIds.length,
      totalHours,
      totalWeeks,
      approxMonths,
      lessonsTotal,
      lessonsDone,
      progressPct: Math.round((lessonsDone / Math.max(1, lessonsTotal)) * 100),
    };
  }, [activePlan, weeklyHours, completedLessonIds]);

  const academyTotalHours = useMemo(() => getTotalCurriculumHours(), []);
  const academyTotalProjects = useMemo(() => getTotalPracticeProjectsCount(), []);

  return (
    <div className="space-y-8">
      {/* Overview banner */}
      <section className="surface-tactile atlas-card rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
              <Compass className="w-4 h-4" />
              Formación extensa y real · 100% original
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              Planes de estudio preestablecidos y guías de ingeniería
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
              Aprender ingeniería de software de verdad no toma 30 minutos por tema: requiere lectura profunda,
              cientos de horas de práctica deliberada, proyectos completos y repaso espaciado. Elige un plan
              preestablecido según tu ritmo semanal y sigue las fases paso a paso.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0D1528] px-4 py-3 text-center">
              <div className="font-mono text-xl sm:text-2xl font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                {academyTotalHours} h
              </div>
              <div className="mt-0.5 text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                Formación total
              </div>
            </div>
            <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0D1528] px-4 py-3 text-center">
              <div className="font-mono text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                {ALL_MODULES.length}
              </div>
              <div className="mt-0.5 text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                Cursos reales
              </div>
            </div>
            <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0D1528] px-4 py-3 text-center">
              <div className="font-mono text-xl sm:text-2xl font-extrabold text-[#0D9488] dark:text-[#5EEAD4] tabular-nums">
                {academyTotalProjects}
              </div>
              <div className="mt-0.5 text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                Proyectos guía
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Preset Study Plans Selector */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              1. Elige tu plan de estudio preestablecido
            </h3>
            <p className="mt-1 text-sm text-[#475569] dark:text-[#CBD5E1]">
              Cada plan ordena los módulos de KoraBase Atlas en fases progresivas con entregables concretos.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STUDY_PLAN_PRESETS.map((plan) => {
            const selected = plan.id === activePlan.id;
            const planHours = Array.from(
              new Set(plan.phases.flatMap((ph) => ph.moduleIds))
            ).reduce((sum, id) => sum + getModuleEstimatedHours(id), 0);
            const planWeeks = Math.ceil(planHours / plan.hoursPerWeek);

            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => handleSelectPlan(plan.id, plan.hoursPerWeek)}
                className={`btn-tactile-soft text-left rounded-2xl border p-5 flex flex-col justify-between gap-3 ${
                  selected
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#111A2E] text-[#0F172A] dark:text-[#F8FAFC]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                    <span className="text-[#0284C7] dark:text-[#38BDF8]">
                      {plan.badge}
                    </span>
                    <span className="font-mono tabular-nums text-[#475569] dark:text-[#CBD5E1]">
                      {planHours} h · ~{planWeeks} sem
                    </span>
                  </div>
                  <h4 className="mt-2.5 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {plan.title}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                    {plan.subtitle}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#D6E4F5]/70 dark:border-[#233252] text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]">
                  Ideal para: <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">{plan.idealFor}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Plan Interactive Schedule & Phase Breakdown */}
      <section className="surface-tactile atlas-card rounded-2xl p-6 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-5 border-b border-[#D6E4F5] dark:border-[#233252]">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
              Plan activo seleccionado
            </div>
            <h3 className="text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              {activePlan.title}
            </h3>
            <p className="text-sm text-[#334155] dark:text-[#CBD5E1]">
              <strong>Ritmo recomendado:</strong> {activePlan.weeklyRhythm}
            </p>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
              <strong>Estructura por sesión:</strong> {activePlan.dailySessionStructure}
            </p>
          </div>

          {/* Interactive weekly hours slider */}
          <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0D1528] p-4 min-w-[260px] sm:min-w-[300px] space-y-3 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="weekly-hours-slider"
                className="text-xs font-extrabold text-[#334155] dark:text-[#CBD5E1] flex items-center gap-1.5"
              >
                <Clock className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                Tu dedicación semanal
              </label>
              <span className="font-mono text-base font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                {weeklyHours} h / sem
              </span>
            </div>
            <input
              id="weekly-hours-slider"
              type="range"
              min={4}
              max={35}
              step={1}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              className="w-full accent-[#0EA5E9] cursor-pointer"
            />
            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="rounded-xl bg-white dark:bg-[#111A2E] border border-[#DCE7F5] dark:border-[#233252] py-2 px-1.5">
                <div className="font-mono text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                  {planMetrics.totalHours} h
                </div>
                <div className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                  Totales
                </div>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#111A2E] border border-[#DCE7F5] dark:border-[#233252] py-2 px-1.5">
                <div className="font-mono text-sm font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                  {planMetrics.totalWeeks} sem
                </div>
                <div className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                  Duración
                </div>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#111A2E] border border-[#DCE7F5] dark:border-[#233252] py-2 px-1.5">
                <div className="font-mono text-sm font-extrabold text-[#0D9488] dark:text-[#5EEAD4] tabular-nums">
                  ~{planMetrics.approxMonths} m
                </div>
                <div className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                  Meses
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Plan Progress Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#DCE7F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0D1528] px-4 py-3">
          <div className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            Tu avance actual en este plan:{' '}
            <span className="font-mono text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
              {planMetrics.lessonsDone}/{planMetrics.lessonsTotal} lecciones ({planMetrics.progressPct}%)
            </span>
          </div>
          <div className="w-full sm:w-48 h-2.5 rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
            <div
              className="h-full atlas-pastel-bar transition-all duration-300"
              style={{ width: `${planMetrics.progressPct}%` }}
            />
          </div>
        </div>

        {/* Phases list */}
        <div className="space-y-5">
          {activePlan.phases.map((phase, idx) => {
            const phaseHours = phase.moduleIds.reduce(
              (sum, id) => sum + getModuleEstimatedHours(id),
              0
            );
            const phaseWeeks = Math.max(1, Math.ceil(phaseHours / Math.max(1, weeklyHours)));

            return (
              <div
                key={phase.title}
                className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0D1528] p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-[#E0F2FE] dark:bg-[#162845] text-[#0284C7] dark:text-[#38BDF8] font-mono text-sm font-extrabold flex items-center justify-center shrink-0">
                      0{idx + 1}
                    </span>
                    <h4 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {phase.title}
                    </h4>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] self-start sm:self-auto tabular-nums">
                    {phaseHours} h · ~{phaseWeeks} semanas
                  </span>
                </div>

                {/* Clickable modules in phase */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {phase.moduleIds.map((modId) => {
                    const mod = findModuleById(modId);
                    if (!mod) return null;
                    const comp = getModuleCompletion(mod, completedLessonIds);
                    const done = comp.completed >= comp.total && comp.total > 0;
                    const modHours = getModuleEstimatedHours(modId);

                    return (
                      <button
                        key={modId}
                        type="button"
                        onClick={() => {
                          playSound('step');
                          onOpenModule(mod.id, mod.lessons[0]?.id, 1);
                        }}
                        className="btn-tactile-soft text-left rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E] px-4 py-3 flex items-center justify-between gap-3 group"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-mono font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                            {mod.stageNumber}.{mod.orderInStage} · {modHours} h
                          </div>
                          <div className="mt-0.5 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8]">
                            {mod.title}
                          </div>
                          <div className="mt-0.5 text-xs text-[#475569] dark:text-[#94A3B8] tabular-nums">
                            {comp.completed}/{comp.total} lecciones
                          </div>
                        </div>
                        {done ? (
                          <CheckCircle2 className="w-5 h-5 text-[#0D9488] dark:text-[#5EEAD4] shrink-0" />
                        ) : (
                          <ArrowRight className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Deliverable & Focus tip */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl border border-[#DCE7F5] dark:border-[#233252] bg-white dark:bg-[#111A2E] px-4 py-3 text-sm">
                    <div className="text-xs font-extrabold text-[#0D9488] dark:text-[#5EEAD4] flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      Entregable de la fase
                    </div>
                    <p className="mt-1 text-sm text-[#334155] dark:text-[#CBD5E1]">
                      {phase.milestoneDeliverable}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#DCE7F5] dark:border-[#233252] bg-white dark:bg-[#111A2E] px-4 py-3 text-sm">
                    <div className="text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5" />
                      Consejo clave de estudio
                    </div>
                    <p className="mt-1 text-sm text-[#334155] dark:text-[#CBD5E1]">
                      {phase.focusTip}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Engineering Study Guide (Methodology) */}
      <section className="space-y-4">
        <div>
          <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            2. Guía de estudio para aprender de verdad (sin quedarte en tutoriales)
          </h3>
          <p className="mt-1 text-sm text-[#475569] dark:text-[#CBD5E1]">
            Método práctico diseñado para cursos largos de ingeniería donde el objetivo es resolver problemas reales por tu cuenta.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STUDY_METHODOLOGY_PILLARS.map((pillar) => (
            <article
              key={pillar.number}
              className="surface-tactile atlas-card rounded-2xl p-5 sm:p-6 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="font-mono font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                  Guía {pillar.number}
                </span>
                {pillar.ratio && (
                  <span className="font-mono text-[#475569] dark:text-[#94A3B8]">
                    {pillar.ratio}
                  </span>
                )}
              </div>
              <h4 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                {pillar.title}
              </h4>
              <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                {pillar.summary}
              </p>
              <ul className="space-y-2 pt-1">
                {pillar.actions.map((action) => (
                  <li
                    key={action}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0 mt-1" />
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Global Open-License Reference Library */}
      <section className="surface-tactile atlas-card rounded-2xl p-6 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#D6E4F5] dark:border-[#233252]">
          <div className="max-w-3xl space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0D9488] dark:text-[#5EEAD4]">
              <ShieldCheck className="w-4 h-4" />
              Licencias públicas abiertas · Cero copias con copyright
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              3. Biblioteca abierta de referencia global
            </h3>
            <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
              Todas las explicaciones, ejercicios y proyectos de <strong>KoraBase Atlas</strong> están escritos de forma
              100% original. Cuando quieras complementar con libros completos, clases universitarias o documentación oficial,
              aquí tienes únicamente fuentes públicas con licencias abiertas verificadas (Creative Commons, MIT, Apache 2.0 y
              Dominio Público) con su atribución correspondiente.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {GLOBAL_OPEN_LIBRARY.map((group) => (
            <div key={group.category} className="space-y-3">
              <div>
                <h4 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                  {group.category}
                </h4>
                <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
                  {group.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.resources.map((ref) => (
                  <a
                    key={ref.title}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0D1528] p-4 hover:bg-white dark:hover:bg-[#15223D] transition-colors flex flex-col justify-between gap-3 group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-extrabold leading-snug text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8]">
                          {ref.title}
                        </span>
                        <ExternalLink className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] shrink-0 mt-0.5" />
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                        {ref.note}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[#DCE7F5] dark:border-[#233252] flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                      <span>{ref.author}</span>
                      {ref.license && (
                        <span className="font-mono font-bold text-[#0284C7] dark:text-[#38BDF8]">
                          {ref.license}
                        </span>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
