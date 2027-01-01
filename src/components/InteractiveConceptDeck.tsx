import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Cpu,
  Layers,
  Lightbulb,
  XCircle,
} from '../lib/icons';
import { LessonDeepGuide } from '../data/deepGuidesTypes';
import { KoraMascot } from './KoraMascot';
import { SoundKind } from '../lib/sound';

interface InteractiveConceptDeckProps {
  lessonId: string;
  lessonTitle: string;
  analogyTitle: string;
  everydayStory: string;
  takeaway: string;
  commonMistake: string;
  guide?: LessonDeepGuide;
  diagram: React.ReactNode;
  onGoToNextStep: () => void;
  playSound: (kind: SoundKind) => void;
}

export const InteractiveConceptDeck: React.FC<InteractiveConceptDeckProps> = ({
  lessonId,
  lessonTitle,
  analogyTitle,
  everydayStory,
  takeaway,
  commonMistake,
  guide,
  diagram,
  onGoToNextStep,
  playSound,
}) => {
  const [cardIndex, setCardIndex] = useState(0);
  const [showAllMode, setShowAllMode] = useState(false);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  // Reset local interactive state when switching lessons
  React.useEffect(() => {
    setCardIndex(0);
    setPickedOption(null);
    setChecked(false);
  }, [lessonId]);

  // Deterministic 3-option comprehension micro-check built from real lesson data
  const microCheck = useMemo(() => {
    const correctText = takeaway || guide?.plainLanguage || everydayStory;
    const wrongA =
      commonMistake ||
      'Memorizar la sintaxis exacta sin entender qué entra y qué sale.';
    const wrongB =
      guide?.whyItBreaks ||
      'Saltarse la validación de casos borde porque en el primer ejemplo no falló.';

    const raw = [
      { text: correctText, isCorrect: true },
      { text: `Error típico a evitar: ${wrongA}`, isCorrect: false },
      { text: `Mito frecuente: ${wrongB}`, isCorrect: false },
    ];
    // Deterministic rotation based on lessonId so correct option isn't always first
    let hash = 0;
    for (let i = 0; i < lessonId.length; i += 1) {
      hash = (hash * 31 + lessonId.charCodeAt(i)) % 997;
    }
    const shift = hash % 3;
    return [raw[shift], raw[(shift + 1) % 3], raw[(shift + 2) % 3]];
  }, [lessonId, takeaway, guide, everydayStory, commonMistake]);

  const totalCards = 4;
  const isCorrectPicked = pickedOption !== null && microCheck[pickedOption]?.isCorrect;

  if (showAllMode) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EDE9FE] dark:bg-[#7C3AED]/20 text-xs font-extrabold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
            Vista completa de lectura
          </span>
          <button
            type="button"
            onClick={() => {
              playSound('toggle');
              setShowAllMode(false);
            }}
            className="btn-tactile-soft px-4 py-2 rounded-2xl border-2 border-[#DDD6FE] dark:border-[#3B2E66] bg-white dark:bg-[#171430] text-xs font-extrabold text-[#6D28D9] dark:text-[#C4B5FD] cursor-pointer"
          >
            Volver a tarjetas interactivas
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-4">
            <div className="surface-tactile rounded-3xl p-6 space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-widest text-[#7C3AED] dark:text-[#A78BFA]">
                En palabras simples
              </div>
              <h2 className="text-2xl font-extrabold text-[#1E1B4B] dark:text-white">
                {analogyTitle}
              </h2>
              <p className="text-base leading-relaxed text-[#334155] dark:text-[#E2E8F0]">
                {guide?.plainLanguage ?? everydayStory}
              </p>
              {guide?.plainLanguage && (
                <p className="text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                  {everydayStory}
                </p>
              )}
            </div>

            {guide && (
              <div className="surface-tactile rounded-3xl p-6 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-widest text-[#06B6D4]">
                  Qué ocurre por debajo
                </div>
                <p className="text-sm leading-relaxed text-[#334155] dark:text-[#E2E8F0]">
                  {guide.underTheHood}
                </p>
                <div className="pt-2 border-t border-[#E5E0FF] dark:border-[#2B2552] text-sm text-[#475569] dark:text-[#CBD5E1]">
                  <strong className="text-[#00A878] dark:text-[#34D399]">En producción: </strong>
                  {guide.productionCase}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-4">
            {diagram}
            <div className="rounded-3xl border-2 border-[#DDD6FE] dark:border-[#3B2E66] bg-[#F5F3FF] dark:bg-[#191538] p-5 flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-[#7C3AED] dark:text-[#A78BFA] shrink-0 mt-0.5" />
              <p className="text-sm leading-relaxed text-[#1E1B4B] dark:text-[#F8FAFC]">
                <strong>Regla de oro: </strong>
                {takeaway}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Interactive Deck Progress Bar + Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDE9FE] dark:bg-[#7C3AED]/20 text-xs font-extrabold text-[#6D28D9] dark:text-[#C4B5FD]">
            Tarjeta {cardIndex + 1} de {totalCards}
          </span>
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  playSound('click');
                  setCardIndex(idx);
                }}
                aria-label={`Ir a tarjeta ${idx + 1}`}
                className={`h-3 rounded-full transition-all cursor-pointer ${
                  cardIndex === idx
                    ? 'w-8 bg-[#7C3AED]'
                    : idx < cardIndex
                      ? 'w-3 bg-[#00C48C]'
                      : 'w-3 bg-[#DDD6FE] dark:bg-[#2B2552]'
                }`}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            playSound('toggle');
            setShowAllMode(true);
          }}
          className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl border-2 border-[#DDD6FE] dark:border-[#3B2E66] bg-white dark:bg-[#171430] text-xs font-extrabold text-[#475569] dark:text-[#CBD5E1] cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5 text-[#7C3AED]" />
          <span>Ver las 4 juntas</span>
        </button>
      </div>

      {/* Interactive Card Stage */}
      <AnimatePresence mode="wait">
        {cardIndex === 0 && (
          <motion.div
            key="deck-card-0"
            initial={{ opacity: 0, x: 18, scale: 0.99 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -18, scale: 0.99 }}
            transition={{ duration: 0.2 }}
            className="surface-tactile rounded-3xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b-2 border-[#F1ECFF] dark:border-[#241E46]">
              <KoraMascot mood="happy" size="sm" showOrbitals={false} />
              <div className="relative flex-1 rounded-2xl border-2 border-[#DDD6FE] dark:border-[#3B2E66] bg-[#FAF8FF] dark:bg-[#1B1638] px-4 py-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#7C3AED] dark:text-[#A78BFA]">
                  1. En palabras simples
                </div>
                <p className="mt-1 text-base font-bold text-[#1E1B4B] dark:text-white leading-relaxed">
                  {guide?.plainLanguage ?? everydayStory}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-white">
                {analogyTitle}
              </h2>
              {guide?.plainLanguage && (
                <p className="text-base sm:text-[17px] leading-[1.72] text-[#334155] dark:text-[#E2E8F0]">
                  {everydayStory}
                </p>
              )}
            </div>
          </motion.div>
        )}

        {cardIndex === 1 && (
          <motion.div
            key="deck-card-1"
            initial={{ opacity: 0, x: 18, scale: 0.99 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -18, scale: 0.99 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-6 surface-tactile rounded-3xl p-6 sm:p-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFEFF] dark:bg-[#06B6D4]/20 text-xs font-extrabold uppercase tracking-wider text-[#0891B2] dark:text-[#67E8F9]">
                <Cpu className="w-4 h-4" />
                <span>2. Qué pasa por debajo</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-white">
                Cómo funciona en memoria / flujo real
              </h3>
              <p className="text-base leading-relaxed text-[#334155] dark:text-[#E2E8F0]">
                {guide?.underTheHood ??
                  `En "${lessonTitle}", cada dato entra con un tipo y una estructura clara, se transforma paso a paso y produce una salida verificable.`}
              </p>
            </div>

            <div className="lg:col-span-6">{diagram}</div>
          </motion.div>
        )}

        {cardIndex === 2 && (
          <motion.div
            key="deck-card-2"
            initial={{ opacity: 0, x: 18, scale: 0.99 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -18, scale: 0.99 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-5"
          >
            <div className="surface-tactile rounded-3xl p-6 space-y-3 border-t-4 border-t-[#00C48C]">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#00996D] dark:text-[#34D399]">
                <Briefcase className="w-4 h-4" />
                <span>3A. En un trabajo real</span>
              </div>
              <p className="text-base leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
                {guide?.productionCase ?? takeaway}
              </p>
            </div>

            <div className="surface-tactile rounded-3xl p-6 space-y-3 border-t-4 border-t-[#FF6B4A]">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#E11D48] dark:text-[#FDA4AF]">
                <AlertTriangle className="w-4 h-4" />
                <span>3B. Por qué suele fallar</span>
              </div>
              <p className="text-base leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
                {guide?.whyItBreaks ?? commonMistake}
              </p>
            </div>
          </motion.div>
        )}

        {cardIndex === 3 && (
          <motion.div
            key="deck-card-3"
            initial={{ opacity: 0, x: 18, scale: 0.99 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -18, scale: 0.99 }}
            transition={{ duration: 0.2 }}
            className="surface-tactile rounded-3xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EDE9FE] dark:bg-[#7C3AED]/20 text-xs font-extrabold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
                4. Micro-reto rápido · Antes de pasar al código
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-white">
              ¿Cuál es la regla clave que debes recordar de «{lessonTitle}»?
            </h3>

            <div className="grid grid-cols-1 gap-3">
              {microCheck.map((opt, idx) => {
                const selected = pickedOption === idx;
                let cls =
                  'border-[#DDD6FE] dark:border-[#302857] border-b-[4px] bg-white dark:bg-[#171430] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#7C3AED]';
                if (checked) {
                  if (opt.isCorrect) {
                    cls =
                      'border-[#009E70] border-b-[4px] bg-[#ECFDF5] dark:bg-[#0D2E25] text-[#065F46] dark:text-[#A7F3D0]';
                  } else if (selected) {
                    cls =
                      'border-[#E11D48] border-b-[4px] bg-[#FFF1F2] dark:bg-[#2F1320] text-[#9F1239] dark:text-[#FDA4AF]';
                  } else {
                    cls = 'border-[#E2E8F0] dark:border-[#241E46] opacity-60';
                  }
                } else if (selected) {
                  cls =
                    'border-[#7C3AED] border-b-[4px] bg-[#F5F3FF] dark:bg-[#231B4A] text-[#4C1D95] dark:text-white';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={checked}
                    onClick={() => {
                      playSound('click');
                      setPickedOption(idx);
                    }}
                    className={`w-full text-left rounded-2xl border-2 px-4 py-3.5 text-sm font-bold flex items-center gap-3.5 transition-all cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span className="w-8 h-8 rounded-xl bg-[#F5F3FF] dark:bg-[#251E4C] border border-[#DDD6FE] dark:border-[#3B2E66] font-mono text-xs font-extrabold flex items-center justify-center shrink-0 text-[#6D28D9] dark:text-[#C4B5FD]">
                      {idx + 1}
                    </span>
                    <span className="flex-1 leading-relaxed">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {!checked ? (
              <button
                type="button"
                disabled={pickedOption === null}
                onClick={() => {
                  setChecked(true);
                  playSound(isCorrectPicked ? 'success' : 'error');
                }}
                className="btn-duo-green px-6 py-3 rounded-2xl text-sm font-extrabold uppercase tracking-wide disabled:opacity-45 cursor-pointer"
              >
                Comprobar respuesta
              </button>
            ) : (
              <div
                className={`rounded-2xl border-2 p-4 flex flex-wrap items-center justify-between gap-3 ${
                  isCorrectPicked
                    ? 'border-[#00C48C] bg-[#ECFDF5] dark:bg-[#0D2E25] text-[#065F46] dark:text-[#A7F3D0]'
                    : 'border-[#FF5E7E] bg-[#FFF1F2] dark:bg-[#2F1320] text-[#9F1239] dark:text-[#FDA4AF]'
                }`}
              >
                <div className="flex items-center gap-2.5 text-sm font-extrabold">
                  {isCorrectPicked ? (
                    <CheckCircle2 className="w-5 h-5 text-[#00A878] shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-[#E11D48] shrink-0" />
                  )}
                  <span>
                    {isCorrectPicked
                      ? '¡Excelente! Ya dominas la idea principal.'
                      : 'Casi — fíjate en la regla resaltada en verde.'}
                  </span>
                </div>

                {isCorrectPicked ? (
                  <button
                    type="button"
                    onClick={() => {
                      playSound('step');
                      onGoToNextStep();
                    }}
                    className="btn-duo-green inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl text-xs font-extrabold uppercase tracking-wide cursor-pointer"
                  >
                    <span>Ir al reto de predicción</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setChecked(false);
                      setPickedOption(null);
                    }}
                    className="btn-tactile-soft px-4 py-2 rounded-xl border-2 border-[#FDA4AF] bg-white dark:bg-[#1E162B] text-xs font-extrabold cursor-pointer"
                  >
                    Intentar de nuevo
                  </button>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Deck Bottom Controls */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          disabled={cardIndex === 0}
          onClick={() => {
            playSound('click');
            setCardIndex((i) => Math.max(0, i - 1));
          }}
          className="btn-tactile-soft inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border-2 border-[#DDD6FE] dark:border-[#302857] bg-white dark:bg-[#171430] text-xs font-extrabold text-[#334155] dark:text-[#E2E8F0] disabled:opacity-40 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Tarjeta anterior</span>
        </button>

        {cardIndex < totalCards - 1 && (
          <button
            type="button"
            onClick={() => {
              playSound('step');
              setCardIndex((i) => Math.min(totalCards - 1, i + 1));
            }}
            className="btn-tactile-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl text-xs font-extrabold uppercase tracking-wide cursor-pointer"
          >
            <span>Siguiente tarjeta ({cardIndex + 2}/{totalCards})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
