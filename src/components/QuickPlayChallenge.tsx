import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Sparkles, XCircle } from '../lib/icons';
import { KoraMascot, KoraMood } from './KoraMascot';
import { ConfettiBurst } from './ConfettiBurst';
import { awardXp } from '../lib/gamification';
import { SoundKind } from '../lib/sound';

interface QuickChallengeItem {
  id: string;
  tag: string;
  tagColor: string;
  question: string;
  code: string;
  options: Array<{ id: string; label: string; correct: boolean }>;
  explanation: string;
}

const QUICK_CHALLENGES: QuickChallengeItem[] = [
  {
    id: 'q-py-vars',
    tag: 'Python · Lógica',
    tagColor: 'bg-[#E0F2FE] text-[#0369A1] dark:bg-[#0EA5E9]/20 dark:text-[#7DD3FC]',
    question: '¿Qué número imprimirá este código Python?',
    code: 'precio = 20\ntotal = precio * 3\nprecio = 100\nprint(total)',
    options: [
      { id: 'a', label: '60', correct: true },
      { id: 'b', label: '300', correct: false },
      { id: 'c', label: '120', correct: false },
    ],
    explanation: 'En código imperativo `total` guarda 60 en la línea 2 y NO se recalcula cuando `precio` cambia después.',
  },
  {
    id: 'q-sql-null',
    tag: 'SQL · Datos',
    tagColor: 'bg-[#EEF2FF] text-[#4338CA] dark:bg-[#6366F1]/20 dark:text-[#C7D2FE]',
    question: '¿Cuál consulta encuentra correctamente a los usuarios sin teléfono?',
    code: 'SELECT nombre FROM clientes WHERE ???;',
    options: [
      { id: 'a', label: 'telefono = NULL', correct: false },
      { id: 'b', label: 'telefono IS NULL', correct: true },
      { id: 'c', label: 'telefono == ""', correct: false },
    ],
    explanation: 'En SQL, `= NULL` nunca es verdadero; siempre se comprueba con `IS NULL` o `IS NOT NULL`.',
  },
  {
    id: 'q-http-status',
    tag: 'Backend · APIs',
    tagColor: 'bg-[#F5F3FF] text-[#6D28D9] dark:bg-[#8B5CF6]/20 dark:text-[#DDD6FE]',
    question: 'Un usuario inició sesión, pero intenta borrar una factura de otro cliente. ¿Qué código HTTP debe responder tu API?',
    code: 'DELETE /api/facturas/99  (pertenece a otro usuario)',
    options: [
      { id: 'a', label: '200 OK', correct: false },
      { id: 'b', label: '403 Forbidden', correct: true },
      { id: 'c', label: '404 Not Found siempre', correct: false },
    ],
    explanation: '401 indica falta de sesión; 403 Forbidden indica que sí está autenticado pero no tiene permiso sobre ese recurso.',
  },
  {
    id: 'q-js-array',
    tag: 'JavaScript',
    tagColor: 'bg-[#FEF3C7] text-[#B45309] dark:bg-[#F59E0B]/20 dark:text-[#FDE68A]',
    question: '¿Qué devuelve `[10, 20, 30].filter(n => n > 15).length`?',
    code: 'const res = [10, 20, 30].filter(n => n > 15).length;',
    options: [
      { id: 'a', label: '1', correct: false },
      { id: 'b', label: '2', correct: true },
      { id: 'c', label: '50', correct: false },
    ],
    explanation: '`.filter()` devuelve `[20, 30]` (2 elementos mayores a 15), por lo que `.length` es 2.',
  },
  {
    id: 'q-git-branch',
    tag: 'Git · Trabajo en equipo',
    tagColor: 'bg-[#FFE4E6] text-[#BE123C] dark:bg-[#F43F5E]/20 dark:text-[#FDA4AF]',
    question: 'Vas a programar una función nueva en un proyecto real. ¿Qué buena práctica haces primero?',
    code: 'git status  # On branch main',
    options: [
      { id: 'a', label: 'Crear una rama nueva (`git checkout -b feat/login`)', correct: true },
      { id: 'b', label: 'Programar directo en `main` y hacer `git push --force`', correct: false },
      { id: 'c', label: 'Copiar la carpeta entera en el Escritorio como `proyecto-v2`', correct: false },
    ],
    explanation: 'Trabajar en ramas de feature mantiene `main` siempre estable y habilita Pull Requests revisables.',
  },
  {
    id: 'q-sec-jwt',
    tag: 'Seguridad Web',
    tagColor: 'bg-[#CCFBF1] text-[#0F766E] dark:bg-[#14B8A6]/20 dark:text-[#5EEAD4]',
    question: '¿Cuál es el lugar más seguro para guardar la sesión web contra robo por JavaScript (XSS)?',
    code: '// Sesión del usuario en el navegador',
    options: [
      { id: 'a', label: 'En una cookie `HttpOnly; Secure; SameSite=Lax`', correct: true },
      { id: 'b', label: 'En `localStorage` en texto plano', correct: false },
      { id: 'c', label: 'En la URL como `?token=abc123`', correct: false },
    ],
    explanation: 'Las cookies `HttpOnly` no pueden ser leídas desde `document.cookie`, bloqueando el robo de sesión vía XSS.',
  },
];

interface QuickPlayChallengeProps {
  playSound: (kind: SoundKind) => void;
}

export const QuickPlayChallenge: React.FC<QuickPlayChallengeProps> = ({ playSound }) => {
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [confetti, setConfetti] = useState<{ key: number; label: string }>({ key: 0, label: '' });

  const item = QUICK_CHALLENGES[index];
  const selectedOpt = item.options.find((o) => o.id === selectedId) ?? null;
  const isAnswered = selectedOpt !== null;
  const isCorrect = selectedOpt?.correct ?? false;

  const mood: KoraMood = !isAnswered ? 'thinking' : isCorrect ? 'celebrating' : 'happy';

  const handleSelect = (optId: string) => {
    if (isAnswered) return;
    setSelectedId(optId);
    const chosen = item.options.find((o) => o.id === optId);
    if (chosen?.correct) {
      const nextCombo = combo + 1;
      const earned = nextCombo >= 3 ? 35 : 25;
      setCombo(nextCombo);
      setSessionXp((prev) => prev + earned);
      awardXp(earned, { isQuickChallenge: true });
      playSound(nextCombo >= 3 ? 'combo' : 'success');
      setConfetti((prev) => ({
        key: prev.key + 1,
        label: nextCombo >= 3 ? `🔥 Combo x${nextCombo} · +${earned} XP` : `⚡ +${earned} XP`,
      }));
    } else {
      setCombo(0);
      playSound('error');
    }
  };

  const handleNext = () => {
    playSound('step');
    setSelectedId(null);
    setIndex((prev) => (prev + 1) % QUICK_CHALLENGES.length);
  };

  return (
    <section
      aria-label="Reto relámpago interactivo"
      className="surface-tactile rounded-2xl overflow-hidden bg-white dark:bg-[#111A2E]"
    >
      <ConfettiBurst triggerKey={confetti.key} xpLabel={confetti.label} />

      {/* Top Interactive Gamification Bar */}
      <div className="px-5 sm:px-6 py-4 border-b border-[#E5E7F5] dark:border-[#242B52] bg-gradient-to-r from-[#EEF2FF] via-white to-[#FFF1F2]/70 dark:from-[#161B3D] dark:via-[#13162E] dark:to-[#1F1638] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <KoraMascot mood={mood} size="sm" showOrbitals={false} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#4F46E5] dark:text-[#A5B4FC]">
                <Sparkles className="w-3.5 h-3.5" />
                Reto Relámpago · Juega ahora
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${item.tagColor}`}>
                {item.tag}
              </span>
            </div>
            <p className="text-sm font-bold text-[#0F172A] dark:text-white mt-0.5">
              Responde en 10 segundos y gana XP real al instante
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs font-extrabold">
          {combo > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] dark:bg-[#F59E0B]/20 text-[#B45309] dark:text-[#FDE68A]">
              🔥 Combo x{combo}
            </span>
          )}
          <span className="px-2.5 py-1 rounded-full bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 text-[#0369A1] dark:text-[#7DD3FC]">
            ⚡ +{sessionXp} XP hoy
          </span>
          <span className="text-[#64748B] dark:text-[#94A3B8]">
            {index + 1}/{QUICK_CHALLENGES.length}
          </span>
        </div>
      </div>

      {/* Interactive Question & Options */}
      <div className="p-5 sm:p-6 space-y-4">
        <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
          {item.question}
        </h3>

        <pre className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1221] border border-[#E2EAF4] dark:border-[#1E2D4A] px-4 py-3 font-mono text-xs sm:text-sm text-[#0F172A] dark:text-[#E2E8F0] overflow-x-auto leading-6">
          <code>{item.code}</code>
        </pre>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {item.options.map((opt, idx) => {
            const letter = ['A', 'B', 'C'][idx];
            const isPicked = selectedId === opt.id;
            let stateClasses =
              'border-[#E2EAF4] dark:border-[#1E2D4A] bg-white dark:bg-[#0F172A] hover:border-[#0EA5E9] hover:bg-[#F0F9FF]/60 dark:hover:bg-[#16233D] text-[#0F172A] dark:text-[#F1F5F9]';

            if (isAnswered) {
              if (opt.correct) {
                stateClasses =
                  'border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#065F46] dark:text-[#A7F3D0]';
              } else if (isPicked && !opt.correct) {
                stateClasses =
                  'border-[#F43F5E] bg-[#FFF1F2] dark:bg-[#F43F5E]/15 text-[#9F1239] dark:text-[#FECDD3]';
              } else {
                stateClasses =
                  'border-[#E2EAF4] dark:border-[#1E2D4A] bg-[#F8FAFC] dark:bg-[#0B1221] text-[#94A3B8] opacity-65';
              }
            }

            return (
              <motion.button
                key={opt.id}
                type="button"
                whileHover={!isAnswered ? { y: -2 } : undefined}
                whileTap={!isAnswered ? { scale: 0.98 } : undefined}
                animate={
                  isPicked && !opt.correct
                    ? { x: [0, -8, 8, -5, 5, 0] }
                    : isPicked && opt.correct
                      ? { scale: [1, 1.04, 1] }
                      : undefined
                }
                transition={{ duration: 0.36 }}
                disabled={isAnswered}
                onClick={() => handleSelect(opt.id)}
                className={`text-left rounded-xl border p-3.5 transition-all flex items-start gap-2.5 cursor-pointer disabled:cursor-default ${stateClasses}`}
              >
                <span className="w-6 h-6 rounded-lg bg-[#F1F5F9] dark:bg-[#1E293B] text-[#334155] dark:text-[#CBD5E1] font-mono text-xs font-extrabold inline-flex items-center justify-center shrink-0">
                  {letter}
                </span>
                <span className="text-sm font-bold leading-snug">{opt.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Duolingo-style Instant Feedback Strip */}
        <AnimatePresence>
          {isAnswered && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className={`rounded-xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isCorrect
                  ? 'bg-[#ECFDF5] dark:bg-[#10B981]/12 border-[#A7F3D0] dark:border-[#10B981]/40'
                  : 'bg-[#FFF1F2] dark:bg-[#F43F5E]/12 border-[#FECDD3] dark:border-[#F43F5E]/40'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-[#E11D48] dark:text-[#FB7185] shrink-0 mt-0.5" />
                )}
                <div>
                  <div
                    className={`text-sm font-extrabold ${
                      isCorrect
                        ? 'text-[#065F46] dark:text-[#6EE7B7]'
                        : 'text-[#9F1239] dark:text-[#FDA4AF]'
                    }`}
                  >
                    {isCorrect ? '¡Exacto! Razonamiento de ingeniero.' : 'Casi — mira por qué:'}
                  </div>
                  <p className="text-xs sm:text-sm text-[#334155] dark:text-[#CBD5E1] mt-0.5">
                    {item.explanation}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="btn-tactile-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold shrink-0 cursor-pointer"
              >
                <span>Siguiente reto</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
