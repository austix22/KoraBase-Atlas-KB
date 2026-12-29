import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, ShieldCheck, Terminal } from '../lib/icons';
import { AppliedCaseOption, AppliedCaseSpec } from '../data/appliedCaseSuites';
import { SoundKind } from '../lib/sound';

interface AppliedCaseCardProps {
  spec: AppliedCaseSpec;
  alreadySolved: boolean;
  onSolved: () => void;
  playSound: (kind: SoundKind) => void;
}

function hashSeed(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

function shuffleDeterministic(
  seedKey: string,
  options: [AppliedCaseOption, AppliedCaseOption, AppliedCaseOption]
): AppliedCaseOption[] {
  const copy: AppliedCaseOption[] = [...options];
  let seed = hashSeed(seedKey);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export const AppliedCaseCard: React.FC<AppliedCaseCardProps> = ({
  spec,
  alreadySolved,
  onSolved,
  playSound,
}) => {
  const [pickA, setPickA] = useState<string | null>(null);
  const [pickB, setPickB] = useState<string | null>(null);

  useEffect(() => {
    setPickA(null);
    setPickB(null);
  }, [spec.lessonId]);

  const optionsA = useMemo(
    () => shuffleDeterministic(`${spec.lessonId}:A`, spec.stepA.options),
    [spec.lessonId, spec.stepA.options]
  );
  const optionsB = useMemo(
    () => shuffleDeterministic(`${spec.lessonId}:B`, spec.stepB.options),
    [spec.lessonId, spec.stepB.options]
  );

  const selectedA = optionsA.find((o) => o.id === pickA) ?? null;
  const selectedB = optionsB.find((o) => o.id === pickB) ?? null;
  const stepASolved = Boolean(selectedA?.isCorrect);
  const stepBSolved = Boolean(selectedB?.isCorrect);

  const handleSelectA = (opt: AppliedCaseOption) => {
    setPickA(opt.id);
    if (opt.isCorrect) {
      playSound('success');
    } else {
      setPickB(null);
      playSound('error');
    }
  };

  const handleSelectB = (opt: AppliedCaseOption) => {
    setPickB(opt.id);
    if (opt.isCorrect) {
      playSound('success');
      if (!alreadySolved) {
        onSolved();
      }
    } else {
      playSound('error');
    }
  };

  return (
    <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-5">
      {/* Header + Honest Real Evaluation Badge */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
            {spec.badge}
          </div>
          <h3 className="mt-0.5 text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            {spec.scenarioTitle}
          </h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] border border-[#A7F3D0] dark:border-[#10B981]/30">
            <ShieldCheck className="w-3 h-3" />
            Evaluación real · Caso aplicado
          </span>
          {(pickA || pickB) && (
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setPickA(null);
                setPickB(null);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#475569] dark:text-[#94A3B8] hover:text-[#0284C7]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          )}
        </div>
      </div>

      {/* Scenario Context + Technical Artifact */}
      <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
        {spec.scenarioContext}
      </p>

      <div className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 space-y-2">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#38BDF8]">
          <Terminal className="w-3.5 h-3.5" />
          <span>{spec.artifactLabel}</span>
        </div>
        <pre className="font-mono text-xs leading-relaxed text-[#E2E8F0] overflow-x-auto whitespace-pre-wrap">
          {spec.artifactCode}
        </pre>
      </div>

      {/* STEP A: Root Cause / Technical Diagnosis */}
      <div className="space-y-2.5">
        <div className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
          {spec.stepA.prompt}
        </div>
        <div className="space-y-2">
          {optionsA.map((opt, idx) => {
            const isSelected = pickA === opt.id;
            const style = !isSelected
              ? 'border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0F172A] hover:border-[#38BDF8]'
              : opt.isCorrect
                ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/15'
                : 'border-[#F43F5E] bg-[#FFF1F2] dark:bg-[#E11D48]/15';

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectA(opt)}
                className={`w-full text-left rounded-xl border p-3.5 transition-all flex items-start gap-3 ${style}`}
              >
                <span className="w-6 h-6 rounded-full bg-white dark:bg-[#16213B] border border-[#CBD5E1] dark:border-[#334155] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 text-[#0F172A] dark:text-[#F8FAFC]">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-xs sm:text-sm leading-relaxed text-[#0F172A] dark:text-[#F1F5F9]">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>

        {selectedA && (
          <div
            className={`rounded-xl border p-3.5 text-xs sm:text-sm flex items-start gap-2.5 ${
              selectedA.isCorrect
                ? 'border-[#A7F3D0] dark:border-[#10B981]/35 bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#065F46] dark:text-[#A7F3D0]'
                : 'border-[#FECDD3] dark:border-[#E11D48]/35 bg-[#FFF1F2] dark:bg-[#E11D48]/10 text-[#9F1239] dark:text-[#FDA4AF]'
            }`}
          >
            {selectedA.isCorrect ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{selectedA.explanation}</span>
          </div>
        )}
      </div>

      {/* STEP B: Exact Fix / Technical Action (unlocked after Step A is solved) */}
      {stepASolved && (
        <div className="pt-4 border-t border-[#D6E4F5] dark:border-[#233252] space-y-2.5">
          <div className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            {spec.stepB.prompt}
          </div>
          <div className="space-y-2">
            {optionsB.map((opt, idx) => {
              const isSelected = pickB === opt.id;
              const style = !isSelected
                ? 'border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0F172A] hover:border-[#38BDF8]'
                : opt.isCorrect
                  ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/15'
                  : 'border-[#F43F5E] bg-[#FFF1F2] dark:bg-[#E11D48]/15';

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectB(opt)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-all flex items-start gap-3 ${style}`}
                >
                  <span className="w-6 h-6 rounded-full bg-white dark:bg-[#16213B] border border-[#CBD5E1] dark:border-[#334155] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 text-[#0F172A] dark:text-[#F8FAFC]">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-xs sm:text-sm leading-relaxed text-[#0F172A] dark:text-[#F1F5F9]">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedB && (
            <div
              className={`rounded-xl border p-3.5 text-xs sm:text-sm flex items-start gap-2.5 ${
                selectedB.isCorrect
                  ? 'border-[#A7F3D0] dark:border-[#10B981]/35 bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#065F46] dark:text-[#A7F3D0]'
                  : 'border-[#FECDD3] dark:border-[#E11D48]/35 bg-[#FFF1F2] dark:bg-[#E11D48]/10 text-[#9F1239] dark:text-[#FDA4AF]'
              }`}
            >
              {selectedB.isCorrect ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{selectedB.explanation}</span>
            </div>
          )}
        </div>
      )}

      {stepASolved && stepBSolved && (
        <div className="rounded-xl border border-[#A7F3D0] dark:border-[#10B981]/35 bg-[#ECFDF5] dark:bg-[#10B981]/15 px-4 py-3 text-xs sm:text-sm font-extrabold text-[#047857] dark:text-[#6EE7B7] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>¡Caso aplicado resuelto! Diagnosticaste la causa raíz y elegiste la corrección técnica correcta (Nivel 3 completado).</span>
        </div>
      )}
    </div>
  );
};
