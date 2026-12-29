import React from 'react';
import { AlertTriangle, BookOpen, Cpu, Layers } from '../lib/icons';
import { LessonDeepGuide } from '../data/deepGuidesTypes';

interface LessonDeepGuideCardProps {
  guide: LessonDeepGuide;
}

/**
 * Clean, scannable 4-part deep pedagogical guide (no walls of text):
 * 1) Plain language  2) Under the hood  3) Production case  4) Why it breaks & rule
 */
export const LessonDeepGuideCard: React.FC<LessonDeepGuideCardProps> = ({ guide }) => {
  return (
    <div className="surface-tactile rounded-3xl p-5 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
          <BookOpen className="w-4 h-4" />
          <span>Guía a fondo · Entiende el cómo y el porqué</span>
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 text-[#0369A1] dark:text-[#7DD3FC] border border-[#BAE6FD] dark:border-[#0EA5E9]/30">
          Módulo {guide.moduleCode}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* 1. Plain Language */}
        <div className="rounded-2xl border border-[#BAE6FD] dark:border-[#24426D] bg-[#F0F9FF]/70 dark:bg-[#0F1E36]/70 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#0369A1] dark:text-[#7DD3FC]">
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>1. En palabras simples</span>
          </div>
          <p className="text-sm leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
            {guide.plainLanguage}
          </p>
        </div>

        {/* 2. Under the Hood */}
        <div className="rounded-2xl border border-[#DDD6FE] dark:border-[#3B2E6B] bg-[#F5F3FF]/70 dark:bg-[#191533]/70 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#6D28D9] dark:text-[#C4B5FD]">
            <Cpu className="w-3.5 h-3.5 shrink-0" />
            <span>2. Qué pasa por debajo</span>
          </div>
          <p className="text-sm leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
            {guide.underTheHood}
          </p>
        </div>

        {/* 3. Production Case */}
        <div className="rounded-2xl border border-[#A7F3D0] dark:border-[#10B981]/30 bg-[#ECFDF5]/70 dark:bg-[#0E2621]/70 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#047857] dark:text-[#6EE7B7]">
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>3. En producción real</span>
          </div>
          <p className="text-sm leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
            {guide.productionCase}
          </p>
        </div>

        {/* 4. Why It Breaks */}
        <div className="rounded-2xl border border-[#FDE68A] dark:border-[#F59E0B]/30 bg-[#FFFBEB]/80 dark:bg-[#241B0D]/70 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#B45309] dark:text-[#FCD34D]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>4. Por qué suele fallar y regla práctica</span>
          </div>
          <p className="text-sm leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
            {guide.whyItBreaks}
          </p>
        </div>
      </div>
    </div>
  );
};
