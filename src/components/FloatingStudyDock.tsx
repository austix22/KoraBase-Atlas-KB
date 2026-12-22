import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import {
  Calculator,
  GripHorizontal,
  Minimize2,
  Maximize2,
  NotebookPen,
  Play,
  RotateCcw,
  X,
} from '../lib/icons';
import { SoundKind } from '../lib/sound';

interface FloatingStudyDockProps {
  isOpen: boolean;
  onClose: () => void;
  playSound: (kind: SoundKind) => void;
}

const NOTES_STORAGE_KEY = 'korabase_floating_notes_v1';

const QUICK_EXPRESSIONS = [
  '15 * 3 + 10',
  '120 >= 100 && 5 < 8',
  '(45 + 35) / 2',
  '25 % 4',
];

function evaluateSafeExpression(expr: string): { ok: boolean; value: string } {
  const cleaned = expr.trim();
  if (!cleaned) return { ok: false, value: 'Escribe una expresión' };
  const allowed = /^[0-9+\-*/%().\s<>=!&|truefals]+$/i;
  if (!allowed.test(cleaned)) {
    return {
      ok: false,
      value: 'Solo operaciones numéricas o lógicas (ej. 10 > 5 && 3 + 2 == 5)',
    };
  }
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function(`"use strict"; return (${cleaned});`);
    const res = fn();
    if (typeof res === 'boolean') {
      return { ok: true, value: res ? 'VERDADERO (true)' : 'FALSO (false)' };
    }
    if (typeof res === 'number' && Number.isFinite(res)) {
      return { ok: true, value: String(Number(res.toFixed(4))) };
    }
    return { ok: false, value: 'Resultado no evaluable' };
  } catch {
    return { ok: false, value: 'Revisa los paréntesis u operadores' };
  }
}

export const FloatingStudyDock: React.FC<FloatingStudyDockProps> = ({
  isOpen,
  onClose,
  playSound,
}) => {
  const dragControls = useDragControls();
  const [minimized, setMinimized] = useState(false);
  const [tab, setTab] = useState<'notas' | 'logica'>('notas');
  const [notes, setNotes] = useState<string>(() => {
    try {
      return (
        localStorage.getItem(NOTES_STORAGE_KEY) ??
        'Mis apuntes rápidos:\n• Entrada → Proceso → Salida\n• WHERE filtra filas antes de ORDER BY\n• Siempre usar consultas parametrizadas'
      );
    } catch {
      return '';
    }
  });
  const [expr, setExpr] = useState('120 >= 100 && 5 < 8');
  const [evalOutput, setEvalOutput] = useState<{ ok: boolean; value: string }>(() =>
    evaluateSafeExpression('120 >= 100 && 5 < 8')
  );

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, notes);
    } catch {
      // Ignore storage quota errors
    }
  }, [notes]);

  const handleEval = (input?: string) => {
    const target = input ?? expr;
    const res = evaluateSafeExpression(target);
    setEvalOutput(res);
    playSound(res.ok ? 'success' : 'error');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          drag
          dragListener={false}
          dragControls={dragControls}
          dragMomentum={false}
          dragElastic={0.08}
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 18 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          aria-label="Panel flotante movible de estudio"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 w-[330px] sm:w-[376px] rounded-3xl border-2 border-[#D8C8FA] dark:border-[#4B4378] bg-[#FFFFFF] dark:bg-[#1B1533] shadow-[0_6px_0_rgba(196,176,238,0.58),0_26px_54px_-14px_rgba(62,40,118,0.34)] overflow-hidden"
        >
          {/* Draggable animated pastel lilac-to-blush header bar */}
          <div
            onPointerDown={(e) => dragControls.start(e)}
            className="atlas-pastel-cta cursor-grab active:cursor-grabbing select-none px-4 py-3.5 border-0 border-b border-[#D8C8FA] dark:border-[#394572] flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <GripHorizontal className="w-4 h-4 shrink-0 text-[#181432]" />
              <span className="text-sm font-extrabold truncate text-[#181432]">
                Panel flotante (arrástrame)
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playSound('click');
                  setMinimized((m) => !m);
                }}
                aria-label={minimized ? 'Expandir panel' : 'Minimizar panel'}
                className="p-1.5 rounded-lg text-[#181432] hover:bg-white/45 transition-colors"
              >
                {minimized ? (
                  <Maximize2 className="w-4 h-4" />
                ) : (
                  <Minimize2 className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playSound('click');
                  onClose();
                }}
                aria-label="Cerrar panel flotante"
                className="p-1.5 rounded-lg text-[#181432] hover:bg-white/45 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!minimized && (
            <div className="p-4 space-y-3.5">
              {/* Switcher */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F5F1FE] dark:bg-[#0D1329] border border-[#D6E4F5] dark:border-[#233252]">
                <button
                  type="button"
                  onClick={() => {
                    playSound('toggle');
                    setTab('notas');
                  }}
                  className={`py-2 px-3 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                    tab === 'notas'
                      ? 'atlas-pastel-active'
                      : 'text-[#3C3660] dark:text-[#D5DDF4] hover:text-[#181432] dark:hover:text-white'
                  }`}
                >
                  <NotebookPen className="w-4 h-4" />
                  Apuntes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSound('toggle');
                    setTab('logica');
                  }}
                  className={`py-2 px-3 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                    tab === 'logica'
                      ? 'atlas-pastel-active'
                      : 'text-[#3C3660] dark:text-[#D5DDF4] hover:text-[#181432] dark:hover:text-white'
                  }`}
                >
                  <Calculator className="w-4 h-4" />
                  Probador
                </button>
              </div>

              {tab === 'notas' ? (
                <div className="space-y-2">
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={6}
                    placeholder="Anota dudas, comandos o ideas mientras estudias..."
                    className="w-full rounded-2xl border border-[#DED5F5] dark:border-[#3B3062] bg-[#FDFCFF] dark:bg-[#0B1022] p-3 text-sm leading-relaxed text-[#181432] dark:text-[#F8FAFC] placeholder:text-[#665E8A] dark:placeholder:text-[#9AA5C9] focus:border-[#A78BFA]"
                  />
                  <div className="flex items-center justify-between text-xs font-semibold text-[#433D66] dark:text-[#C5CEEA]">
                    <span>Se guarda en tu navegador</span>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setNotes('');
                      }}
                      className="inline-flex items-center gap-1 font-bold text-[#7C6CF6] dark:text-[#A78BFA] hover:underline"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Limpiar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={expr}
                      onChange={(e) => setExpr(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleEval();
                      }}
                      aria-label="Expresión matemática o lógica"
                      className="flex-1 rounded-xl border border-[#DED5F5] dark:border-[#3B3062] bg-[#FDFCFF] dark:bg-[#0B1022] px-3 py-2 font-mono text-sm text-[#181432] dark:text-[#F8FAFC]"
                    />
                    <button
                      type="button"
                      onClick={() => handleEval()}
                      className="atlas-pastel-cta px-3.5 py-2 rounded-xl text-sm font-bold hover:brightness-105 transition-all inline-flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Probar
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_EXPRESSIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => {
                          setExpr(q);
                          handleEval(q);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#F4EEFF] dark:bg-[#231C42] border border-[#D6E4F5] dark:border-[#3E3269] text-[#352C66] dark:text-[#E9D5FF] font-mono text-xs font-semibold hover:bg-[#E0F2FE] dark:hover:bg-[#302454] transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>

                  <div
                    className={`rounded-xl border px-3.5 py-2.5 font-mono text-sm font-bold ${
                      evalOutput.ok
                        ? 'border-[#6CB59B]/50 bg-[#F1FBF6] dark:bg-[#143028]/60 text-[#447E6A] dark:text-[#9EE6CA]'
                        : 'border-[#E489A4]/50 bg-[#FFF3F6] dark:bg-[#3A1C2D]/60 text-[#B55C76] dark:text-[#FFB8CC]'
                    }`}
                  >
                    = {evalOutput.value}
                  </div>
                </div>
              )}
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
