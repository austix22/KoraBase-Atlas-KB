import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  FlaskConical,
  RotateCcw,
  Sparkles,
  X,
} from '../lib/icons';
import { LAB_BY_ID, LabId } from './labs/labTypes';
import { findModuleById } from '../data/curriculum';
import { AtlasTab } from './AtlasView';
import { SoundKind } from '../lib/sound';

const STORAGE_KEY = 'korabase_start_here_diagnostic_v1';

type ExperienceAnswer =
  | 'desde_cero'
  | 'logica_basica'
  | 'proyectos'
  | 'equipo_produccion';

type GoalAnswer =
  | 'ruta_completa'
  | 'tema_especifico'
  | 'simuladores'
  | 'trabajo_real';

type AreaAnswer =
  | 'logica_sql'
  | 'git_codigo'
  | 'web_apis'
  | 'infra_seguridad'
  | 'comunicacion_equipo';

type DailyTimeAnswer = '15_30' | '1_hora' | '2_mas';

export interface DiagnosticAnswers {
  experience: ExperienceAnswer;
  goal: GoalAnswer;
  area: AreaAnswer;
  dailyTime: DailyTimeAnswer;
}

interface StoredDiagnosticState {
  answers: DiagnosticAnswers;
  savedAt: string;
}

interface DiagnosticRecommendation {
  profileTitle: string;
  focusSummary: string;
  dailyRhythm: string;
  moduleId: string;
  moduleStageLabel: string;
  moduleTitle: string;
  moduleReason: string;
  labId: LabId;
  labTitle: string;
  labReason: string;
  atlasTab: AtlasTab;
  techGuideId?: string;
  atlasLabel: string;
  atlasReason: string;
}

interface StartHereDiagnosticProps {
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenAtlasResource: (tab: AtlasTab, techGuideId?: string) => void;
  playSound: (kind: SoundKind) => void;
}

const QUESTIONS = [
  {
    step: 1,
    field: 'experience' as const,
    question: '¿Cuál es tu experiencia actual programando?',
    helper: 'Nos ayuda a elegir la etapa adecuada para que no sea ni muy básica ni demasiado densa.',
    options: [
      { value: 'desde_cero' as const, label: 'Desde cero' },
      { value: 'logica_basica' as const, label: 'Sé lógica básica' },
      {
        value: 'proyectos' as const,
        label: 'Ya hago proyectos pero me falta práctica real',
      },
      {
        value: 'equipo_produccion' as const,
        label: 'Busco mejorar trabajo en equipo y producción',
      },
    ],
  },
  {
    step: 2,
    field: 'goal' as const,
    question: '¿Para qué vienes hoy?',
    helper: 'Ajusta el orden en que te sugerimos combinar módulos guiados, simuladores y el Atlas.',
    options: [
      { value: 'ruta_completa' as const, label: 'Seguir una ruta completa paso a paso' },
      {
        value: 'tema_especifico' as const,
        label: 'Entender un tema específico que me cuesta',
      },
      { value: 'simuladores' as const, label: 'Practicar con simuladores' },
      { value: 'trabajo_real' as const, label: 'Prepararme para un trabajo real' },
    ],
  },
  {
    step: 3,
    field: 'area' as const,
    question: '¿Qué área te urge más reforzar?',
    helper: 'Con esto elegimos tu módulo inicial, tu simulador práctico y tu guía de referencia.',
    options: [
      { value: 'logica_sql' as const, label: 'Lógica y SQL' },
      { value: 'git_codigo' as const, label: 'Git y código estructurado' },
      { value: 'web_apis' as const, label: 'Web y APIs' },
      { value: 'infra_seguridad' as const, label: 'Infraestructura y seguridad' },
      { value: 'comunicacion_equipo' as const, label: 'Comunicación y trabajo en equipo' },
    ],
  },
  {
    step: 4,
    field: 'dailyTime' as const,
    question: '¿Cuánto tiempo real tienes al día?',
    helper: 'Así te proponemos bloques alcanzables de práctica diaria sin saturarte.',
    options: [
      { value: '15_30' as const, label: '15-30 min' },
      { value: '1_hora' as const, label: '1 hora' },
      { value: '2_mas' as const, label: '2+ horas' },
    ],
  },
] as const;

function buildRecommendation(answers: DiagnosticAnswers): DiagnosticRecommendation {
  const { experience, goal, area, dailyTime } = answers;

  let moduleId = 'etapa-1-logica-pseudocodigo';
  let moduleReason = 'Empieza construyendo criterio lógico claro con ejemplos guiados paso a paso.';
  let labId: LabId = 'flujo';
  let labReason = 'Visualiza decisiones y recorridos de datos en vivo antes de memorizar sintaxis.';
  let atlasTab: AtlasTab = 'enciclopedia';
  let techGuideId: string | undefined;
  let atlasLabel = 'Enciclopedia con analogías';
  let atlasReason = 'Consulta definiciones técnicas sin jerga innecesaria cada vez que aparezca un concepto nuevo.';

  if (area === 'logica_sql') {
    if (experience === 'desde_cero') {
      moduleId = 'etapa-1-logica-pseudocodigo';
      moduleReason = 'Base de pensamiento computacional: entradas, decisiones, ciclos y pruebas de escritorio.';
      labId = 'flujo';
      labReason = 'Observa en tiempo real cómo cambia cada rama del diagrama al mover los datos.';
      atlasTab = goal === 'ruta_completa' ? 'setup' : 'enciclopedia';
      atlasLabel =
        atlasTab === 'setup'
          ? 'Setup PC (entorno local)'
          : 'Enciclopedia de fundamentos';
      atlasReason =
        atlasTab === 'setup'
          ? 'Prepara tu computadora con editor y herramientas básicas antes de escribir tus primeros programas.'
          : 'Revisa analogías visuales de variables, algoritmos y tipos de datos.';
    } else if (experience === 'logica_basica') {
      moduleId = 'etapa-1-bases-datos-sql';
      moduleReason = 'Da el salto de lógica básica a modelar tablas, llaves foráneas y consultas SQL útiles.';
      labId = 'sql';
      labReason = 'Ejecuta SELECT, WHERE y JOIN viendo cómo se conectan las filas en vivo.';
      atlasTab = 'comandos';
      atlasLabel = 'Comandos esenciales (SQL)';
      atlasReason = 'Ten a mano la chuleta copiable de consultas SQL diarias.';
    } else {
      moduleId = 'etapa-1-bases-datos-sql';
      moduleReason = 'Refuerza modelado relacional, agregaciones y consultas limpias listas para proyectos reales.';
      labId = 'sql';
      labReason = 'Comprueba uniones relacionales y filtros en tablas animadas sin instalar motor local.';
      atlasTab = 'lenguajes';
      techGuideId = 'postgresql';
      atlasLabel = 'Guía práctica de PostgreSQL';
      atlasReason = 'Buenas prácticas de producción, índices y errores frecuentes en bases de datos SQL.';
    }
  } else if (area === 'git_codigo') {
    if (experience === 'desde_cero') {
      moduleId = 'etapa-1-fundamentos-programacion';
      moduleReason = 'Aprende variables, funciones y depuración en español antes de organizar repositorios grandes.';
      labId = 'memoria';
      labReason = 'Mira línea por línea cómo cambian las variables en memoria RAM.';
      atlasTab = 'setup';
      atlasLabel = 'Setup PC (Git + VS Code)';
      atlasReason = 'Instala tu entorno local paso a paso para practicar en tu máquina.';
    } else if (goal === 'trabajo_real' || experience === 'equipo_produccion' || goal === 'simuladores') {
      moduleId = 'etapa-2-git-terminal';
      moduleReason = 'Domina ramas, commits claros, merges y flujo diario en terminal como en un equipo real.';
      labId = 'terminal';
      labReason = 'Practica Bash, PowerShell y el árbol de ramas Git sin miedo a dañar un repositorio.';
      atlasTab = 'comandos';
      atlasLabel = 'Comandos diarios (Git y Shell)';
      atlasReason = 'Referencia rápida de comandos de Git, Linux/Bash y PowerShell.';
    } else {
      moduleId = 'etapa-2-lenguajes-poo';
      moduleReason = 'Estructure tu código en módulos, clases y responsabilidades claras y mantenibles.';
      labId = 'terminal';
      labReason = 'Acompaña tu práctica de código con control de versiones en el simulador de Git.';
      atlasTab = 'comandos';
      atlasLabel = 'Comandos esenciales (Git y Bash)';
      atlasReason = 'Guía rápida para moverte por carpetas y versionar tus avances.';
    }
  } else if (area === 'web_apis') {
    if (experience === 'desde_cero' || experience === 'logica_basica') {
      moduleId = 'etapa-3-frontend';
      moduleReason = 'Construye interfaces claras con HTML semántico, CSS moderno y JavaScript interactivo.';
      labId = 'web';
      labReason = 'Edita HTML/CSS/JS con vista previa en vivo y domina Flexbox/Grid visualmente.';
      atlasTab = 'lenguajes';
      techGuideId = 'react-vite-ts';
      atlasLabel = 'Guía práctica: React + Vite + TS';
      atlasReason = 'Mapa claro de cuándo y cómo usar el stack frontend moderno en proyectos reales.';
    } else {
      moduleId = 'etapa-3-backend-apis';
      moduleReason = 'Diseña endpoints REST limpios, validaciones, códigos HTTP y contratos frontend-backend.';
      labId = 'http';
      labReason = 'Dispara peticiones reales desde una app conectada y analiza respuestas 200, 400 y 500.';
      atlasTab = 'lenguajes';
      techGuideId = 'nodejs-express';
      atlasLabel = 'Guía práctica: Node.js + Express';
      atlasReason = 'Patrones prácticos para estructurar APIs mantenibles y evitar fallos comunes.';
    }
  } else if (area === 'infra_seguridad') {
    if (goal === 'trabajo_real' || experience === 'equipo_produccion') {
      moduleId = 'etapa-4-cloud-seguridad';
      moduleReason = 'Aplica principios OWASP, manejo seguro de secretos, HTTPS y despliegue confiable.';
      labId = 'docker';
      labReason = 'Simula contenedores, puertos, redes privadas y volúmenes persistentes con Docker Compose.';
      atlasTab = 'lenguajes';
      techGuideId = 'owasp-top-10';
      atlasLabel = 'Guía práctica: OWASP Top 10';
      atlasReason = 'Checklist claro de vulnerabilidades críticas y cómo mitigarlas desde el código.';
    } else {
      moduleId = 'etapa-4-sistemas-docker';
      moduleReason = 'Comprende procesos, servidores Linux, contenedores y despliegue reproducible.';
      labId = 'docker';
      labReason = 'Experimenta levantando servicios aislados y revisa su tráfico interno en vivo.';
      atlasTab = 'lenguajes';
      techGuideId = 'docker';
      atlasLabel = 'Guía práctica: Docker en producción';
      atlasReason = 'Pasos concretos de Dockerfile, volúmenes y errores típicos al contenedorizar.';
    }
  } else {
    // comunicacion_equipo
    moduleId =
      goal === 'trabajo_real' || experience === 'equipo_produccion'
        ? 'etapa-6-comunicacion-feedback'
        : 'etapa-6-relaciones-equipo';
    moduleReason =
      moduleId === 'etapa-6-comunicacion-feedback'
        ? 'Cómo pedir ayuda con contexto, dar y recibir Code Reviews sin ego y traducir riesgos técnicos a negocio.'
        : 'Seguridad psicológica, acuerdos ante desacuerdos técnicos, negociación de alcances y reuniones útiles.';
    labId = 'laboral';
    labReason =
      'Practica 8 escenarios laborales reales (Code Reviews, clientes, scope creep, bloqueos, horarios y entrevistas) en una interfaz tipo chat con medidores en vivo.';
    atlasTab = goal === 'tema_especifico' ? 'enciclopedia' : 'videos';
    atlasLabel =
      atlasTab === 'enciclopedia'
        ? 'Enciclopedia de arquitectura y equipo'
        : 'Biblioteca de videos (ES / EN)';
    atlasReason =
      atlasTab === 'enciclopedia'
        ? 'Alinea vocabulario técnico compartido para comunicarte mejor con diseño, QA y negocio.'
        : 'Refuerza los conceptos con recursos abiertos en video en español e inglés.';
  }

  const mod = findModuleById(moduleId);
  const lab = LAB_BY_ID[labId];

  const goalPrefixMap: Record<GoalAnswer, string> = {
    ruta_completa: 'Plan paso a paso',
    tema_especifico: 'Refuerzo puntual',
    simuladores: 'Práctica en simulador',
    trabajo_real: 'Enfoque de equipo y producción',
  };

  const goalSummaryMap: Record<GoalAnswer, string> = {
    ruta_completa:
      'Empieza por el módulo sugerido en la Ruta y apóyate en el simulador al terminar cada lección.',
    tema_especifico:
      'Abre primero el recurso del Atlas para aclarar el concepto y ponlo a prueba enseguida en el simulador.',
    simuladores:
      'Entra directo al simulador recomendado para experimentar en vivo y luego consolida la teoría en el módulo.',
    trabajo_real:
      'Combina el módulo guiado con práctica directa en el simulador y revisa los criterios de producción en el Atlas.',
  };

  const dailyRhythmMap: Record<DailyTimeAnswer, string> = {
    '15_30':
      'Ritmo diario (15–30 min): avanza 1 paso de lección o 15 min de simulador + 5 tarjetas SRS.',
    '1_hora':
      'Ritmo diario (1 hora): completa 1 lección guiada (4 pasos) y dedica 15 min al simulador vinculado.',
    '2_mas':
      'Ritmo diario (2+ horas): avanza 2 lecciones guiadas, realiza un experimento completo en el simulador y toma notas en el Atlas.',
  };

  return {
    profileTitle: `${goalPrefixMap[goal]} · Etapa ${mod?.stageNumber ?? 1}`,
    focusSummary: goalSummaryMap[goal],
    dailyRhythm: dailyRhythmMap[dailyTime],
    moduleId,
    moduleStageLabel: `Etapa ${mod?.stageNumber ?? 1} · Módulo ${mod?.stageNumber ?? 1}.${mod?.orderInStage ?? 1}`,
    moduleTitle: mod?.title ?? 'Lógica y Pseudocódigo',
    moduleReason,
    labId,
    labTitle: lab.title,
    labReason,
    atlasTab,
    techGuideId,
    atlasLabel,
    atlasReason,
  };
}

function loadSavedDiagnostic(): StoredDiagnosticState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredDiagnosticState>;
    if (
      parsed?.answers?.experience &&
      parsed?.answers?.goal &&
      parsed?.answers?.area &&
      parsed?.answers?.dailyTime
    ) {
      return parsed as StoredDiagnosticState;
    }
    return null;
  } catch {
    return null;
  }
}

export const StartHereDiagnostic: React.FC<StartHereDiagnosticProps> = ({
  onOpenModule,
  onOpenLab,
  onOpenAtlasResource,
  playSound,
}) => {
  const [savedState, setSavedState] = useState<StoredDiagnosticState | null>(() =>
    loadSavedDiagnostic()
  );
  const [isOpen, setIsOpen] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [draft, setDraft] = useState<Partial<DiagnosticAnswers>>({});

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const recommendation = savedState ? buildRecommendation(savedState.answers) : null;

  const openQuiz = (reset = false) => {
    playSound('click');
    setStepIdx(0);
    setDraft(reset ? {} : savedState?.answers ?? {});
    setIsOpen(true);
  };

  const handleSelectOption = (
    field: keyof DiagnosticAnswers,
    value: DiagnosticAnswers[keyof DiagnosticAnswers]
  ) => {
    playSound('step');
    const updated = { ...draft, [field]: value } as Partial<DiagnosticAnswers>;
    setDraft(updated);

    if (stepIdx < QUESTIONS.length - 1) {
      setStepIdx((prev) => prev + 1);
    } else {
      const completed: StoredDiagnosticState = {
        answers: updated as DiagnosticAnswers,
        savedAt: new Date().toISOString(),
      };
      setSavedState(completed);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
      } catch {
        // ignore storage quota errors
      }
      playSound('success');
      setIsOpen(false);
    }
  };

  const currentQuestion = QUESTIONS[stepIdx];

  return (
    <>
      {/* Compact Interactive Block inside HomeView */}
      <section className="surface-tactile atlas-card rounded-2xl p-6 sm:p-7">
        {!recommendation ? (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="w-12 h-12 rounded-2xl bg-[#E0F2FE] dark:bg-[#142A4A] border border-[#BAE6FD] dark:border-[#23436E] text-[#0284C7] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                  Diagnóstico rápido · 4 preguntas · 100% en tu navegador
                </div>
                <h2 className="mt-1 text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  ¿Por dónde empiezo?
                </h2>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                  Cuéntanos tu experiencia, objetivo, área prioritaria y tiempo diario. Te armamos una recomendación inmediata con 1 módulo de la Ruta, 1 simulador práctico y 1 recurso del Atlas guardada localmente.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openQuiz(true)}
              className="btn-tactile-primary self-start md:self-center shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold whitespace-nowrap"
            >
              Hacer diagnóstico rápido
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488] dark:text-[#2DD4BF]" />
                  <span>¿Por dónde empiezo? · Tu recomendación guardada</span>
                </div>
                <h2 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {recommendation.profileTitle}
                </h2>
                <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                  {recommendation.focusSummary}
                </p>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0C4A6E] dark:text-[#BAE6FD] bg-[#F0F9FF] dark:bg-[#132544] border border-[#BAE6FD] dark:border-[#24426D] rounded-xl px-3 py-1.5 mt-1">
                  <Clock className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
                  <span>{recommendation.dailyRhythm}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openQuiz(true)}
                className="btn-tactile-soft self-start shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#CBD5E1] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#16213B] text-xs sm:text-sm font-bold text-[#334155] dark:text-[#D5DDF4] hover:text-[#0284C7] dark:hover:text-[#38BDF8] whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Repetir test
              </button>
            </div>

            {/* 3 Real App Shortcuts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* 1. Module in Route */}
              <button
                type="button"
                onClick={() => {
                  playSound('step');
                  onOpenModule(recommendation.moduleId, undefined, 1);
                }}
                className="text-left rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0F172A] hover:bg-white dark:hover:bg-[#152042] p-4 flex flex-col justify-between gap-3 transition-colors group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#2563EB] dark:text-[#60A5FA]">
                    <span className="inline-flex items-center gap-1.5">
                      <Compass className="w-4 h-4" />
                      1. Ruta sugerida
                    </span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <div className="mt-2 text-xs font-mono font-bold text-[#475569] dark:text-[#94A3B8]">
                    {recommendation.moduleStageLabel}
                  </div>
                  <div className="mt-0.5 text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8]">
                    {recommendation.moduleTitle}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                    {recommendation.moduleReason}
                  </p>
                </div>
                <span className="text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                  Abrir módulo guiado →
                </span>
              </button>

              {/* 2. Relevant Simulator */}
              <button
                type="button"
                onClick={() => {
                  playSound('step');
                  onOpenLab(recommendation.labId);
                }}
                className="text-left rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0F172A] hover:bg-white dark:hover:bg-[#152042] p-4 flex flex-col justify-between gap-3 transition-colors group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                    <span className="inline-flex items-center gap-1.5">
                      <FlaskConical className="w-4 h-4" />
                      2. Simulador recomendado
                    </span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <div className="mt-2 text-xs font-mono font-bold text-[#475569] dark:text-[#94A3B8]">
                    {LAB_BY_ID[recommendation.labId].stageLabel}
                  </div>
                  <div className="mt-0.5 text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8]">
                    {recommendation.labTitle}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                    {recommendation.labReason}
                  </p>
                </div>
                <span className="text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                  Abrir simulador →
                </span>
              </button>

              {/* 3. Atlas Resource */}
              <button
                type="button"
                onClick={() => {
                  playSound('step');
                  onOpenAtlasResource(recommendation.atlasTab, recommendation.techGuideId);
                }}
                className="text-left rounded-2xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0F172A] hover:bg-white dark:hover:bg-[#152042] p-4 flex flex-col justify-between gap-3 transition-colors group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#EA7A2E] dark:text-[#FB923C]">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4" />
                      3. Recurso del Atlas
                    </span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <div className="mt-2 text-xs font-mono font-bold text-[#475569] dark:text-[#94A3B8]">
                    Referencia rápida offline
                  </div>
                  <div className="mt-0.5 text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8]">
                    {recommendation.atlasLabel}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                    {recommendation.atlasReason}
                  </p>
                </div>
                <span className="text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                  Abrir en Atlas →
                </span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Interactive 4-Question Modal */}
      <AnimatePresence>
        {isOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0B1120]/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="start-here-modal-title"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0F172A] shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-5 sm:px-6 py-4 border-b border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#141E36] flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-mono font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                    Pregunta {currentQuestion.step} de {QUESTIONS.length}
                  </div>
                  <h2
                    id="start-here-modal-title"
                    className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    ¿Por dónde empiezo?
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Cerrar diagnóstico"
                  className="btn-tactile-soft w-9 h-9 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#1B2846] text-[#475569] dark:text-[#CBD5E1] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="h-1.5 w-full bg-[#E2E8F0] dark:bg-[#1E293B]">
                <div
                  className="h-full bg-gradient-to-r from-[#0EA5E9] to-[#2563EB] transition-all duration-300"
                  style={{ width: `${((stepIdx + 1) / QUESTIONS.length) * 100}%` }}
                />
              </div>

              {/* Question Body */}
              <div className="p-5 sm:p-6 space-y-5">
                <div>
                  <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                    {currentQuestion.question}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#475569] dark:text-[#94A3B8]">
                    {currentQuestion.helper}
                  </p>
                </div>

                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt) => {
                    const selected = draft[currentQuestion.field] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleSelectOption(currentQuestion.field, opt.value)}
                        className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm sm:text-[15px] font-bold flex items-center justify-between gap-3 transition-all ${
                          selected
                            ? 'atlas-pastel-active border-[#38BDF8] text-[#0C4A6E] dark:text-[#F0F9FF]'
                            : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#141E36] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#38BDF8] hover:bg-[#F0F9FF] dark:hover:bg-[#182848]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <ArrowRight className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Footer Controls */}
              <div className="px-5 sm:px-6 py-3.5 border-t border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#141E36] flex items-center justify-between gap-3">
                {stepIdx > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setStepIdx((prev) => Math.max(0, prev - 1));
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#475569] dark:text-[#CBD5E1] hover:text-[#0284C7] dark:hover:text-[#38BDF8]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Anterior
                  </button>
                ) : (
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    Se guarda localmente en tu navegador
                  </span>
                )}

                <span className="text-xs font-mono font-semibold text-[#64748B] dark:text-[#94A3B8]">
                  {stepIdx + 1}/{QUESTIONS.length}
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
