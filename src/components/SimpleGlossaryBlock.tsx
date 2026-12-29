import React, { useState } from 'react';
import { BookOpen, ChevronDown } from '../lib/icons';
import { SimpleGlossaryTerm } from '../data/simpleGlossary';

interface SimpleGlossaryBlockProps {
  terms: SimpleGlossaryTerm[];
  contextHint?: string;
  defaultOpen?: boolean;
  onToggleSound?: () => void;
}

export const SimpleGlossaryBlock: React.FC<SimpleGlossaryBlockProps> = ({
  terms,
  contextHint,
  defaultOpen = false,
  onToggleSound,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  if (!terms || terms.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-[#BAE6FD] dark:border-[#24426D] bg-[#F0F9FF]/75 dark:bg-[#0F1E36]/75 overflow-hidden">
      <button
        type="button"
        onClick={() => {
          onToggleSound?.();
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#E0F2FE]/60 dark:hover:bg-[#13294B]/60 transition-colors"
      >
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
            <span className="text-xs sm:text-sm font-extrabold text-[#0C4A6E] dark:text-[#BAE6FD]">
              Antes de empezar · Conceptos clave en palabras simples
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-white/80 dark:bg-[#0B1120]/70 text-[#0369A1] dark:text-[#7DD3FC] border border-[#BAE6FD] dark:border-[#24426D]">
              {terms.length} términos
            </span>
          </div>
          {!open && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {terms.slice(0, 4).map((item) => (
                <span
                  key={item.id}
                  className="text-[11px] font-semibold text-[#334155] dark:text-[#CBD5E1] bg-white/70 dark:bg-[#0B1120]/50 px-2 py-0.5 rounded-md border border-[#D6E4F5] dark:border-[#233252]"
                >
                  {item.term.split(' (')[0]}
                </span>
              ))}
              {terms.length > 4 && (
                <span className="text-[11px] font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                  +{terms.length - 4} más
                </span>
              )}
            </div>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="px-4 sm:px-5 pb-4 pt-1 space-y-3 border-t border-[#BAE6FD]/70 dark:border-[#24426D]/70">
          {contextHint && (
            <p className="text-xs text-[#334155] dark:text-[#CBD5E1] pt-1">
              {contextHint}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {terms.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-white/90 dark:bg-[#0B1120]/80 p-3 space-y-1"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-1.5">
                  <span className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {item.term}
                  </span>
                  <span className="text-[11px] font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                    {item.analogyLabel}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                  {item.plainMeaning}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
