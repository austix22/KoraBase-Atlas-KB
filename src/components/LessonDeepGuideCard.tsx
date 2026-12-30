import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Cpu, Layers } from '../lib/icons';
import { LessonDeepGuide } from '../data/deepGuidesTypes';

interface LessonDeepGuideCardProps {
  guide: LessonDeepGuide;
}

/**
 * Interactive 1-card-at-a-time Duolingo-style Micro-Deck (eliminates boring walls of text):
 * Students click through 4 short, focused, color-coded cards one at a time,
 * with an optional "Ver todo junto" toggle if they want to scan all 4 at once.
 */
export const LessonDeepGuideCard: React.FC<LessonDeepGuideCardProps> = ({ guide }) => {
  const [cardIdx, setCardIdx] = useState(0);
  const [visited, setVisited] = useState<Set<number>>(() => new Set([0]));
  const [showAll, setShowAll] = useState(false);

  // Reset to card 0 when switching to another lesson
  useEffect(() => {
    setCardIdx(0);
    setVisited(new Set([0]));
    setShowAll(false);
  }, [guide.lessonId]);

  const cards = [
    {
      id: 'plain',
      stepLabel: 'Tarjeta 1 de 4',
      title: 'En palabras simples',
      emoji: '💡',
      body: guide.plainLanguage,
      icon: BookOpen,
      accentBar: 'bg-[#0EA5E9]',
      badgeClass: 'bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 text-[#0369A1] dark:text-[#7DD3FC]',
      cardBg: 'bg-[#F5FAFF] dark:bg-[#0F1E36]/80 border-[#BAE6FD] dark:border-[#24426D]',
    },
    {
      id: 'hood',
      stepLabel: 'Tarjeta 2 de 4',
      title: 'Qué pasa por debajo',
      emoji: '⚙️',
      body: guide.underTheHood,
      icon: Cpu,
      accentBar: 'bg-[#6366F1]',
      badgeClass: 'bg-[#EEF2FF] dark:bg-[#6366F1]/20 text-[#4338CA] dark:text-[#C7D2FE]',
      cardBg: 'bg-[#F7F8FF] dark:bg-[#161838]/80 border-[#C7D2FE] dark:border-[#32376B]',
    },
    {
      id: 'prod',
      stepLabel: 'Tarjeta 3 de 4',
      title: 'Caso en producción real',
      emoji: '🚀',
      body: guide.productionCase,
      icon: Layers,
      accentBar: 'bg-[#10B981]',
      badgeClass: 'bg-[#ECFDF5] dark:bg-[#10B981]/20 text-[#047857] dark:text-[#6EE7B7]',
      cardBg: 'bg-[#F3FBF8] dark:bg-[#0E241E]/80 border-[#A7F3D0] dark:border-[#10B981]/35',
    },
    {
      id: 'breaks',
      stepLabel: 'Tarjeta 4 de 4',
      title: 'Por qué suele fallar (y regla práctica)',
      emoji: '🛡️',
      body: guide.whyItBreaks,
      icon: AlertTriangle,
      accentBar: 'bg-[#F59E0B]',
      badgeClass: 'bg-[#FEF3C7] dark:bg-[#F59E0B]/20 text-[#B45309] dark:text-[#FDE68A]',
      cardBg: 'bg-[#FFFDF5] dark:bg-[#241B0D]/80 border-[#FDE68A] dark:border-[#F59E0B]/35',
    },
  ];

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(cards.length - 1, next));
    setCardIdx(clamped);
    setVisited((prev) => new Set(prev).add(clamped));
  };

  const active = cards[cardIdx];
  const ActiveIcon = active.icon;
  const allRead = visited.size >= cards.length;

  return (
    <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
      {/* Header + Progress Dots + View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-5 rounded-full ${active.accentBar}`} aria-hidden="true" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
            Tarjetas rápidas · 1 idea a la vez
          </span>
          {allRead && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] dark:bg-[#10B981]/20 text-[#047857] dark:text-[#6EE7B7] text-[11px] font-extrabold">
              <CheckCircle2 className="w-3 h-3" />
              4/4 leídas
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline cursor-pointer"
        >
          {showAll ? 'Volver a 1 tarjeta a la vez' : 'Ver las 4 juntas'}
        </button>
      </div>

      {!showAll ? (
        <>
          {/* Clickable Step Tabs */}
          <div className="grid grid-cols-4 gap-2">
            {cards.map((c, idx) => {
              const isCurrent = idx === cardIdx;
              const isSeen = visited.has(idx);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    isCurrent
                      ? `${c.accentBar} scale-y-125`
                      : isSeen
                        ? `${c.accentBar} opacity-45`
                        : 'bg-[#E2E8F0] dark:bg-[#1E2D4A]'
                  }`}
                  aria-label={`Ir a ${c.title}`}
                  title={c.title}
                />
              );
            })}
          </div>

          {/* Single Focused Interactive Flashcard */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${guide.lessonId}-${active.id}`}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
              className={`rounded-2xl border p-5 sm:p-6 space-y-3 ${active.cardBg}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${active.badgeClass}`}
                >
                  <ActiveIcon className="w-3.5 h-3.5" />
                  <span>
                    {active.emoji} {active.title}
                  </span>
                </span>
                <span className="font-mono text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">
                  {active.stepLabel}
                </span>
              </div>

              <p className="text-base sm:text-[17px] leading-relaxed font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                {active.body}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Clean Previous / Next Card Controls */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={cardIdx === 0}
              onClick={() => goTo(cardIdx - 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2EAF4] dark:border-[#1E2D4A] bg-white dark:bg-[#0F172A] text-xs font-bold text-[#334155] dark:text-[#CBD5E1] disabled:opacity-40 cursor-pointer disabled:cursor-default"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Anterior
            </button>

            {cardIdx < cards.length - 1 ? (
              <button
                type="button"
                onClick={() => goTo(cardIdx + 1)}
                className="btn-tactile-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer"
              >
                <span>Siguiente idea ({cardIdx + 2}/4)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#ECFDF5] dark:bg-[#10B981]/15 text-xs font-extrabold text-[#047857] dark:text-[#6EE7B7]">
                <CheckCircle2 className="w-4 h-4" />
                ¡Listo! Baja para practicar
              </span>
            )}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.id} className={`rounded-2xl border p-4 space-y-1.5 ${c.cardBg}`}>
                <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold ${c.badgeClass}`}>
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{c.title}</span>
                </div>
                <p className="text-sm leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
                  {c.body}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
