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
  WorkplaceBranchingScenario,
  WorkplaceEndingKind,
  WorkplaceNodeOption,
} from '../../data/workplaceScenarios';

interface ScenarioHistoryStep {
  nodeId: string;
  turn: 1 | 2 | 3;
  optionId: string;
  tradeoffTag: string;
  replyText: string;
  consequenceNote: string;
  deltas: MetricDeltas;
}

interface ScenarioRunState {
  currentNodeId: string;
  history: ScenarioHistoryStep[];
  endingId: string | null;
}

interface StoredWorkplaceSimState {
  runs: Record<string, ScenarioRunState>;
  currentIndex: number;
  showSummary: boolean;
  updatedAt: string;
}

const BASE_SCORE = 50;

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function hashSeed(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

/** Deterministic shuffle per node so the strongest tradeoff is never always first */
function shuffleNodeOptions(
  scenarioId: string,
  nodeId: string,
  options: WorkplaceNodeOption[]
): WorkplaceNodeOption[] {
  const copy = [...options];
  let seed = hashSeed(`${scenarioId}:${nodeId}`);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function createInitialRun(scenario: WorkplaceBranchingScenario): ScenarioRunState {
  return {
    currentNodeId: scenario.startNodeId,
    history: [],
    endingId: null,
  };
}

function loadStoredState(): StoredWorkplaceSimState {
  const defaultRuns: Record<string, ScenarioRunState> = {};
  for (const sc of WORKPLACE_SCENARIOS) {
    defaultRuns[sc.id] = createInitialRun(sc);
  }

  try {
    const raw = localStorage.getItem(WORKPLACE_SIM_STORAGE_KEY);
    if (!raw) {
      return { runs: defaultRuns, currentIndex: 0, showSummary: false, updatedAt: '' };
    }
    const parsed = JSON.parse(raw) as Partial<StoredWorkplaceSimState>;
    const runs: Record<string, ScenarioRunState> = { ...defaultRuns };
    if (parsed.runs && typeof parsed.runs === 'object') {
      for (const sc of WORKPLACE_SCENARIOS) {
        const saved = parsed.runs[sc.id];
        if (
          saved &&
          typeof saved.currentNodeId === 'string' &&
          Array.isArray(saved.history) &&
          (saved.endingId === null || (typeof saved.endingId === 'string' && sc.endings[saved.endingId]))
        ) {
          if (saved.endingId || sc.nodes[saved.currentNodeId]) {
            runs[sc.id] = saved;
          }
        }
      }
    }
    const idx =
      typeof parsed.currentIndex === 'number' &&
      parsed.currentIndex >= 0 &&
      parsed.currentIndex < WORKPLACE_SCENARIOS.length
        ? parsed.currentIndex
        : 0;
    const allDone = WORKPLACE_SCENARIOS.every((s) => Boolean(runs[s.id]?.endingId));
    return {
      runs,
      currentIndex: idx,
      showSummary: Boolean(parsed.showSummary && allDone),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return { runs: defaultRuns, currentIndex: 0, showSummary: false, updatedAt: '' };
  }
}

function getEndingBadgeMeta(kind: WorkplaceEndingKind): {
  label: string;
  badgeClass: string;
  borderClass: string;
} {
  if (kind === 'solid') {
    return {
      label: 'Resolución sólida',
      badgeClass:
        'bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/30',
      borderClass: 'border-[#A7F3D0] dark:border-[#10B981]/35 bg-[#ECFDF5]/60 dark:bg-[#10B981]/10',
    };
  }
  if (kind === 'debt') {
    return {
      label: 'Resolución con deuda / costo oculto',
      badgeClass:
        'bg-[#FEF3C7] dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FCD34D] border-[#FDE68A] dark:border-[#F59E0B]/30',
      borderClass: 'border-[#FDE68A] dark:border-[#F59E0B]/35 bg-[#FFFBEB]/70 dark:bg-[#F59E0B]/10',
    };
  }
  return {
    label: 'Escalamiento / Crisis',
    badgeClass:
      'bg-[#FFF1F2] dark:bg-[#E11D48]/15 text-[#BE123C] dark:text-[#FDA4AF] border-[#FECDD3] dark:border-[#E11D48]/30',
    borderClass: 'border-[#FECDD3] dark:border-[#E11D48]/35 bg-[#FFF1F2]/70 dark:bg-[#E11D48]/10',
  };
}

function getBarColorClass(value: number): string {
  if (value >= 70) return 'bg-gradient-to-r from-[#0EA5E9] to-[#10B981]';
  if (value >= 45) return 'bg-gradient-to-r from-[#0284C7] to-[#38BDF8]';
  if (value >= 28) return 'bg-gradient-to-r from-[#D97706] to-[#F59E0B]';
  return 'bg-gradient-to-r from-[#E11D48] to-[#F43F5E]';
}

function formatDelta(delta: number): string {
  return delta > 0 ? `+${delta}` : String(delta);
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

export const WorkplaceScenariosLab: React.FC<LabCommonProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
}) => {
  const [initialState] = useState<StoredWorkplaceSimState>(() => loadStoredState());
  const [runs, setRuns] = useState<Record<string, ScenarioRunState>>(initialState.runs);
  const [currentIndex, setCurrentIndex] = useState<number>(initialState.currentIndex);
  const [showSummary, setShowSummary] = useState<boolean>(initialState.showSummary);
  const [lastDeltaFlash, setLastDeltaFlash] = useState<MetricDeltas | null>(null);

  useEffect(() => {
    try {
      const payload: StoredWorkplaceSimState = {
        runs,
        currentIndex,
        showSummary,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(WORKPLACE_SIM_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [runs, currentIndex, showSummary]);

  const currentScenario = WORKPLACE_SCENARIOS[currentIndex] ?? WORKPLACE_SCENARIOS[0];
  const currentRun = runs[currentScenario.id] ?? createInitialRun(currentScenario);
  const activeNode = currentRun.endingId
    ? null
    : currentScenario.nodes[currentRun.currentNodeId] ??
      currentScenario.nodes[currentScenario.startNodeId];
  const activeEnding = currentRun.endingId
    ? currentScenario.endings[currentRun.endingId] ?? null
    : null;

  const shuffledOptions = useMemo(() => {
    if (!activeNode) return [];
    return shuffleNodeOptions(currentScenario.id, activeNode.id, activeNode.options);
  }, [currentScenario.id, activeNode]);

  const completedCount = WORKPLACE_SCENARIOS.filter((s) => Boolean(runs[s.id]?.endingId)).length;
  const allCompleted = completedCount === WORKPLACE_SCENARIOS.length;

  const scores = useMemo(() => {
    let trust = BASE_SCORE;
    let project = BASE_SCORE;
    let wellbeing = BASE_SCORE;

    for (const sc of WORKPLACE_SCENARIOS) {
      const r = runs[sc.id];
      if (!r) continue;
      for (const step of r.history) {
        trust += step.deltas.trust;
        project += step.deltas.project;
        wellbeing += step.deltas.wellbeing;
      }
    }

    return {
      trust: clampScore(trust),
      project: clampScore(project),
      wellbeing: clampScore(wellbeing),
    };
  }, [runs]);

  const handleChooseOption = (option: WorkplaceNodeOption) => {
    if (!activeNode) return;
    const isEnding = Boolean(currentScenario.endings[option.nextNodeId]);

    const nextStep: ScenarioHistoryStep = {
      nodeId: activeNode.id,
      turn: activeNode.turn,
      optionId: option.id,
      tradeoffTag: option.tradeoffTag,
      replyText: option.replyText,
      consequenceNote: option.consequenceNote,
      deltas: option.deltas,
    };

    setRuns((prev) => ({
      ...prev,
      [currentScenario.id]: {
        currentNodeId: isEnding ? activeNode.id : option.nextNodeId,
        history: [...currentRun.history, nextStep],
        endingId: isEnding ? option.nextNodeId : null,
      },
    }));
    setLastDeltaFlash(option.deltas);
    onMarkTried('laboral');

    if (isEnding) {
      const end = currentScenario.endings[option.nextNodeId];
      playSound(end.kind === 'solid' ? 'success' : end.kind === 'crisis' ? 'error' : 'step');
    } else {
      playSound(option.deltas.trust + option.deltas.project >= 0 ? 'step' : 'error');
    }
  };

  const handleReplayCurrent = () => {
    playSound('click');
    setRuns((prev) => ({
      ...prev,
      [currentScenario.id]: createInitialRun(currentScenario),
    }));
    setLastDeltaFlash(null);
  };

  const handleResetAll = () => {
    playSound('click');
    const fresh: Record<string, ScenarioRunState> = {};
    for (const sc of WORKPLACE_SCENARIOS) {
      fresh[sc.id] = createInitialRun(sc);
    }
    setRuns(fresh);
    setCurrentIndex(0);
    setShowSummary(false);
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
    const firstPendingIdx = WORKPLACE_SCENARIOS.findIndex((s) => !runs[s.id]?.endingId);
    if (firstPendingIdx >= 0) setCurrentIndex(firstPendingIdx);
  };

  const endingCounts = useMemo(() => {
    let solid = 0;
    let debt = 0;
    let crisis = 0;
    for (const sc of WORKPLACE_SCENARIOS) {
      const endId = runs[sc.id]?.endingId;
      if (!endId) continue;
      const kind = sc.endings[endId]?.kind;
      if (kind === 'solid') solid += 1;
      else if (kind === 'debt') debt += 1;
      else if (kind === 'crisis') crisis += 1;
    }
    return { solid, debt, crisis };
  }, [runs]);

  return (
    <div className="space-y-6">
      {/* Notice Banner */}
      <div className="rounded-2xl border border-[#BAE6FD] dark:border-[#24426D] bg-[#F0F9FF] dark:bg-[#0F1E36] p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#0284C7] dark:text-[#38BDF8] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
          {WORKPLACE_SIM_NOTICE}
        </p>
      </div>

      {/* Top 3 Real-Time Meters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(
          [
            { key: 'trust' as const, label: 'Confianza del equipo', value: scores.trust, icon: Users },
            { key: 'project' as const, label: 'Salud del proyecto', value: scores.project, icon: Activity },
            { key: 'wellbeing' as const, label: 'Bienestar sostenible', value: scores.wellbeing, icon: HeartPulse },
          ] as const
        ).map((m) => {
          const Icon = m.icon;
          const delta = lastDeltaFlash ? lastDeltaFlash[m.key] : null;
          return (
            <div key={m.key} className="surface-tactile rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#475569] dark:text-[#CBD5E1]">
                  <Icon className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                  {m.label}
                </span>
                <div className="flex items-center gap-1.5">
                  {delta !== null && delta !== 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-extrabold border ${getDeltaPillClass(delta)}`}>
                      {formatDelta(delta)}
                    </span>
                  )}
                  <span className="font-mono text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                    {m.value}/100
                  </span>
                </div>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${getBarColorClass(m.value)}`}
                  style={{ width: `${m.value}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Scenario Switcher Strip */}
      <div className="surface-tactile rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {WORKPLACE_SCENARIOS.map((sc, idx) => {
            const endId = runs[sc.id]?.endingId;
            const active = !showSummary && idx === currentIndex;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  playSound('click');
                  setShowSummary(false);
                  setCurrentIndex(idx);
                  setLastDeltaFlash(null);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all inline-flex items-center gap-1.5 ${
                  active
                    ? 'atlas-pastel-active'
                    : endId
                      ? 'border-[#A7F3D0] dark:border-[#10B981]/35 bg-[#ECFDF5]/60 dark:bg-[#10B981]/10 text-[#047857] dark:text-[#6EE7B7]'
                      : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#CBD5E1]'
                }`}
              >
                {endId && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                <span>
                  {sc.moduleCode} · {sc.shortTitle}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {allCompleted && (
            <button
              type="button"
              onClick={() => {
                playSound('step');
                setShowSummary((v) => !v);
              }}
              className="btn-tactile-soft px-3.5 py-2 rounded-full border border-[#7DD3FC] dark:border-[#38BDF8]/40 bg-[#F0F9FF] dark:bg-[#10233E] text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]"
            >
              {showSummary ? 'Volver a escenarios' : 'Ver resumen global'}
            </button>
          )}
          <button
            type="button"
            onClick={handleResetAll}
            className="btn-tactile-soft inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#475569] dark:text-[#CBD5E1]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar todo
          </button>
        </div>
      </div>

      {/* Global Summary View */}
      {showSummary ? (
        <div className="surface-tactile rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                Evaluación global · {completedCount}/{WORKPLACE_SCENARIOS.length} árboles completados
              </div>
              <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                Mapa de tus decisiones en el simulador laboral
              </h2>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-extrabold">
              <span className="px-3 py-1 rounded-full border bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/30">
                {endingCounts.solid} sólidas
              </span>
              <span className="px-3 py-1 rounded-full border bg-[#FEF3C7] dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FCD34D] border-[#FDE68A] dark:border-[#F59E0B]/30">
                {endingCounts.debt} con deuda
              </span>
              <span className="px-3 py-1 rounded-full border bg-[#FFF1F2] dark:bg-[#E11D48]/15 text-[#BE123C] dark:text-[#FDA4AF] border-[#FECDD3] dark:border-[#E11D48]/30">
                {endingCounts.crisis} crisis
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {WORKPLACE_SCENARIOS.map((sc) => {
              const r = runs[sc.id];
              const end = r?.endingId ? sc.endings[r.endingId] : null;
              if (!end) return null;
              const meta = getEndingBadgeMeta(end.kind);
              return (
                <div key={sc.id} className={`rounded-2xl border p-4 space-y-2 ${meta.borderClass}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {sc.moduleCode} · {sc.shortTitle}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.badgeClass}`}>
                      {meta.label}
                    </span>
                  </div>
                  <p className="text-xs text-[#334155] dark:text-[#CBD5E1]">{end.summary}</p>
                  <div className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                    Camino: {r.history.map((h) => `T${h.turn}: ${h.tradeoffTag}`).join(' → ')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Active Branching Scenario Card */
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentScenario.id}-${currentRun.endingId ?? currentRun.currentNodeId}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="surface-tactile rounded-2xl overflow-hidden"
          >
            {/* Channel Header */}
            <div className="px-5 sm:px-6 py-4 bg-[#F5F9FF] dark:bg-[#0B1325] border-b border-[#D6E4F5] dark:border-[#233252] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                  <Hash className="w-3.5 h-3.5" />
                  <span>{currentScenario.channel.replace(/^#/, '')}</span>
                  <span className="text-[#94A3B8]">·</span>
                  <span>{currentScenario.channelTopic}</span>
                </div>
                <h2 className="mt-0.5 text-lg sm:text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  Escenario {currentScenario.number}: {currentScenario.shortTitle}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-white dark:bg-[#16213B] border border-[#D6E4F5] dark:border-[#263659] text-[#0369A1] dark:text-[#7DD3FC]">
                  {activeEnding ? 'Desenlace final' : `Turno ${activeNode?.turn ?? 1} de 3`}
                </span>
                <button
                  type="button"
                  onClick={handleReplayCurrent}
                  className="btn-tactile-soft inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#475569] dark:text-[#CBD5E1]"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reintentar rama
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {/* Previous Turns Trail */}
              {currentRun.history.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    Decisiones tomadas en este árbol ({currentRun.history.length} turno{currentRun.history.length > 1 ? 's' : ''})
                  </div>
                  <div className="space-y-2">
                    {currentRun.history.map((h) => (
                      <div
                        key={h.nodeId}
                        className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120]/70 p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold text-[#0369A1] dark:text-[#7DD3FC]">
                            Turno {h.turn} · {h.tradeoffTag}
                          </span>
                          <div className="flex items-center gap-1 font-mono text-[11px]">
                            <span className={`px-1.5 py-0.5 rounded border ${getDeltaPillClass(h.deltas.trust)}`}>
                              Conf {formatDelta(h.deltas.trust)}
                            </span>
                            <span className={`px-1.5 py-0.5 rounded border ${getDeltaPillClass(h.deltas.project)}`}>
                              Proy {formatDelta(h.deltas.project)}
                            </span>
                            <span className={`px-1.5 py-0.5 rounded border ${getDeltaPillClass(h.deltas.wellbeing)}`}>
                              Bien {formatDelta(h.deltas.wellbeing)}
                            </span>
                          </div>
                        </div>
                        <p className="text-[#334155] dark:text-[#CBD5E1]">
                          <strong>Consecuencia:</strong> {h.consequenceNote}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Active Decision Turn */}
              {activeNode && !activeEnding && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] p-4 text-xs sm:text-sm text-[#334155] dark:text-[#CBD5E1]">
                    <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Situación actual: </strong>
                    {activeNode.situationUpdate}
                  </div>

                  {/* Incoming Chat Message */}
                  <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E] p-4 sm:p-5 flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 text-[#0369A1] dark:text-[#7DD3FC] font-extrabold text-xs flex items-center justify-center shrink-0">
                      {activeNode.senderInitials}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                          {activeNode.senderName}
                        </span>
                        <span className="text-[#64748B] dark:text-[#94A3B8]">{activeNode.senderRole}</span>
                        <span className="inline-flex items-center gap-1 text-[#64748B] dark:text-[#94A3B8] ml-auto">
                          <Clock className="w-3 h-3" />
                          {activeNode.timestamp}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
                        “{activeNode.incomingMessage}”
                      </p>
                    </div>
                  </div>

                  {/* Realistic Tradeoff Options (Shuffled, No Obvious Labels) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Elige tu respuesta para el Turno {activeNode.turn} (evaluando tradeoffs reales):</span>
                    </div>
                    <div className="space-y-2.5">
                      {shuffledOptions.map((opt, idx) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleChooseOption(opt)}
                          className="w-full text-left rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0F172A] hover:border-[#38BDF8] hover:bg-white dark:hover:bg-[#152042] p-4 transition-all group flex items-start gap-3"
                        >
                          <span className="w-6 h-6 rounded-full bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 text-[#0369A1] dark:text-[#7DD3FC] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="text-sm leading-relaxed text-[#0F172A] dark:text-[#F1F5F9] flex-1">
                            “{opt.replyText}”
                          </span>
                          <Send className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] shrink-0 mt-1" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Ending Card with Path Summary & Rationale */}
              {activeEnding && (
                <div className="space-y-4">
                  {(() => {
                    const meta = getEndingBadgeMeta(activeEnding.kind);
                    return (
                      <div className={`rounded-2xl border p-5 space-y-3 ${meta.borderClass}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${meta.badgeClass}`}>
                            {meta.label}
                          </span>
                          <span className="text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                            Módulo {currentScenario.moduleCode} · {currentScenario.moduleTitle}
                          </span>
                        </div>
                        <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                          {activeEnding.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
                          {activeEnding.summary}
                        </p>
                        <div className="rounded-xl bg-white/80 dark:bg-[#0B1120]/70 border border-[#D6E4F5] dark:border-[#233252] p-3.5 text-xs sm:text-sm space-y-1">
                          <div className="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-1.5">
                            <Lightbulb className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                            Por qué tus decisiones llevaron a este resultado:
                          </div>
                          <p className="text-[#334155] dark:text-[#CBD5E1]">{activeEnding.whyItHappened}</p>
                        </div>
                        <div className="rounded-xl bg-white/70 dark:bg-[#0B1120]/50 border border-[#D6E4F5] dark:border-[#233252] p-3 text-xs flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <strong className="text-[#0369A1] dark:text-[#7DD3FC]">
                              Principio clave ({activeEnding.frameworkName}):{' '}
                            </strong>
                            <span className="text-[#334155] dark:text-[#CBD5E1]">{activeEnding.frameworkNote}</span>
                          </div>
                          {activeEnding.frameworkUrl && (
                            <a
                              href={activeEnding.frameworkUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline shrink-0"
                            >
                              Fuente <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleReplayCurrent}
                        className="btn-tactile-soft inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-extrabold text-[#334155] dark:text-[#CBD5E1]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Probar otro camino
                      </button>
                      {onOpenModule && (
                        <button
                          type="button"
                          onClick={() => {
                            playSound('step');
                            onOpenModule(currentScenario.moduleId);
                          }}
                          className="btn-tactile-soft inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#BAE6FD] dark:border-[#24426D] bg-[#F0F9FF] dark:bg-[#0F1E36] text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          Ir al Módulo {currentScenario.moduleCode}
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleNextScenario}
                      className="btn-tactile-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-extrabold"
                    >
                      {currentIndex < WORKPLACE_SCENARIOS.length - 1
                        ? 'Siguiente escenario'
                        : allCompleted
                          ? 'Ver resumen global'
                          : 'Ir a escenario pendiente'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};
