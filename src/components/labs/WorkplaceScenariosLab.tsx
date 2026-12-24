import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Hash,
  HeartPulse,
  Info,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Send,
  Users,
} from 'lucide-react';
import { LabCommonProps } from './labTypes';
import {
  MetricDeltas,
  WORKPLACE_SCENARIOS,
  WORKPLACE_SIM_NOTICE,
  WORKPLACE_SIM_STORAGE_KEY,
  WorkplaceResponseTone,
  WorkplaceScenario,
  WorkplaceScenarioOption,
} from '../../data/workplaceScenarios';

interface StoredWorkplaceSimState {
  selections: Record<string, string>; // scenarioId -> optionId
  currentIndex: number;
  showSummary: boolean;
  updatedAt: string;
}

const BASE_SCORE = 50;

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function loadStoredState(): StoredWorkplaceSimState {
  try {
    const raw = localStorage.getItem(WORKPLACE_SIM_STORAGE_KEY);
    if (!raw) {
      return {
        selections: {},
        currentIndex: 0,
        showSummary: false,
        updatedAt: '',
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredWorkplaceSimState>;
    const validSelections: Record<string, string> = {};
    if (parsed.selections && typeof parsed.selections === 'object') {
      for (const scenario of WORKPLACE_SCENARIOS) {
        const pickedId = parsed.selections[scenario.id];
        if (
          typeof pickedId === 'string' &&
          scenario.options.some((opt) => opt.id === pickedId)
        ) {
          validSelections[scenario.id] = pickedId;
        }
      }
    }
    const idx =
      typeof parsed.currentIndex === 'number' &&
      parsed.currentIndex >= 0 &&
      parsed.currentIndex < WORKPLACE_SCENARIOS.length
        ? parsed.currentIndex
        : 0;
    const allDone = Object.keys(validSelections).length === WORKPLACE_SCENARIOS.length;
    return {
      selections: validSelections,
      currentIndex: idx,
      showSummary: Boolean(parsed.showSummary && allDone),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return {
      selections: {},
      currentIndex: 0,
      showSummary: false,
      updatedAt: '',
    };
  }
}

function getToneMeta(tone: WorkplaceResponseTone): {
  label: string;
  badgeClass: string;
} {
  if (tone === 'assertive') {
    return {
      label: 'Respuesta profesional y asertiva',
      badgeClass:
        'bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/30',
    };
  }
  if (tone === 'passive') {
    return {
      label: 'Respuesta pasiva o evasiva',
      badgeClass:
        'bg-[#FEF3C7] dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FCD34D] border-[#FDE68A] dark:border-[#F59E0B]/30',
    };
  }
  return {
    label: 'Respuesta impulsiva o defensiva',
    badgeClass:
      'bg-[#FFF1F2] dark:bg-[#E11D48]/15 text-[#BE123C] dark:text-[#FDA4AF] border-[#FECDD3] dark:border-[#E11D48]/30',
  };
}

function getBarColorClass(value: number): string {
  if (value >= 70) return 'bg-gradient-to-r from-[#0EA5E9] to-[#10B981]';
  if (value >= 45) return 'bg-gradient-to-r from-[#0284C7] to-[#38BDF8]';
  if (value >= 28) return 'bg-gradient-to-r from-[#D97706] to-[#F59E0B]';
  return 'bg-gradient-to-r from-[#E11D48] to-[#F43F5E]';
}

function formatDelta(delta: number): string {
  if (delta > 0) return `+${delta}`;
  return String(delta);
}

function getDeltaPillClass(delta: number): string {
  if (delta > 0) {
    return 'bg-[#ECFDF5] dark:bg-[#10B981]/20 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/35';
  }
  if (delta < 0) {
    return 'bg-[#FFF1F2] dark:bg-[#E11D48]/20 text-[#BE123C] dark:text-[#FDA4AF] border-[#FECDD3] dark:border-[#E11D48]/35';
  }
  return 'bg-[#F1F5F9] dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] border-[#CBD5E1] dark:border-[#334155]';
}

function getMetricSummaryLabel(score: number, kind: 'trust' | 'project' | 'wellbeing'): string {
  if (kind === 'trust') {
    if (score >= 75) return 'Alta seguridad psicológica y comunicación clara con pares y clientes.';
    if (score >= 50) return 'Relación funcional, con oportunidades de evitar respuestas reactivas o evasivas.';
    return 'Fricción acumulada en el equipo; conviene reforzar empatía y feedback enfocado en datos.';
  }
  if (kind === 'project') {
    if (score >= 75) return 'Entregas predecibles, alcance negociado con criterio y riesgos bajo control.';
    if (score >= 50) return 'El proyecto avanza, pero aceptar cambios sin negociar eleva la deuda técnica.';
    return 'Riesgo alto de incidentes o incumplimientos por falta de límites técnicos y alcance claro.';
  }
  if (score >= 75) return 'Ritmo de trabajo sostenible, límites claros y pedidos de ayuda a tiempo.';
  if (score >= 50) return 'Equilibrio moderado; vigila la sobrecarga silenciosa y el exceso de autoexigencia.';
  return 'Alto riesgo de desgaste laboral; prioriza pedir ayuda temprano y negociar horarios realistas.';
}

export const WorkplaceScenariosLab: React.FC<LabCommonProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
}) => {
  const [initialState] = useState<StoredWorkplaceSimState>(() => loadStoredState());
  const [selections, setSelections] = useState<Record<string, string>>(
    initialState.selections
  );
  const [currentIndex, setCurrentIndex] = useState<number>(initialState.currentIndex);
  const [showSummary, setShowSummary] = useState<boolean>(initialState.showSummary);
  const [lastDeltaFlash, setLastDeltaFlash] = useState<MetricDeltas | null>(null);

  // Persist changes to localStorage
  useEffect(() => {
    try {
      const payload: StoredWorkplaceSimState = {
        selections,
        currentIndex,
        showSummary,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(WORKPLACE_SIM_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [selections, currentIndex, showSummary]);

  const currentScenario: WorkplaceScenario =
    WORKPLACE_SCENARIOS[currentIndex] ?? WORKPLACE_SCENARIOS[0];

  const completedCount = Object.keys(selections).length;
  const allCompleted = completedCount === WORKPLACE_SCENARIOS.length;

  const selectedOptionId = selections[currentScenario.id] ?? null;
  const selectedOption: WorkplaceScenarioOption | null = useMemo(() => {
    if (!selectedOptionId) return null;
    return currentScenario.options.find((o) => o.id === selectedOptionId) ?? null;
  }, [currentScenario, selectedOptionId]);

  // Compute cumulative scores from 50/50/50 + all selected scenario deltas
  const scores = useMemo(() => {
    let trust = BASE_SCORE;
    let project = BASE_SCORE;
    let wellbeing = BASE_SCORE;

    for (const scenario of WORKPLACE_SCENARIOS) {
      const pickedId = selections[scenario.id];
      if (!pickedId) continue;
      const opt = scenario.options.find((o) => o.id === pickedId);
      if (!opt) continue;
      trust += opt.deltas.trust;
      project += opt.deltas.project;
      wellbeing += opt.deltas.wellbeing;
    }

    return {
      trust: clampScore(trust),
      project: clampScore(project),
      wellbeing: clampScore(wellbeing),
    };
  }, [selections]);

  // Show current scenario's deltas on the top meters when answered
  const activeDeltas: MetricDeltas | null = showSummary
    ? null
    : selectedOption?.deltas ?? lastDeltaFlash;

  const handleChooseOption = (option: WorkplaceScenarioOption) => {
    setSelections((prev) => ({
      ...prev,
      [currentScenario.id]: option.id,
    }));
    setLastDeltaFlash(option.deltas);
    onMarkTried('laboral');
    if (option.tone === 'assertive') {
      playSound('success');
    } else if (option.tone === 'impulsive') {
      playSound('error');
    } else {
      playSound('step');
    }
  };

  const handleRetryCurrent = () => {
    playSound('click');
    setSelections((prev) => {
      const next = { ...prev };
      delete next[currentScenario.id];
      return next;
    });
    setLastDeltaFlash(null);
  };

  const handleNextScenario = () => {
    playSound('step');
    setLastDeltaFlash(null);
    if (currentIndex < WORKPLACE_SCENARIOS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      return;
    }
    if (allCompleted) {
      setShowSummary(true);
      return;
    }
    const firstPendingIdx = WORKPLACE_SCENARIOS.findIndex((s) => !selections[s.id]);
    if (firstPendingIdx >= 0) {
      setCurrentIndex(firstPendingIdx);
    } else {
      setShowSummary(true);
    }
  };

  const handleSelectScenarioIndex = (index: number) => {
    playSound('click');
    setShowSummary(false);
    setLastDeltaFlash(null);
    setCurrentIndex(index);
  };

  const handleResetAll = () => {
    playSound('toggle');
    setSelections({});
    setCurrentIndex(0);
    setShowSummary(false);
    setLastDeltaFlash(null);
  };

  const meterItems: Array<{
    key: keyof MetricDeltas;
    label: string;
    value: number;
    delta: number | null;
    icon: React.ComponentType<{ className?: string }>;
    iconTint: string;
  }> = [
    {
      key: 'trust',
      label: 'Confianza del equipo',
      value: scores.trust,
      delta: activeDeltas ? activeDeltas.trust : null,
      icon: Users,
      iconTint: 'text-[#0284C7] dark:text-[#38BDF8]',
    },
    {
      key: 'project',
      label: 'Salud del proyecto',
      value: scores.project,
      delta: activeDeltas ? activeDeltas.project : null,
      icon: Activity,
      iconTint: 'text-[#2563EB] dark:text-[#60A5FA]',
    },
    {
      key: 'wellbeing',
      label: 'Bienestar personal',
      value: scores.wellbeing,
      delta: activeDeltas ? activeDeltas.wellbeing : null,
      icon: HeartPulse,
      iconTint: 'text-[#0D9488] dark:text-[#2DD4BF]',
    },
  ];

  const assertiveCount = useMemo(() => {
    return WORKPLACE_SCENARIOS.reduce((acc, sc) => {
      const opt = sc.options.find((o) => o.id === selections[sc.id]);
      return acc + (opt?.tone === 'assertive' ? 1 : 0);
    }, 0);
  }, [selections]);

  return (
    <div className="space-y-5">
      {/* Lab Header & Discreet Educational Notice */}
      <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
              <MessageSquare className="w-4 h-4" />
              <span>Etapa 6 · Simulador 100% offline</span>
            </div>
            <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
              Simulador de Escenarios Laborales
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#334155] dark:text-[#CBD5E1] max-w-3xl">
              Enfrenta 8 conversaciones reales de equipos de software (Code Reviews, clientes, scope creep, bloqueos, horarios, seguridad con IA y entrevistas) y observa el impacto real de cada respuesta.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="px-3 py-1.5 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0F172A] font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
              {completedCount}/{WORKPLACE_SCENARIOS.length} completados
            </span>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleResetAll}
                className="btn-tactile-soft inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#334155] dark:text-[#D5DDF4] hover:text-[#0284C7] dark:hover:text-[#38BDF8]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar
              </button>
            )}
          </div>
        </div>

        {/* Top 3 Animated Status Meters (start at 50/100 each) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
          {meterItems.map((meter) => {
            const Icon = meter.icon;
            return (
              <div
                key={meter.key}
                className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0F172A] p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    <Icon className={`w-4 h-4 shrink-0 ${meter.iconTint}`} />
                    <span>{meter.label}</span>
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <AnimatePresence mode="popLayout">
                      {meter.delta !== null && (
                        <motion.span
                          key={`${currentScenario.id}-${meter.key}-${meter.delta}`}
                          initial={{ opacity: 0, y: -6, scale: 0.85 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.85 }}
                          transition={{ duration: 0.22 }}
                          className={`px-2 py-0.5 rounded-full border font-mono text-[11px] font-extrabold tabular-nums ${getDeltaPillClass(
                            meter.delta
                          )}`}
                        >
                          {formatDelta(meter.delta)}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <span className="font-mono text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                      {meter.value}
                      <span className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        /100
                      </span>
                    </span>
                  </div>
                </div>

                <div
                  role="progressbar"
                  aria-label={meter.label}
                  aria-valuenow={meter.value}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2.5 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden"
                >
                  <motion.div
                    initial={false}
                    animate={{ width: `${meter.value}%` }}
                    transition={{ type: 'spring', stiffness: 150, damping: 24 }}
                    className={`h-full rounded-full ${getBarColorClass(meter.value)}`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Discreet Legal & Educational Notice */}
        <div
          role="note"
          className="rounded-xl border border-[#BAE6FD] dark:border-[#24426D] bg-[#F0F9FF]/80 dark:bg-[#0F1E36]/80 px-3.5 py-2.5 flex items-start gap-2.5 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]"
        >
          <Info className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0 mt-0.5" />
          <span>{WORKPLACE_SIM_NOTICE}</span>
        </div>
      </div>

      {/* Scenario Navigation Strip (8 scenarios + Final Summary tab) */}
      <div className="surface-tactile rounded-2xl p-3 flex flex-wrap items-center gap-2">
        {WORKPLACE_SCENARIOS.map((sc, idx) => {
          const isCurrent = !showSummary && idx === currentIndex;
          const isDone = Boolean(selections[sc.id]);
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSelectScenarioIndex(idx)}
              className={`btn-tactile-soft shrink-0 px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
                isCurrent
                  ? 'atlas-pastel-active'
                  : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] text-[#334155] dark:text-[#D5DDF4]'
              }`}
              title={sc.shortTitle}
            >
              <span className="font-mono font-extrabold">#{sc.number}</span>
              <span className="opacity-75">·</span>
              <span className="font-mono">{sc.moduleCode}</span>
              {isDone && (
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isCurrent
                      ? 'text-[#0C4A6E] dark:text-[#F0F9FF]'
                      : 'text-[#0D9488] dark:text-[#2DD4BF]'
                  }`}
                />
              )}
            </button>
          );
        })}

        {allCompleted && (
          <button
            type="button"
            onClick={() => {
              playSound('click');
              setShowSummary(true);
            }}
            className={`btn-tactile-soft shrink-0 ml-auto px-3.5 py-2 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap ${
              showSummary
                ? 'atlas-pastel-active'
                : 'border-[#A7F3D0] dark:border-[#10B981]/35 bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Resumen final
          </button>
        )}
      </div>

      {/* Main Workspace: Either Active Scenario Chat OR Final Summary */}
      <AnimatePresence mode="wait">
        {showSummary && allCompleted ? (
          <motion.section
            key="workplace-summary"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="surface-tactile rounded-2xl p-5 sm:p-7 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#D6E4F5] dark:border-[#233252]">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0D9488] dark:text-[#2DD4BF]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Registro de práctica completada · 8/8 escenarios</span>
                </div>
                <h3 className="mt-1 text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  Resumen de decisiones y balance final
                </h3>
                <p className="mt-1.5 text-sm text-[#334155] dark:text-[#CBD5E1] max-w-2xl">
                  Elegiste una respuesta profesional y asertiva en{' '}
                  <span className="font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                    {assertiveCount} de {WORKPLACE_SCENARIOS.length}
                  </span>{' '}
                  escenarios. Puedes abrir cualquier caso abajo para explorar otras respuestas y comparar su impacto.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="btn-tactile-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-extrabold"
                >
                  <RotateCcw className="w-4 h-4" />
                  Practicar de nuevo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSound('step');
                    onOpenModule('etapa-6-comunicacion-feedback', undefined, 1);
                  }}
                  className="btn-tactile-soft inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                  Repasar Etapa 6
                </button>
              </div>
            </div>

            {/* Final 3-Meter Diagnostic Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {meterItems.map((meter) => {
                const Icon = meter.icon;
                return (
                  <div
                    key={meter.key}
                    className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0F172A] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                        <Icon className={`w-4 h-4 ${meter.iconTint}`} />
                        {meter.label}
                      </span>
                      <span className="font-mono text-base font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                        {meter.value}/100
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${getBarColorClass(meter.value)}`}
                        style={{ width: `${meter.value}%` }}
                      />
                    </div>
                    <p className="text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                      {getMetricSummaryLabel(meter.value, meter.key)}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Decision-by-Decision Breakdown */}
            <div className="space-y-3">
              <h4 className="text-sm font-extrabold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                Detalle de tus 8 decisiones
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {WORKPLACE_SCENARIOS.map((sc, idx) => {
                  const chosen = sc.options.find((o) => o.id === selections[sc.id]);
                  const toneMeta = chosen ? getToneMeta(chosen.tone) : null;
                  return (
                    <div
                      key={sc.id}
                      className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#141E36] p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                            #{sc.number} · Módulo {sc.moduleCode} · {sc.channel}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSelectScenarioIndex(idx)}
                            className="text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline shrink-0"
                          >
                            Revisar →
                          </button>
                        </div>

                        <div className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                          {sc.shortTitle}
                        </div>

                        {toneMeta && (
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${toneMeta.badgeClass}`}
                          >
                            {toneMeta.label}
                          </span>
                        )}

                        {chosen && (
                          <p className="text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1] line-clamp-2">
                            “{chosen.replyText}”
                          </p>
                        )}
                      </div>

                      {chosen && (
                        <div className="pt-2.5 border-t border-[#E2E8F0] dark:border-[#233252] flex flex-wrap items-center gap-1.5 text-[11px] font-mono font-bold">
                          <span
                            className={`px-2 py-0.5 rounded-full border ${getDeltaPillClass(
                              chosen.deltas.trust
                            )}`}
                          >
                            Confianza {formatDelta(chosen.deltas.trust)}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full border ${getDeltaPillClass(
                              chosen.deltas.project
                            )}`}
                          >
                            Proyecto {formatDelta(chosen.deltas.project)}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full border ${getDeltaPillClass(
                              chosen.deltas.wellbeing
                            )}`}
                          >
                            Bienestar {formatDelta(chosen.deltas.wellbeing)}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.section>
        ) : (
          <motion.section
            key={currentScenario.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="space-y-5"
          >
            {/* Center: Team Chat Workspace Window */}
            <div className="surface-tactile rounded-2xl overflow-hidden">
              {/* Channel Top Header */}
              <div className="px-4 sm:px-6 py-3.5 border-b border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#141E36] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-xl bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 border border-[#BAE6FD] dark:border-[#0EA5E9]/35 text-[#0284C7] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                    <Hash className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm sm:text-[15px] font-extrabold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                        {currentScenario.channel.replace(/^#/, '')}
                      </span>
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-[#0F172A] border border-[#D6E4F5] dark:border-[#263659] text-[#475569] dark:text-[#CBD5E1] shrink-0">
                        Escenario {currentScenario.number}/{WORKPLACE_SCENARIOS.length}
                      </span>
                    </div>
                    <div className="text-xs text-[#475569] dark:text-[#94A3B8] truncate">
                      {currentScenario.channelTopic}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    onOpenModule(currentScenario.moduleId, undefined, 1);
                  }}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#BAE6FD] dark:border-[#24426D] bg-[#E0F2FE]/80 dark:bg-[#0EA5E9]/15 text-xs font-extrabold text-[#0369A1] dark:text-[#7DD3FC] hover:underline shrink-0"
                  title="Abrir este módulo en la Ruta de Etapa 6"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Módulo {currentScenario.moduleCode} · {currentScenario.moduleTitle}
                  </span>
                </button>
              </div>

              {/* Situational Context Strip */}
              <div className="px-4 sm:px-6 py-3 border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FBFF] dark:bg-[#0F172A]/80 text-xs sm:text-[13px] leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                <span className="font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  Contexto:{' '}
                </span>
                {currentScenario.contextNote}
              </div>

              {/* Chat Thread Area */}
              <div className="p-4 sm:p-6 bg-white dark:bg-[#0D1528] space-y-4">
                {/* Incoming Message */}
                <div className="flex items-start gap-3 sm:gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#E0F2FE] dark:bg-[#172B4D] border border-[#BAE6FD] dark:border-[#274775] text-[#0369A1] dark:text-[#7DD3FC] font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                    {currentScenario.senderInitials}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                        {currentScenario.senderName}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#F1F5F9] dark:bg-[#1B2846] border border-[#D6E4F5] dark:border-[#263659] text-[11px] font-bold text-[#334155] dark:text-[#CBD5E1]">
                        {currentScenario.senderRole}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        {currentScenario.timestamp}
                      </span>
                    </div>

                    <div className="rounded-2xl rounded-tl-md border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#141E36] px-4 py-3.5 text-sm sm:text-[15px] leading-relaxed text-[#0F172A] dark:text-[#F1F5F9]">
                      {currentScenario.incomingMessage}
                    </div>
                  </div>
                </div>

                {/* Sent Reply Bubble (appears after user chooses an option) */}
                <AnimatePresence>
                  {selectedOption && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-start justify-end gap-3 sm:gap-3.5 pl-4 sm:pl-12"
                    >
                      <div className="flex-1 min-w-0 space-y-1.5 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1">
                          <span className="font-mono text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                            Enviado ahora
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 border border-[#BAE6FD] dark:border-[#0EA5E9]/35 text-[11px] font-bold text-[#0369A1] dark:text-[#7DD3FC]">
                            Tú · Ingeniería
                          </span>
                        </div>
                        <div className="inline-block text-left rounded-2xl rounded-tr-md border border-[#7DD3FC] dark:border-[#0EA5E9]/45 bg-[#E0F2FE]/70 dark:bg-[#0C2744] px-4 py-3.5 text-sm sm:text-[15px] leading-relaxed text-[#0F172A] dark:text-[#F8FAFC]">
                          {selectedOption.replyText}
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-[#0284C7] text-white font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                        TÚ
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom: 3 Realistic Choices OR Post-Choice Consequence & Analysis */}
            {!selectedOption ? (
              <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      ¿Cómo respondes en {currentScenario.channel}?
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
                      Lee con calma las 3 respuestas posibles y elige la que enviarías al equipo.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] shrink-0">
                    <Send className="w-3.5 h-3.5" />
                    3 respuestas posibles
                  </span>
                </div>

                <div className="space-y-3">
                  {currentScenario.options.map((opt, idx) => {
                    const letter = String.fromCharCode(65 + idx);
                    return (
                      <motion.button
                        key={opt.id}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.995 }}
                        onClick={() => handleChooseOption(opt)}
                        className="w-full text-left rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0F172A] hover:bg-white dark:hover:bg-[#152042] hover:border-[#38BDF8] dark:hover:border-[#38BDF8] p-4 sm:p-4.5 flex items-start gap-3.5 transition-colors group"
                      >
                        <span className="w-7 h-7 rounded-lg border border-[#BAE6FD] dark:border-[#274775] bg-white dark:bg-[#141E36] group-hover:bg-[#E0F2FE] dark:group-hover:bg-[#0EA5E9]/20 font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] flex items-center justify-center shrink-0 mt-0.5">
                          {letter}
                        </span>
                        <span className="flex-1 text-sm sm:text-[15px] leading-relaxed font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                          “{opt.replyText}”
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="space-y-4"
              >
                {/* Impact Summary Strip */}
                <div className="surface-tactile rounded-2xl px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-extrabold ${
                      getToneMeta(selectedOption.tone).badgeClass
                    }`}
                  >
                    {getToneMeta(selectedOption.tone).label}
                  </span>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-extrabold">
                    <span
                      className={`px-2.5 py-1 rounded-full border ${getDeltaPillClass(
                        selectedOption.deltas.trust
                      )}`}
                    >
                      Confianza {formatDelta(selectedOption.deltas.trust)}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full border ${getDeltaPillClass(
                        selectedOption.deltas.project
                      )}`}
                    >
                      Proyecto {formatDelta(selectedOption.deltas.project)}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full border ${getDeltaPillClass(
                        selectedOption.deltas.wellbeing
                      )}`}
                    >
                      Bienestar {formatDelta(selectedOption.deltas.wellbeing)}
                    </span>
                  </div>
                </div>

                {/* Two Analysis Cards: 1 Hour Later + Why It Works/Fails */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Card 1: Qué pasó 1 hora después */}
                  <div className="surface-tactile rounded-2xl p-5 space-y-2.5">
                    <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                      <Clock className="w-4 h-4" />
                      <span>Qué pasó 1 hora después</span>
                    </div>
                    <p className="text-sm sm:text-[15px] leading-relaxed text-[#0F172A] dark:text-[#F1F5F9]">
                      {selectedOption.oneHourLater}
                    </p>
                  </div>

                  {/* Card 2: Por qué funciona o falla + Framework */}
                  <div className="surface-tactile rounded-2xl p-5 space-y-3">
                    <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0D9488] dark:text-[#2DD4BF]">
                      <Lightbulb className="w-4 h-4" />
                      <span>Por qué funciona o falla</span>
                    </div>
                    <p className="text-sm sm:text-[15px] leading-relaxed text-[#0F172A] dark:text-[#F1F5F9]">
                      {selectedOption.whyItWorksOrFails}
                    </p>

                    <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0F172A] p-3 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#0369A1] dark:text-[#7DD3FC]">
                          Marco de respaldo: {selectedOption.frameworkName}
                        </span>
                        {selectedOption.frameworkUrl && (
                          <a
                            href={selectedOption.frameworkUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                          >
                            Fuente oficial
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                        {selectedOption.frameworkNote}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Footer: Retry Other Option + Next Scenario */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleRetryCurrent}
                    className="btn-tactile-soft inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    <RotateCcw className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                    Intentar otra respuesta
                  </button>

                  <button
                    type="button"
                    onClick={handleNextScenario}
                    className="btn-tactile-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold"
                  >
                    {currentIndex === WORKPLACE_SCENARIOS.length - 1
                      ? allCompleted
                        ? 'Ver resumen final'
                        : 'Ir a escenario pendiente'
                      : 'Siguiente escenario'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};
