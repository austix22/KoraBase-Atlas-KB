import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Box,
  Check,
  CheckCircle2,
  Database,
  ExternalLink,
  FileText,
  Globe,
  Layers,
  Maximize2,
  Play,
  RotateCcw,
  Send,
  ServerCrash,
  ShieldCheck,
  Terminal,
} from '../../lib/icons';
import { LabCommonProps } from './labTypes';
import {
  APPSEC_STORAGE_KEY,
  AppSecChallengeId,
  NetSecTabId,
  PACKET_URL_PRESETS,
  PacketFailureMode,
  PacketJourneyResult,
  PacketStationId,
  SQLI_PATCH_OPTIONS,
  XSS_PATCH_OPTIONS,
  detectSimulatedSqlInjection,
  detectSimulatedXssPayload,
  escapeHtmlPreview,
  resolveNetSecPreset,
  simulatePacketJourney,
} from '../../data/netAppSecEngine';

export interface NetAppSecLabProps extends Partial<LabCommonProps> {
  embedded?: boolean;
  initialPreset?: string;
  caption?: string;
  onOpenFullSimulator?: () => void;
}

function loadSolvedAppSec(): AppSecChallengeId[] {
  try {
    const raw = window.localStorage.getItem(APPSEC_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is AppSecChallengeId => x === 'sqli' || x === 'xss' || x === 'secrets'
    );
  } catch {
    return [];
  }
}

function saveSolvedAppSec(ids: AppSecChallengeId[]): void {
  try {
    window.localStorage.setItem(APPSEC_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

const STATION_ICONS: Record<PacketStationId, React.ComponentType<{ className?: string }>> = {
  dns: Globe,
  tls: ShieldCheck,
  firewall: AlertTriangle,
  proxy: Layers,
  docker: Box,
};

const IDLE_STATIONS: Array<{ id: PacketStationId; number: 1 | 2 | 3 | 4 | 5; title: string; idleHint: string }> = [
  { id: 'dns', number: 1, title: 'Resolución DNS', idleHint: 'Dominio → IP' },
  { id: 'tls', number: 2, title: 'TCP / TLS (HTTPS)', idleHint: 'Handshake + candado' },
  { id: 'firewall', number: 3, title: 'Firewall / Puertos', idleHint: '443 OK · 22 bloqueado' },
  { id: 'proxy', number: 4, title: 'Reverse Proxy (Nginx)', idleHint: 'Redirige tráfico' },
  { id: 'docker', number: 5, title: 'Contenedor Docker', idleHint: 'App aislada :3000' },
];

export const NetAppSecLab: React.FC<NetAppSecLabProps> = ({
  playSound,
  onMarkTried,
  embedded = false,
  initialPreset,
  caption,
  onOpenFullSimulator,
}) => {
  const initConfig = resolveNetSecPreset(initialPreset);

  // Active main tab
  const [activeTab, setActiveTab] = useState<NetSecTabId>(initConfig.tab);

  // =========================================================================
  // TAB 1 STATE: Packet Journey (DNS -> Docker)
  // =========================================================================
  const [urlInput, setUrlInput] = useState<string>(initConfig.presetUrl);
  const [failureMode, setFailureMode] = useState<PacketFailureMode>(initConfig.failureMode);
  const [isLaunching, setIsLaunching] = useState<boolean>(false);
  const [animStationIdx, setAnimStationIdx] = useState<number>(-1);
  const [journey, setJourney] = useState<PacketJourneyResult | null>(null);
  const [inspectedStationId, setInspectedStationId] = useState<PacketStationId>('dns');
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  // =========================================================================
  // TAB 2 STATE: Caja de Seguridad (AppSec)
  // =========================================================================
  const [solvedChallenges, setSolvedChallenges] = useState<AppSecChallengeId[]>(() =>
    loadSolvedAppSec()
  );
  const [activeChallenge, setActiveChallenge] = useState<AppSecChallengeId>(
    initConfig.appSecChallenge
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Challenge 1: SQL Injection
  const [sqliUserInput, setSqliUserInput] = useState<string>("' OR '1'='1");
  const [sqliTested, setSqliTested] = useState<boolean>(false);
  const [sqliSelectedPatch, setSqliSelectedPatch] = useState<string | null>(null);
  const sqliPatched = solvedChallenges.includes('sqli');

  // Challenge 2: XSS (strictly simulated — zero DOM execution!)
  const [xssDraft, setXssDraft] = useState<string>("<script>alert('XSS simulado')</script>");
  const [xssPostedComments, setXssPostedComments] = useState<
    Array<{ id: number; text: string; flaggedAsXss: boolean; renderedSafe: boolean }>
  >([
    {
      id: 1,
      text: '¡Excelente guía sobre seguridad web!',
      flaggedAsXss: false,
      renderedSafe: true,
    },
  ]);
  const [xssSelectedPatch, setXssSelectedPatch] = useState<string | null>(null);
  const xssPatched = solvedChallenges.includes('xss');

  // Challenge 3: Exposed .env secrets in Git
  const [secretSteps, setSecretSteps] = useState<{
    gitignore: boolean;
    envVar: boolean;
    rotated: boolean;
  }>(() => {
    const alreadySolved = loadSolvedAppSec().includes('secrets');
    return {
      gitignore: alreadySolved,
      envVar: alreadySolved,
      rotated: alreadySolved,
    };
  });
  const [secretWrongTrapMsg, setSecretWrongTrapMsg] = useState<string | null>(null);
  const secretsPatched = solvedChallenges.includes('secrets');

  // Re-sync if embedded lesson switches preset
  useEffect(() => {
    clearTimers();
    const cfg = resolveNetSecPreset(initialPreset);
    setActiveTab(cfg.tab);
    setUrlInput(cfg.presetUrl);
    setFailureMode(cfg.failureMode);
    setActiveChallenge(cfg.appSecChallenge);
    setIsLaunching(false);
    setAnimStationIdx(-1);
    setJourney(null);
  }, [initialPreset]);

  const markChallengeSolved = (id: AppSecChallengeId, label: string) => {
    onMarkTried?.('netsec');
    if (!solvedChallenges.includes(id)) {
      const next = [...solvedChallenges, id];
      setSolvedChallenges(next);
      saveSolvedAppSec(next);
      setToastMessage(`Reto AppSec superado: ${label}`);
      playSound?.('success');
    } else {
      playSound?.('click');
    }
  };

  // Launch animated 5-station packet journey
  const handleLaunchPacket = (e?: React.FormEvent) => {
    e?.preventDefault();
    clearTimers();
    onMarkTried?.('netsec');
    playSound?.('step');

    const result = simulatePacketJourney(urlInput, failureMode);
    setJourney(result);
    setIsLaunching(true);
    setAnimStationIdx(0);
    setInspectedStationId('dns');

    const stopIndex = result.failedStationId
      ? result.stations.findIndex((s) => s.id === result.failedStationId)
      : 4;

    const stepsToAnimate = Math.max(0, stopIndex);
    for (let i = 1; i <= stepsToAnimate; i++) {
      const tid = window.setTimeout(() => {
        setAnimStationIdx(i);
        setInspectedStationId(result.stations[i].id);
      }, i * 310);
      timersRef.current.push(tid);
    }

    const doneTid = window.setTimeout(() => {
      setAnimStationIdx(5);
      setIsLaunching(false);
      setInspectedStationId(result.failedStationId ?? 'docker');
      playSound?.(result.succeeded ? 'success' : 'error');
    }, (stepsToAnimate + 1) * 310 + 180);
    timersRef.current.push(doneTid);
  };

  // AppSec Challenge 1 handlers
  const handleSelectSqliPatch = (optionId: string) => {
    onMarkTried?.('netsec');
    setSqliSelectedPatch(optionId);
    const chosen = SQLI_PATCH_OPTIONS.find((o) => o.id === optionId);
    if (chosen?.isCorrect) {
      markChallengeSolved('sqli', 'SQL Injection neutralizada con Prepared Statements');
    } else {
      playSound?.('error');
    }
  };

  // AppSec Challenge 2 handlers (100% safe text simulation — never injects HTML or runs JS)
  const handlePostSimulatedComment = (e: React.FormEvent) => {
    e.preventDefault();
    onMarkTried?.('netsec');
    const clean = xssDraft.trim();
    if (!clean) return;
    const isPayload = detectSimulatedXssPayload(clean);
    setXssPostedComments((prev) => [
      {
        id: Date.now(),
        text: clean,
        flaggedAsXss: isPayload,
        renderedSafe: xssPatched,
      },
      ...prev.slice(0, 4),
    ]);
    playSound?.(isPayload && !xssPatched ? 'error' : 'click');
  };

  const handleSelectXssPatch = (optionId: string) => {
    onMarkTried?.('netsec');
    setXssSelectedPatch(optionId);
    const chosen = XSS_PATCH_OPTIONS.find((o) => o.id === optionId);
    if (chosen?.isCorrect) {
      setXssPostedComments((prev) => prev.map((c) => ({ ...c, renderedSafe: true })));
      markChallengeSolved('xss', 'XSS mitigado escapando la salida como texto seguro');
    } else {
      playSound?.('error');
    }
  };

  // AppSec Challenge 3 handlers
  const handleToggleSecretStep = (key: 'gitignore' | 'envVar' | 'rotated') => {
    onMarkTried?.('netsec');
    setSecretWrongTrapMsg(null);
    const next = { ...secretSteps, [key]: true };
    setSecretSteps(next);
    if (next.gitignore && next.envVar && next.rotated) {
      markChallengeSolved(
        'secrets',
        'Secretos protegidos (.gitignore + process.env + rotación de llave)'
      );
    } else {
      playSound?.('click');
    }
  };

  const inspectedStation =
    journey?.stations.find((s) => s.id === inspectedStationId) ?? journey?.stations[0] ?? null;

  const sqliHasPayload = detectSimulatedSqlInjection(sqliUserInput);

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
              Laboratorio dual 100% offline
            </span>
            <span aria-hidden="true">·</span>
            <span>Etapa 4 · Redes, Docker y AppSec</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {solvedChallenges.length}/3 retos AppSec
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
            Viaje de un Paquete y Caja de Seguridad AppSec
          </h3>
          <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1] max-w-3xl">
            {caption ??
              'Recorre las 5 estaciones desde DNS hasta Docker diagnosticando fallos reales en producción, y entrena defensa práctica contra SQL Injection, XSS y secretos expuestos en Git.'}
          </p>
        </div>

        {embedded && onOpenFullSimulator && (
          <button
            type="button"
            onClick={() => {
              playSound?.('click');
              onOpenFullSimulator();
            }}
            className="btn-tactile-primary self-start inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Abrir completo
          </button>
        )}
      </div>

      {/* Primary Dual-Tab Switcher */}
      <div
        role="tablist"
        aria-label="Cambiar entre Viaje de un Paquete y Caja de Seguridad AppSec"
        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-[#F1F6FD] dark:bg-[#0B1222] border border-[#D6E4F5] dark:border-[#1E2B48]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'packet'}
          onClick={() => {
            playSound?.('click');
            setActiveTab('packet');
          }}
          className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap ${
            activeTab === 'packet'
              ? 'bg-white dark:bg-[#152038] text-[#0284C7] dark:text-[#38BDF8] shadow-sm border border-[#BAE6FD] dark:border-[#0284C7]/40'
              : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
          }`}
        >
          <Globe className="w-4 h-4 shrink-0" />
          1. Viaje de un Paquete (DNS a Docker)
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'appsec'}
          onClick={() => {
            playSound?.('click');
            setActiveTab('appsec');
          }}
          className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap ${
            activeTab === 'appsec'
              ? 'bg-white dark:bg-[#152038] text-[#047857] dark:text-[#34D399] shadow-sm border border-[#A7F3D0] dark:border-[#10B981]/40'
              : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
          }`}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          2. Caja de Seguridad (AppSec · {solvedChallenges.length}/3)
        </button>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-xl border border-[#6EE7B7] dark:border-[#10B981]/40 bg-[#ECFDF5] dark:bg-[#064E3B]/35 px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#065F46] dark:text-[#A7F3D0]">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#059669] dark:text-[#34D399]" />
              <span>{toastMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-xs font-bold text-[#047857] dark:text-[#6EE7B7] hover:underline whitespace-nowrap"
            >
              Cerrar
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =================================================================== */}
      {/* TAB 1: VIAJE DE UN PAQUETE (DNS -> TLS -> FIREWALL -> NGINX -> DOCKER) */}
      {/* =================================================================== */}
      {activeTab === 'packet' && (
        <div className="space-y-5">
          {/* Controls Bar: URL Input + Presets + Failure Switches */}
          <form
            onSubmit={handleLaunchPacket}
            className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 space-y-4"
          >
            <div className="flex flex-col md:flex-row gap-2.5">
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="packet-url-input"
                  className="block text-xs font-bold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
                >
                  URL de destino simulada
                </label>
                <input
                  id="packet-url-input"
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://tienda.ejemplo.com/productos"
                  className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#152038] px-3.5 py-2.5 font-mono text-xs sm:text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={isLaunching}
                  className="btn-tactile-primary w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold whitespace-nowrap disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  {isLaunching ? 'Viajando...' : 'Lanzar paquete'}
                </button>
              </div>
            </div>

            {/* Quick URL presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                Presets rápidos:
              </span>
              {PACKET_URL_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    playSound?.('click');
                    setUrlInput(p.url);
                    setFailureMode(p.failureMode);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#152038] text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] hover:border-[#0284C7] transition-colors whitespace-nowrap"
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Failure Simulation Switches */}
            <div className="pt-3 border-t border-[#E2ECF8] dark:border-[#1E2B48] space-y-2">
              <div className="text-xs font-bold text-[#334155] dark:text-[#CBD5E1]">
                Simular fallo en producción (para practicar diagnóstico):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'none' as const, label: 'Sin fallos (Sano)', desc: 'Flujo completo 200 OK' },
                    { id: 'dns_down' as const, label: 'DNS caído', desc: 'Falla en Estación 1' },
                    {
                      id: 'firewall_port_22' as const,
                      label: 'Puerto 22 bloqueado',
                      desc: 'Falla en Estación 3',
                    },
                    {
                      id: 'container_stopped' as const,
                      label: 'Contenedor apagado',
                      desc: 'Nginx 502 en Estación 5',
                    },
                  ] as const
                ).map((opt) => {
                  const active = failureMode === opt.id;
                  const isFault = opt.id !== 'none';
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        playSound?.('click');
                        setFailureMode(opt.id);
                        if (opt.id === 'firewall_port_22' && !urlInput.includes(':22')) {
                          setUrlInput('https://tienda.ejemplo.com:22/admin');
                        } else if (opt.id !== 'firewall_port_22' && urlInput.includes(':22')) {
                          setUrlInput('https://tienda.ejemplo.com/productos');
                        }
                      }}
                      className={`rounded-xl border px-3 py-2 text-left transition-all ${
                        active
                          ? isFault
                            ? 'border-[#EF4444] bg-[#FEF2F2] dark:bg-[#7F1D1D]/30 text-[#991B1B] dark:text-[#FCA5A5]'
                            : 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#064E3B]/30 text-[#065F46] dark:text-[#A7F3D0]'
                          : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] text-[#334155] dark:text-[#CBD5E1]'
                      }`}
                    >
                      <div className="text-xs font-extrabold">{opt.label}</div>
                      <div className="text-[11px] opacity-80">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </form>

          {/* 5 Interactive Stations Pipeline */}
          <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0B1222] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                5 estaciones interactivas (haz clic en cualquiera para inspeccionar)
              </div>
              {journey && (
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums">
                  <span
                    className={
                      journey.succeeded
                        ? 'text-[#047857] dark:text-[#6EE7B7]'
                        : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                    }
                  >
                    {journey.httpOutcome}
                  </span>
                  <span className="text-[#94A3B8]">·</span>
                  <span className="font-mono text-[#475569] dark:text-[#94A3B8]">
                    {journey.totalMs} ms
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col lg:flex-row items-stretch gap-2.5">
              {IDLE_STATIONS.map((idle, idx) => {
                const Icon = STATION_ICONS[idle.id];
                const trace = journey?.stations[idx] ?? null;
                const isActiveAnim = isLaunching && animStationIdx === idx;
                const isRevealed = animStationIdx >= idx || (!isLaunching && journey !== null);
                const isSelected = inspectedStationId === idle.id && journey !== null;
                const isOk = isRevealed && trace?.status === 'ok';
                const isError = isRevealed && trace?.status === 'error';
                const isSkipped = isRevealed && trace?.status === 'skipped';

                const stationCardClass = isActiveAnim
                  ? 'border-[#0284C7] ring-2 ring-[#0284C7]/35 bg-[#E0F2FE]/80 dark:bg-[#0284C7]/20'
                  : isError
                    ? 'border-[#EF4444] bg-[#FEF2F2] dark:bg-[#7F1D1D]/25'
                    : isSkipped
                      ? 'border-dashed border-[#CBD5E1] dark:border-[#334155] bg-[#F1F5F9]/70 dark:bg-[#111827]/60 opacity-65'
                      : isOk
                        ? 'border-[#10B981]/60 bg-[#ECFDF5]/70 dark:bg-[#064E3B]/20'
                        : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038]';

                return (
                  <React.Fragment key={idle.id}>
                    <motion.button
                      type="button"
                      animate={isActiveAnim ? { scale: 1.03 } : { scale: 1 }}
                      transition={{ duration: 0.16 }}
                      onClick={() => {
                        playSound?.('click');
                        setInspectedStationId(idle.id);
                      }}
                      className={`relative flex-1 rounded-xl border p-3 text-left flex flex-col justify-between gap-2 transition-all ${stationCardClass} ${
                        isSelected ? 'ring-2 ring-[#0284C7] dark:ring-[#38BDF8]' : ''
                      }`}
                    >
                      <AnimatePresence>
                        {isActiveAnim && (
                          <motion.span
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            className="absolute -top-3 right-2 px-2 py-0.5 rounded-md bg-[#0F172A] dark:bg-[#38BDF8] text-white dark:text-[#0F172A] font-mono text-[10px] font-extrabold whitespace-nowrap"
                          >
                            Paquete aquí
                          </motion.span>
                        )}
                      </AnimatePresence>

                      <div className="flex items-center justify-between gap-2">
                        <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#0F172A] border border-[#D6E4F5] dark:border-[#263659] flex items-center justify-center shrink-0">
                          {isError ? (
                            <ServerCrash className="w-4 h-4 text-[#DC2626] dark:text-[#F87171]" />
                          ) : (
                            <Icon
                              className={`w-4 h-4 ${
                                isOk
                                  ? 'text-[#059669] dark:text-[#34D399]'
                                  : 'text-[#0284C7] dark:text-[#38BDF8]'
                              }`}
                            />
                          )}
                        </div>
                        <span className="font-mono text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                          {isRevealed && trace
                            ? trace.status === 'skipped'
                              ? 'Omitida'
                              : `${trace.durationMs} ms`
                            : `0${idle.number}`}
                        </span>
                      </div>

                      <div>
                        <div className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                          {idle.number}. {idle.title}
                        </div>
                        <div className="mt-1 font-mono text-[11px] font-semibold text-[#475569] dark:text-[#CBD5E1] leading-snug">
                          {isRevealed && trace ? trace.shortStatus : idle.idleHint}
                        </div>
                      </div>
                    </motion.button>

                    {idx < IDLE_STATIONS.length - 1 && (
                      <div className="flex items-center justify-center shrink-0">
                        <ArrowRight className="hidden lg:block w-4 h-4 text-[#64748B] dark:text-[#94A3B8]" />
                        <ArrowDown className="lg:hidden w-4 h-4 text-[#64748B] dark:text-[#94A3B8]" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Station Diagnostic Inspector */}
            {journey && inspectedStation ? (
              <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    Detalle · Estación {inspectedStation.number}: {inspectedStation.title}
                  </div>
                  <span
                    className={`font-mono text-xs font-extrabold ${
                      inspectedStation.status === 'ok'
                        ? 'text-[#047857] dark:text-[#6EE7B7]'
                        : inspectedStation.status === 'error'
                          ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                          : 'text-[#64748B] dark:text-[#94A3B8]'
                    }`}
                  >
                    {inspectedStation.shortStatus}
                  </span>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                  {inspectedStation.technicalSummary}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {inspectedStation.inspectPairs.map((pair) => (
                    <div
                      key={pair.label}
                      className="rounded-lg border border-[#E2ECF8] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] px-3 py-2"
                    >
                      <div className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                        {pair.label}
                      </div>
                      <div className="mt-0.5 font-mono text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC] break-all">
                        {pair.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg bg-[#F0F9FF] dark:bg-[#0C4A6E]/25 border border-[#BAE6FD] dark:border-[#0284C7]/35 px-3 py-2 text-xs text-[#075985] dark:text-[#BAE6FD]">
                  <strong>Diagnóstico en producción:</strong> {inspectedStation.diagnosisTip}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#152038] p-4 text-center text-xs text-[#475569] dark:text-[#94A3B8]">
                Pulsa <strong>&quot;Lanzar paquete&quot;</strong> para animar las 5 estaciones y luego haz clic en cada una para inspeccionar DNS, TLS, Firewall, Nginx y Docker.
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: CAJA DE SEGURIDAD APPSEC (100% SIMULATED & SAFE)             */}
      {/* =================================================================== */}
      {activeTab === 'appsec' && (
        <div className="space-y-5">
          {/* Sub-tabs for the 3 AppSec Challenges */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'sqli' as const, label: '1. SQL Injection' },
                  { id: 'xss' as const, label: '2. XSS (Cross-Site Scripting)' },
                  { id: 'secrets' as const, label: '3. Secretos en Git (.env)' },
                ] as const
              ).map((ch) => {
                const done = solvedChallenges.includes(ch.id);
                const active = activeChallenge === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      playSound?.('click');
                      setActiveChallenge(ch.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#0F172A] dark:bg-[#38BDF8] text-white dark:text-[#0F172A] border-[#0F172A] dark:border-[#38BDF8]'
                        : done
                          ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/30 border-[#6EE7B7] dark:border-[#10B981]/40 text-[#065F46] dark:text-[#A7F3D0]'
                          : 'bg-[#F8FAFC] dark:bg-[#152038] border-[#D6E4F5] dark:border-[#233252] text-[#334155] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                    {ch.label}
                  </button>
                );
              })}
            </div>

            {solvedChallenges.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSolvedChallenges([]);
                  saveSolvedAppSec([]);
                  setSqliSelectedPatch(null);
                  setXssSelectedPatch(null);
                  setSecretSteps({ gitignore: false, envVar: false, rotated: false });
                  setToastMessage(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#64748B] dark:text-[#94A3B8] hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar retos AppSec
              </button>
            )}
          </div>

          {/* CHALLENGE 1: SQL INJECTION */}
          {activeChallenge === 'sqli' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left: Controlled Vulnerable/Patched Login Sandbox */}
              <div className="lg:col-span-6 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                    Formulario de login simulado
                  </h4>
                  <span
                    className={`font-mono text-xs font-extrabold ${
                      sqliPatched
                        ? 'text-[#047857] dark:text-[#6EE7B7]'
                        : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                    }`}
                  >
                    {sqliPatched ? 'PARCHADO (Seguro)' : 'VULNERABLE'}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="sqli-email-input"
                      className="text-xs font-bold text-[#334155] dark:text-[#CBD5E1]"
                    >
                      Usuario / Email
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setSqliUserInput("' OR '1'='1");
                        setSqliTested(true);
                      }}
                      className="text-[11px] font-bold text-[#D97706] dark:text-[#FBBF24] hover:underline"
                    >
                      Probar payload &apos; OR &apos;1&apos;=&apos;1
                    </button>
                  </div>
                  <input
                    id="sqli-email-input"
                    type="text"
                    value={sqliUserInput}
                    onChange={(e) => setSqliUserInput(e.target.value)}
                    className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#152038] px-3 py-2 font-mono text-xs text-[#0F172A] dark:text-[#F8FAFC]"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      onMarkTried?.('netsec');
                      setSqliTested(true);
                      playSound?.(sqliHasPayload && !sqliPatched ? 'error' : 'click');
                    }}
                    className="btn-tactile-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Probar login en el motor simulado
                  </button>
                </div>

                {/* Live SQL Query Visualization */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    Consulta que recibe la base de datos en vivo
                  </div>
                  {sqliPatched ? (
                    <div className="rounded-xl bg-[#0B1220] p-3.5 font-mono text-xs text-[#A7F3D0] space-y-1.5 overflow-x-auto">
                      <div>
                        SELECT id, email FROM usuarios WHERE email = <strong className="text-[#38BDF8]">$1</strong> AND hash = <strong className="text-[#38BDF8]">$2</strong>;
                      </div>
                      <div className="text-[#94A3B8]">
                        Parámetro $1 (solo texto literal): {JSON.stringify(sqliUserInput)}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#0B1220] p-3.5 font-mono text-xs text-[#E2E8F0] overflow-x-auto leading-relaxed">
                      SELECT id, email FROM usuarios WHERE email = &apos;
                      <span className="bg-[#DC2626]/35 text-[#FCA5A5] px-1 rounded font-bold">
                        {sqliUserInput}
                      </span>
                      &apos; AND hash = &apos;***&apos;;
                    </div>
                  )}
                </div>

                {sqliTested && (
                  <div
                    className={`rounded-xl border p-3.5 text-xs leading-relaxed ${
                      sqliPatched
                        ? 'border-[#6EE7B7] dark:border-[#10B981]/40 bg-[#ECFDF5] dark:bg-[#064E3B]/30 text-[#065F46] dark:text-[#A7F3D0]'
                        : sqliHasPayload
                          ? 'border-[#FCA5A5] dark:border-[#EF4444]/40 bg-[#FEF2F2] dark:bg-[#7F1D1D]/30 text-[#991B1B] dark:text-[#FCA5A5]'
                          : 'border-[#BAE6FD] dark:border-[#0284C7]/40 bg-[#F0F9FF] dark:bg-[#0C4A6E]/25 text-[#075985] dark:text-[#BAE6FD]'
                    }`}
                  >
                    {sqliPatched ? (
                      <>
                        <strong>Ataque neutralizado:</strong> la consulta parametrizada buscó literalmente el texto{' '}
                        <code className="font-mono">{sqliUserInput}</code> → 0 filas devueltas. Acceso seguro.
                      </>
                    ) : sqliHasPayload ? (
                      <>
                        <strong>¡Fallo crítico detectado (SQL Injection)!</strong> Al concatenar el texto directamente, la condición{' '}
                        <code className="font-mono">&apos;1&apos;=&apos;1&apos;</code> siempre es verdadera y el login dejó pasar al usuario sin conocer la contraseña. Aplica el parche correcto a la derecha.
                      </>
                    ) : (
                      <>
                        Con una entrada normal no se nota el bug. Prueba escribir{' '}
                        <code className="font-mono">&apos; OR &apos;1&apos;=&apos;1</code> para observar la vulnerabilidad.
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Right: Choose the Correct Code Patch */}
              <div className="lg:col-span-6 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 sm:p-5 space-y-3.5">
                <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  Elige el parche correcto para cerrar la SQL Injection
                </h4>
                <div className="space-y-2.5">
                  {SQLI_PATCH_OPTIONS.map((opt) => {
                    const selected = sqliSelectedPatch === opt.id || (sqliPatched && opt.isCorrect);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectSqliPatch(opt.id)}
                        className={`w-full rounded-xl border p-3.5 text-left space-y-2 transition-all ${
                          selected
                            ? opt.isCorrect
                              ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#064E3B]/25'
                              : 'border-[#EF4444] bg-[#FEF2F2] dark:bg-[#7F1D1D]/25'
                            : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] hover:border-[#0284C7]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                            {opt.label}
                          </span>
                          {selected &&
                            (opt.isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-[#DC2626] dark:text-[#F87171] shrink-0" />
                            ))}
                        </div>
                        <pre className="rounded-lg bg-[#0B1220] text-[#E2E8F0] p-2.5 font-mono text-[11px] overflow-x-auto">
                          {opt.code}
                        </pre>
                        {selected && (
                          <p
                            className={`text-xs font-semibold leading-relaxed ${
                              opt.isCorrect
                                ? 'text-[#065F46] dark:text-[#A7F3D0]'
                                : 'text-[#991B1B] dark:text-[#FCA5A5]'
                            }`}
                          >
                            {opt.feedback}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* CHALLENGE 2: XSS (100% SAFE TEXT SIMULATION — NO dangerouslySetInnerHTML / NO eval) */}
          {activeChallenge === 'xss' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left: Simulated Comment Box */}
              <div className="lg:col-span-6 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                    Caja de comentarios simulada (entorno seguro)
                  </h4>
                  <span
                    className={`font-mono text-xs font-extrabold ${
                      xssPatched
                        ? 'text-[#047857] dark:text-[#6EE7B7]'
                        : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                    }`}
                  >
                    {xssPatched ? 'PARCHADO (Escapado)' : 'VULNERABLE (simulado)'}
                  </span>
                </div>

                <form onSubmit={handlePostSimulatedComment} className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="xss-comment-input"
                      className="text-xs font-bold text-[#334155] dark:text-[#CBD5E1]"
                    >
                      Escribe un comentario o prueba un payload XSS
                    </label>
                    <button
                      type="button"
                      onClick={() => setXssDraft("<script>alert('XSS simulado')</script>")}
                      className="text-[11px] font-bold text-[#D97706] dark:text-[#FBBF24] hover:underline"
                    >
                      Insertar &lt;script&gt; de prueba
                    </button>
                  </div>
                  <input
                    id="xss-comment-input"
                    type="text"
                    value={xssDraft}
                    onChange={(e) => setXssDraft(e.target.value)}
                    className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#152038] px-3 py-2 font-mono text-xs text-[#0F172A] dark:text-[#F8FAFC]"
                  />
                  <button
                    type="submit"
                    className="btn-tactile-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Publicar en caja simulada
                  </button>
                </form>

                {/* Rendered Comments (STRICTLY SAFE REACT TEXT NODES — ZERO RAW HTML INJECTION) */}
                <div className="space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    Salida observada en el muro de comentarios
                  </div>
                  {xssPostedComments.map((c) => (
                    <div
                      key={c.id}
                      className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                        c.flaggedAsXss && !c.renderedSafe
                          ? 'border-[#EF4444] bg-[#FEF2F2] dark:bg-[#7F1D1D]/25'
                          : c.flaggedAsXss && c.renderedSafe
                            ? 'border-[#6EE7B7] dark:border-[#10B981]/40 bg-[#ECFDF5] dark:bg-[#064E3B]/25'
                            : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038]'
                      }`}
                    >
                      {c.flaggedAsXss && !c.renderedSafe ? (
                        <>
                          <div className="font-extrabold text-[#B91C1C] dark:text-[#FCA5A5] flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            Simulación de alerta XSS (ningún script real fue ejecutado)
                          </div>
                          <p className="text-[#991B1B] dark:text-[#FECACA] leading-relaxed">
                            Si esta página usara <code className="font-mono">innerHTML</code>, el navegador habría ejecutado el payload{' '}
                            <code className="font-mono font-bold">{c.text}</code> con acceso a la sesión del usuario.
                          </p>
                        </>
                      ) : (
                        <>
                          {/* Safe text rendering via React JSX escaping */}
                          <p className="font-mono text-[#0F172A] dark:text-[#F8FAFC] break-all">
                            {c.text}
                          </p>
                          {c.flaggedAsXss && (
                            <div className="text-[11px] font-semibold text-[#047857] dark:text-[#6EE7B7] space-y-1">
                              <div>
                                Salida neutralizada como texto plano seguro (HTML escapado):
                              </div>
                              <code className="block rounded bg-[#0B1220] text-[#A7F3D0] px-2 py-1 overflow-x-auto">
                                {escapeHtmlPreview(c.text)}
                              </code>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Choose XSS Patch */}
              <div className="lg:col-span-6 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 sm:p-5 space-y-3.5">
                <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  Elige el parche correcto para neutralizar XSS
                </h4>
                <div className="space-y-2.5">
                  {XSS_PATCH_OPTIONS.map((opt) => {
                    const selected = xssSelectedPatch === opt.id || (xssPatched && opt.isCorrect);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectXssPatch(opt.id)}
                        className={`w-full rounded-xl border p-3.5 text-left space-y-2 transition-all ${
                          selected
                            ? opt.isCorrect
                              ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#064E3B]/25'
                              : 'border-[#EF4444] bg-[#FEF2F2] dark:bg-[#7F1D1D]/25'
                            : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] hover:border-[#0284C7]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                            {opt.label}
                          </span>
                          {selected &&
                            (opt.isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-[#DC2626] dark:text-[#F87171] shrink-0" />
                            ))}
                        </div>
                        <pre className="rounded-lg bg-[#0B1220] text-[#E2E8F0] p-2.5 font-mono text-[11px] overflow-x-auto">
                          {opt.code}
                        </pre>
                        {selected && (
                          <p
                            className={`text-xs font-semibold leading-relaxed ${
                              opt.isCorrect
                                ? 'text-[#065F46] dark:text-[#A7F3D0]'
                                : 'text-[#991B1B] dark:text-[#FCA5A5]'
                            }`}
                          >
                            {opt.feedback}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* CHALLENGE 3: SECRETS EXPOSED IN GIT (.env) */}
          {activeChallenge === 'secrets' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left: Simulated Git Staging Area with .env leak */}
              <div className="lg:col-span-6 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                    Simulador de repositorio Git antes de push
                  </h4>
                  <span
                    className={`font-mono text-xs font-extrabold ${
                      secretsPatched
                        ? 'text-[#047857] dark:text-[#6EE7B7]'
                        : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                    }`}
                  >
                    {secretsPatched ? 'PROTEGIDO' : 'FUGA DETECTADA'}
                  </span>
                </div>

                {/* Simulated git status */}
                <div className="rounded-xl bg-[#0B1220] p-3.5 font-mono text-xs space-y-2 overflow-x-auto">
                  <div className="text-[#7DD3FC] font-bold">$ git status --short</div>
                  <div className="text-[#A7F3D0]">M  src/payments.ts</div>
                  {secretSteps.gitignore ? (
                    <>
                      <div className="text-[#A7F3D0]">M  .gitignore  (ignora .env)</div>
                      <div className="text-[#94A3B8] line-through">A  .env  (retirado de staging)</div>
                    </>
                  ) : (
                    <div className="text-[#FCA5A5] font-bold">
                      A  .env  ← ¡PELIGRO! Contiene llaves privadas en texto plano
                    </div>
                  )}
                  {secretSteps.rotated && (
                    <div className="text-[#A7F3D0]">A  .env.example  (solo nombres de variables)</div>
                  )}
                </div>

                {/* Live file previews */}
                <div className="space-y-2.5">
                  <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] p-3 space-y-1.5">
                    <div className="text-[11px] font-extrabold font-mono text-[#64748B] dark:text-[#94A3B8]">
                      src/payments.ts
                    </div>
                    <pre className="rounded-lg bg-[#0B1220] text-[#E2E8F0] p-2.5 font-mono text-[11px] overflow-x-auto">
                      {secretSteps.envVar
                        ? "const paymentKey = process.env.API_PAYMENT_KEY;\nif (!paymentKey) throw new Error('Falta API_PAYMENT_KEY');"
                        : "const paymentKey = 'DEMO_KEY_EJEMPLO_NO_REAL_2026'; // ¡Hardcodeada!"}
                    </pre>
                  </div>

                  <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] p-3 space-y-1.5">
                    <div className="text-[11px] font-extrabold font-mono text-[#64748B] dark:text-[#94A3B8]">
                      {secretSteps.rotated ? '.env.example (seguro para Git)' : '.env (en riesgo de subirse)'}
                    </div>
                    <pre className="rounded-lg bg-[#0B1220] text-[#E2E8F0] p-2.5 font-mono text-[11px] overflow-x-auto">
                      {secretSteps.rotated
                        ? 'API_PAYMENT_KEY=\nDATABASE_URL=\n# La clave previa fue revocada y reemplazada por una nueva'
                        : 'API_PAYMENT_KEY=DEMO_KEY_EJEMPLO_NO_REAL_2026\nDATABASE_URL=postgres://demo:clave_simulada@db.local:5432/app'}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Right: 3-Step Remediation Console */}
              <div className="lg:col-span-6 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 sm:p-5 space-y-3.5">
                <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  Aplica las 3 defensas obligatorias para remediar el secreto en Git
                </h4>

                <div className="space-y-2.5">
                  {(
                    [
                      {
                        key: 'gitignore' as const,
                        title: '1. Añadir .env a .gitignore y quitarlo de staging',
                        cmd: 'echo ".env" >> .gitignore && git rm --cached .env',
                        done: secretSteps.gitignore,
                      },
                      {
                        key: 'envVar' as const,
                        title: '2. Usar variables de entorno en el servidor (process.env)',
                        cmd: 'const key = process.env.API_PAYMENT_KEY;',
                        done: secretSteps.envVar,
                      },
                      {
                        key: 'rotated' as const,
                        title: '3. Rotar la clave expuesta y subir solo .env.example',
                        cmd: 'Revocar llave vieja en el proveedor + crear .env.example vacío',
                        done: secretSteps.rotated,
                      },
                    ] as const
                  ).map((step) => (
                    <button
                      key={step.key}
                      type="button"
                      onClick={() => handleToggleSecretStep(step.key)}
                      className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                        step.done
                          ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#064E3B]/25'
                          : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] hover:border-[#0284C7]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                          {step.title}
                        </span>
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                            step.done
                              ? 'bg-[#059669] border-[#059669] text-white'
                              : 'border-[#CBD5E1] dark:border-[#475569]'
                          }`}
                        >
                          {step.done && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </div>
                      <div className="mt-1.5 font-mono text-[11px] text-[#475569] dark:text-[#94A3B8]">
                        {step.cmd}
                      </div>
                    </button>
                  ))}

                  {/* Distractor trap button teaching why deleting in a second commit is NOT enough */}
                  <button
                    type="button"
                    onClick={() => {
                      playSound?.('error');
                      setSecretWrongTrapMsg(
                        'Error común: borrar .env en un segundo commit NO elimina el secreto del historial de Git ni invalida la llave si ya se expuso. Debes ignorar .env, usar process.env y rotar la clave.'
                      );
                    }}
                    className="w-full rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-white/70 dark:bg-[#152038]/60 p-3 text-left text-xs font-bold text-[#475569] dark:text-[#94A3B8] hover:border-[#EF4444]"
                  >
                    Opción trampa: Solo borrar .env en otro commit y dejar la misma clave activa
                  </button>

                  {secretWrongTrapMsg && (
                    <div className="rounded-xl border border-[#FCA5A5] dark:border-[#EF4444]/40 bg-[#FEF2F2] dark:bg-[#7F1D1D]/25 p-3 text-xs font-semibold text-[#991B1B] dark:text-[#FCA5A5]">
                      {secretWrongTrapMsg}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer: Official OWASP Top 10 Reference */}
      <div className="pt-3 border-t border-[#E2ECF8] dark:border-[#1E2B48] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
        <span>Estándar internacional de referencia sobre vulnerabilidades web y buenas prácticas AppSec:</span>
        <a
          href="https://owasp.org/www-project-top-ten/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
        >
          OWASP Top 10 (Sitio oficial)
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
