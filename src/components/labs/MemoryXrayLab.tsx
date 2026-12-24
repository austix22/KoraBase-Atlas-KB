import React, { useEffect, useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { LabCommonProps } from './labTypes';
import {
  MEMORY_XRAY_PRESETS,
  MEMORY_XRAY_PRESET_BY_ID,
  XrayLanguage,
  XrayMemoryCell,
  XrayPresetId,
  resolveXrayPresetId,
} from '../../data/memoryXrayPresets';

type SpeedOption = 0.5 | 1 | 2;

export interface MemoryXrayLabProps extends Partial<LabCommonProps> {
  embedded?: boolean;
  initialPreset?: string;
  caption?: string;
  onOpenFullSimulator?: () => void;
}

const SPEED_INTERVAL_MS: Record<SpeedOption, number> = {
  0.5: 1850,
  1: 1050,
  2: 520,
};

const LANG_TABS: Array<{ id: XrayLanguage; label: string; short: string }> = [
  { id: 'pseudo', label: 'Pseudocódigo (ES)', short: 'Pseudo' },
  { id: 'python', label: 'Python', short: 'Python' },
  { id: 'javascript', label: 'JavaScript', short: 'JS' },
];

const TYPE_BADGE_STYLES: Record<XrayMemoryCell['type'], string> = {
  número:
    'bg-[#E0F2FE] dark:bg-[#0EA5E9]/18 text-[#0369A1] dark:text-[#7DD3FC] border-[#BAE6FD] dark:border-[#0EA5E9]/35',
  texto:
    'bg-[#FEF3C7] dark:bg-[#F59E0B]/18 text-[#B45309] dark:text-[#FCD34D] border-[#FDE68A] dark:border-[#F59E0B]/35',
  booleano:
    'bg-[#CCFBF1] dark:bg-[#0D9488]/18 text-[#0F766E] dark:text-[#5EEAD4] border-[#99F6E4] dark:border-[#0D9488]/35',
  lista:
    'bg-[#DBEAFE] dark:bg-[#2563EB]/18 text-[#1D4ED8] dark:text-[#93C5FD] border-[#BFDBFE] dark:border-[#2563EB]/35',
};

function renderInlineCodeText(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded-md bg-[#E0F2FE] dark:bg-[#172B4D] font-mono text-[12px] font-bold text-[#0369A1] dark:text-[#7DD3FC]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MemoryXrayLab: React.FC<MemoryXrayLabProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
  embedded = false,
  initialPreset,
  caption,
  onOpenFullSimulator,
}) => {
  const uniqueId = useId();
  const [presetId, setPresetId] = useState<XrayPresetId>(() =>
    resolveXrayPresetId(initialPreset)
  );
  const [language, setLanguage] = useState<XrayLanguage>('pseudo');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<SpeedOption>(1);

  // Sync preset when embedded lesson changes
  useEffect(() => {
    if (initialPreset) {
      setPresetId(resolveXrayPresetId(initialPreset));
      setStepIdx(0);
      setIsPlaying(false);
    }
  }, [initialPreset]);

  const preset = MEMORY_XRAY_PRESET_BY_ID[presetId];
  const totalSteps = preset.steps.length;
  const boundedStepIdx = Math.min(Math.max(0, stepIdx), totalSteps - 1);
  const currentStep = preset.steps[boundedStepIdx];
  const codeLines = preset.code[language];

  // Autoplay interval
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, SPEED_INTERVAL_MS[speed]);

    return () => window.clearInterval(timer);
  }, [isPlaying, speed, totalSteps]);

  const markUsed = () => {
    onMarkTried?.('rayosx');
  };

  const handleTogglePlay = () => {
    markUsed();
    if (isPlaying) {
      playSound?.('click');
      setIsPlaying(false);
      return;
    }
    playSound?.('step');
    if (boundedStepIdx >= totalSteps - 1) {
      setStepIdx(0);
    }
    setIsPlaying(true);
  };

  const handlePrev = () => {
    if (boundedStepIdx <= 0) return;
    markUsed();
    playSound?.('click');
    setIsPlaying(false);
    setStepIdx((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    if (boundedStepIdx >= totalSteps - 1) return;
    markUsed();
    playSound?.('step');
    setIsPlaying(false);
    setStepIdx((prev) => Math.min(totalSteps - 1, prev + 1));
  };

  const handleReset = () => {
    markUsed();
    playSound?.('toggle');
    setIsPlaying(false);
    setStepIdx(0);
  };

  const handleChangePreset = (nextId: XrayPresetId) => {
    markUsed();
    playSound?.('click');
    setIsPlaying(false);
    setPresetId(nextId);
    setStepIdx(0);
  };

  const progressPct = useMemo(
    () => Math.round(((boundedStepIdx + 1) / Math.max(1, totalSteps)) * 100),
    [boundedStepIdx, totalSteps]
  );

  const prevVarNames = useMemo(() => {
    if (boundedStepIdx === 0) return new Set<string>();
    return new Set(preset.steps[boundedStepIdx - 1].memory.map((m) => m.name));
  }, [preset, boundedStepIdx]);

  return (
    <div className="space-y-4">
      {/* Header & Preset Selector */}
      <div className="surface-tactile rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
              <Cpu className="w-4 h-4" />
              <span>
                {embedded
                  ? 'Micro-simulador interactivo · Rayos X de Memoria y Flujo'
                  : 'Etapa 1 · Simulador 100% offline'}
              </span>
            </div>
            <h3
              className={`${
                embedded ? 'text-lg sm:text-xl' : 'text-2xl sm:text-[26px]'
              } font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug`}
            >
              {embedded ? preset.title : 'Rayos X de Memoria y Flujo'}
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1] max-w-3xl">
              {renderInlineCodeText(caption ?? preset.summary)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {embedded && onOpenFullSimulator && (
              <button
                type="button"
                onClick={() => {
                  playSound?.('step');
                  onOpenFullSimulator();
                }}
                className="btn-tactile-soft inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#BAE6FD] dark:border-[#24426D] bg-[#F0F9FF] dark:bg-[#132544] text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] whitespace-nowrap"
              >
                Abrir en Simuladores
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {!embedded && onOpenModule && (
              <button
                type="button"
                onClick={() => {
                  playSound?.('click');
                  onOpenModule(preset.moduleId, undefined, 1);
                }}
                className="text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
              >
                Ver {preset.moduleLabel} →
              </button>
            )}
          </div>
        </div>

        {/* Preset Selector Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {MEMORY_XRAY_PRESETS.map((item) => {
            const active = item.id === presetId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleChangePreset(item.id)}
                className={`btn-tactile-soft px-3 py-1.5 rounded-full border text-xs font-bold transition-all whitespace-nowrap ${
                  active
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] text-[#334155] dark:text-[#D5DDF4]'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Playback Controls Bar */}
        <div className="pt-3 border-t border-[#D6E4F5] dark:border-[#233252] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="btn-tactile-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4" />
                  Pausar
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  {boundedStepIdx >= totalSteps - 1 ? 'Reproducir otra vez' : 'Play'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrev}
              disabled={boundedStepIdx <= 0}
              aria-label="Paso atrás"
              className="btn-tactile-soft inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] disabled:opacity-45 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              <span className="hidden sm:inline">Atrás</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={boundedStepIdx >= totalSteps - 1}
              aria-label="Paso siguiente"
              className="btn-tactile-soft inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] disabled:opacity-45 disabled:pointer-events-none"
            >
              <span className="hidden sm:inline">Siguiente</span>
              <ChevronRight className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reiniciar ejecución"
              className="btn-tactile-soft inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#334155] dark:text-[#CBD5E1]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reiniciar</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
            {/* Speed Selector */}
            <div
              role="group"
              aria-label="Velocidad de reproducción"
              className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0F172A]"
            >
              <span className="px-2 text-[11px] font-bold text-[#475569] dark:text-[#94A3B8]">
                Vel.
              </span>
              {([0.5, 1, 2] as const).map((spd) => {
                const active = speed === spd;
                return (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => {
                      playSound?.('click');
                      setSpeed(spd);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-mono text-xs font-extrabold transition-colors ${
                      active
                        ? 'bg-[#0284C7] text-white'
                        : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-white dark:hover:bg-[#1B2846]'
                    }`}
                  >
                    {spd}x
                  </button>
                );
              })}
            </div>

            {/* Step Counter & Mini Progress Bar */}
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums whitespace-nowrap">
                Paso {currentStep.stepNumber}/{totalSteps}
              </span>
              <div className="w-24 h-2 rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.2 }}
                  className="h-full bg-gradient-to-r from-[#0EA5E9] to-[#2563EB]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Panels: Left Code (1:1 synchronized) | Right RAM + Explanation + Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL: Step-by-Step Synchronized Code */}
        <div className="lg:col-span-6 surface-tactile rounded-2xl overflow-hidden flex flex-col">
          {/* Language Switcher Header */}
          <div className="px-4 py-3 border-b border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#141E36] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                Código paso a paso
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 border border-[#BAE6FD] dark:border-[#0EA5E9]/35 font-mono text-[11px] font-extrabold text-[#0369A1] dark:text-[#7DD3FC] tabular-nums">
                Línea {currentStep.line}
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Idioma del código"
              className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#0F172A]"
            >
              {LANG_TABS.map((tab) => {
                const active = language === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      playSound?.('toggle');
                      setLanguage(tab.id);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#0284C7] text-white'
                        : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F0F9FF] dark:hover:bg-[#16213B]'
                    }`}
                  >
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.short}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Code Listing with Animated Active Line Highlight */}
          <div className="p-3 sm:p-4 bg-[#0B1120] overflow-x-auto">
            <div className="min-w-[300px] space-y-1 font-mono text-xs sm:text-[13px]">
              {codeLines.map((lineText, idx) => {
                const lineNum = idx + 1;
                const isActive = lineNum === currentStep.line;
                return (
                  <div
                    key={`${presetId}-${lineNum}`}
                    className={`relative rounded-lg px-2.5 py-1.5 flex items-center gap-3 transition-colors ${
                      isActive ? 'text-white' : 'text-[#94A3B8]'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId={`xray-active-line-${uniqueId}`}
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-[#0EA5E9]/22 border-l-[3px] border-[#38BDF8] shadow-[inset_0_0_0_1px_rgba(56,189,248,0.28)]"
                      />
                    )}
                    <span className="relative z-10 w-6 text-right select-none text-[11px] font-bold tabular-nums opacity-70 shrink-0">
                      {lineNum}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`relative z-10 w-3 text-[10px] font-extrabold shrink-0 transition-opacity ${
                        isActive ? 'opacity-100 text-[#38BDF8]' : 'opacity-0'
                      }`}
                    >
                      ▶
                    </span>
                    <pre className="relative z-10 m-0 whitespace-pre font-mono leading-relaxed">
                      {lineText}
                    </pre>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Synchronization Note */}
          <div className="px-4 py-2.5 border-t border-[#1E293B] bg-[#0F172A] flex items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
            <span>
              Cambia entre Pseudocódigo, Python y JS: la línea activa permanece sincronizada 1:1.
            </span>
            {currentStep.phaseTag && (
              <span className="px-2 py-0.5 rounded-full bg-[#1E293B] text-[#7DD3FC] font-bold shrink-0">
                {currentStep.phaseTag}
              </span>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Visual RAM + Step Explanation + Console Output */}
        <div className="lg:col-span-6 space-y-4">
          {/* 1. Explicación en español de este paso */}
          <div className="surface-tactile rounded-2xl p-4 border-[#BAE6FD] dark:border-[#24426D] bg-gradient-to-r from-[#F0F9FF] to-[#F8FBFF] dark:from-[#10223E] dark:to-[#141E36]">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Qué acaba de pensar la computadora</span>
              </div>
              {currentStep.phaseTag && (
                <span className="px-2 py-0.5 rounded-full bg-white/80 dark:bg-[#0B1120]/60 border border-[#BAE6FD] dark:border-[#24426D] text-[11px] font-extrabold text-[#0369A1] dark:text-[#7DD3FC]">
                  {currentStep.phaseTag}
                </span>
              )}
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={`${presetId}-explain-${boundedStepIdx}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="text-sm sm:text-[15px] leading-relaxed font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                {renderInlineCodeText(currentStep.explanation)}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* 2. Memoria RAM Visual */}
          <div className="surface-tactile rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                <Cpu className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                <span>Memoria RAM visual</span>
              </div>
              <span className="font-mono text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                {currentStep.memory.length}{' '}
                {currentStep.memory.length === 1 ? 'caja activa' : 'cajas activas'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <AnimatePresence mode="popLayout">
                {currentStep.memory.map((cell) => {
                  const isMutated = currentStep.mutatedVars.includes(cell.name);
                  const isNewlyCreated = isMutated && !prevVarNames.has(cell.name);

                  return (
                    <motion.div
                      key={
                        isMutated
                          ? `${cell.name}-mut-${boundedStepIdx}`
                          : `${cell.name}-steady`
                      }
                      layout
                      initial={
                        isMutated
                          ? { opacity: 0.75, scale: 0.96 }
                          : { opacity: 1, scale: 1 }
                      }
                      animate={
                        isMutated
                          ? {
                              opacity: 1,
                              scale: [1, 1.045, 1],
                            }
                          : { opacity: 1, scale: 1 }
                      }
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ duration: 0.34, ease: 'easeOut' }}
                      className={`rounded-xl border p-3 space-y-2 transition-colors ${
                        isMutated
                          ? 'border-[#38BDF8] bg-[#E0F2FE]/70 dark:bg-[#0EA5E9]/16 shadow-[0_0_0_3px_rgba(56,189,248,0.18)]'
                          : 'border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0F172A]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-mono text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                            {cell.name}
                          </span>
                          <span className="font-mono text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                            {cell.address}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full border text-[10px] font-extrabold shrink-0 ${
                            TYPE_BADGE_STYLES[cell.type]
                          }`}
                        >
                          {cell.type}
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-base font-extrabold text-[#0369A1] dark:text-[#7DD3FC] break-all">
                          {cell.value}
                        </span>
                        {isMutated && (
                          <span className="px-1.5 py-0.5 rounded-md bg-[#0284C7] text-white text-[10px] font-extrabold shrink-0">
                            {isNewlyCreated ? 'Nueva' : 'Cambió'}
                          </span>
                        )}
                      </div>

                      {cell.note && (
                        <div className="text-[11px] font-medium text-[#475569] dark:text-[#94A3B8]">
                          {cell.note}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          {/* 3. Consola de salida */}
          <div className="surface-tactile rounded-2xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#1E293B] bg-[#0F172A] flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#E2E8F0]">
                <Terminal className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>Consola de salida</span>
              </div>
              <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
                {currentStep.consoleLines.length}{' '}
                {currentStep.consoleLines.length === 1 ? 'línea' : 'líneas'}
              </span>
            </div>
            <div className="p-3.5 bg-[#0B1120] min-h-[84px] font-mono text-xs sm:text-[13px] space-y-1.5">
              {currentStep.consoleLines.length === 0 ? (
                <div className="text-[#64748B] italic">
                  (Todavía no se ha impreso nada en consola…)
                </div>
              ) : (
                currentStep.consoleLines.map((line, idx) => (
                  <motion.div
                    key={`${presetId}-console-${idx}-${line}`}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-start gap-2 text-[#6EE7B7]"
                  >
                    <span className="text-[#38BDF8] select-none">&gt;</span>
                    <span>{line}</span>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
