import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  FlaskConical,
  Lightbulb,
  Search,
  Sparkles,
  Terminal,
  X,
} from '../lib/icons';
import { KoraMascot, KoraMood } from './KoraMascot';
import { ALL_LESSONS, ALL_MODULES } from '../data/curriculum';
import { NavSection } from '../types/atlas';
import { SoundKind } from '../lib/sound';
import { LabId } from './labs/labTypes';

interface KoraAssistantProps {
  section: NavSection;
  activeModuleTitle?: string;
  activeLessonTitle?: string;
  completedLessonIds: Set<string>;
  xp: number;
  streakDays: number;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  onOpenLab: (labId: LabId) => void;
  onNavigate: (section: NavSection, subTab?: string) => void;
  onOpenSearch: () => void;
  playSound: (kind: SoundKind) => void;
}

const CONTEXT_TIPS: Record<string, string[]> = {
  inicio: [
    'Empieza por el botón "Empezar Lección 1.1" o prueba el Reto Relámpago de 10 segundos para ganar tus primeros +25 XP.',
    '¿Buscas un tema directo como Python, SQL, Docker o Git? Usa el buscador rápido (Ctrl+K) arriba.',
    'Si activas tu archivo .db local, tu progreso queda guardado en tu propia PC sin crear cuentas.',
  ],
  ruta: [
    'Usa el filtro "Solo ruta esencial (Troncal)" si quieres enfocarte primero en los 18 módulos clave para emplearte.',
    'Toca el nodo brillante del Camino Visual para continuar exactamente donde te quedaste.',
    'Cada módulo incluye proyectos reales y pruebas ejecutables de Python, JS o SQLite en tu navegador.',
  ],
  simuladores: [
    'Estos 15 laboratorios corren 100% en tu navegador: prueba SQLite real, Terminal Git, Redes CCNA o Docker sin instalar nada.',
    'Si vienes empezando, te recomiendo abrir "Flujo y Condicionales" o "SQL Visual" primero.',
  ],
  practicar: [
    'Aquí tienes retos graduales y repaso inteligente (SRS) para fijar conceptos clave sin memorizar.',
    'Resolver retos suma XP y mantiene viva tu racha diaria.',
  ],
  atlas: [
    'En el Atlas tienes 117 mini-cursos de lenguajes y herramientas (FastAPI, React, Docker, Postman, Git) con práctica guiada.',
    'También puedes descargar plantillas reales de ingeniería (PR, ADR, Postmortem) listas para tu portafolio.',
  ],
  portafolio: [
    'Aquí se reúnen tus logros y proyectos completados para exportarlos en Markdown (.md) y mostrarlos en GitHub o entrevistas.',
  ],
  lesson: [
    'Avanza pantalla por pantalla con "Continuar". Primero entiendes la idea visualmente y luego practicas con código real.',
    'En el último nivel puedes ejecutar pruebas reales de Python, JavaScript o SQLite directo en tu navegador.',
    'No te preocupes si fallas una predicción: equivocarse antes de correr el código hace que el cerebro aprenda el doble.',
  ],
};

export const KoraAssistant: React.FC<KoraAssistantProps> = ({
  section,
  activeModuleTitle,
  activeLessonTitle,
  completedLessonIds,
  xp,
  streakDays,
  onOpenModule,
  onOpenLab,
  onNavigate,
  onOpenSearch,
  playSound,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);

  const isInsideLesson = Boolean(activeLessonTitle);
  const contextKey = isInsideLesson ? 'lesson' : section;
  const tips = CONTEXT_TIPS[contextKey] ?? CONTEXT_TIPS.inicio;
  const currentTip = tips[tipIndex % tips.length];

  // Find the very next uncompleted lesson in curriculum order
  const nextTarget = useMemo(() => {
    for (const mod of ALL_MODULES) {
      for (const lesson of mod.lessons) {
        if (!completedLessonIds.has(lesson.id)) {
          return { module: mod, lesson };
        }
      }
    }
    const firstMod = ALL_MODULES[0];
    return { module: firstMod, lesson: firstMod.lessons[0] };
  }, [completedLessonIds]);

  const progressPct = Math.round(
    (completedLessonIds.size / Math.max(1, ALL_LESSONS.length)) * 100
  );

  const mood: KoraMood = isOpen
    ? 'excited'
    : completedLessonIds.size > 0
      ? 'waving'
      : 'happy';

  const handleToggleOpen = () => {
    playSound(isOpen ? 'click' : 'pop');
    setBubbleDismissed(true);
    setIsOpen((prev) => !prev);
  };

  const handleNextTip = () => {
    playSound('toggle');
    setTipIndex((prev) => (prev + 1) % tips.length);
  };

  return (
    <div className="fixed bottom-[82px] md:bottom-6 right-4 md:right-6 z-40 flex flex-col items-end gap-3 pointer-events-none">
      {/* Interactive Kora Coach Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="pointer-events-auto w-[330px] sm:w-[368px] max-w-[calc(100vw-2rem)] rounded-[24px] border border-[#DCE0F4] dark:border-[#2C3466] bg-white/97 dark:bg-[#121631]/97 backdrop-blur-xl shadow-[0_24px_60px_-18px_rgba(30,27,75,0.28)] overflow-hidden"
          >
            {/* Header Strip */}
            <div className="relative px-5 py-4 bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#EC4899] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-white/18 backdrop-blur-sm flex items-center justify-center shrink-0">
                  <KoraMascot mood="excited" size="sm" showOrbitals={false} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-extrabold tracking-tight">Kora · Asistente Dev</span>
                    <span className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse" />
                  </div>
                  <p className="text-xs font-semibold text-white/90 truncate">
                    {isInsideLesson
                      ? activeModuleTitle || 'En lección activa'
                      : `Racha ${streakDays}d · ${xp} XP · ${progressPct}%`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleOpen}
                aria-label="Cerrar asistente Kora"
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-5 space-y-4">
              {/* Contextual Tip Bubble */}
              <div className="rounded-2xl bg-[#F6F7FF] dark:bg-[#191F45] border border-[#E0E7FF] dark:border-[#2C356B] p-3.5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#4338CA] dark:text-[#A5B4FC]">
                    <Lightbulb className="w-3.5 h-3.5" />
                    Consejo de Kora para esta pantalla
                  </span>
                  {tips.length > 1 && (
                    <button
                      type="button"
                      onClick={handleNextTip}
                      className="text-xs font-bold text-[#4F46E5] dark:text-[#818CF8] hover:underline cursor-pointer"
                    >
                      Otro tip →
                    </button>
                  )}
                </div>
                <motion.p
                  key={`${contextKey}-${tipIndex}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm leading-relaxed text-[#13163B] dark:text-[#E2E8F0]"
                >
                  {currentTip}
                </motion.p>
              </div>

              {/* 1-Click Guided Actions */}
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-[#9CA8CF] px-1">
                  Acciones rápidas
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playSound('step');
                    setIsOpen(false);
                    onOpenModule(nextTarget.module.id, nextTarget.lesson.id, 1);
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      Siguiente: {nextTarget.lesson.title}
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setIsOpen(false);
                      onOpenLab('sql');
                    }}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#FFFBEB] dark:bg-[#F59E0B]/15 border border-[#FDE68A] dark:border-[#F59E0B]/35 text-[#B45309] dark:text-[#FDE68A] hover:bg-[#FEF3C7] text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    <FlaskConical className="w-4 h-4 shrink-0" />
                    <span className="truncate">Lab SQL en vivo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setIsOpen(false);
                      onNavigate('practicar', 'retos');
                    }}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#FFF1F2] dark:bg-[#EC4899]/15 border border-[#FECDD3] dark:border-[#EC4899]/35 text-[#BE123C] dark:text-[#FDA4AF] hover:bg-[#FFE4E6] text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    <Terminal className="w-4 h-4 shrink-0" />
                    <span className="truncate">Retos rápidos</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setIsOpen(false);
                      onNavigate('ruta');
                    }}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#EEF2FF] dark:bg-[#6366F1]/15 border border-[#C7D2FE] dark:border-[#6366F1]/35 text-[#4338CA] dark:text-[#C7D2FE] hover:bg-[#E0E7FF] text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    <Compass className="w-4 h-4 shrink-0" />
                    <span className="truncate">Mapa de 6 etapas</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setIsOpen(false);
                      onOpenSearch();
                    }}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#1A2044] border border-[#E2E8F0] dark:border-[#2E3668] text-[#13163B] dark:text-[#E2E8F0] hover:bg-[#F1F5F9] text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    <Search className="w-4 h-4 shrink-0 text-[#4F46E5]" />
                    <span className="truncate">Buscar (Ctrl+K)</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Kora Trigger Button + Gentle Greeting Pill */}
      <div className="pointer-events-auto flex items-center gap-2.5">
        <AnimatePresence>
          {!isOpen && !bubbleDismissed && !isInsideLesson && (
            <motion.button
              type="button"
              initial={{ opacity: 0, x: 12, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 10, scale: 0.9 }}
              onClick={handleToggleOpen}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-[#151A3B]/95 border border-[#DCE0F4] dark:border-[#2E3668] shadow-[0_10px_28px_-10px_rgba(79,70,229,0.28)] text-xs font-extrabold text-[#13163B] dark:text-white hover:border-[#4F46E5] transition-colors cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
              <span>¿Te guío? Toca a Kora ✨</span>
            </motion.button>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={handleToggleOpen}
          whileHover={{ scale: 1.08, y: -3 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Abrir asistente Kora"
          title="Asistente Kora"
          className="relative w-16 h-16 rounded-full bg-white dark:bg-[#151A3B] border-2 border-[#C7D2FE] dark:border-[#4F46E5]/60 shadow-[0_14px_34px_-10px_rgba(79,70,229,0.42)] flex items-center justify-center cursor-pointer"
        >
          {/* Subtle pulsing indigo ring */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 rounded-full border-2 border-[#6366F1]/35 animate-ping"
            style={{ animationDuration: '3.2s' }}
          />
          <KoraMascot mood={mood} size="sm" showOrbitals={false} />
        </motion.button>
      </div>
    </div>
  );
};
