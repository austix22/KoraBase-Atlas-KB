import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Layers,
  Lightbulb,
  ShieldCheck,
  Terminal,
} from '../lib/icons';
import { CourseBlueprint, CurriculumModule } from '../types/atlas';
import { SoundKind } from '../lib/sound';

interface CourseSyllabusPanelProps {
  module: CurriculumModule;
  blueprint: CourseBlueprint;
  onJumpToLessons: () => void;
  playSound: (kind: SoundKind) => void;
}

const RUBRIC_STORAGE_PREFIX = 'korabase_project_rubric_v1_';

export const CourseSyllabusPanel: React.FC<CourseSyllabusPanelProps> = ({
  module,
  blueprint,
  onJumpToLessons,
  playSound,
}) => {
  const storageKey = `${RUBRIC_STORAGE_PREFIX}${module.id}`;

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const [expandedProjectId, setExpandedProjectId] = useState<string>(
    blueprint.practiceProjects[0]?.id ?? ''
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setCheckedItems(raw ? (JSON.parse(raw) as Record<string, boolean>) : {});
    } catch {
      setCheckedItems({});
    }
    setExpandedProjectId(blueprint.practiceProjects[0]?.id ?? '');
  }, [storageKey, blueprint]);

  const toggleCheck = (key: string) => {
    playSound('click');
    setCheckedItems((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const totalHours = Math.max(1, blueprint.estimatedHours);
  const theoryPct = Math.round((blueprint.hoursBreakdown.theory / totalHours) * 100);
  const guidedPct = Math.round((blueprint.hoursBreakdown.guidedPractice / totalHours) * 100);
  const projectsPct = Math.max(0, 100 - theoryPct - guidedPct);

  return (
    <div className="space-y-6">
      {/* Course Scope & Time Breakdown */}
      <section className="surface-tactile atlas-card rounded-2xl p-6 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-[#D6E4F5] dark:border-[#233252]">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
              <Clock className="w-4 h-4" />
              Programa completo del curso · Etapa {module.stageNumber}.{module.orderInStage}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              {module.title}
            </h2>
            <p className="text-[15px] leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
              {blueprint.deepEngineeringContext.whyItMatters}
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0D1528] px-4 py-3 text-center min-w-[110px]">
              <div className="font-mono text-2xl font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                {blueprint.estimatedHours} h
              </div>
              <div className="text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                Dominio real
              </div>
            </div>
            <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0D1528] px-4 py-3 text-center min-w-[120px]">
              <div className="font-mono text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                {blueprint.recommendedWeeks}
              </div>
              <div className="text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                Ritmo sugerido
              </div>
            </div>
          </div>
        </div>

        {/* Hours distribution bar */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#334155] dark:text-[#CBD5E1]">
            <span>Distribución recomendada del esfuerzo ({blueprint.estimatedHours} horas)</span>
            <div className="flex flex-wrap items-center gap-4 font-mono">
              <span className="text-[#0284C7] dark:text-[#38BDF8]">
                Teoría: {blueprint.hoursBreakdown.theory} h ({theoryPct}%)
              </span>
              <span className="text-[#2563EB] dark:text-[#60A5FA]">
                Práctica guiada: {blueprint.hoursBreakdown.guidedPractice} h ({guidedPct}%)
              </span>
              <span className="text-[#0D9488] dark:text-[#5EEAD4]">
                Proyectos y labs: {blueprint.hoursBreakdown.projectsAndLabs} h ({projectsPct}%)
              </span>
            </div>
          </div>
          <div className="h-3 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden flex">
            <div
              style={{ width: `${theoryPct}%` }}
              className="h-full bg-[#38BDF8]"
              title="Teoría y lectura profunda"
            />
            <div
              style={{ width: `${guidedPct}%` }}
              className="h-full bg-[#2563EB]"
              title="Práctica guiada y ejercicios"
            />
            <div
              style={{ width: `${projectsPct}%` }}
              className="h-full bg-[#0D9488]"
              title="Proyectos independientes y laboratorios"
            />
          </div>
        </div>

        {/* Prerequisites & Learning Outcomes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-[#DCE7F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0D1528] p-5 space-y-2.5">
            <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              Prerrequisitos sugeridos
            </h3>
            <ul className="space-y-2">
              {blueprint.prerequisites.map((pre) => (
                <li
                  key={pre}
                  className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1] flex items-start gap-2"
                >
                  <span className="text-[#0284C7] dark:text-[#38BDF8] font-bold">•</span>
                  <span>{pre}</span>
                </li>
              ))}
            </ul>
            <div className="pt-3 border-t border-[#DCE7F5] dark:border-[#233252]">
              <div className="text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" />
                Estándar profesional
              </div>
              <p className="mt-1 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                {blueprint.deepEngineeringContext.industryStandard}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCE7F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0D1528] p-5 space-y-2.5">
            <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#0D9488] dark:text-[#5EEAD4]" />
              Competencias que dominarás al terminar
            </h3>
            <ul className="space-y-2">
              {blueprint.learningOutcomes.map((out) => (
                <li
                  key={out}
                  className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1] flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488] dark:text-[#5EEAD4] shrink-0 mt-1" />
                  <span>{out}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Common Engineering Pitfalls */}
        <div className="rounded-2xl border border-[#F5D0A9] dark:border-[#4A3520] bg-[#FFFBF5] dark:bg-[#1E1810] p-5 space-y-2.5">
          <h3 className="text-sm font-extrabold text-[#9A3412] dark:text-[#FDBA74] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" />
            Errores clásicos que evitarás en este curso
          </h3>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            {blueprint.deepEngineeringContext.commonPitfalls.map((pitfall) => (
              <li
                key={pitfall}
                className="rounded-xl border border-[#F3DFC1] dark:border-[#3D2E1D] bg-white/80 dark:bg-[#14110D] p-3.5 text-sm leading-relaxed text-[#334155] dark:text-[#E2E8F0]"
              >
                {pitfall}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Week-by-Week Study Guide */}
      <section className="surface-tactile atlas-card rounded-2xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              Guía semanal paso a paso
            </h3>
            <p className="mt-1 text-sm text-[#475569] dark:text-[#CBD5E1]">
              Sigue este ritmo semana a semana combinando las {module.lessons.length} lecciones interactivas con práctica en tu editor.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound('step');
              onJumpToLessons();
            }}
            className="btn-tactile-primary px-4 py-2.5 rounded-xl text-sm font-extrabold self-start sm:self-auto whitespace-nowrap"
          >
            Ir a las lecciones
          </button>
        </div>

        <div className="space-y-4">
          {blueprint.weeklyPlan.map((unit) => (
            <div
              key={unit.weekLabel}
              className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0D1528] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                    {unit.weekLabel}
                  </span>
                  <h4 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {unit.focusTitle}
                  </h4>
                </div>
                <span className="font-mono text-xs font-bold text-[#475569] dark:text-[#CBD5E1] tabular-nums">
                  Meta: {unit.hoursTarget} horas
                </span>
              </div>

              <ul className="space-y-1.5">
                {unit.objectives.map((obj) => (
                  <li
                    key={obj}
                    className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1] flex items-start gap-2"
                  >
                    <span className="text-[#0284C7] dark:text-[#38BDF8] font-bold">→</span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2.5 border-t border-[#DCE7F5] dark:border-[#233252] text-sm">
                <span className="font-extrabold text-[#0D9488] dark:text-[#5EEAD4]">
                  Entregable de la semana:{' '}
                </span>
                <span className="text-[#334155] dark:text-[#CBD5E1]">
                  {unit.practiceDeliverable}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Multi-Hour Original Practice Projects & Problem Sets */}
      <section className="surface-tactile atlas-card rounded-2xl p-6 sm:p-7 space-y-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
            <Terminal className="w-4 h-4" />
            Práctica deliberada sin pistas · Rúbrica interactiva
          </div>
          <h3 className="mt-1 text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            Problemas y proyectos prácticos del curso ({blueprint.practiceProjects.length})
          </h3>
          <p className="mt-1 text-sm text-[#475569] dark:text-[#CBD5E1]">
            Resuelve estos proyectos en tu propio editor o terminal. Marca cada criterio de la rúbrica conforme lo compruebes con pruebas reales.
          </p>
        </div>

        <div className="space-y-4">
          {blueprint.practiceProjects.map((proj, idx) => {
            const isOpen = expandedProjectId === proj.id;
            const checkedCount = proj.evaluationRubric.filter(
              (_, rIdx) => checkedItems[`${proj.id}-r-${rIdx}`]
            ).length;
            const totalRubric = proj.evaluationRubric.length;

            return (
              <div
                key={proj.id}
                className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0D1528] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setExpandedProjectId(isOpen ? '' : proj.id);
                  }}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 hover:bg-white/70 dark:hover:bg-[#13203A]/70 transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold tabular-nums">
                      <span className="text-[#0284C7] dark:text-[#38BDF8]">
                        Proyecto {idx + 1} · {proj.level}
                      </span>
                      <span aria-hidden="true" className="text-[#94A3B8]">·</span>
                      <span className="text-[#475569] dark:text-[#94A3B8]">
                        ~{proj.estimatedHours}
                      </span>
                      <span aria-hidden="true" className="text-[#94A3B8]">·</span>
                      <span className="text-[#0D9488] dark:text-[#5EEAD4]">
                        {checkedCount}/{totalRubric} criterios
                      </span>
                    </div>
                    <h4 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {proj.title}
                    </h4>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-[#475569] dark:text-[#94A3B8] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-2 border-t border-[#DCE7F5] dark:border-[#233252] space-y-4">
                    <p className="text-sm sm:text-[15px] leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                      {proj.scenario}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-xl border border-[#DCE7F5] dark:border-[#233252] bg-white dark:bg-[#111A2E] p-4 space-y-2">
                        <div className="text-xs font-extrabold uppercase tracking-wide text-[#0284C7] dark:text-[#38BDF8]">
                          Requisitos técnicos
                        </div>
                        <ul className="space-y-1.5">
                          {proj.requirements.map((req) => (
                            <li
                              key={req}
                              className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1] flex items-start gap-2"
                            >
                              <span className="text-[#0284C7] dark:text-[#38BDF8] font-bold">•</span>
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-[#F3DFC1] dark:border-[#3D2E1D] bg-[#FFFBF5] dark:bg-[#18140F] p-4 space-y-2">
                        <div className="text-xs font-extrabold uppercase tracking-wide text-[#C2410C] dark:text-[#FDBA74]">
                          Casos borde obligatorios
                        </div>
                        <ul className="space-y-1.5">
                          {proj.edgeCases.map((edge) => (
                            <li
                              key={edge}
                              className="text-sm leading-relaxed text-[#334155] dark:text-[#E2E8F0] flex items-start gap-2"
                            >
                              <span className="text-[#EA580C] dark:text-[#FB923C] font-bold">!</span>
                              <span>{edge}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Interactive Evaluation Rubric */}
                    <div className="rounded-xl border border-[#DCE7F5] dark:border-[#233252] bg-white dark:bg-[#111A2E] p-4 space-y-2.5">
                      <div className="text-xs font-extrabold uppercase tracking-wide text-[#0D9488] dark:text-[#5EEAD4]">
                        Rúbrica de autoevaluación (marca al verificar)
                      </div>
                      <div className="space-y-2">
                        {proj.evaluationRubric.map((criterion, rIdx) => {
                          const key = `${proj.id}-r-${rIdx}`;
                          const checked = Boolean(checkedItems[key]);
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => toggleCheck(key)}
                              className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm flex items-start gap-2.5 transition-colors ${
                                checked
                                  ? 'border-[#14B8A6] bg-[#F0FDFA] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#CCFBF1]'
                                  : 'border-[#DCE7F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0D1528] text-[#334155] dark:text-[#CBD5E1]'
                              }`}
                            >
                              <CheckCircle2
                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                  checked
                                    ? 'text-[#0D9488] dark:text-[#5EEAD4]'
                                    : 'text-[#94A3B8] dark:text-[#475569]'
                                }`}
                              />
                              <span className={checked ? 'line-through opacity-85' : ''}>
                                {criterion}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Verified Open-License Bibliography for this Course */}
      <section className="surface-tactile atlas-card rounded-2xl p-6 sm:p-7 space-y-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0D9488] dark:text-[#5EEAD4]">
            <ShieldCheck className="w-4 h-4" />
            Referencias abiertas con atribución
          </div>
          <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
            Cursos públicos, libros libres y documentación oficial recomendados
          </h3>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
            Todo el material dentro de KoraBase Atlas es 100% original. Estos recursos externos son públicos y de licencia abierta para profundizar todavía más:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {blueprint.openReferences.map((ref) => (
            <a
              key={ref.title}
              href={ref.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0D1528] p-4 hover:bg-white dark:hover:bg-[#15223D] transition-colors flex flex-col justify-between gap-2.5 group"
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
              <div className="pt-2 border-t border-[#DCE7F5] dark:border-[#233252] text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                {ref.author} {ref.license ? `· ${ref.license}` : ''}
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
