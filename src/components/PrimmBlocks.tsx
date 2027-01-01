import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Lightbulb,
  ListTree,
  Monitor,
  RotateCcw,
  ShieldCheck,
  Terminal,
} from '../lib/icons';
import {
  LessonCommonMistakeBlock,
  LocalBridgeSpec,
  PredictionGateSpec,
} from '../types/atlas';
import { SoundKind } from '../lib/sound';
import {
  clearPredictionAnswer,
  loadLocalBridgeChecked,
  loadPredictionAnswer,
  saveLocalBridgeChecked,
  savePredictionAnswer,
} from '../lib/primmStorage';

export const PrimmRealProblemBanner: React.FC<{
  problem: string;
}> = ({ problem }) => (
  <div className="border-l-4 border-[#0EA5E9] pl-4 sm:pl-5 py-1.5 space-y-1">
    <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
      Por qué importa en el mundo real
    </div>
    <p className="text-base leading-relaxed font-medium text-[#0F172A] dark:text-[#F8FAFC]">
      {problem}
    </p>
  </div>
);

/**
 * 1. Componente "Predice antes de ejecutar" (`predictionGate`)
 * - 4-10 line snippet + concrete question + 3-4 plausible options
 * - Explanation, step-by-step trace, and distractor notes stay HIDDEN until user commits
 * - Persisted per lesson in localStorage
 */
export const PredictionGateCard: React.FC<{
  lessonId: string;
  gate: PredictionGateSpec;
  playSound: (kind: SoundKind) => void;
}> = ({ lessonId, gate, playSound }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const saved = loadPredictionAnswer(lessonId);
    if (saved && gate.options.some((o) => o.id === saved.selectedOptionId)) {
      setSelectedId(saved.selectedOptionId);
      setRevealed(true);
    } else {
      setSelectedId(null);
      setRevealed(false);
    }
  }, [lessonId, gate.options]);

  const selectedOption = gate.options.find((opt) => opt.id === selectedId) ?? null;
  const distractorOptions = gate.options.filter((opt) => !opt.isCorrect && opt.whyTrap);

  const handleConfirm = () => {
    if (!selectedOption) return;
    setRevealed(true);
    savePredictionAnswer(lessonId, selectedOption.id, selectedOption.isCorrect);
    playSound(selectedOption.isCorrect ? 'success' : 'step');
  };

  const handleReset = () => {
    playSound('click');
    clearPredictionAnswer(lessonId);
    setSelectedId(null);
    setRevealed(false);
  };

  return (
    <section
      aria-label="Predice antes de ejecutar"
      className="w-full space-y-5"
    >
      {/* Centered Challenge Header (no outer white box!) */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF2FF] dark:bg-[#6366F1]/20 text-xs font-extrabold uppercase tracking-wider text-[#4F46E5] dark:text-[#A5B4FC]">
            Reto de predicción · Antes de ejecutar
          </span>
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#475569] dark:text-[#CBD5E1] tabular-nums">
            {gate.codeLanguage && <span>{gate.codeLanguage}</span>}
            {gate.codeLanguage && <span aria-hidden="true">·</span>}
            <span>{gate.codeLines.length} líneas</span>
            {revealed && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#0F766E] dark:text-[#9EE6CA] font-bold">
                  ✓ Guardado
                </span>
              </>
            )}
          </div>
        </div>
        <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-white leading-snug">
          {gate.question}
        </h3>
      </div>

      {/* Sleek Dark Code Stage with Mac Window Chrome */}
      <div className="rounded-2xl bg-[#0B1120] border border-[#1E293B] shadow-lg shadow-slate-900/15 overflow-hidden">
        <div className="px-4 py-2 bg-[#11192E] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF24]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" />
          </div>
          <span className="font-mono text-[11px] font-bold text-[#94A3B8]">
            {gate.codeLanguage || 'Código'}
          </span>
        </div>
        <pre className="p-4 sm:p-5 font-mono text-[13.5px] leading-7 text-[#F8FAFC] overflow-x-auto">
          {gate.codeLines.map((line, i) => (
            <div key={i} className="flex gap-3.5">
              <span className="w-5 text-right text-xs text-[#64748B] select-none tabular-nums">
                {i + 1}
              </span>
              <span className="whitespace-pre">{line}</span>
            </div>
          ))}
        </pre>
      </div>

      {/* Tactile Interactive Option Cards with Bold Letter Badges */}
      <div className="grid grid-cols-1 gap-3" role="radiogroup" aria-label="Opciones de predicción">
        {gate.options.map((opt, idx) => {
          const isPicked = selectedId === opt.id;
          const letter = String.fromCharCode(65 + idx);
          let stateClasses =
            'border-[#F2E2CC] dark:border-[#382B22] border-b-[4px] bg-[#FFFDF9] dark:bg-[#211A14] text-[#291D14] dark:text-[#FFF8F0] hover:border-[#F97316] hover:-translate-y-0.5';
          let badgeClasses =
            'bg-[#FFF7ED] dark:bg-[#2D2219] border border-[#FED7AA] dark:border-[#4A3828] text-[#C2410C] dark:text-[#FDBA74]';

          if (revealed) {
            if (opt.isCorrect) {
              stateClasses =
                'border-[#047857] border-b-[4px] bg-[#ECFDF5] dark:bg-[#0D2E25] text-[#065F46] dark:text-[#A7F3D0]';
              badgeClasses = 'bg-[#10B981] text-white';
            } else if (isPicked && !opt.isCorrect) {
              stateClasses =
                'border-[#E11D48] border-b-[4px] bg-[#FFF1F2] dark:bg-[#2F1320] text-[#9F1239] dark:text-[#FDA4AF]';
              badgeClasses = 'bg-[#FF5E7E] text-white';
            } else {
              stateClasses =
                'border-[#F2E2CC] dark:border-[#382B22] bg-[#FDF6EC] dark:bg-[#1B1510] text-[#78614E] dark:text-[#A89482] opacity-65';
            }
          } else if (isPicked) {
            stateClasses =
              'border-[#F97316] border-b-[4px] bg-[#FFEDD5] dark:bg-[#3A2414] text-[#7C2D12] dark:text-white -translate-y-0.5';
            badgeClasses = 'bg-[#F97316] text-white';
          }

          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isPicked}
              disabled={revealed}
              onClick={() => {
                playSound('click');
                setSelectedId(opt.id);
              }}
              className={`w-full text-left rounded-2xl border-2 px-4 py-3.5 text-sm transition-all flex items-center gap-3.5 cursor-pointer disabled:cursor-default ${stateClasses}`}
            >
              <span
                className={`w-8 h-8 rounded-xl font-mono text-xs font-extrabold flex items-center justify-center shrink-0 transition-colors ${badgeClasses}`}
              >
                {letter}
              </span>
              <span className="font-mono text-[13.5px] font-semibold leading-relaxed break-words flex-1">
                {opt.label}
              </span>
              {revealed && opt.isCorrect && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#10B981]/15 text-xs font-sans font-extrabold text-[#047857] dark:text-[#6EE7B7] shrink-0">
                  ✓ Correcta
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Commitment Gate: explanation & trace remain completely hidden until user answers */}
      {!revealed ? (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
            Elige una opción para comprometerte con tu hipótesis y desbloquear la traza paso a paso.
          </span>
          <button
            type="button"
            disabled={!selectedOption}
            onClick={handleConfirm}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold transition-all whitespace-nowrap ${
              selectedOption
                ? 'btn-tactile-primary'
                : 'border border-[#D6E4F5] dark:border-[#233252] bg-[#F1F5F9] dark:bg-[#16213B] text-[#94A3B8] cursor-not-allowed'
            }`}
          >
            <Eye className="w-4 h-4" />
            Comprobar predicción
          </button>
        </div>
      ) : (
        <div
          className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${
            selectedOption?.isCorrect
              ? 'border-[#86EFAC] dark:border-[#1E5945] bg-[#F2FBF7] dark:bg-[#0E2420]'
              : 'border-[#FCD34D] dark:border-[#5B451B] bg-[#FFFBEB] dark:bg-[#231C10]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              {selectedOption?.isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488] dark:text-[#2DD4BF] shrink-0" />
                  <span>¡Acertaste la predicción! Así lo ejecuta la máquina</span>
                </>
              ) : (
                <>
                  <Lightbulb className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24] shrink-0" />
                  <span>Buena hipótesis — aquí ves qué ocurrió paso a paso</span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#475569] dark:text-[#CBD5E1] hover:text-[#0284C7] dark:hover:text-[#38BDF8] whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Volver a intentar
            </button>
          </div>

          <p className="text-sm leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
            {gate.explanation}
          </p>

          {/* Exact step-by-step trace */}
          {gate.stepByStepTrace.length > 0 && (
            <div className="pt-3 border-t border-[#CBD5E1]/60 dark:border-[#334155]/60 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                <ListTree className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
                <span>Traza exacta paso a paso</span>
              </div>
              <ol className="space-y-1.5">
                {gate.stepByStepTrace.map((stepLine, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]"
                  >
                    <span className="font-mono text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums mt-0.5 shrink-0">
                      {idx + 1}.
                    </span>
                    <span>{stepLine}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Why the other options trick learners */}
          {distractorOptions.length > 0 && (
            <div className="pt-3 border-t border-[#CBD5E1]/60 dark:border-[#334155]/60 space-y-2">
              <div className="text-xs font-extrabold text-[#334155] dark:text-[#CBD5E1]">
                Por qué engañan las otras opciones
              </div>
              <ul className="space-y-1.5">
                {distractorOptions.map((opt) => (
                  <li
                    key={opt.id}
                    className="text-xs sm:text-[13px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]"
                  >
                    <span className="font-mono font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      «{opt.label}»:
                    </span>{' '}
                    {opt.whyTrap}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

/**
 * 2. Componente "Error típico en la vida real" (`commonMistake`)
 * - Two side-by-side panels on desktop, stacked on mobile
 * - Left (soft red border): "Lo que suele salir mal" + broken code + console error box
 * - Right (soft green border): "Cómo se corrige bien" + fixed code + 2-line root cause
 */
export const CommonMistakeCard: React.FC<{
  block: LessonCommonMistakeBlock;
}> = ({ block }) => (
  <section
    aria-label="Error típico en la vida real"
    className="atlas-card rounded-3xl p-5 sm:p-6 space-y-4"
  >
    <div className="space-y-1">
      <div className="flex items-center gap-2 text-xs font-extrabold text-[#C2410C] dark:text-[#FDBA74]">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>5. Error típico en la vida real</span>
        {block.language && (
          <span className="font-mono text-[#64748B] dark:text-[#94A3B8] font-semibold">
            · {block.language}
          </span>
        )}
      </div>
      <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
        {block.title}
      </h3>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
      {/* Left panel: Soft red border — Lo que suele salir mal */}
      <div className="rounded-2xl border border-[#FDA4AF] dark:border-[#7F2A3F] bg-[#FFF5F7] dark:bg-[#24121B] p-4 flex flex-col justify-between gap-3">
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#9F1239] dark:text-[#FDA4AF]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Lo que suele salir mal</span>
          </div>
          <pre className="rounded-xl bg-[#0B1120] border border-[#4C1D2E] p-3.5 font-mono text-[12.5px] leading-6 text-[#FECDD3] overflow-x-auto whitespace-pre-wrap">
            {block.brokenCode}
          </pre>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#9F1239] dark:text-[#FDA4AF]">
            <Terminal className="w-3.5 h-3.5 shrink-0" />
            <span>Consola / Error realista</span>
          </div>
          <pre className="rounded-xl bg-[#160B12] border border-[#6E2338] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#FDA4AF] overflow-x-auto whitespace-pre-wrap">
            {block.symptomOutput}
          </pre>
        </div>
      </div>

      {/* Right panel: Soft green border — Cómo se corrige bien */}
      <div className="rounded-2xl border border-[#86EFAC] dark:border-[#1E5945] bg-[#F2FBF7] dark:bg-[#0E2420] p-4 flex flex-col justify-between gap-3">
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F766E] dark:text-[#9EE6CA]">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Cómo se corrige bien</span>
          </div>
          <pre className="rounded-xl bg-[#0B1120] border border-[#1E4D3D] p-3.5 font-mono text-[12.5px] leading-6 text-[#9EE6CA] overflow-x-auto whitespace-pre-wrap">
            {block.fixedCode}
          </pre>
        </div>

        <div className="pt-3 border-t border-[#86EFAC]/70 dark:border-[#1E5945] text-xs sm:text-sm leading-relaxed text-[#0F172A] dark:text-[#E2E8F0]">
          <strong className="font-bold text-[#0F766E] dark:text-[#9EE6CA]">
            Causa raíz:{' '}
          </strong>
          {block.whyItHappens}
        </div>
      </div>
    </div>
  </section>
);

/**
 * 3. Componente "Puente a tu PC (Sin rueditas)" (`localBridge`)
 * - Shown at the closing of each module or stage
 * - Direct link to Atlas "Setup PC" tab
 * - 3-5 concrete verifiable steps with checklist persisted in localStorage
 * - Clear "Cómo saber que lo lograste de verdad" criterion
 */
export const LocalBridgeCard: React.FC<{
  bridgeId: string;
  bridge: LocalBridgeSpec;
  isStageClosing: boolean;
  onOpenSetupPc?: () => void;
  playSound: (kind: SoundKind) => void;
}> = ({ bridgeId, bridge, isStageClosing, onOpenSetupPc, playSound }) => {
  const [checkedIndices, setCheckedIndices] = useState<number[]>(() =>
    loadLocalBridgeChecked(bridgeId)
  );

  useEffect(() => {
    setCheckedIndices(loadLocalBridgeChecked(bridgeId));
  }, [bridgeId]);

  const toggleStep = (idx: number) => {
    setCheckedIndices((prev) => {
      const exists = prev.includes(idx);
      const next = exists ? prev.filter((n) => n !== idx) : [...prev, idx];
      saveLocalBridgeChecked(bridgeId, next);
      playSound(exists ? 'click' : next.length === bridge.steps.length ? 'complete' : 'pop');
      return next;
    });
  };

  const completedCount = checkedIndices.filter((i) => i >= 0 && i < bridge.steps.length).length;
  const allDone = bridge.steps.length > 0 && completedCount === bridge.steps.length;

  return (
    <section
      aria-label="Puente a tu PC (Sin rueditas)"
      className={`rounded-3xl border p-5 sm:p-6 space-y-4 ${
        isStageClosing
          ? 'border-[#7DD3FC] dark:border-[#254A7A] bg-[#F0F9FF] dark:bg-[#0F1E36]'
          : 'border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A]'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Monitor className="w-5 h-5 text-[#0284C7] dark:text-[#38BDF8] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
              <span>
                {isStageClosing
                  ? 'Cierre de etapa · Puente a tu PC (Sin rueditas)'
                  : 'Cierre de módulo · Puente a tu PC (Sin rueditas)'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#475569] dark:text-[#CBD5E1]">
                {completedCount}/{bridge.steps.length} pasos
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              {bridge.title}
            </h3>
            <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
              {bridge.goal}
            </p>
          </div>
        </div>

        {onOpenSetupPc && (
          <button
            type="button"
            onClick={() => {
              playSound('step');
              onOpenSetupPc();
            }}
            className="btn-tactile-soft self-start shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#7DD3FC] dark:border-[#2B5282] bg-white dark:bg-[#16213B] text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] hover:bg-[#E0F2FE] dark:hover:bg-[#1B2C4D] transition-colors whitespace-nowrap"
          >
            <span>Abrir Setup PC</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {bridge.toolHint && (
        <div className="text-xs text-[#475569] dark:text-[#94A3B8]">
          Herramientas recomendadas: <strong className="font-semibold text-[#0F172A] dark:text-[#E2E8F0]">{bridge.toolHint}</strong>
          {onOpenSetupPc ? ' (si aún no las tienes instaladas, abre la guía en Setup PC).' : '.'}
        </div>
      )}

      {/* Checklist persisted in localStorage */}
      <div className="space-y-2">
        {bridge.steps.map((stepText, idx) => {
          const done = checkedIndices.includes(idx);
          return (
            <label
              key={idx}
              className={`flex items-start gap-3 rounded-2xl border px-4 py-3 cursor-pointer transition-colors ${
                done
                  ? 'border-[#86EFAC] dark:border-[#1E5945] bg-[#F2FBF7] dark:bg-[#0E2420]'
                  : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#16213B] hover:border-[#7DD3FC]'
              }`}
            >
              <input
                type="checkbox"
                checked={done}
                onChange={() => toggleStep(idx)}
                className="mt-0.5 h-4 w-4 rounded accent-[#0284C7] shrink-0"
              />
              <span className="font-mono text-xs font-bold text-[#64748B] dark:text-[#94A3B8] tabular-nums mt-0.5 shrink-0">
                {idx + 1}.
              </span>
              <span
                className={`text-xs sm:text-sm leading-relaxed ${
                  done
                    ? 'line-through text-[#64748B] dark:text-[#94A3B8]'
                    : 'text-[#0F172A] dark:text-[#E2E8F0]'
                }`}
              >
                {stepText}
              </span>
            </label>
          );
        })}
      </div>

      {/* Clear success verification criterion */}
      <div
        className={`rounded-2xl border px-4 py-3.5 space-y-1 ${
          allDone
            ? 'border-[#86EFAC] dark:border-[#1E5945] bg-[#F2FBF7] dark:bg-[#0E2420]'
            : 'border-[#CBD5E1] dark:border-[#263659] bg-white/90 dark:bg-[#121D36]'
        }`}
      >
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F766E] dark:text-[#9EE6CA]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            {allDone
              ? 'Checklist completado · Cómo saber que lo lograste de verdad'
              : 'Cómo saber que lo lograste de verdad'}
          </span>
        </div>
        <p className="text-xs sm:text-sm leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
          {bridge.successCriterion}
        </p>
      </div>
    </section>
  );
};

// Backwards-compatible exports for existing imports
export const PrimmCommonMistakeCard = CommonMistakeCard;
export const PrimmPredictCard: React.FC<{
  lessonId: string;
  block: {
    prompt: string;
    snippetLanguage?: string;
    snippetLines: string[];
    options: PredictionGateSpec['options'];
    stepByStepTrace?: string[];
    explanation: string;
  };
  playSound: (kind: SoundKind) => void;
}> = ({ lessonId, block, playSound }) => (
  <PredictionGateCard
    lessonId={lessonId}
    gate={{
      question: block.prompt,
      codeLanguage: block.snippetLanguage,
      codeLines: block.snippetLines,
      options: block.options,
      stepByStepTrace: block.stepByStepTrace ?? [block.explanation],
      explanation: block.explanation,
    }}
    playSound={playSound}
  />
);
