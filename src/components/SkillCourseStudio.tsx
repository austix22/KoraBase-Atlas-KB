import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  FlaskConical,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
} from '../lib/icons';
import { LanguageProfile, ProductionTechGuide } from '../types/atlas';
import { TECH_CATEGORY_MAP } from '../data/techEncyclopedia';
import { SoundKind } from '../lib/sound';
import { ParsonsProblemCard } from './ParsonsProblemCard';
import { ParsonsProblemSpec } from '../data/parsonsProblems';
import { LabId } from './labs/labTypes';
import { resolveSimpleGlossaryForSkill } from '../data/simpleGlossary';
import { SimpleGlossaryBlock } from './SimpleGlossaryBlock';
import { LessonVisualScene } from './LessonVisualScene';

export type ActiveSkillCourse =
  | { kind: 'tech'; item: ProductionTechGuide }
  | { kind: 'language'; item: LanguageProfile };

interface SkillCourseStudioProps {
  course: ActiveSkillCourse;
  isCompleted: boolean;
  onToggleComplete: (skillId: string) => void;
  onBack: () => void;
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  onOpenLab?: (labId: LabId) => void;
  playSound: (kind: SoundKind) => void;
}

function inferRecommendedLab(course: ActiveSkillCourse): { id: LabId; label: string } | null {
  const haystack =
    course.kind === 'tech'
      ? `${course.item.id} ${course.item.name} ${course.item.categoryId} ${course.item.keywords.join(' ')}`.toLowerCase()
      : `${course.item.id} ${course.item.name} ${course.item.bestFor}`.toLowerCase();

  if (/(postman|bruno|thunder|openapi|swagger|rest|graphql|express|fastapi|nest|spring|axum)/.test(haystack)) {
    return { id: 'http', label: 'Inspector HTTP y APIs' };
  }
  if (/(git|github|gitlab|bitbucket)/.test(haystack)) {
    return { id: 'gitgraph', label: 'Grafo Git Interactivo' };
  }
  if (/(docker|kubernetes|helm|terraform|nginx|caddy)/.test(haystack)) {
    return { id: 'docker', label: 'Simulador Visual de Docker' };
  }
  if (/(postgres|mysql|sqlite|sql|prisma|drizzle|sqlalchemy|supabase|firebase|mongo|redis)/.test(haystack)) {
    return { id: 'sql', label: 'Laboratorio SQL Visual' };
  }
  if (/(owasp|auth|jwt|oauth|cors|tls|cloudflare|security|appsec)/.test(haystack)) {
    return { id: 'netsec', label: 'Viaje de Paquete y Caja AppSec' };
  }
  if (/(html|css|tailwind|react|vue|svelte|next|astro|frontend)/.test(haystack)) {
    return { id: 'web', label: 'Constructor Web + Flex/Grid' };
  }
  if (/(actions|ci|cd|sentry|grafana|prometheus|playwright|vitest|pytest|jest|qa)/.test(haystack)) {
    return { id: 'prodops', label: 'Simulador de Producción y Empresa' };
  }
  return { id: 'rayosx', label: 'Rayos X de Memoria y Flujo' };
}

function buildParsonsForSkill(course: ActiveSkillCourse): ParsonsProblemSpec {
  if (course.kind === 'tech') {
    const steps = course.item.practicalSteps.slice(0, 5);
    const paddedSteps =
      steps.length >= 3
        ? steps
        : [
            `Definir el objetivo de producción para ${course.item.name}`,
            ...steps,
            `Validar con pruebas reales y prevenir: ${course.item.typicalPitfall.slice(0, 72)}`,
          ];

    return {
      id: `skill-parsons-${course.item.id}`,
      title: `Ordena el flujo real de trabajo con ${course.item.name}`,
      prompt: `Coloca estos pasos prácticos de "${course.item.stepsLabel}" en el orden correcto de implementación en producción:`,
      contextBadge: `${course.item.name} · Flujo de producción`,
      correctOrder: paddedSteps.map((stepText, idx) => ({
        id: `sp-${idx + 1}`,
        code: stepText,
      })),
      explanation: `Seguir esta secuencia con ${course.item.name} evita configuraciones frágiles y reduce errores en despliegue: ${course.item.howToAvoid}`,
    };
  }

  const lang = course.item;
  const codeLines = lang.snippet
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .slice(0, 5);

  const blocks =
    codeLines.length >= 3
      ? codeLines
      : [
          `1. Instalar el entorno oficial y gestor de paquetes de ${lang.name}`,
          `2. Escribir la lógica principal aprovechando: ${lang.paradigm}`,
          `3. Conectar librerías del ecosistema (${lang.ecosystem.slice(0, 3).join(', ')})`,
          `4. Probar casos borde y automatizar ejecución/build`,
        ];

  return {
    id: `skill-parsons-lang-${lang.id}`,
    title: `Ordena la estructura base en ${lang.name}`,
    prompt: `Reconstruye en el orden correcto este flujo/fragmento de ${lang.name} para afianzar su sintaxis y modelo mental:`,
    contextBadge: `${lang.name} · ${lang.paradigm}`,
    correctOrder: blocks.map((line, idx) => ({
      id: `lp-${idx + 1}`,
      code: line,
    })),
    explanation: `${lang.name} destaca en ${lang.bestFor}. Dominar su orden natural de ejecución te permite leer proyectos reales con confianza.`,
  };
}

function hashSkillId(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

export const SkillCourseStudio: React.FC<SkillCourseStudioProps> = ({
  course,
  isCompleted,
  onToggleComplete,
  onBack,
  onOpenModule,
  onOpenLab,
  playSound,
}) => {
  const skillId = `${course.kind}:${course.item.id}`;
  const skillHash = useMemo(() => hashSkillId(skillId), [skillId]);
  // Balanced ~50/50 mix of affirmative ("yes") and negative ("no") scenarios across all 117 courses
  const step1ExpectedAnswer: 'yes' | 'no' = skillHash % 2 === 0 ? 'yes' : 'no';

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [decisionPick, setDecisionPick] = useState<'yes' | 'no' | null>(null);
  const [pitfallPickId, setPitfallPickId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [checkedTasks, setCheckedTasks] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setStep(1);
    setDecisionPick(null);
    setPitfallPickId(null);
    setCopied(false);
    setCheckedTasks({});
  }, [skillId]);

  const step3Options = useMemo(() => {
    if (course.kind !== 'tech') return [];
    const base = [
      {
        id: 'fix',
        isCorrect: true,
        label: course.item.howToAvoid,
        feedback: `Correcto: esta práctica previene directamente el fallo típico de ${course.item.name} en producción.`,
      },
      {
        id: 'trap-scale',
        isCorrect: false,
        label: `Aumentar el hardware del servidor y reintentar la operación con ${course.item.name} sin cambiar la configuración ni el patrón de uso.`,
        feedback: `Subir CPU/RAM no corrige la causa raíz (${course.item.typicalPitfall}); solo pospone el incidente.`,
      },
      {
        id: 'trap-ignore',
        isCorrect: false,
        label: `Silenciar las alertas o envolver el fallo en un try/catch vacío para que ${course.item.name} no detenga el despliegue.`,
        feedback: `Ocultar el error empeora el diagnóstico: necesitas aplicar la corrección preventiva real.`,
      },
    ];
    const shift = skillHash % base.length;
    return [base[shift % 3], base[(shift + 1) % 3], base[(shift + 2) % 3]];
  }, [course, skillHash]);

  const parsonsSpec = useMemo(() => buildParsonsForSkill(course), [course]);
  const recommendedLab = useMemo(() => inferRecommendedLab(course), [course]);
  const simpleGlossaryTerms = useMemo(() => resolveSimpleGlossaryForSkill(course), [course]);
  const isCorePlainLanguageGuide =
    course.item.id === 'nodejs-express' || course.item.id === 'fastapi';

  const title = course.item.name;
  const badge =
    course.kind === 'tech'
      ? TECH_CATEGORY_MAP[course.item.categoryId]?.shortLabel ?? 'Herramienta'
      : `Lenguaje · ${course.item.category}`;
  const subtitle =
    course.kind === 'tech' ? course.item.subtitle : `${course.item.paradigm} · Curva ${course.item.curve}`;
  const codeSnippet =
    course.kind === 'tech' ? course.item.codeSnippet : course.item.snippet;
  const relatedModules = course.item.relatedModules;

  const pcChecklist =
    course.kind === 'tech'
      ? [
          ...course.item.practicalSteps.slice(0, 3),
          `Verificar en tu proyecto la protección clave: ${course.item.howToAvoid}`,
        ]
      : [
          `Configura el entorno local de ${course.item.name} y crea una carpeta de práctica.`,
          `Ejecuta el fragmento base y modifícalo con 2 casos borde (valor 0 y texto vacío).`,
          `Explora una herramienta clave del ecosistema: ${course.item.ecosystem.slice(0, 3).join(', ')}.`,
          `Sube tu mini-práctica a GitHub con un README breve explicando qué aprendiste.`,
        ];

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(codeSnippet).catch(() => {});
    }
    setCopied(true);
    playSound('success');
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Bar */}
      <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onBack();
            }}
            className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs sm:text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]"
          >
            <ArrowLeft className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
            Volver a Explorar todo
          </button>

          <button
            type="button"
            onClick={() => {
              playSound(isCompleted ? 'click' : 'success');
              onToggleComplete(skillId);
            }}
            className={`btn-tactile-soft inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs sm:text-sm font-extrabold transition-colors ${
              isCompleted
                ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/20 text-[#047857] dark:text-[#6EE7B7]'
                : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#CBD5E1]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isCompleted ? 'Especialidad completada' : 'Marcar como completada'}
          </button>
        </div>

        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
            <Layers className="w-3.5 h-3.5" />
            <span>Curso interactivo de especialidad · {badge}</span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            {title}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1]">
            {subtitle}
          </p>
        </div>

        {/* 4-Step Interactive Progress Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
          {(
            [
              { num: 1 as const, label: '1. Criterio real' },
              { num: 2 as const, label: '2. Ordena el flujo' },
              { num: 3 as const, label: '3. Código y trampa' },
              { num: 4 as const, label: '4. Puente a tu PC' },
            ] as const
          ).map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                playSound('step');
                setStep(s.num);
              }}
              className={`px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-extrabold transition-all ${
                step === s.num
                  ? 'atlas-pastel-active'
                  : 'border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0F172A] text-[#475569] dark:text-[#CBD5E1]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* STEP 1: CRITERIO REAL (Cuándo sí vs Cuándo NO) */}
      {step === 1 && (
        <div className="space-y-5">
          <LessonVisualScene
            lessonId={course.item.id}
            moduleId={course.kind === 'tech' ? course.item.categoryId : course.item.category}
            lessonTitle={title}
          />
          <SimpleGlossaryBlock
            key={`${skillId}-s1`}
            terms={simpleGlossaryTerms}
            defaultOpen={isCorePlainLanguageGuide}
            contextHint={`Términos base explicados en palabras simples antes de ver el código y la práctica de ${title}:`}
            onToggleSound={() => playSound('click')}
          />
          <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Para qué existe en el mundo real</span>
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-[#0F172A] dark:text-[#F1F5F9]">
              {course.kind === 'tech'
                ? course.item.productionPurpose
                : `${course.item.name} es ideal para: ${course.item.bestFor}. Paradigma principal: ${course.item.paradigm}.`}
            </p>

            {course.kind === 'language' && (
              <div className="flex flex-wrap gap-2 pt-1">
                {course.item.ecosystem.map((eco) => (
                  <span
                    key={eco}
                    className="px-3 py-1 rounded-full text-xs font-bold border border-[#BAE6FD] dark:border-[#233D63] bg-[#F0F9FF] dark:bg-[#10233E] text-[#0369A1] dark:text-[#7DD3FC]"
                  >
                    {eco}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Decision Challenge */}
          <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              Reto de criterio: ¿Elegirías {title} en este caso?
            </h2>
            <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0B1120] p-4 text-sm text-[#334155] dark:text-[#CBD5E1]">
              {course.kind === 'tech' ? (
                <>
                  <strong>Escenario propuesto:</strong>{' '}
                  {step1ExpectedAnswer === 'yes' ? course.item.whenToUse : course.item.whenNotToUse}
                </>
              ) : step1ExpectedAnswer === 'yes' ? (
                <>
                  <strong>Escenario propuesto:</strong> Tu equipo necesita entregar un sistema enfocado en{' '}
                  <em>{course.item.bestFor}</em> aprovechando el ecosistema{' '}
                  <em>{course.item.ecosystem.slice(0, 2).join(' y ')}</em>.
                </>
              ) : (
                <>
                  <strong>Escenario propuesto:</strong> Tu equipo tiene 1 semana para lanzar un proyecto fuera del enfoque principal de {course.item.name} ({course.item.bestFor}), sin experiencia previa en su curva ({course.item.curve}) y ya domina otra pila adecuada para ese caso.
                </>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  const isRight = step1ExpectedAnswer === 'yes';
                  setDecisionPick('yes');
                  playSound(isRight ? 'success' : 'error');
                }}
                className={`rounded-xl border p-4 text-left text-sm font-bold transition-all ${
                  decisionPick === 'yes'
                    ? step1ExpectedAnswer === 'yes'
                      ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7]'
                      : 'border-[#F43F5E] bg-[#FFF1F2] dark:bg-[#E11D48]/15 text-[#BE123C] dark:text-[#FDA4AF]'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E] hover:border-[#38BDF8]'
                }`}
              >
                Sí, usaría {title} aquí
              </button>
              <button
                type="button"
                onClick={() => {
                  const isRight = step1ExpectedAnswer === 'no';
                  setDecisionPick('no');
                  playSound(isRight ? 'success' : 'error');
                }}
                className={`rounded-xl border p-4 text-left text-sm font-bold transition-all ${
                  decisionPick === 'no'
                    ? step1ExpectedAnswer === 'no'
                      ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7]'
                      : 'border-[#F43F5E] bg-[#FFF1F2] dark:bg-[#E11D48]/15 text-[#BE123C] dark:text-[#FDA4AF]'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E] hover:border-[#38BDF8]'
                }`}
              >
                No, aquí conviene otra opción
              </button>
            </div>

            {decisionPick && course.kind === 'tech' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="rounded-xl border border-[#A7F3D0] dark:border-[#10B981]/35 bg-[#ECFDF5] dark:bg-[#10B981]/12 p-4 text-xs sm:text-sm space-y-1">
                  <div className="font-extrabold text-[#047857] dark:text-[#6EE7B7]">
                    Cuándo SÍ usar {title}
                  </div>
                  <p className="text-[#334155] dark:text-[#CBD5E1]">{course.item.whenToUse}</p>
                </div>
                <div className="rounded-xl border border-[#FDE68A] dark:border-[#F59E0B]/35 bg-[#FFFBEB] dark:bg-[#F59E0B]/12 p-4 text-xs sm:text-sm space-y-1">
                  <div className="font-extrabold text-[#B45309] dark:text-[#FCD34D]">
                    Cuándo NO usarlo
                  </div>
                  <p className="text-[#334155] dark:text-[#CBD5E1]">{course.item.whenNotToUse}</p>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  playSound('step');
                  setStep(2);
                }}
                className="btn-tactile-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-extrabold"
              >
                Ir al Paso 2: Ordenar flujo <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: PARSONS WORKFLOW ORDERING */}
      {step === 2 && (
        <div className="space-y-5">
          <ParsonsProblemCard problem={parsonsSpec} playSound={playSound} />
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setStep(1);
              }}
              className="btn-tactile-soft px-4 py-2 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold"
            >
              ← Paso 1
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('step');
                setStep(3);
              }}
              className="btn-tactile-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-extrabold"
            >
              Ir al Paso 3: Código y trampa <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: REAL CODE + PRODUCTION PITFALL */}
      {step === 3 && (
        <div className="space-y-5">
          <SimpleGlossaryBlock
            key={`${skillId}-s3`}
            terms={simpleGlossaryTerms}
            contextHint={`Repaso rápido sin jerga antes de leer el código real de ${title}:`}
            onToggleSound={() => playSound('click')}
          />
          <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                <Code2 className="w-4 h-4" />
                <span>Código / Configuración real de producción</span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="btn-tactile-soft inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copiado' : 'Copiar'}
              </button>
            </div>
            <pre className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 font-mono text-xs sm:text-[13px] leading-6 text-[#E2E8F0] overflow-x-auto">
              {codeSnippet}
            </pre>
          </div>

          {course.kind === 'tech' && (
            <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#D97706] dark:text-[#FCD34D]">
                <AlertTriangle className="w-4 h-4" />
                <span>Debugging preventivo · Error típico en empresas</span>
              </div>
              <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Problema real detectado: {course.item.typicalPitfall}
              </p>
              <div className="space-y-2.5">
                {step3Options.map((opt) => {
                  const chosen = pitfallPickId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setPitfallPickId(opt.id);
                        playSound(opt.isCorrect ? 'success' : 'error');
                      }}
                      className={`w-full text-left rounded-xl border p-4 text-xs sm:text-sm font-bold transition-all space-y-1.5 ${
                        chosen && opt.isCorrect
                          ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7]'
                          : chosen && !opt.isCorrect
                            ? 'border-[#F43F5E] bg-[#FFF1F2] dark:bg-[#E11D48]/15 text-[#BE123C] dark:text-[#FDA4AF]'
                            : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E] hover:border-[#38BDF8]'
                      }`}
                    >
                      <div>{opt.label}</div>
                      {chosen && <div className="text-xs font-normal opacity-90">{opt.feedback}</div>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setStep(2);
              }}
              className="btn-tactile-soft px-4 py-2 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold"
            >
              ← Paso 2
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('step');
                setStep(4);
              }}
              className="btn-tactile-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-extrabold"
            >
              Ir al Paso 4: Puente a tu PC <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: PC BRIDGE + RELATED LAB & MODULES */}
      {step === 4 && (
        <div className="space-y-5">
          <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0D9488] dark:text-[#2DD4BF]">
              <Terminal className="w-4 h-4" />
              <span>Puente a tu PC · Práctica real sin ruedas de entrenamiento</span>
            </div>
            <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              Checklist práctico para dominar {title} en tu entorno local
            </h2>

            <div className="space-y-2.5">
              {pcChecklist.map((task, idx) => {
                const done = Boolean(checkedTasks[idx]);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      playSound(done ? 'click' : 'success');
                      setCheckedTasks((prev) => ({ ...prev, [idx]: !done }));
                    }}
                    className={`w-full text-left rounded-xl border p-3.5 flex items-start gap-3 transition-colors ${
                      done
                        ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/15'
                        : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E]'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        done ? 'text-[#10B981]' : 'text-[#94A3B8]'
                      }`}
                    />
                    <span className="text-xs sm:text-sm text-[#0F172A] dark:text-[#F1F5F9]">
                      {task}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Connected Simulator + Related Core Modules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendedLab && onOpenLab && (
              <div className="surface-tactile rounded-2xl p-5 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                    <FlaskConical className="w-4 h-4" />
                    <span>Simulador recomendado</span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {recommendedLab.label}
                  </h3>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                    Entrena el concepto en vivo antes o después de aplicarlo en tu PC.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playSound('step');
                    onOpenLab(recommendedLab.id);
                  }}
                  className="btn-tactile-primary self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold"
                >
                  Abrir simulador <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="surface-tactile rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0D9488] dark:text-[#2DD4BF]">
                  <BookOpen className="w-4 h-4" />
                  <span>Módulos troncales relacionados</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {relatedModules.map((rm) => (
                    <button
                      key={rm.id}
                      type="button"
                      onClick={() => {
                        playSound('step');
                        onOpenModule(rm.id, undefined, 1);
                      }}
                      className="btn-tactile-soft px-3 py-1.5 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]"
                    >
                      {rm.label} →
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playSound('success');
                  if (!isCompleted) onToggleComplete(skillId);
                }}
                className="btn-tactile-soft self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#10B981]/50 bg-[#ECFDF5] dark:bg-[#10B981]/15 text-xs font-extrabold text-[#047857] dark:text-[#6EE7B7]"
              >
                <ShieldCheck className="w-4 h-4" />
                {isCompleted ? 'Completada ✓' : 'Finalizar y guardar progreso'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
