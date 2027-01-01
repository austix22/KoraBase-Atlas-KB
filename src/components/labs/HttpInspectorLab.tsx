import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Database,
  ExternalLink,
  Globe,
  Lightbulb,
  Maximize2,
  Monitor,
  Play,
  RotateCcw,
  Send,
  ServerCrash,
  ShieldCheck,
} from '../../lib/icons';
import { LabCommonProps } from './labTypes';
import { LiveEqualizerBars, PulseBeaconDot } from '../MotionPrimitives';
import {
  AuthTokenMode,
  HTTP_MISSIONS,
  HTTP_MISSIONS_STORAGE_KEY,
  HTTP_PRESETS,
  HttpExecutionResult,
  HttpFlowNodeId,
  HttpMethod,
  HttpTaskRecord,
  INITIAL_HTTP_TASKS,
  executeSimulatedHttpRequest,
  resolveHttpPresetId,
} from '../../data/httpInspectorEngine';

export interface HttpInspectorLabProps extends Partial<LabCommonProps> {
  embedded?: boolean;
  initialPreset?: string;
  caption?: string;
  onOpenFullSimulator?: () => void;
}

function loadCompletedMissions(): string[] {
  try {
    const raw = window.localStorage.getItem(HTTP_MISSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveCompletedMissions(ids: string[]): void {
  try {
    window.localStorage.setItem(HTTP_MISSIONS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

const METHOD_STYLES: Record<HttpMethod, { active: string; badge: string }> = {
  GET: {
    active: 'bg-[#0284C7] text-white border-[#0284C7]',
    badge: 'text-[#0284C7] dark:text-[#38BDF8]',
  },
  POST: {
    active: 'bg-[#059669] text-white border-[#059669]',
    badge: 'text-[#059669] dark:text-[#34D399]',
  },
  PUT: {
    active: 'bg-[#D97706] text-white border-[#D97706]',
    badge: 'text-[#D97706] dark:text-[#FBBF24]',
  },
  DELETE: {
    active: 'bg-[#DC2626] text-white border-[#DC2626]',
    badge: 'text-[#DC2626] dark:text-[#F87171]',
  },
};

const NODE_ICONS: Record<HttpFlowNodeId, React.ComponentType<{ className?: string }>> = {
  client: Monitor,
  server: Globe,
  database: Database,
  response: ShieldCheck,
};

const DEFAULT_IDLE_STEPS: Array<{ node: HttpFlowNodeId; label: string; subtitle: string }> = [
  { node: 'client', label: 'Navegador / Cliente', subtitle: 'Listo para enviar' },
  { node: 'server', label: 'Servidor API (REST)', subtitle: 'Express · Auth · JSON' },
  { node: 'database', label: 'Base de Datos', subtitle: 'Tabla tareas en memoria' },
  { node: 'response', label: 'Respuesta al Cliente', subtitle: 'Código HTTP + JSON' },
];

export const HttpInspectorLab: React.FC<HttpInspectorLabProps> = ({
  playSound,
  onMarkTried,
  embedded = false,
  initialPreset,
  caption,
  onOpenFullSimulator,
}) => {
  const resolvedPreset = resolveHttpPresetId(initialPreset);
  const initPreset = HTTP_PRESETS[resolvedPreset];

  // In-memory REST DB
  const [tasks, setTasks] = useState<HttpTaskRecord[]>(() => [...INITIAL_HTTP_TASKS]);
  const [nextIdCounter, setNextIdCounter] = useState<number>(4);

  // Mini-Postman builder state
  const [method, setMethod] = useState<HttpMethod>(initPreset.method);
  const [path, setPath] = useState<string>(initPreset.path);
  const [authMode, setAuthMode] = useState<AuthTokenMode>(initPreset.authMode);
  const [bodyText, setBodyText] = useState<string>(initPreset.bodyText);
  const [dbDown, setDbDown] = useState<boolean>(initPreset.dbDown);

  // Animation & latest execution state
  const [isSending, setIsSending] = useState<boolean>(false);
  const [animStage, setAnimStage] = useState<number>(-1); // -1 idle, 0..3 traveling, 4 complete
  const [lastResult, setLastResult] = useState<HttpExecutionResult | null>(null);
  const [responseTab, setResponseTab] = useState<'body' | 'headers'>('body');

  // Missions persisted in localStorage
  const [completedMissions, setCompletedMissions] = useState<string[]>(() =>
    loadCompletedMissions()
  );
  const [missionBanner, setMissionBanner] = useState<string | null>(null);
  const [openHintId, setOpenHintId] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  // Re-sync when embedded preset changes
  useEffect(() => {
    clearTimers();
    const p = HTTP_PRESETS[resolveHttpPresetId(initialPreset)];
    setMethod(p.method);
    setPath(p.path);
    setAuthMode(p.authMode);
    setBodyText(p.bodyText);
    setDbDown(p.dbDown);
    setIsSending(false);
    setAnimStage(-1);
    setLastResult(null);
  }, [initialPreset]);

  // Live JSON validation badge for POST/PUT
  const liveJsonValid = (() => {
    if (method !== 'POST' && method !== 'PUT') return true;
    if (!bodyText.trim()) return false;
    try {
      const parsed = JSON.parse(bodyText);
      return Boolean(parsed && typeof parsed === 'object' && !Array.isArray(parsed));
    } catch {
      return false;
    }
  })();

  const handleMethodChange = (nextMethod: HttpMethod) => {
    playSound?.('click');
    setMethod(nextMethod);
    if (nextMethod === 'POST') {
      setPath('/api/tareas');
      if (!bodyText.trim()) {
        setBodyText(
          JSON.stringify(
            { titulo: 'Preparar despliegue a producción', prioridad: 'alta', completada: false },
            null,
            2
          )
        );
      }
    } else if (nextMethod === 'PUT') {
      if (path === '/api/tareas') {
        const firstId = tasks[0]?.id ?? 1;
        setPath(`/api/tareas/${firstId}`);
      }
      if (!bodyText.trim()) {
        setBodyText(
          JSON.stringify(
            { titulo: 'Tarea actualizada por PUT', prioridad: 'alta', completada: true },
            null,
            2
          )
        );
      }
    } else if (nextMethod === 'DELETE') {
      if (path === '/api/tareas') {
        const targetId = tasks[tasks.length - 1]?.id ?? 3;
        setPath(`/api/tareas/${targetId}`);
      }
    }
  };

  const handleSendRequest = (e?: React.FormEvent) => {
    e?.preventDefault();
    clearTimers();
    onMarkTried?.('http');
    playSound?.('step');

    const result = executeSimulatedHttpRequest(
      { method, path, authMode, bodyText, dbDown },
      tasks,
      nextIdCounter
    );

    setLastResult(result);
    setIsSending(true);
    setAnimStage(0);

    // Animate step-by-step across the 4 nodes (skipping DB visually if stopped early at server)
    const schedule = result.reachedDatabase
      ? [
          { stage: 1, delay: 260 },
          { stage: 2, delay: 560 },
          { stage: 3, delay: 880 },
          { stage: 4, delay: 1120 },
        ]
      : [
          { stage: 1, delay: 260 },
          // Brief pause on Servidor API so learner sees it stop BEFORE the database!
          { stage: 3, delay: 680 },
          { stage: 4, delay: 940 },
        ];

    schedule.forEach(({ stage, delay }) => {
      const tid = window.setTimeout(() => {
        setAnimStage(stage);
        if (stage === 4) {
          setIsSending(false);
          setTasks(result.nextTasks);
          setNextIdCounter(result.nextIdCounter);

          if (result.semanticFamily === '2xx') {
            playSound?.('success');
          } else {
            playSound?.('error');
          }

          // Check missions
          const hits = HTTP_MISSIONS.filter(
            (m) => !completedMissions.includes(m.id) && m.verify(result)
          );
          if (hits.length > 0) {
            const nextDone = [...completedMissions, ...hits.map((h) => h.id)];
            setCompletedMissions(nextDone);
            saveCompletedMissions(nextDone);
            setMissionBanner(`Reto ${hits[0].number} completado: ${hits[0].title}`);
          }
        }
      }, delay);
      timersRef.current.push(tid);
    });
  };

  const handleResetDb = () => {
    clearTimers();
    playSound?.('click');
    setTasks([...INITIAL_HTTP_TASKS]);
    setNextIdCounter(4);
    setDbDown(false);
    setIsSending(false);
    setAnimStage(-1);
    setLastResult(null);
  };

  const applyBuilderPreset = (preset: {
    method: HttpMethod;
    path: string;
    authMode: AuthTokenMode;
    bodyText: string;
    dbDown: boolean;
  }) => {
    playSound?.('click');
    setMethod(preset.method);
    setPath(preset.path);
    setAuthMode(preset.authMode);
    setBodyText(preset.bodyText);
    setDbDown(preset.dbDown);
  };

  const statusTone = lastResult
    ? lastResult.semanticFamily === '2xx'
      ? {
          badge:
            'bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#047857] dark:text-[#6EE7B7] border-[#6EE7B7] dark:border-[#10B981]/40',
          label: 'Éxito (2xx)',
        }
      : lastResult.semanticFamily === '4xx'
        ? {
            badge:
              'bg-[#FFFBEB] dark:bg-[#78350F]/40 text-[#B45309] dark:text-[#FDE68A] border-[#FCD34D] dark:border-[#F59E0B]/40',
            label: 'Error del cliente (4xx)',
          }
        : {
            badge:
              'bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 text-[#B91C1C] dark:text-[#FCA5A5] border-[#FCA5A5] dark:border-[#EF4444]/40',
            label: 'Fallo interno del servidor (5xx)',
          }
    : null;

  return (
    <div
      className={`rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#111B30] ${
        embedded ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
      } space-y-5`}
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-[#E2ECF8] dark:border-[#1E2B48]">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
            <span className="font-bold text-[#0284C7] dark:text-[#38BDF8]">
              Simulador REST 100% offline
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">/api/tareas</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{tasks.length} registro(s) en BD</span>
            {dbDown && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-[#DC2626] dark:text-[#F87171]">
                  BD simulada caída (500)
                </span>
              </>
            )}
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
            Inspector HTTP y APIs
          </h3>
          <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1] max-w-3xl">
            {caption ??
              'Construye peticiones GET, POST, PUT y DELETE, prueba cabeceras Bearer y observa en vivo dónde avanza o se detiene el paquete entre Cliente, Servidor API y Base de Datos.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              playSound?.('click');
              setDbDown((prev) => !prev);
            }}
            className={`btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border whitespace-nowrap transition-colors ${
              dbDown
                ? 'bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 border-[#EF4444] text-[#B91C1C] dark:text-[#FCA5A5]'
                : 'border-[#D6E4F5] dark:border-[#263659] bg-[#F8FAFC] dark:bg-[#16213B] text-[#334155] dark:text-[#E2E8F0]'
            }`}
          >
            <ServerCrash className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#F87171]" />
            {dbDown ? 'Caída de BD activa (500)' : 'Simular caída de BD'}
          </button>

          <button
            type="button"
            onClick={handleResetDb}
            className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FAFC] dark:bg-[#16213B] text-[#334155] dark:text-[#E2E8F0] whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
            Restaurar BD
          </button>

          {embedded && onOpenFullSimulator && (
            <button
              type="button"
              onClick={() => {
                playSound?.('click');
                onOpenFullSimulator();
              }}
              className="btn-tactile-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Abrir completo
            </button>
          )}
        </div>
      </div>

      {/* Mission Completion Toast */}
      <AnimatePresence>
        {missionBanner && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-xl border border-[#6EE7B7] dark:border-[#10B981]/40 bg-[#ECFDF5] dark:bg-[#064E3B]/35 px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#065F46] dark:text-[#A7F3D0]">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#059669] dark:text-[#34D399]" />
              <span>{missionBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setMissionBanner(null)}
              className="text-xs font-bold text-[#047857] dark:text-[#6EE7B7] hover:underline whitespace-nowrap"
            >
              Cerrar
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 1: Network Telemetry Pipeline (Light-first + Dark mode) */}
      <div className="rounded-2xl border border-[#C7DCF2] dark:border-[#1E293B] bg-[#F4F8FF] dark:bg-[#0B1120] text-[#0F172A] dark:text-white p-4 sm:p-5 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
            <PulseBeaconDot colorClass="bg-[#0284C7] dark:bg-[#38BDF8]" ringClass="bg-[#0284C7] dark:bg-[#38BDF8]" />
            <span>Telemetría de red en vivo · Flujo HTTP</span>
            {isSending && <LiveEqualizerBars colorClass="bg-[#0284C7] dark:bg-[#38BDF8]" />}
          </div>
          {lastResult ? (
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#475569] dark:text-[#94A3B8] tabular-nums">
              <span className="font-mono font-bold text-[#0F172A] dark:text-white">
                {lastResult.method} {lastResult.path}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#059669] dark:text-[#34D399] font-mono font-bold">{lastResult.totalMs} ms</span>
              {!lastResult.reachedDatabase && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-[#D97706] dark:text-[#FBBF24]">
                    Detenido en API (sin llegar a BD)
                  </span>
                </>
              )}
            </div>
          ) : (
            <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Pulsa &quot;Enviar petición&quot; para animar el viaje del paquete
            </span>
          )}
        </div>

        {/* 4 Connected Telemetry Nodes */}
        <div className="flex flex-col lg:flex-row items-stretch gap-3">
          {DEFAULT_IDLE_STEPS.map((baseNode, idx) => {
            const Icon = NODE_ICONS[baseNode.node];
            const stepData = lastResult?.steps[idx] ?? null;
            const isActiveNow = isSending && animStage === idx;
            const isRevealed = animStage >= idx || (!isSending && lastResult !== null);
            const isSkipped = isRevealed && stepData?.status === 'skipped';
            const isError = isRevealed && stepData?.status === 'error';
            const isOk = isRevealed && stepData?.status === 'ok';
            const isDbDownNode = baseNode.node === 'database' && dbDown;

            const cardStateClass = isActiveNow
              ? 'border-[#0EA5E9] dark:border-[#38BDF8] ring-2 ring-[#0EA5E9]/35 dark:ring-[#38BDF8]/40 bg-[#E0F2FE] dark:bg-[#0EA5E9]/20'
              : isSkipped
                ? 'border-dashed border-[#CBD5E1] dark:border-white/15 bg-[#F1F5F9]/70 dark:bg-white/3 opacity-65'
                : isError
                  ? lastResult?.semanticFamily === '5xx'
                    ? 'border-[#FCA5A5] dark:border-[#F87171] bg-[#FEF2F2] dark:bg-[#EF4444]/15'
                    : 'border-[#FCD34D] dark:border-[#FBBF24] bg-[#FFFBEB] dark:bg-[#F59E0B]/15'
                  : isOk
                    ? 'border-[#6EE7B7] dark:border-[#34D399]/70 bg-[#ECFDF5] dark:bg-[#10B981]/15'
                    : isDbDownNode
                      ? 'border-[#FCA5A5] dark:border-[#F87171]/60 bg-[#FEF2F2] dark:bg-[#EF4444]/10'
                      : 'border-[#D6E4F5] dark:border-white/12 bg-white dark:bg-[#131C31]';

            return (
              <React.Fragment key={baseNode.node}>
                <motion.div
                  animate={isActiveNow ? { scale: 1.03 } : { scale: 1 }}
                  transition={{ duration: 0.18 }}
                  className={`relative flex-1 rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 transition-colors ${cardStateClass}`}
                >
                  {/* Animated floating packet chip on active node */}
                  <AnimatePresence>
                    {isActiveNow && lastResult && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.9 }}
                        className="absolute -top-3 right-3 px-2.5 py-0.5 rounded-md bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#0F172A] font-mono text-[10px] font-extrabold shadow-sm whitespace-nowrap"
                      >
                        {idx < 3
                          ? `Paquete ${lastResult.method}`
                          : `HTTP ${lastResult.status}`}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#F0F9FF] dark:bg-[#0F172A] border border-[#BAE6FD] dark:border-[#263659] flex items-center justify-center shrink-0">
                        {isDbDownNode && !isSkipped ? (
                          <ServerCrash className="w-4 h-4 text-[#DC2626] dark:text-[#F87171]" />
                        ) : (
                          <Icon
                            className={`w-4 h-4 ${
                              isError
                                ? lastResult?.semanticFamily === '5xx'
                                  ? 'text-[#DC2626] dark:text-[#F87171]'
                                  : 'text-[#D97706] dark:text-[#FBBF24]'
                                : isOk
                                  ? 'text-[#059669] dark:text-[#34D399]'
                                  : 'text-[#0284C7] dark:text-[#38BDF8]'
                            }`}
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                          Paso {idx + 1}
                        </div>
                        <div className="text-xs font-extrabold text-[#0F172A] dark:text-white truncate">
                          {baseNode.label}
                        </div>
                      </div>
                    </div>

                    {isRevealed && stepData && (
                      <span
                        className={`font-mono text-[11px] font-extrabold tabular-nums shrink-0 ${
                          isSkipped
                            ? 'text-[#64748B] dark:text-[#94A3B8]'
                            : isError
                              ? lastResult?.semanticFamily === '5xx'
                                ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                                : 'text-[#D97706] dark:text-[#FDE68A]'
                              : 'text-[#059669] dark:text-[#6EE7B7]'
                        }`}
                      >
                        {isSkipped ? 'Omitido' : `${stepData.durationMs} ms`}
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="font-mono text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
                      {isRevealed && stepData
                        ? stepData.subtitle
                        : isDbDownNode
                          ? 'Caída simulada activa'
                          : baseNode.subtitle}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                      {isRevealed && stepData
                        ? stepData.detail
                        : baseNode.node === 'database'
                          ? `${tasks.length} tarea(s) guardadas en memoria.`
                          : 'Esperando petición del constructor.'}
                    </p>
                  </div>
                </motion.div>

                {/* Directional Connector (ArrowRight on lg, ArrowDown on mobile) */}
                {idx < DEFAULT_IDLE_STEPS.length - 1 && (
                  <div className="flex items-center justify-center shrink-0">
                    <div
                      className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors ${
                        lastResult && !lastResult.reachedDatabase && idx === 1
                          ? 'border-dashed border-[#CBD5E1] dark:border-white/20 text-[#94A3B8] dark:text-[#64748B]'
                          : isSending && animStage === idx
                            ? 'border-[#0EA5E9] dark:border-[#38BDF8] bg-[#E0F2FE] dark:bg-[#0EA5E9]/30 text-[#0284C7] dark:text-[#38BDF8]'
                            : 'border-[#D6E4F5] dark:border-white/15 bg-white dark:bg-[#131C31] text-[#64748B] dark:text-[#94A3B8]'
                      }`}
                    >
                      <ArrowRight className="hidden lg:block w-3.5 h-3.5" />
                      <ArrowDown className="lg:hidden w-3.5 h-3.5" />
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* STAGE 2: Mini-Postman Request Builder (Left) + Educational Response Panel (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Request Builder */}
        <form
          onSubmit={handleSendRequest}
          className="lg:col-span-6 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 sm:p-5 space-y-4 flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                Constructor de peticiones (mini-Postman)
              </h4>
              <span className="font-mono text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                REST · JSON
              </span>
            </div>

            {/* Method Selector */}
            <div className="space-y-1.5">
              <span className="block text-xs font-bold text-[#334155] dark:text-[#CBD5E1]">
                Método HTTP
              </span>
              <div className="grid grid-cols-4 gap-2">
                {(['GET', 'POST', 'PUT', 'DELETE'] as HttpMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleMethodChange(m)}
                    className={`py-2 px-2 rounded-xl font-mono text-xs font-extrabold border transition-all whitespace-nowrap ${
                      method === m
                        ? METHOD_STYLES[m].active
                        : 'bg-white dark:bg-[#152038] border-[#CBD5E1] dark:border-[#263659] text-[#334155] dark:text-[#E2E8F0] hover:border-[#0284C7]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Endpoint URL input + quick paths */}
            <div className="space-y-2">
              <label
                htmlFor="http-endpoint-input"
                className="block text-xs font-bold text-[#334155] dark:text-[#CBD5E1]"
              >
                Endpoint
              </label>
              <div className="flex items-center rounded-xl border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#152038] overflow-hidden focus-within:ring-2 focus-within:ring-[#0284C7]">
                <span className="px-3 py-2 bg-[#F1F5F9] dark:bg-[#1E293B] border-r border-[#CBD5E1] dark:border-[#263659] font-mono text-xs font-bold text-[#64748B] dark:text-[#94A3B8] shrink-0">
                  https://api.local
                </span>
                <input
                  id="http-endpoint-input"
                  type="text"
                  value={path}
                  onChange={(e) => setPath(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-2 bg-transparent font-mono text-xs sm:text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none"
                  placeholder="/api/tareas"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {['/api/tareas', '/api/tareas/1', '/api/tareas/2', '/api/tareas/3', '/api/tareas/999'].map(
                  (quickPath) => (
                    <button
                      key={quickPath}
                      type="button"
                      onClick={() => {
                        playSound?.('click');
                        setPath(quickPath);
                      }}
                      className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                        path === quickPath
                          ? 'bg-[#E0F2FE] dark:bg-[#0284C7]/25 border-[#7DD3FC] dark:border-[#0284C7] text-[#0369A1] dark:text-[#7DD3FC]'
                          : 'bg-white dark:bg-[#152038] border-[#D6E4F5] dark:border-[#233252] text-[#475569] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {quickPath}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Authorization Header Switch */}
            <div className="space-y-2 pt-2 border-t border-[#E2ECF8] dark:border-[#1E2B48]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#334155] dark:text-[#CBD5E1]">
                  Cabecera Authorization
                </span>
                <span className="font-mono text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                  Prueba 401 y 403
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(
                  [
                    { id: 'valid' as const, label: 'Token válido', code: 'Bearer OK' },
                    { id: 'none' as const, label: 'Sin token', code: '401' },
                    { id: 'invalid' as const, label: 'Token inválido', code: '403' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playSound?.('click');
                      setAuthMode(opt.id);
                    }}
                    className={`rounded-xl border px-3 py-2 text-left transition-all ${
                      authMode === opt.id
                        ? opt.id === 'valid'
                          ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#064E3B]/30 text-[#065F46] dark:text-[#A7F3D0]'
                          : 'border-[#F59E0B] bg-[#FFFBEB] dark:bg-[#78350F]/30 text-[#92400E] dark:text-[#FDE68A]'
                        : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] text-[#334155] dark:text-[#CBD5E1]'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{opt.label}</div>
                    <div className="font-mono text-[10px] opacity-80">{opt.code}</div>
                  </button>
                ))}
              </div>

              <div className="rounded-lg bg-[#0B1220] px-3 py-2 font-mono text-[11px] text-[#BAE6FD] overflow-x-auto">
                {authMode === 'valid'
                  ? 'Authorization: Bearer token-valido'
                  : authMode === 'invalid'
                    ? 'Authorization: Bearer token-invalido-sin-permiso'
                    : '// (Sin cabecera Authorization)'}
              </div>
            </div>

            {/* JSON Body Editor (POST / PUT) */}
            {(method === 'POST' || method === 'PUT') && (
              <div className="space-y-2 pt-2 border-t border-[#E2ECF8] dark:border-[#1E2B48]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="http-json-body"
                    className="text-xs font-bold text-[#334155] dark:text-[#CBD5E1]"
                  >
                    Cuerpo de la petición (Body JSON)
                  </label>
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        liveJsonValid
                          ? 'text-[#059669] dark:text-[#34D399]'
                          : 'text-[#D97706] dark:text-[#FBBF24]'
                      }`}
                    >
                      {liveJsonValid ? 'JSON válido' : 'JSON inválido / vacío'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setBodyText(
                          '{\n  "titulo": "Nueva tarea validada",\n  "prioridad": "alta",\n  "completada": false\n}'
                        )
                      }
                      className="text-[11px] font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                    >
                      Válido
                    </button>
                    <button
                      type="button"
                      onClick={() => setBodyText('{\n  "titulo": "Falta cerrar comilla\n}')}
                      className="text-[11px] font-bold text-[#D97706] dark:text-[#FBBF24] hover:underline"
                    >
                      Roto (400)
                    </button>
                  </div>
                </div>

                <textarea
                  id="http-json-body"
                  rows={5}
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  spellCheck={false}
                  className="w-full rounded-xl border border-[#1E293B] bg-[#0B1220] text-[#E2E8F0] p-3 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>
            )}
          </div>

          {/* Primary Send Button */}
          <button
            type="submit"
            disabled={isSending}
            className="btn-tactile-primary w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-extrabold disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {isSending ? 'Enviando paquete HTTP...' : 'Enviar petición'}
          </button>
        </form>

        {/* Right: Educational Response Panel + Live DB Snapshot */}
        <div className="lg:col-span-6 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                Respuesta HTTP educativa
              </h4>
              {lastResult && statusTone ? (
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border font-mono text-xs font-extrabold ${statusTone.badge}`}
                >
                  {lastResult.semanticFamily === '2xx' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : lastResult.semanticFamily === '5xx' ? (
                    <ServerCrash className="w-3.5 h-3.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {lastResult.status} {lastResult.statusText}
                  </span>
                </div>
              ) : (
                <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Sin respuesta aún
                </span>
              )}
            </div>

            {lastResult ? (
              <div className="space-y-3.5">
                {/* Response Body / Headers tabs */}
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#E2ECF8]/80 dark:bg-[#152038]">
                    <button
                      type="button"
                      onClick={() => setResponseTab('body')}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${
                        responseTab === 'body'
                          ? 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white shadow-sm'
                          : 'text-[#475569] dark:text-[#94A3B8]'
                      }`}
                    >
                      Cuerpo JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => setResponseTab('headers')}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${
                        responseTab === 'headers'
                          ? 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white shadow-sm'
                          : 'text-[#475569] dark:text-[#94A3B8]'
                      }`}
                    >
                      Headers ({Object.keys(lastResult.responseHeaders).length})
                    </button>
                  </div>

                  <span className="font-mono text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                    {lastResult.totalMs} ms · {statusTone?.label}
                  </span>
                </div>

                {responseTab === 'body' ? (
                  <pre className="rounded-xl border border-[#1E293B] bg-[#0B1220] text-[#E2E8F0] p-3.5 font-mono text-xs leading-relaxed overflow-x-auto max-h-[210px]">
                    {JSON.stringify(lastResult.responseBody, null, 2)}
                  </pre>
                ) : (
                  <div className="rounded-xl border border-[#1E293B] bg-[#0B1220] p-3.5 font-mono text-xs space-y-1.5 overflow-x-auto max-h-[210px]">
                    <div className="text-[#7DD3FC] font-bold">
                      HTTP/1.1 {lastResult.status} {lastResult.statusText}
                    </div>
                    {Object.entries(lastResult.responseHeaders).map(([k, v]) => (
                      <div key={k} className="text-[#CBD5E1]">
                        <span className="text-[#34D399]">{k}:</span> {v}
                      </div>
                    ))}
                  </div>
                )}

                {/* Plain-Spanish real-world explanation */}
                <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] p-3.5 space-y-2">
                  <div className="text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                    Qué significa {lastResult.status} en un trabajo real
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#0F172A] dark:text-[#F8FAFC]">
                    {lastResult.spanishMeaning}
                  </p>
                  <p className="text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                    {lastResult.realWorldTip}
                  </p>

                  {lastResult.internalServerLog && (
                    <div className="mt-2 rounded-lg border border-[#FCA5A5] dark:border-[#EF4444]/35 bg-[#FEF2F2] dark:bg-[#7F1D1D]/25 p-2.5 font-mono text-[11px] text-[#991B1B] dark:text-[#FCA5A5] overflow-x-auto">
                      {lastResult.internalServerLog}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#152038] p-5 text-center space-y-2">
                <Play className="w-6 h-6 text-[#0284C7] dark:text-[#38BDF8] mx-auto" />
                <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Envía tu primera petición HTTP
                </p>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                  Verás aquí los headers de respuesta, el JSON formateado y la explicación práctica de cada código de estado.
                </p>
              </div>
            )}
          </div>

          {/* Live In-Memory Database Preview Table */}
          <div className="pt-3 border-t border-[#E2ECF8] dark:border-[#1E2B48] space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
                Estado actual en BD (`tareas`)
              </span>
              <span className="font-mono text-[11px] text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                {tasks.length} fila(s)
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2ECF8] dark:border-[#1E2B48] text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    <th className="py-1.5 px-2.5 font-mono">id</th>
                    <th className="py-1.5 px-2.5">titulo</th>
                    <th className="py-1.5 px-2.5">prioridad</th>
                    <th className="py-1.5 px-2.5">estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2ECF8] dark:divide-[#1E2B48]">
                  {tasks.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-3 px-2.5 text-center text-[#64748B] dark:text-[#94A3B8]"
                      >
                        Tabla vacía — crea una tarea con POST /api/tareas o restaura la BD.
                      </td>
                    </tr>
                  ) : (
                    tasks.map((t) => (
                      <tr key={t.id} className="text-[#0F172A] dark:text-[#F8FAFC]">
                        <td className="py-1.5 px-2.5 font-mono font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                          {t.id}
                        </td>
                        <td className="py-1.5 px-2.5 max-w-[190px] truncate font-medium">
                          {t.titulo}
                        </td>
                        <td className="py-1.5 px-2.5 font-mono text-[11px]">{t.prioridad}</td>
                        <td className="py-1.5 px-2.5 font-mono text-[11px]">
                          {t.completada ? 'hecha' : 'pendiente'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* STAGE 3: 5 Guided Auto-Verifiable Challenges */}
      <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              5 retos prácticos de HTTP y REST
            </h4>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Completa cada escenario desde el constructor y observa el recorrido animado. Tu avance se guarda en este navegador.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
              {completedMissions.length}/{HTTP_MISSIONS.length} completados
            </span>
            {completedMissions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCompletedMissions([]);
                  saveCompletedMissions([]);
                  setMissionBanner(null);
                }}
                className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] hover:underline"
              >
                Reiniciar retos
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
          {HTTP_MISSIONS.map((mission) => {
            const done = completedMissions.includes(mission.id);
            const showHint = openHintId === mission.id;

            return (
              <div
                key={mission.id}
                className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 transition-colors ${
                  done
                    ? 'border-[#6EE7B7] dark:border-[#10B981]/40 bg-[#ECFDF5]/80 dark:bg-[#064E3B]/25'
                    : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                    <span
                      className={
                        done
                          ? 'text-[#047857] dark:text-[#6EE7B7]'
                          : 'text-[#0284C7] dark:text-[#38BDF8]'
                      }
                    >
                      Reto {mission.number}
                    </span>
                    {done && (
                      <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0" />
                    )}
                  </div>
                  <h5 className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                    {mission.title}
                  </h5>
                  <p className="text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                    {mission.description}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#E2ECF8] dark:border-[#1E2B48]">
                  {!done && (
                    <button
                      type="button"
                      onClick={() => applyBuilderPreset(mission.quickPreset)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#E0F2FE] dark:bg-[#0284C7]/20 border border-[#7DD3FC] dark:border-[#0284C7]/40 text-[#0369A1] dark:text-[#7DD3FC] text-[11px] font-extrabold hover:opacity-90 transition-opacity"
                    >
                      Cargar en constructor
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setOpenHintId(showHint ? null : mission.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    {showHint ? 'Ocultar pista' : 'Ver pista'}
                  </button>

                  {showHint && (
                    <p className="text-[11px] leading-relaxed text-[#334155] dark:text-[#CBD5E1] bg-[#F1F5F9] dark:bg-[#0F172A] rounded-lg p-2">
                      {mission.hint}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer: Official MDN HTTP Documentation Link */}
      <div className="pt-3 border-t border-[#E2ECF8] dark:border-[#1E2B48] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
        <span>Referencia oficial recomendada sobre métodos, cabeceras y códigos de estado HTTP:</span>
        <a
          href="https://developer.mozilla.org/es/docs/Web/HTTP"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
        >
          MDN Web Docs — Protocolo HTTP
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
