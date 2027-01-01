import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Calculator,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  FlaskConical,
  GitBranch,
  Globe,
  Layers,
  MessageSquare,
  Server,
  ShieldCheck,
  Terminal,
} from '../lib/icons';
import { KoraBaseDbState } from '../types/atlas';
import { SoundKind } from '../lib/sound';
import { LAB_BY_ID, LAB_CATALOG, LabDifficulty, LabId } from './labs/labTypes';
import {
  AnimatedCounter,
  AnimatedGradientText,
  AnimatedProgressRing,
  AnimatedTextLine,
  LiveEqualizerBars,
  PulseBeaconDot,
} from './MotionPrimitives';
const FlowSequenceLab = lazy(() =>
  import('./labs/FlowSequenceLab').then((m) => ({ default: m.FlowSequenceLab }))
);
const MemorySandboxLab = lazy(() =>
  import('./labs/MemorySandboxLab').then((m) => ({ default: m.MemorySandboxLab }))
);
const WebBuilderLab = lazy(() =>
  import('./labs/WebBuilderLab').then((m) => ({ default: m.WebBuilderLab }))
);
const TerminalGitLab = lazy(() =>
  import('./labs/TerminalGitLab').then((m) => ({ default: m.TerminalGitLab }))
);
const SqlVisualLab = lazy(() =>
  import('./labs/SqlVisualLab').then((m) => ({ default: m.SqlVisualLab }))
);
const HttpInspectorLab = lazy(() =>
  import('./labs/HttpInspectorLab').then((m) => ({ default: m.HttpInspectorLab }))
);
const ApiConnectedLab = lazy(() =>
  import('./labs/ApiConnectedLab').then((m) => ({ default: m.ApiConnectedLab }))
);
const DockerVisualLab = lazy(() =>
  import('./labs/DockerVisualLab').then((m) => ({ default: m.DockerVisualLab }))
);
const WorkplaceScenariosLab = lazy(() =>
  import('./labs/WorkplaceScenariosLab').then((m) => ({ default: m.WorkplaceScenariosLab }))
);
const MemoryXrayLab = lazy(() =>
  import('./labs/MemoryXrayLab').then((m) => ({ default: m.MemoryXrayLab }))
);
const GitGraphLab = lazy(() =>
  import('./labs/GitGraphLab').then((m) => ({ default: m.GitGraphLab }))
);
const NetAppSecLab = lazy(() =>
  import('./labs/NetAppSecLab').then((m) => ({ default: m.NetAppSecLab }))
);
const NetTopologyCliLab = lazy(() =>
  import('./labs/NetTopologyCliLab').then((m) => ({ default: m.NetTopologyCliLab }))
);
const ProductionOpsBizLab = lazy(() =>
  import('./labs/ProductionOpsBizLab').then((m) => ({ default: m.ProductionOpsBizLab }))
);
const BusinessFinanceLab = lazy(() =>
  import('./labs/BusinessFinanceLab').then((m) => ({ default: m.BusinessFinanceLab }))
);

const LabLoadingFallback = (
  <div className="surface-tactile rounded-2xl p-8 text-center text-sm font-bold text-[#475569] dark:text-[#CBD5E1] animate-pulse">
    Cargando simulador interactivo...
  </div>
);

interface SimulatorsViewProps {
  dbState: KoraBaseDbState | null;
  triedLabIds: Set<LabId>;
  onMarkLabTried: (labId: LabId) => void;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  initialLabId?: LabId | null;
  onClearInitialLab?: () => void;
  galleryResetTick?: number;
  playSound: (kind: SoundKind) => void;
}

const LAB_ICONS: Record<LabId, React.ComponentType<{ className?: string }>> = {
  flujo: GitBranch,
  memoria: Cpu,
  web: Code2,
  terminal: Terminal,
  sql: Database,
  http: Globe,
  apifullstack: Database,
  docker: Box,
  laboral: MessageSquare,
  rayosx: Layers,
  gitgraph: GitBranch,
  netsec: ShieldCheck,
  netcli: Globe,
  prodops: Server,
  bizfin: Calculator,
};

const LAB_ACCENT_STYLES: Record<
  LabId,
  {
    iconTile: string;
    stageText: string;
    topBorder: string;
    miniPreview: string;
  }
> = {
  flujo: {
    iconTile: 'bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 border-[#BAE6FD] dark:border-[#0EA5E9]/35 text-[#0284C7] dark:text-[#38BDF8]',
    stageText: 'text-[#0284C7] dark:text-[#38BDF8]',
    topBorder: 'border-t-4 border-t-[#0EA5E9]',
    miniPreview: 'Entrada → Si (edad >= 18) → Salida',
  },
  memoria: {
    iconTile: 'bg-[#DBEAFE] dark:bg-[#2563EB]/15 border-[#BFDBFE] dark:border-[#2563EB]/35 text-[#2563EB] dark:text-[#60A5FA]',
    stageText: 'text-[#2563EB] dark:text-[#60A5FA]',
    topBorder: 'border-t-4 border-t-[#2563EB]',
    miniPreview: '0x01: total = 42  |  0x02: activo = True',
  },
  sql: {
    iconTile: 'bg-[#CCFBF1] dark:bg-[#0D9488]/15 border-[#99F6E4] dark:border-[#0D9488]/35 text-[#0F766E] dark:text-[#2DD4BF]',
    stageText: 'text-[#0F766E] dark:text-[#2DD4BF]',
    topBorder: 'border-t-4 border-t-[#0D9488]',
    miniPreview: 'SELECT nombre, total FROM pedidos JOIN ...',
  },
  terminal: {
    iconTile: 'bg-[#EEF2FF] dark:bg-[#6366F1]/15 border-[#C7D2FE] dark:border-[#6366F1]/35 text-[#4338CA] dark:text-[#A5B4FC]',
    stageText: 'text-[#4338CA] dark:text-[#A5B4FC]',
    topBorder: 'border-t-4 border-t-[#6366F1]',
    miniPreview: '$ git checkout -b feat/login && ls -la',
  },
  web: {
    iconTile: 'bg-[#FEF3C7] dark:bg-[#D97706]/15 border-[#FDE68A] dark:border-[#D97706]/35 text-[#B45309] dark:text-[#FBBF24]',
    stageText: 'text-[#B45309] dark:text-[#FBBF24]',
    topBorder: 'border-t-4 border-t-[#F59E0B]',
    miniPreview: 'display: grid; grid-template-columns: 1fr 1fr;',
  },
  http: {
    iconTile: 'bg-[#F5F3FF] dark:bg-[#8B5CF6]/15 border-[#DDD6FE] dark:border-[#8B5CF6]/35 text-[#6D28D9] dark:text-[#C4B5FD]',
    stageText: 'text-[#6D28D9] dark:text-[#C4B5FD]',
    topBorder: 'border-t-4 border-t-[#8B5CF6]',
    miniPreview: 'POST /api/tareas  →  201 Created (14 ms)',
  },
  apifullstack: {
    iconTile: 'bg-[#CCFBF1] dark:bg-[#0D9488]/15 border-[#99F6E4] dark:border-[#0D9488]/35 text-[#0F766E] dark:text-[#2DD4BF]',
    stageText: 'text-[#0F766E] dark:text-[#2DD4BF]',
    topBorder: 'border-t-4 border-t-[#14B8A6]',
    miniPreview: 'fetch() → Bearer Auth → INSERT $1, $2',
  },
  docker: {
    iconTile: 'bg-[#E0F2FE] dark:bg-[#0284C7]/15 border-[#7DD3FC] dark:border-[#38BDF8]/35 text-[#0369A1] dark:text-[#38BDF8]',
    stageText: 'text-[#0369A1] dark:text-[#38BDF8]',
    topBorder: 'border-t-4 border-t-[#0284C7]',
    miniPreview: 'caddy-proxy [UP] · api [UP] · postgres [UP]',
  },
  laboral: {
    iconTile: 'bg-[#FFE4E6] dark:bg-[#F43F5E]/15 border-[#FECDD3] dark:border-[#F43F5E]/35 text-[#BE123C] dark:text-[#FDA4AF]',
    stageText: 'text-[#BE123C] dark:text-[#FDA4AF]',
    topBorder: 'border-t-4 border-t-[#F43F5E]',
    miniPreview: 'Decisión Turno 1 → Impacto en Equipo & SLA',
  },
  rayosx: {
    iconTile: 'bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 border-[#7DD3FC] dark:border-[#0EA5E9]/40 text-[#0284C7] dark:text-[#38BDF8]',
    stageText: 'text-[#0284C7] dark:text-[#38BDF8]',
    topBorder: 'border-t-4 border-t-[#38BDF8]',
    miniPreview: 'Paso 0.5x · RAM en vivo + Puntero de línea',
  },
  gitgraph: {
    iconTile: 'bg-[#D1FAE5] dark:bg-[#059669]/15 border-[#6EE7B7] dark:border-[#10B981]/35 text-[#047857] dark:text-[#34D399]',
    stageText: 'text-[#047857] dark:text-[#34D399]',
    topBorder: 'border-t-4 border-t-[#10B981]',
    miniPreview: 'main ●──●──●  (HEAD → feat/pagos)',
  },
  netsec: {
    iconTile: 'bg-[#DBEAFE] dark:bg-[#2563EB]/15 border-[#93C5FD] dark:border-[#3B82F6]/35 text-[#1D4ED8] dark:text-[#60A5FA]',
    stageText: 'text-[#1D4ED8] dark:text-[#60A5FA]',
    topBorder: 'border-t-4 border-t-[#3B82F6]',
    miniPreview: 'DNS → TLS 1.3 Handshake → JWT + CORS OK',
  },
  netcli: {
    iconTile: 'bg-[#EEF2FF] dark:bg-[#6366F1]/15 border-[#C7D2FE] dark:border-[#6366F1]/35 text-[#4338CA] dark:text-[#A5B4FC]',
    stageText: 'text-[#4338CA] dark:text-[#A5B4FC]',
    topBorder: 'border-t-4 border-t-[#6366F1]',
    miniPreview: 'Router(config)# ip route 10.0.2.0/24 ...',
  },
  prodops: {
    iconTile: 'bg-[#FEF3C7] dark:bg-[#F59E0B]/15 border-[#FDE68A] dark:border-[#F59E0B]/35 text-[#B45309] dark:text-[#FBBF24]',
    stageText: 'text-[#B45309] dark:text-[#FBBF24]',
    topBorder: 'border-t-4 border-t-[#F59E0B]',
    miniPreview: 'Latencia p99: 840ms → Rollback / Escalar',
  },
  bizfin: {
    iconTile: 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#6EE7B7] dark:border-[#10B981]/35 text-[#047857] dark:text-[#6EE7B7]',
    stageText: 'text-[#047857] dark:text-[#6EE7B7]',
    topBorder: 'border-t-4 border-t-[#10B981]',
    miniPreview: 'MRR $4,200 · CAC $45 · LTV/CAC = 5.4x',
  },
};

const DIFFICULTY_STYLES: Record<LabDifficulty, string> = {
  Inicial:
    'bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/30',
  Intermedio:
    'bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 text-[#0369A1] dark:text-[#7DD3FC] border-[#BAE6FD] dark:border-[#0EA5E9]/30',
  Avanzado:
    'bg-[#FEF3C7] dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FCD34D] border-[#FDE68A] dark:border-[#F59E0B]/30',
};

export const SimulatorsView: React.FC<SimulatorsViewProps> = ({
  dbState,
  triedLabIds,
  onMarkLabTried,
  onOpenModule,
  initialLabId,
  onClearInitialLab,
  galleryResetTick = 0,
  playSound,
}) => {
  const [selectedLabId, setSelectedLabId] = useState<LabId | null>(initialLabId ?? null);
  const [stageFilter, setStageFilter] = useState<'all' | 1 | 2 | 3 | 4 | 5 | 6>('all');

  useEffect(() => {
    if (initialLabId) {
      setSelectedLabId(initialLabId);
      onClearInitialLab?.();
    }
  }, [initialLabId, onClearInitialLab]);

  useEffect(() => {
    if (galleryResetTick > 0 && !initialLabId) {
      setSelectedLabId(null);
    }
  }, [galleryResetTick, initialLabId]);

  const visibleLabs = useMemo(() => {
    if (stageFilter === 'all') return LAB_CATALOG;
    return LAB_CATALOG.filter((lab) => lab.stageNumber === stageFilter);
  }, [stageFilter]);

  const activeLabMeta = selectedLabId ? LAB_BY_ID[selectedLabId] : null;

  const handleOpenSimulator = (labId: LabId) => {
    playSound('step');
    setSelectedLabId(labId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-7 pb-16">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
            <FlaskConical className="w-4 h-4" />
            <span>Laboratorios interactivos · 100% offline en tu navegador</span>
          </div>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            <AnimatedGradientText>Simuladores</AnimatedGradientText>
          </h1>
          <p className="mt-2 text-base leading-relaxed text-[#334155] dark:text-[#D6DCF2]">
            <AnimatedTextLine>
              Experimenta sin miedo a romper nada: ejecuta lógica paso a paso, consulta tablas SQL animadas, practica Git/Terminal, construye interfaces, prueba APIs HTTP, levanta contenedores Docker y entrena escenarios laborales reales en local.
            </AnimatedTextLine>
          </p>
        </div>

        <div className="surface-tactile self-start lg:self-auto rounded-2xl px-4 py-2.5 flex items-center gap-3 shrink-0">
          <AnimatedProgressRing
            percent={Math.round((triedLabIds.size / Math.max(1, LAB_CATALOG.length)) * 100)}
            size={42}
            strokeWidth={4}
            strokeColor="#0EA5E9"
          >
            <span className="font-mono text-[11px] font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
              <AnimatedCounter value={triedLabIds.size} />
            </span>
          </AnimatedProgressRing>
          <div>
            <div className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] flex items-center gap-1.5">
              <PulseBeaconDot />
              <span>Simuladores probados</span>
            </div>
            <span className="font-mono text-sm font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums inline-flex items-center gap-2">
              {triedLabIds.size}/{LAB_CATALOG.length}
              {dbState ? ' · .db' : ''}
              <LiveEqualizerBars />
            </span>
          </div>
        </div>
      </div>

      {/* Mode A: Visual Gallery with Featured Live Studio Bento + Distinct Lab Cards */}
      {!selectedLabId && (
        <div className="space-y-7">
          {/* Featured Live Studio Bento Spotlight (Light-first + Dark mode) */}
          {stageFilter === 'all' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {(
                [
                  {
                    id: 'sql' as LabId,
                    tag: 'SQL EN VIVO',
                    title: 'SQL Studio Relacional',
                    preview: 'SELECT c.nombre, SUM(p.total)\nFROM clientes c JOIN pedidos p;',
                    accent: 'text-[#059669] dark:text-[#34D399]',
                    border: 'hover:border-[#10B981]/60',
                  },
                  {
                    id: 'http' as LabId,
                    tag: 'MINI-POSTMAN',
                    title: 'Inspector HTTP & APIs',
                    preview: 'POST /api/tareas  [Bearer OK]\n→ 201 Created · 14 ms',
                    accent: 'text-[#0284C7] dark:text-[#38BDF8]',
                    border: 'hover:border-[#38BDF8]/60',
                  },
                  {
                    id: 'docker' as LabId,
                    tag: 'CONTENEDORES',
                    title: 'Docker Compose Lab',
                    preview: 'caddy-proxy  [UP] :443\npostgres-db  [UP] vol:pg_data',
                    accent: 'text-[#4F46E5] dark:text-[#A5B4FC]',
                    border: 'hover:border-[#818CF8]/60',
                  },
                ]
              ).map((spot) => (
                <motion.button
                  key={spot.id}
                  type="button"
                  whileHover={{ y: -4, scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleOpenSimulator(spot.id)}
                  className={`h-full text-left rounded-2xl border border-[#C7DCF2] dark:border-[#1E293B] bg-[#F4F8FF] dark:bg-[#0B1120] text-[#0F172A] dark:text-white p-5 flex flex-col justify-between gap-4 shadow-sm transition-all cursor-pointer ${spot.border}`}
                >
                  <div className="space-y-2.5 w-full">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-extrabold uppercase tracking-wider ${spot.accent}`}>
                        <PulseBeaconDot colorClass="bg-current" ringClass="bg-current" />
                        {spot.tag}
                      </span>
                      <span className="text-xs font-bold text-[#475569] dark:text-[#94A3B8]">Destacado →</span>
                    </div>
                    <div className="text-lg font-extrabold text-[#0F172A] dark:text-white">{spot.title}</div>
                    <pre className="rounded-xl bg-white dark:bg-[#131C31] border border-[#D6E4F5] dark:border-white/10 px-3 py-2.5 font-mono text-xs leading-5 text-[#1E293B] dark:text-[#E2E8F0] overflow-x-auto">
                      {spot.preview}
                    </pre>
                  </div>
                </motion.button>
              ))}
            </div>
          )}

          {/* Stage Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `Todos (${LAB_CATALOG.length})` },
                { id: 1, label: 'Etapa 1 · Fundamentos' },
                { id: 2, label: 'Etapa 2 · Código y Git' },
                { id: 3, label: 'Etapa 3 · Web y APIs' },
                { id: 4, label: 'Etapa 4 · Infraestructura' },
                { id: 5, label: 'Etapa 5 · Producción y Empresa' },
                { id: 6, label: 'Etapa 6 · Equipo y Trabajo' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  playSound('click');
                  setStageFilter(opt.id);
                }}
                className={`btn-tactile-soft px-4 py-2 rounded-full text-sm font-bold border transition-all whitespace-nowrap cursor-pointer ${
                  stageFilter === opt.id
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] text-[#334155] dark:text-[#D5DDF4]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Visual Cards Grid — Distinct Stage Top Stripes & Crisp Mono Preview (no inner box clutter) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleLabs.map((lab, idx) => {
              const Icon = LAB_ICONS[lab.id];
              const accent = LAB_ACCENT_STYLES[lab.id];
              const tried = triedLabIds.has(lab.id);

              return (
                <motion.article
                  key={lab.id}
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.12 }}
                  whileHover={{ y: -5, scale: 1.01 }}
                  transition={{ duration: 0.28, delay: Math.min(idx * 0.035, 0.22), ease: [0.22, 1, 0.36, 1] }}
                  className={`surface-tactile atlas-card rounded-2xl p-6 flex flex-col justify-between gap-5 ${accent.topBorder}`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${accent.iconTile}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${DIFFICULTY_STYLES[lab.difficulty]}`}
                        >
                          {lab.difficulty}
                        </span>
                        {tried && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] border border-[#A7F3D0] dark:border-[#10B981]/30">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Probado
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className={`text-xs font-extrabold ${accent.stageText}`}>
                        {lab.stageLabel}
                      </div>
                      <h2 className="mt-1 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                        {lab.title}
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1] line-clamp-2">
                        {lab.subtitle}
                      </p>
                    </div>

                    {/* Crisp Mono Preview Strip (Light-first + Dark mode) */}
                    <div className="rounded-xl bg-[#F1F6FC] dark:bg-[#0F172A] border border-[#D6E4F5] dark:border-[#1E293B] px-3 py-2 font-mono text-xs text-[#0369A1] dark:text-[#7DD3FC] truncate">
                      {accent.miniPreview}
                    </div>
                  </div>

                  {/* Clean Aligned Footer */}
                  <div className="pt-3.5 border-t border-[#E2E8F0] dark:border-[#233252] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        onOpenModule(lab.moduleId, undefined, 1);
                      }}
                      className="font-mono text-xs font-bold text-[#475569] dark:text-[#94A3B8] hover:text-[#0284C7] dark:hover:text-[#38BDF8] hover:underline truncate cursor-pointer"
                      title={`Ir al módulo ${lab.moduleLabel}`}
                    >
                      {lab.moduleLabel}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenSimulator(lab.id)}
                      className="btn-tactile-primary shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer"
                    >
                      <span>Abrir</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode B: Active Interactive Simulator */}
      {selectedLabId && activeLabMeta && (
        <div className="space-y-5">
          {/* Top Navigation Bar: Back to Gallery + Quick Switcher */}
          <div className="surface-tactile rounded-2xl p-3.5 sm:p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setSelectedLabId(null);
                  }}
                  className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  <ArrowLeft className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                  Volver a la galería
                </button>
                <span className="text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                  {activeLabMeta.stageLabel} · Dificultad: {activeLabMeta.difficulty}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  onOpenModule(activeLabMeta.moduleId, undefined, 1);
                }}
                className="text-xs sm:text-sm font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
              >
                Abrir módulo {activeLabMeta.moduleLabel} →
              </button>
            </div>

            {/* Compact Single-Row Horizontal Switcher (keeps simulator front-and-center!) */}
            <div
              role="tablist"
              aria-label="Cambiar de simulador interactivo"
              className="flex items-center gap-2 overflow-x-auto pb-1"
            >
              {LAB_CATALOG.map((lab) => {
                const Icon = LAB_ICONS[lab.id];
                const active = selectedLabId === lab.id;
                const tried = triedLabIds.has(lab.id);
                return (
                  <button
                    key={lab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      playSound('click');
                      setSelectedLabId(lab.id);
                    }}
                    className={`btn-tactile-soft relative rounded-xl border px-3 py-2 text-left inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'atlas-pastel-active'
                        : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] text-[#334155] dark:text-[#D5DDF4]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active
                          ? 'text-[#0C4A6E] dark:text-[#F0F9FF]'
                          : 'text-[#0284C7] dark:text-[#38BDF8]'
                      }`}
                    />
                    <span className="text-xs font-extrabold leading-tight">
                      {lab.shortLabel}
                    </span>
                    {tried && (
                      <CheckCircle2
                        aria-label="Probado"
                        className={`w-3.5 h-3.5 shrink-0 ${
                          active
                            ? 'text-[#0C4A6E] dark:text-[#F0F9FF]'
                            : 'text-[#55967F] dark:text-[#9EE6CA]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lazy-Mounted Active Laboratory */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedLabId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <Suspense fallback={LabLoadingFallback}>
              {selectedLabId === 'flujo' && (
                <FlowSequenceLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'memoria' && (
                <MemorySandboxLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'web' && (
                <WebBuilderLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'terminal' && (
                <TerminalGitLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'sql' && (
                <SqlVisualLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'http' && (
                <HttpInspectorLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'apifullstack' && (
                <ApiConnectedLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'docker' && (
                <DockerVisualLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'laboral' && (
                <WorkplaceScenariosLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'rayosx' && (
                <MemoryXrayLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'gitgraph' && (
                <GitGraphLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'netsec' && (
                <NetAppSecLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'netcli' && (
                <NetTopologyCliLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'prodops' && (
                <ProductionOpsBizLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              {selectedLabId === 'bizfin' && (
                <BusinessFinanceLab
                  playSound={playSound}
                  onOpenModule={onOpenModule}
                  onMarkTried={onMarkLabTried}
                />
              )}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
