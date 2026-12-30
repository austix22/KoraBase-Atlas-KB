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
  }
> = {
  flujo: {
    iconTile:
      'bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 border-[#BAE6FD] dark:border-[#0EA5E9]/35 text-[#0284C7] dark:text-[#38BDF8]',
    stageText: 'text-[#0284C7] dark:text-[#38BDF8]',
  },
  memoria: {
    iconTile:
      'bg-[#DBEAFE] dark:bg-[#2563EB]/15 border-[#BFDBFE] dark:border-[#2563EB]/35 text-[#2563EB] dark:text-[#60A5FA]',
    stageText: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  sql: {
    iconTile:
      'bg-[#CCFBF1] dark:bg-[#0D9488]/15 border-[#99F6E4] dark:border-[#0D9488]/35 text-[#0F766E] dark:text-[#2DD4BF]',
    stageText: 'text-[#0F766E] dark:text-[#2DD4BF]',
  },
  terminal: {
    iconTile:
      'bg-[#E0F2FE] dark:bg-[#0284C7]/15 border-[#BAE6FD] dark:border-[#0284C7]/35 text-[#0369A1] dark:text-[#38BDF8]',
    stageText: 'text-[#0369A1] dark:text-[#38BDF8]',
  },
  web: {
    iconTile:
      'bg-[#FEF3C7] dark:bg-[#D97706]/15 border-[#FDE68A] dark:border-[#D97706]/35 text-[#B45309] dark:text-[#FBBF24]',
    stageText: 'text-[#B45309] dark:text-[#FBBF24]',
  },
  http: {
    iconTile:
      'bg-[#DBEAFE] dark:bg-[#2563EB]/15 border-[#BFDBFE] dark:border-[#2563EB]/35 text-[#1D4ED8] dark:text-[#60A5FA]',
    stageText: 'text-[#1D4ED8] dark:text-[#60A5FA]',
  },
  apifullstack: {
    iconTile:
      'bg-[#CCFBF1] dark:bg-[#0D9488]/15 border-[#99F6E4] dark:border-[#0D9488]/35 text-[#0F766E] dark:text-[#2DD4BF]',
    stageText: 'text-[#0F766E] dark:text-[#2DD4BF]',
  },
  docker: {
    iconTile:
      'bg-[#E0F2FE] dark:bg-[#0284C7]/15 border-[#7DD3FC] dark:border-[#38BDF8]/35 text-[#0369A1] dark:text-[#38BDF8]',
    stageText: 'text-[#0369A1] dark:text-[#38BDF8]',
  },
  laboral: {
    iconTile:
      'bg-[#CCFBF1] dark:bg-[#0D9488]/15 border-[#99F6E4] dark:border-[#0D9488]/35 text-[#0F766E] dark:text-[#2DD4BF]',
    stageText: 'text-[#0F766E] dark:text-[#2DD4BF]',
  },
  rayosx: {
    iconTile:
      'bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 border-[#7DD3FC] dark:border-[#0EA5E9]/40 text-[#0284C7] dark:text-[#38BDF8]',
    stageText: 'text-[#0284C7] dark:text-[#38BDF8]',
  },
  gitgraph: {
    iconTile:
      'bg-[#D1FAE5] dark:bg-[#059669]/15 border-[#6EE7B7] dark:border-[#10B981]/35 text-[#047857] dark:text-[#34D399]',
    stageText: 'text-[#047857] dark:text-[#34D399]',
  },
  netsec: {
    iconTile:
      'bg-[#DBEAFE] dark:bg-[#2563EB]/15 border-[#93C5FD] dark:border-[#3B82F6]/35 text-[#1D4ED8] dark:text-[#60A5FA]',
    stageText: 'text-[#1D4ED8] dark:text-[#60A5FA]',
  },
  netcli: {
    iconTile:
      'bg-[#E0F2FE] dark:bg-[#0284C7]/15 border-[#7DD3FC] dark:border-[#38BDF8]/35 text-[#0369A1] dark:text-[#38BDF8]',
    stageText: 'text-[#0369A1] dark:text-[#38BDF8]',
  },
  prodops: {
    iconTile:
      'bg-[#CCFBF1] dark:bg-[#0D9488]/15 border-[#5EEAD4] dark:border-[#14B8A6]/35 text-[#0F766E] dark:text-[#2DD4BF]',
    stageText: 'text-[#0F766E] dark:text-[#2DD4BF]',
  },
  bizfin: {
    iconTile:
      'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#6EE7B7] dark:border-[#10B981]/35 text-[#047857] dark:text-[#6EE7B7]',
    stageText: 'text-[#047857] dark:text-[#6EE7B7]',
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
      {/* Airy SaaS Hero Banner for Simulators */}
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
          <path d="M -30 40 Q 340 190 760 90 T 1140 175" stroke="#C7D2FE" strokeWidth="1.5" strokeDasharray="5 7" />
          <circle cx="990" cy="175" r="76" stroke="#FDE68A" strokeWidth="1.6" strokeDasharray="5 6" />
          <circle cx="920" cy="42" r="7" fill="#EC4899" opacity="0.55" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-[700px]">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEF3C7] dark:bg-[#F59E0B]/15 border border-[#FDE68A] dark:border-[#F59E0B]/35 text-xs font-extrabold uppercase tracking-wider text-[#B45309] dark:text-[#FDE68A]">
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Laboratorios interactivos · 100% offline en tu navegador</span>
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#13163B] dark:text-white">
              Simuladores en vivo
            </h1>
            <p className="mt-2 text-base leading-relaxed text-[#47507A] dark:text-[#D6DCF2]">
              Experimenta sin miedo a romper nada: ejecuta lógica paso a paso, consulta tablas SQL animadas, practica Git/Terminal, construye interfaces, prueba APIs HTTP, levanta contenedores Docker y entrena escenarios laborales reales en local.
            </p>
          </div>

          <div className="self-start lg:self-auto rounded-2xl bg-white/95 dark:bg-[#151A3B] border border-[#DCE0F4] dark:border-[#2B3466] px-4 py-3 flex items-center gap-3 shrink-0 shadow-2xs">
            <div className="text-xs font-bold text-[#47507A] dark:text-[#CBD5E1]">
              Simuladores probados
            </div>
            <span className="font-mono text-base font-extrabold text-[#4F46E5] dark:text-[#A5B4FC] tabular-nums">
              {triedLabIds.size}/{LAB_CATALOG.length}
              {dbState ? ' · .db' : ''}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Mode A: Visual Gallery of all 7 offline simulators */}
      {!selectedLabId && (
        <div className="space-y-6">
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
                className={`btn-tactile-soft px-4 py-2 rounded-full text-sm font-bold border transition-all whitespace-nowrap ${
                  stageFilter === opt.id
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] text-[#334155] dark:text-[#D5DDF4]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Visual Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleLabs.map((lab, idx) => {
              const Icon = LAB_ICONS[lab.id];
              const accent = LAB_ACCENT_STYLES[lab.id];
              const tried = triedLabIds.has(lab.id);

              return (
                <motion.article
                  key={lab.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.24, delay: Math.min(idx * 0.04, 0.24) }}
                  className="surface-tactile atlas-card rounded-[22px] p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    {/* Top row: Icon + Stage + Difficulty */}
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${accent.iconTile}`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold border ${DIFFICULTY_STYLES[lab.difficulty]}`}
                        >
                          {lab.difficulty}
                        </span>
                        {tried && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] border border-[#A7F3D0] dark:border-[#10B981]/30">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Probado
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Stage & Title */}
                    <div>
                      <div className={`text-xs font-extrabold ${accent.stageText}`}>
                        {lab.stageLabel}
                      </div>
                      <h2 className="mt-1 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                        {lab.title}
                      </h2>
                    </div>

                    {/* Qué simula */}
                    <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0F172A] p-3.5">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                        Qué simula
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                        {lab.simulatesSummary}
                      </p>
                    </div>
                  </div>

                  {/* Footer metadata + CTA */}
                  <div className="pt-4 border-t border-[#D6E4F5] dark:border-[#233252] space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                      <span>Módulo vinculado</span>
                      <button
                        type="button"
                        onClick={() => {
                          playSound('click');
                          onOpenModule(lab.moduleId, undefined, 1);
                        }}
                        className="font-mono font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline truncate"
                      >
                        {lab.moduleLabel}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenSimulator(lab.id)}
                      className="btn-tactile-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-extrabold transition-all"
                    >
                      Abrir simulador
                      <ArrowRight className="w-4 h-4" />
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

            {/* Compact 9-lab switcher */}
            <div
              role="tablist"
              aria-label="Cambiar de simulador interactivo"
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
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
                    className={`btn-tactile-soft relative rounded-xl border px-3 py-2 text-left flex items-center gap-2 ${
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
                    <span className="text-xs font-extrabold leading-tight truncate flex-1">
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
