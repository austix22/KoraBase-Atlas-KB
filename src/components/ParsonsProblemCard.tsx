import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  GripVertical,
  RotateCcw,
  Sparkles,
} from '../lib/icons';
import { ParsonsBlock, ParsonsProblemSpec } from '../data/parsonsProblems';
import { SoundKind } from '../lib/sound';

interface ParsonsProblemCardProps {
  problem: ParsonsProblemSpec;
  playSound: (kind: SoundKind) => void;
}

function deterministicShuffle(blocks: ParsonsBlock[], seed: string): ParsonsBlock[] {
  const arr = [...blocks];
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    h = (h * 1664525 + 1013904223) >>> 0;
    const j = h % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Guarantee it is not already solved on initial render
  const sameAsOriginal = arr.every((b, idx) => b.id === blocks[idx].id);
  if (sameAsOriginal && arr.length > 1) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
  }
  return arr;
}

export const ParsonsProblemCard: React.FC<ParsonsProblemCardProps> = ({
  problem,
  playSound,
}) => {
  const initialOrder = useMemo(
    () => deterministicShuffle(problem.correctOrder, problem.id),
    [problem]
  );

  const [items, setItems] = useState<ParsonsBlock[]>(initialOrder);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setItems(initialOrder);
    setChecked(false);
  }, [initialOrder]);

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    playSound('click');
    setChecked(false);
    setItems((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const correctCount = items.filter(
    (item, idx) => item.id === problem.correctOrder[idx]?.id
  ).length;
  const allCorrect = correctCount === problem.correctOrder.length;

  const handleCheck = () => {
    setChecked(true);
    playSound(allCorrect ? 'success' : 'error');
  };

  const handleReset = () => {
    playSound('click');
    setItems(initialOrder);
    setChecked(false);
  };

  return (
    <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ejercicio para pensar (Parsons) · {problem.contextBadge}</span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            {problem.title}
          </h3>
          <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1]">
            {problem.prompt}
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#475569] dark:text-[#94A3B8] hover:text-[#0284C7]"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Mezclar de nuevo
        </button>
      </div>

      <ol className="space-y-2" aria-label="Bloques para ordenar">
        {items.map((block, idx) => {
          const isRightSpot = checked && block.id === problem.correctOrder[idx]?.id;
          const isWrongSpot = checked && !isRightSpot;
          return (
            <li
              key={block.id}
              className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                isRightSpot
                  ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/15'
                  : isWrongSpot
                    ? 'border-[#F59E0B] bg-[#FFFBEB] dark:bg-[#F59E0B]/10'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0B1120]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <GripVertical className="w-4 h-4 text-[#94A3B8] shrink-0" />
                <span className="font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] w-5 shrink-0">
                  #{idx + 1}
                </span>
                <code className="font-mono text-xs sm:text-[13px] text-[#0F172A] dark:text-[#F1F5F9] break-words">
                  {block.code}
                </code>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  aria-label={`Subir bloque ${idx + 1}`}
                  className="p-1.5 rounded-lg border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#CBD5E1] disabled:opacity-35 hover:border-[#38BDF8]"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  aria-label={`Bajar bloque ${idx + 1}`}
                  className="p-1.5 rounded-lg border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#CBD5E1] disabled:opacity-35 hover:border-[#38BDF8]"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleCheck}
          className="btn-tactile-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold"
        >
          <CheckCircle2 className="w-4 h-4" />
          Verificar orden lógico
        </button>

        {checked && (
          <span
            className={`text-xs font-extrabold ${
              allCorrect
                ? 'text-[#047857] dark:text-[#6EE7B7]'
                : 'text-[#B45309] dark:text-[#FCD34D]'
            }`}
          >
            {allCorrect
              ? `¡Secuencia perfecta (${correctCount}/${problem.correctOrder.length})!`
              : `${correctCount}/${problem.correctOrder.length} bloques en su posición correcta. Ajusta los marcados en ámbar.`}
          </span>
        )}
      </div>

      {checked && allCorrect && (
        <div className="rounded-xl border border-[#A7F3D0] dark:border-[#10B981]/35 bg-[#ECFDF5] dark:bg-[#10B981]/12 p-3.5 text-xs sm:text-sm text-[#065F46] dark:text-[#A7F3D0] leading-relaxed">
          <strong>Por qué importa este orden:</strong> {problem.explanation}
        </div>
      )}
    </div>
  );
};
