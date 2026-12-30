import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bug,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Cpu,
  ExternalLink,
  FileText,
  Lightbulb,
  ListTree,
  MessageSquare,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
} from '../lib/icons';
import { CodeLanguage, CurriculumModule, LessonUnit } from '../types/atlas';
import { SoundKind } from '../lib/sound';
import { useI18n } from '../lib/i18n';
import { ModuleVideoResourcesPanel } from './VideoResourcesPanel';
import { DeepChapterReader } from './DeepChapterReader';
import { CourseSyllabusPanel } from './CourseSyllabusPanel';
import { getCourseBlueprint } from '../data/courseBlueprints';
import { LabId } from './labs/labTypes';
import { EmbeddedLessonSimulator } from './EmbeddedLessonSimulator';
import {
  CommonMistakeCard,
  LocalBridgeCard,
  PredictionGateCard,
  PrimmRealProblemBanner,
} from './PrimmBlocks';
import {
  resolveCommonMistakeBlock,
  resolveLocalBridge,
  resolveOfficialSources,
  resolvePredictionGate,
  resolveRealProblem,
} from '../data/primmHelpers';
import { JsRunResult, runJsInSandbox } from '../lib/jsSandboxRunner';
import {
  PythonRunResult,
  isPyodideLoaded,
  runPythonInBrowser,
  runPythonWithTests,
} from '../lib/pyodideRunner';
import {
  SqlSuiteRunResult,
  isSqliteLoaded,
  runSqliteTestSuite,
} from '../lib/sqliteWasmRunner';
import { JS_REAL_TEST_SUITES } from '../data/jsRealTestSuites';
import { PYTHON_REAL_TEST_SUITES } from '../data/pythonRealTestSuites';
import { SQL_REAL_TEST_SUITES } from '../data/sqlRealTestSuites';
import { APPLIED_CASE_SUITES } from '../data/appliedCaseSuites';
import { AppliedCaseCard } from './AppliedCaseCard';
import { getParsonsProblemForLesson } from '../data/parsonsProblems';
import { ParsonsProblemCard } from './ParsonsProblemCard';
import { resolveSimpleGlossaryForLesson } from '../data/simpleGlossary';
import { SimpleGlossaryBlock } from './SimpleGlossaryBlock';
import { getLessonDeepGuide } from '../data/lessonDeepGuides';
import { LessonDeepGuideCard } from './LessonDeepGuideCard';
import { KoraMascot, KoraMood } from './KoraMascot';
import { ConfettiBurst } from './ConfettiBurst';
import { LessonVisualScene } from './LessonVisualScene';
import { awardXp } from '../lib/gamification';

interface LessonStudioProps {
  module: CurriculumModule;
  activeLesson: LessonUnit;
  completedLessonIds: Set<string>;
  preferredLanguage: CodeLanguage;
  onChangeLanguage: (lang: CodeLanguage) => void;
  isDbActive: boolean;
  initialStep?: number;
  onSelectLesson: (lessonId: string) => void;
  onStepChange: (lessonId: string, step: number) => void;
  onCompleteLesson: (lessonId: string) => void;
  onSolveChallengeLevel: (lessonId: string, level: 1 | 2 | 3, lang: CodeLanguage) => void;
  onBack: () => void;
  onOpenLab?: (labId: LabId) => void;
  onMarkLabTried?: (labId: LabId) => void;
  onOpenSetupPc?: () => void;
  onOpenNextModule?: () => void;
  nextModuleTitle?: string;
  playSound: (kind: SoundKind) => void;
}

const LANG_OPTIONS: Array<{ id: CodeLanguage; label: string }> = [
  { id: 'python', label: 'Python' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'java', label: 'Java' },
  { id: 'csharp', label: 'C#' },
];

export const LessonStudio: React.FC<LessonStudioProps> = ({
  module,
  activeLesson,
  completedLessonIds,
  preferredLanguage,
  onChangeLanguage,
  isDbActive,
  initialStep = 1,
  onSelectLesson,
  onStepChange,
  onCompleteLesson,
  onSolveChallengeLevel,
  onBack,
  onOpenLab,
  onMarkLabTried,
  onOpenSetupPc,
  onOpenNextModule,
  nextModuleTitle,
  playSound,
}) => {
  const { t, getModuleTitle } = useI18n();
  const localizedModuleTitle = getModuleTitle(module.id, module.title);
  const localizedSteps = [
    { num: 1, short: t.lessonStep1 },
    { num: 2, short: t.lessonStep2 },
    { num: 3, short: t.lessonStep3 },
    { num: 4, short: t.lessonStep4 },
  ];
  const lessonContent = activeLesson.content;
  const hasMultipleLessons = module.lessons.length > 1;
  const isCompleted = completedLessonIds.has(activeLesson.id);

  const currentLessonIdx = module.lessons.findIndex((l) => l.id === activeLesson.id);
  const nextLessonInModule =
    currentLessonIdx >= 0 && currentLessonIdx + 1 < module.lessons.length
      ? module.lessons[currentLessonIdx + 1]
      : null;

  const moduleDoneCount = module.lessons.filter((l) =>
    completedLessonIds.has(l.id)
  ).length;
  const modulePct = Math.round(
    (moduleDoneCount / Math.max(1, module.lessons.length)) * 100
  );

  const [step, setStep] = useState<number>(Math.min(4, Math.max(1, initialStep)));
  const [mobileIndexOpen, setMobileIndexOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(true);
  const [showDeepChapter, setShowDeepChapter] = useState(false);
  const [studioTab, setStudioTab] = useState<'lecciones' | 'programa'>('lecciones');
  const [celebration, setCelebration] = useState<{ key: number; label: string }>({
    key: 0,
    label: '',
  });
  const triggerCelebration = (label: string) => {
    setCelebration((prev) => ({ key: prev.key + 1, label }));
  };
  const courseBlueprint = useMemo(() => getCourseBlueprint(module.id), [module.id]);

  // PRIMM + Cognitive Load resolved blocks (100% offline, works on every lesson)
  const isLastLessonInModule =
    currentLessonIdx >= 0 && currentLessonIdx === module.lessons.length - 1;
  const realProblem = useMemo(
    () => resolveRealProblem(activeLesson, module),
    [activeLesson, module]
  );
  const predictionGate = useMemo(
    () => resolvePredictionGate(activeLesson, preferredLanguage),
    [activeLesson, preferredLanguage]
  );
  const commonMistake = useMemo(
    () => resolveCommonMistakeBlock(activeLesson, preferredLanguage),
    [activeLesson, preferredLanguage]
  );
  const localBridgeInfo = useMemo(
    () => resolveLocalBridge(activeLesson, module, isLastLessonInModule),
    [activeLesson, module, isLastLessonInModule]
  );
  const officialSources = useMemo(
    () => resolveOfficialSources(activeLesson, module),
    [activeLesson, module]
  );
  const simpleGlossaryTerms = useMemo(
    () => resolveSimpleGlossaryForLesson(activeLesson, module),
    [activeLesson, module]
  );
  const lessonDeepGuide = useMemo(
    () => getLessonDeepGuide(activeLesson.id),
    [activeLesson.id]
  );

  // Interactive values shared across steps 1–3
  const defaultValues = useMemo(() => {
    const map: Record<string, number | boolean | string> = {};
    lessonContent.pseudocode.controls.forEach((ctrl) => {
      map[ctrl.key] = ctrl.defaultValue;
    });
    return map;
  }, [lessonContent]);

  const [simValues, setSimValues] =
    useState<Record<string, number | boolean | string>>(defaultValues);

  // Step 3 state
  const [mobileCompareTab, setMobileCompareTab] = useState<'pseudo' | 'real'>('real');
  const [simulateError, setSimulateError] = useState(false);
  const [templateCopied, setTemplateCopied] = useState(false);
  const [runResult, setRunResult] = useState<ReturnType<
    LessonUnit['content']['realCode']['runSimulation']
  > | null>(null);

  const practicalTemplate = lessonContent.realCode.practicalTemplate;

  // Step 4 challenge state
  const [challengeLevel, setChallengeLevel] = useState<1 | 2 | 3>(1);
  const [level1Input, setLevel1Input] = useState('');
  const [level1Status, setLevel1Status] = useState<'idle' | 'ok' | 'fail'>('idle');

  const [selectedBugLine, setSelectedBugLine] = useState<number | null>(null);
  const [selectedFixId, setSelectedFixId] = useState<string | null>(null);
  const [level2Status, setLevel2Status] = useState<'idle' | 'ok' | 'fail'>('idle');

  const realSqlSuite = !practicalTemplate
    ? SQL_REAL_TEST_SUITES[activeLesson.id]
    : undefined;
  const realJsSuite =
    !practicalTemplate && !realSqlSuite && preferredLanguage === 'javascript'
      ? JS_REAL_TEST_SUITES[activeLesson.id]
      : undefined;
  const realPySuite =
    !practicalTemplate && !realSqlSuite && preferredLanguage === 'python'
      ? PYTHON_REAL_TEST_SUITES[activeLesson.id]
      : undefined;
  const appliedCaseSuite =
    !realSqlSuite && !realJsSuite && !realPySuite
      ? APPLIED_CASE_SUITES[activeLesson.id]
      : undefined;
  const activeRealSuite = realSqlSuite ?? realJsSuite ?? realPySuite;
  const parsonsProblem = useMemo(
    () => getParsonsProblemForLesson(activeLesson),
    [activeLesson]
  );

  const [level3Code, setLevel3Code] = useState(
    activeRealSuite?.starterCode ??
      lessonContent.challenge.level3.starterByLang[preferredLanguage]
  );
  const [visibleHints, setVisibleHints] = useState(0);
  const [level3Validation, setLevel3Validation] = useState<ReturnType<
    LessonUnit['content']['challenge']['level3']['validate']
  > | null>(null);
  const [jsSandboxResult, setJsSandboxResult] = useState<JsRunResult | null>(null);
  const [pySandboxResult, setPySandboxResult] = useState<PythonRunResult | null>(null);
  const [sqlSandboxResult, setSqlSandboxResult] = useState<SqlSuiteRunResult | null>(null);
  const [isRunningSandbox, setIsRunningSandbox] = useState(false);
  const [isLoadingPyodide, setIsLoadingPyodide] = useState(false);
  const [isLoadingSqlite, setIsLoadingSqlite] = useState(false);

  const [solvedLevels, setSolvedLevels] = useState<Record<1 | 2 | 3, boolean>>({
    1: false,
    2: false,
    3: false,
  });
  const [showProTip, setShowProTip] = useState(false);

  // Reset local interactive state when switching to a different lesson
  useEffect(() => {
    setStep(Math.min(4, Math.max(1, initialStep)));
    setSimValues(defaultValues);
    setRunResult(null);
    setSimulateError(false);
    setTemplateCopied(false);
    setChallengeLevel(1);
    setLevel1Input('');
    setLevel1Status('idle');
    setSelectedBugLine(null);
    setSelectedFixId(null);
    setLevel2Status('idle');
    setLevel3Code(
      (!lessonContent.realCode.practicalTemplate
        ? SQL_REAL_TEST_SUITES[activeLesson.id]?.starterCode
        : undefined) ??
        (!lessonContent.realCode.practicalTemplate && preferredLanguage === 'javascript'
          ? JS_REAL_TEST_SUITES[activeLesson.id]?.starterCode
          : !lessonContent.realCode.practicalTemplate && preferredLanguage === 'python'
            ? PYTHON_REAL_TEST_SUITES[activeLesson.id]?.starterCode
            : undefined) ??
        lessonContent.challenge.level3.starterByLang[preferredLanguage]
    );
    setVisibleHints(0);
    setLevel3Validation(null);
    setJsSandboxResult(null);
    setPySandboxResult(null);
    setSqlSandboxResult(null);
    setSolvedLevels({ 1: false, 2: false, 3: false });
    setShowProTip(false);
    setStudioTab('lecciones');
  }, [activeLesson.id]);

  // Sync starter code when user switches preferred language
  useEffect(() => {
    const suite =
      (!lessonContent.realCode.practicalTemplate
        ? SQL_REAL_TEST_SUITES[activeLesson.id]
        : undefined) ??
      (!lessonContent.realCode.practicalTemplate && preferredLanguage === 'javascript'
        ? JS_REAL_TEST_SUITES[activeLesson.id]
        : !lessonContent.realCode.practicalTemplate && preferredLanguage === 'python'
          ? PYTHON_REAL_TEST_SUITES[activeLesson.id]
          : undefined);
    setLevel3Code(
      suite?.starterCode ?? lessonContent.challenge.level3.starterByLang[preferredLanguage]
    );
    setLevel3Validation(null);
    setJsSandboxResult(null);
    setPySandboxResult(null);
    setSqlSandboxResult(null);
    setRunResult(null);
  }, [preferredLanguage, activeLesson.id]);

  const goToStep = (next: number) => {
    const bounded = Math.min(4, Math.max(1, next));
    setStep(bounded);
    onStepChange(activeLesson.id, bounded);
    playSound('step');
  };

  const pseudoEval = useMemo(
    () => lessonContent.pseudocode.evaluate(simValues),
    [lessonContent, simValues]
  );

  const updateControl = (key: string, value: number | boolean | string) => {
    playSound('click');
    setSimValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleRunRealCode = () => {
    const res = lessonContent.realCode.runSimulation(
      preferredLanguage,
      simValues,
      simulateError
    );
    setRunResult(res);
    playSound(res.ok ? 'success' : 'error');
  };

  const handleCopyTemplate = () => {
    if (!practicalTemplate) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(practicalTemplate.content).catch(() => {});
    }
    setTemplateCopied(true);
    playSound('success');
    window.setTimeout(() => setTemplateCopied(false), 2200);
  };

  const handleVerifyLevel1 = () => {
    const trimmed = level1Input.trim().toLowerCase();
    const ok = lessonContent.challenge.level1.acceptedAnswers
      .map((a) => a.trim().toLowerCase())
      .includes(trimmed);
    setLevel1Status(ok ? 'ok' : 'fail');
    if (ok) {
      setSolvedLevels((prev) => ({ ...prev, 1: true }));
      onSolveChallengeLevel(activeLesson.id, 1, preferredLanguage);
      playSound('success');
    } else {
      playSound('error');
    }
  };

  const handlePickFix = (fixId: string, isCorrect: boolean) => {
    setSelectedFixId(fixId);
    setLevel2Status(isCorrect ? 'ok' : 'fail');
    if (isCorrect) {
      setSolvedLevels((prev) => ({ ...prev, 2: true }));
      onSolveChallengeLevel(activeLesson.id, 2, preferredLanguage);
      playSound('success');
    } else {
      playSound('error');
    }
  };

  const handleRunJsSandboxFree = async () => {
    setIsRunningSandbox(true);
    const result = await runJsInSandbox(level3Code);
    setIsRunningSandbox(false);
    setJsSandboxResult(result);
    playSound(result.ok ? 'success' : 'error');
  };

  const handleRunPythonSandbox = async () => {
    const firstLoad = !isPyodideLoaded();
    if (firstLoad) setIsLoadingPyodide(true);
    setIsRunningSandbox(true);
    const result = await runPythonInBrowser(level3Code);
    setIsRunningSandbox(false);
    setIsLoadingPyodide(false);
    setPySandboxResult(result);
    playSound(result.ok ? 'success' : 'error');
  };

  const handleVerifyLevel3 = async () => {
    if (realSqlSuite) {
      const firstLoad = !isSqliteLoaded();
      if (firstLoad) setIsLoadingSqlite(true);
      setIsRunningSandbox(true);
      const result = await runSqliteTestSuite(
        realSqlSuite.setupSql,
        level3Code,
        realSqlSuite.tests
      );
      setIsRunningSandbox(false);
      setIsLoadingSqlite(false);
      setSqlSandboxResult(result);

      if (result.errorTitle && !result.testResults) {
        setLevel3Validation({
          passed: false,
          message: `${result.errorTitle}: ${result.errorMessage ?? ''}`,
          checks: realSqlSuite.tests.map((tc) => ({ label: tc.label, ok: false })),
        });
        playSound('error');
        return;
      }

      const checks = (result.testResults ?? []).map((tr) => ({
        label: tr.passed
          ? `${tr.label} ✓ (devolvió ${tr.actualDisplay})`
          : `${tr.label} — esperado ${tr.expectedDisplay}, obtuvo ${tr.error ? tr.error : tr.actualDisplay}`,
        ok: tr.passed,
      }));
      const passedCount = checks.filter((c) => c.ok).length;
      const passed = result.ok && checks.length > 0;
      setLevel3Validation({
        passed,
        message: passed
          ? `¡Todos los tests reales en SQLite WASM pasaron (${passedCount}/${checks.length}) en ${result.durationMs} ms!`
          : `Pasaron ${passedCount}/${checks.length} tests SQL en SQLite WASM. Revisa los resultados esperados.`,
        checks,
      });

      if (passed) {
        setSolvedLevels((prev) => ({ ...prev, 3: true }));
        onSolveChallengeLevel(activeLesson.id, 3, preferredLanguage);
        playSound('success');
      } else {
        playSound('error');
      }
      return;
    }

    if (realJsSuite) {
      setIsRunningSandbox(true);
      const result = await runJsInSandbox(level3Code, realJsSuite.tests);
      setIsRunningSandbox(false);
      setJsSandboxResult(result);

      if (result.errorTitle && !result.testResults) {
        setLevel3Validation({
          passed: false,
          message: `${result.errorTitle}: ${result.errorMessage ?? ''}`,
          checks: realJsSuite.tests.map((tc) => ({ label: tc.label, ok: false })),
        });
        playSound('error');
        return;
      }

      const checks = (result.testResults ?? []).map((tr) => ({
        label: tr.passed
          ? `${tr.label} ✓ (devolvió ${tr.actualDisplay})`
          : `${tr.label} — esperado ${tr.expectedDisplay}, obtuvo ${tr.error ? tr.error : tr.actualDisplay}`,
        ok: tr.passed,
      }));
      const passedCount = checks.filter((c) => c.ok).length;
      const passed = result.ok && checks.length > 0;
      setLevel3Validation({
        passed,
        message: passed
          ? `¡Todos los casos reales pasaron (${passedCount}/${checks.length}) en ${result.durationMs} ms!`
          : `Pasaron ${passedCount}/${checks.length} casos de prueba. Revisa los casos borde fallidos.`,
        checks,
      });

      if (passed) {
        setSolvedLevels((prev) => ({ ...prev, 3: true }));
        onSolveChallengeLevel(activeLesson.id, 3, preferredLanguage);
        playSound('success');
      } else {
        playSound('error');
      }
      return;
    }

    if (realPySuite) {
      const firstLoad = !isPyodideLoaded();
      if (firstLoad) setIsLoadingPyodide(true);
      setIsRunningSandbox(true);
      const result = await runPythonWithTests(level3Code, realPySuite.tests);
      setIsRunningSandbox(false);
      setIsLoadingPyodide(false);
      setPySandboxResult(result);

      if (result.errorTitle && !result.testResults) {
        setLevel3Validation({
          passed: false,
          message: `${result.errorTitle}: ${result.errorMessage ?? ''}`,
          checks: realPySuite.tests.map((tc) => ({ label: tc.label, ok: false })),
        });
        playSound('error');
        return;
      }

      const checks = (result.testResults ?? []).map((tr) => ({
        label: tr.passed
          ? `${tr.label} ✓ (devolvió ${tr.actualDisplay})`
          : `${tr.label} — esperado ${tr.expectedDisplay}, obtuvo ${tr.error ? tr.error : tr.actualDisplay}`,
        ok: tr.passed,
      }));
      const passedCount = checks.filter((c) => c.ok).length;
      const passed = result.ok && checks.length > 0;
      setLevel3Validation({
        passed,
        message: passed
          ? `¡Todos los tests reales en Python pasaron (${passedCount}/${checks.length}) en ${result.durationMs} ms!`
          : `Pasaron ${passedCount}/${checks.length} casos de prueba en Python. Revisa los casos fallidos.`,
        checks,
      });

      if (passed) {
        setSolvedLevels((prev) => ({ ...prev, 3: true }));
        onSolveChallengeLevel(activeLesson.id, 3, preferredLanguage);
        playSound('success');
      } else {
        playSound('error');
      }
      return;
    }

    // No naive `.includes()` fallback: all 178 lessons use SQLite WASM, Pyodide, Web Worker JS, or Applied Cases.
    setLevel3Validation({
      passed: false,
      message:
        'Para ejecutar la suite de tests automatizados de esta lección, cambia el lenguaje a Python (Pyodide) o JavaScript (Web Worker).',
      checks: [],
    });
    playSound('click');
  };

  // Interactive Mini-Diagrams for Step 1 (specialized across all 8 lessons of 1.1 + fallback)
  const renderAnalogyDiagram = () => {
    const type = lessonContent.analogy.diagramType;

    // 1.1.1 Entrada -> Proceso -> Salida
    if (type === 'eps_pipeline') {
      const precio = Number(simValues.precio ?? 4);
      const cantidad = Number(simValues.cantidad ?? 3);
      const subtotal = precio * cantidad;
      const total = (subtotal * 1.1).toFixed(2);

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
              <span>Tazas:</span>
              <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
                {[1, 2, 3, 5].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => updateControl('cantidad', q)}
                    className={`px-2.5 py-1 rounded-md font-mono text-xs ${
                      cantidad === q
                        ? 'bg-[#0F172A] text-white dark:bg-[#0EA5E9] dark:text-[#0B1120] font-semibold'
                        : 'text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
              <span>Precio:</span>
              <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
                {[3, 4, 6].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateControl('precio', p)}
                    className={`px-2.5 py-1 rounded-md font-mono text-xs ${
                      precio === p
                        ? 'bg-[#0F172A] text-white dark:bg-[#0EA5E9] dark:text-[#0B1120] font-semibold'
                        : 'text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    ${p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3.5">
              <div className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                1. Entrada
              </div>
              <div className="mt-1.5 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9] space-y-0.5">
                <div>precio = ${precio}</div>
                <div>cantidad = {cantidad}</div>
              </div>
            </div>

            <div className="rounded-xl border border-[#0EA5E9]/60 bg-[#0EA5E9]/10 p-3.5">
              <div className="text-xs font-semibold text-[#0284C7] dark:text-[#0EA5E9]">
                2. Proceso
              </div>
              <div className="mt-1.5 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9] space-y-0.5">
                <div>subtotal = ${subtotal}</div>
                <div>+ 10% propina</div>
              </div>
            </div>

            <div className="rounded-xl border border-[#9EE6CA]/60 bg-[#9EE6CA]/10 p-3.5">
              <div className="text-xs font-semibold text-[#55967F] dark:text-[#9EE6CA]">
                3. Salida
              </div>
              <div className="mt-1.5 font-mono text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                ${total}
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.2 Variables & Types Boxes
    if (type === 'typed_boxes') {
      const a = Number(simValues.valorA ?? 10);
      const b = Number(simValues.valorB ?? 5);
      const comoTexto = Boolean(simValues.comoTexto ?? false);

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
              ¿Cómo guardamos las cajas?
            </span>
            <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
              <button
                type="button"
                onClick={() => updateControl('comoTexto', false)}
                className={`px-3 py-1 rounded-md text-xs font-medium ${
                  !comoTexto
                    ? 'bg-[#0F172A] text-white dark:bg-[#0EA5E9] dark:text-[#0B1120] font-semibold'
                    : 'text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                Como Número
              </button>
              <button
                type="button"
                onClick={() => updateControl('comoTexto', true)}
                className={`px-3 py-1 rounded-md text-xs font-medium ${
                  comoTexto
                    ? 'bg-[#0F172A] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] font-semibold'
                    : 'text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                Como Texto ("...")
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3.5">
              <div className="text-xs font-mono text-[#475569] dark:text-[#94A3B8]">
                caja a · {comoTexto ? 'Texto' : 'Número'}
              </div>
              <div className="mt-1 font-mono text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {comoTexto ? `"${a}"` : a}
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3.5">
              <div className="text-xs font-mono text-[#475569] dark:text-[#94A3B8]">
                caja b · {comoTexto ? 'Texto' : 'Número'}
              </div>
              <div className="mt-1 font-mono text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {comoTexto ? `"${b}"` : b}
              </div>
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                comoTexto
                  ? 'border-[#38BDF8]/60 bg-[#38BDF8]/10'
                  : 'border-[#9EE6CA]/60 bg-[#9EE6CA]/10'
              }`}
            >
              <div
                className={`text-xs font-mono font-semibold ${
                  comoTexto
                    ? 'text-[#7E22CE] dark:text-[#38BDF8]'
                    : 'text-[#55967F] dark:text-[#9EE6CA]'
                }`}
              >
                a + b ({comoTexto ? 'Concatena' : 'Suma'})
              </div>
              <div className="mt-1 font-mono text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {comoTexto ? `"${a}${b}"` : a + b}
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.3 Logic Gates
    if (type === 'logic_gates') {
      const edad = Number(simValues.edad ?? 20);
      const boleto = Boolean(simValues.tieneBoleto ?? true);
      const bloqueado = Boolean(simValues.bloqueado ?? false);
      const ok = edad >= 18 && boleto && !bloqueado;

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <button
              type="button"
              onClick={() => updateControl('edad', edad >= 18 ? 16 : 20)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${
                edad >= 18
                  ? 'border-[#9EE6CA] bg-[#9EE6CA]/15 text-[#447E6A] dark:text-[#9EE6CA]'
                  : 'border-[#F5A4BC] bg-[#F5A4BC]/10 text-[#B55C76] dark:text-[#F5A4BC]'
              }`}
            >
              edad ({edad}) &gt;= 18: {edad >= 18 ? 'V' : 'F'}
            </button>
            <button
              type="button"
              onClick={() => updateControl('tieneBoleto', !boleto)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${
                boleto
                  ? 'border-[#9EE6CA] bg-[#9EE6CA]/15 text-[#447E6A] dark:text-[#9EE6CA]'
                  : 'border-[#F5A4BC] bg-[#F5A4BC]/10 text-[#B55C76] dark:text-[#F5A4BC]'
              }`}
            >
              boleto: {boleto ? 'V' : 'F'}
            </button>
            <button
              type="button"
              onClick={() => updateControl('bloqueado', !bloqueado)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${
                !bloqueado
                  ? 'border-[#9EE6CA] bg-[#9EE6CA]/15 text-[#447E6A] dark:text-[#9EE6CA]'
                  : 'border-[#F5A4BC] bg-[#F5A4BC]/10 text-[#B55C76] dark:text-[#F5A4BC]'
              }`}
            >
              NO bloqueado: {!bloqueado ? 'V' : 'F'}
            </button>
          </div>

          <div
            className={`rounded-xl border p-4 flex items-center justify-between ${
              ok
                ? 'border-[#9EE6CA]/60 bg-[#9EE6CA]/10'
                : 'border-[#F5A4BC]/60 bg-[#F5A4BC]/10'
            }`}
          >
            <div className="text-xs font-mono text-[#0F172A] dark:text-[#F1F5F9]">
              (edad &gt;= 18) <strong>Y</strong> boleto <strong>Y</strong> (<strong>NO</strong> bloqueado)
            </div>
            <div
              className={`text-xs font-semibold ${
                ok
                  ? 'text-[#55967F] dark:text-[#9EE6CA]'
                  : 'text-[#B55C76] dark:text-[#F5A4BC]'
              }`}
            >
              {ok ? 'VERDADERO · Entra' : 'FALSO · Detenido'}
            </div>
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.4 Shipping Gate / Conditional SVG
    if (type === 'shipping_gate') {
      const total = Number(simValues.totalCompra ?? 45);
      const pase = Boolean(simValues.tienePase ?? false);
      const free = total >= 50 || pase;

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                Compra:
              </span>
              <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
                {[30, 45, 50, 110].map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => updateControl('totalCompra', amount)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors whitespace-nowrap ${
                      total === amount
                        ? 'bg-[#0F172A] text-white dark:bg-[#0EA5E9] dark:text-[#0B1120] font-semibold'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    ${amount}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => updateControl('tienePase', !pase)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                pase
                  ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#0284C7] dark:text-[#0EA5E9]'
                  : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              Pase anual: {pase ? 'Activo' : 'Sin pase'}
            </button>
          </div>

          <svg
            viewBox="0 0 620 190"
            className="w-full h-auto"
            role="img"
            aria-label="Diagrama de flujo condicional de envío"
          >
            <rect
              x="12"
              y="62"
              width="148"
              height="66"
              rx="10"
              className="fill-white dark:fill-[#111A2E] stroke-[#CBD5E1] dark:stroke-[#334155]"
              strokeWidth="1.5"
            />
            <text x="86" y="88" textAnchor="middle" className="fill-[#475569] dark:fill-[#94A3B8] text-[13px] font-medium">
              Pedido entrante
            </text>
            <text x="86" y="110" textAnchor="middle" className="fill-[#0F172A] dark:fill-[#F1F5F9] text-[13.5px] font-mono font-semibold">
              ${total} · {pase ? 'Pase Sí' : 'Sin pase'}
            </text>

            <line x1="160" y1="95" x2="218" y2="95" className="stroke-[#0EA5E9]" strokeWidth="2" />
            <polygon points="218,90 228,95 218,100" className="fill-[#0EA5E9]" />

            <rect
              x="228"
              y="55"
              width="164"
              height="80"
              rx="12"
              className="fill-[#0EA5E9]/10 stroke-[#0EA5E9]"
              strokeWidth="1.75"
            />
            <text x="310" y="86" textAnchor="middle" className="fill-[#0284C7] dark:fill-[#0EA5E9] text-[13px] font-semibold">
              ¿Regla Si / Sino?
            </text>
            <text x="310" y="109" textAnchor="middle" className="fill-[#0F172A] dark:fill-[#F1F5F9] text-[13.5px] font-mono">
              compra &gt;= 50 O pase
            </text>

            <path
              d="M 392 78 C 425 78, 425 42, 456 42"
              fill="none"
              className={free ? 'stroke-[#9EE6CA]' : 'stroke-[#CBD5E1] dark:stroke-[#334155]'}
              strokeWidth={free ? 2.5 : 1.5}
              strokeDasharray={free ? undefined : '4 4'}
            />
            <rect
              x="456"
              y="14"
              width="152"
              height="56"
              rx="10"
              className={
                free
                  ? 'fill-[#9EE6CA]/15 stroke-[#9EE6CA]'
                  : 'fill-white dark:fill-[#111A2E] stroke-[#E2E8F0] dark:stroke-[#1E293B]'
              }
              strokeWidth={free ? 2 : 1.25}
            />
            <text x="532" y="38" textAnchor="middle" className={free ? 'fill-[#55967F] dark:fill-[#9EE6CA] text-[13px] font-semibold' : 'fill-[#94A3B8] text-[13px]'}>
              {total >= 100 ? 'Prioritario · $0' : 'SÍ · Envío $0'}
            </text>
            <text x="532" y="58" textAnchor="middle" className={free ? 'fill-[#0F172A] dark:fill-[#F1F5F9] text-[13.5px] font-mono font-semibold' : 'fill-[#94A3B8] text-[13.5px] font-mono'}>
              Total: ${total}
            </text>

            <path
              d="M 392 112 C 425 112, 425 148, 456 148"
              fill="none"
              className={!free ? 'stroke-[#FAD29B]' : 'stroke-[#CBD5E1] dark:stroke-[#334155]'}
              strokeWidth={!free ? 2.5 : 1.5}
              strokeDasharray={!free ? undefined : '4 4'}
            />
            <rect
              x="456"
              y="120"
              width="152"
              height="56"
              rx="10"
              className={
                !free
                  ? 'fill-[#FAD29B]/15 stroke-[#FAD29B]'
                  : 'fill-white dark:fill-[#111A2E] stroke-[#E2E8F0] dark:stroke-[#1E293B]'
              }
              strokeWidth={!free ? 2 : 1.25}
            />
            <text x="532" y="144" textAnchor="middle" className={!free ? 'fill-[#A67546] dark:fill-[#FAD29B] text-[13px] font-semibold' : 'fill-[#94A3B8] text-[13px]'}>
              SINO · Sumar $6
            </text>
            <text x="532" y="164" textAnchor="middle" className={!free ? 'fill-[#0F172A] dark:fill-[#F1F5F9] text-[13.5px] font-mono font-semibold' : 'fill-[#94A3B8] text-[13.5px] font-mono'}>
              Total: ${total + 6}
            </text>
          </svg>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.5 Switch Router
    if (type === 'switch_router') {
      const opcion = Number(simValues.opcion ?? 2);
      const cases = [
        { val: 1, label: 'Caso 1 · Saldo' },
        { val: 2, label: 'Caso 2 · Transferir' },
        { val: 3, label: 'Caso 3 · Bloquear' },
        { val: 4, label: 'Otro · Default' },
      ];
      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {cases.map((c) => {
              const active = c.val === 4 ? opcion >= 4 : opcion === c.val;
              return (
                <button
                  key={c.val}
                  type="button"
                  onClick={() => updateControl('opcion', c.val)}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#0F172A] dark:text-[#F1F5F9]'
                      : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  <div className="font-mono text-xs font-semibold">
                    {c.val <= 3 ? `Tecla ${c.val}` : 'Otra tecla'}
                  </div>
                  <div className="mt-1 text-xs font-medium">{c.label}</div>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.6 While Cycle Battery
    if (type === 'while_cycle') {
      const init = Number(simValues.bateriaInicial ?? 60);
      const stepVal = Number(simValues.pasoCarga ?? 20);
      const stops: number[] = [init];
      let curr = init;
      while (curr < 100 && stops.length < 10) {
        curr = Math.min(100, curr + stepVal);
        stops.push(curr);
      }

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs text-[#475569] dark:text-[#94A3B8]">
            <span>
              Inicio: <strong className="font-mono text-[#0F172A] dark:text-[#F1F5F9]">{init}%</strong>
            </span>
            <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
              {[20, 40, 60, 80].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => updateControl('bateriaInicial', v)}
                  className={`px-2 py-1 rounded-md font-mono text-xs ${
                    init === v
                      ? 'bg-[#0F172A] text-white dark:bg-[#0EA5E9] dark:text-[#0B1120] font-semibold'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {v}%
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {stops.map((pct, i) => (
              <React.Fragment key={i}>
                <div
                  className={`px-3 py-2 rounded-lg border font-mono text-xs tabular-nums ${
                    pct >= 100
                      ? 'border-[#9EE6CA] bg-[#9EE6CA]/15 text-[#447E6A] dark:text-[#9EE6CA] font-semibold'
                      : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#0F172A] dark:text-[#F1F5F9]'
                  }`}
                >
                  {i === 0 ? `Inicio ${pct}%` : `Vuelta ${i}: ${pct}%`}
                </div>
                {i < stops.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-[#0EA5E9] shrink-0" />
                )}
              </React.Fragment>
            ))}
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.7 For Loop Accumulator Tape
    if (type === 'for_accumulator') {
      const umbral = Number(simValues.umbral ?? 20);
      const extra = Number(simValues.extra ?? 0);
      const precios = [12, 28, 15, 35].map((p) => p + extra);
      let running = 0;

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex items-center justify-between gap-3 mb-4 text-xs text-[#475569] dark:text-[#94A3B8]">
            <span>Umbral contador: &gt;= ${umbral}</span>
            <input
              type="range"
              min={10}
              max={40}
              step={5}
              value={umbral}
              onChange={(e) => updateControl('umbral', Number(e.target.value))}
              className="w-36 accent-[#0EA5E9]"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {precios.map((p, idx) => {
              running += p;
              const counts = p >= umbral;
              return (
                <div
                  key={idx}
                  className={`rounded-xl border p-3 ${
                    counts
                      ? 'border-[#0EA5E9] bg-[#0EA5E9]/10'
                      : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E]'
                  }`}
                >
                  <div className="font-mono text-xs text-[#475569] dark:text-[#94A3B8]">
                    Ítem #{idx + 1}: ${p}
                  </div>
                  <div className="mt-1 font-mono text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    total = ${running}
                  </div>
                  <div className="mt-0.5 text-xs text-[#0284C7] dark:text-[#0EA5E9]">
                    {counts ? '+1 al contador' : 'No suma contador'}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.1.8 Desk Trace Table
    if (type === 'desk_trace' && pseudoEval.traceTable) {
      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              Prueba de escritorio en vivo
            </span>
            <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
              {[0, 15, 25].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => updateControl('porcentaje', pct)}
                  className={`px-2.5 py-1 rounded-md font-mono text-xs ${
                    Number(simValues.porcentaje ?? 15) === pct
                      ? 'bg-[#0F172A] text-white dark:bg-[#0EA5E9] dark:text-[#0B1120] font-semibold'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {pct}% desc.
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#1E293B] text-[#475569] dark:text-[#94A3B8]">
                  <th className="py-2 pr-3 font-medium">Paso</th>
                  <th className="py-2 pr-3 font-mono">monto</th>
                  <th className="py-2 pr-3 font-mono">neto</th>
                  <th className="py-2 pr-3 font-mono">final</th>
                  <th className="py-2 font-medium">Qué ocurre</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                {pseudoEval.traceTable.map((row, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 pr-3 font-medium text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap">
                      {row.step}
                    </td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums text-[#475569] dark:text-[#94A3B8]">
                      {row.vars.monto}
                    </td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums text-[#0284C7] dark:text-[#0EA5E9]">
                      {row.vars.neto}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-semibold tabular-nums text-[#55967F] dark:text-[#9EE6CA]">
                      {row.vars.final}
                    </td>
                    <td className="py-2.5 text-[#475569] dark:text-[#94A3B8]">
                      {row.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.2.1 Syntax Bridge (Python indentation vs JS braces)
    if (type === 'syntax_bridge') {
      const temp = Number(simValues.temperatura ?? 30);
      const consejo = Boolean(simValues.mostrarConsejo ?? true);
      const hot = temp >= 28;

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
              {[20, 28, 35].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => updateControl('temperatura', t)}
                  className={`px-2.5 py-1 rounded-md font-mono text-xs transition-colors ${
                    temp === t
                      ? 'bg-[#0F172A] text-white dark:bg-[#0EA5E9] dark:text-[#0B1120] font-semibold'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {t}°C
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => updateControl('mostrarConsejo', !consejo)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                consejo
                  ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#0284C7] dark:text-[#0EA5E9]'
                  : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              Consejo extra: {consejo ? 'Sí' : 'No'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0284C7] dark:text-[#0EA5E9] mb-2">
                <span>Python · Bloques por sangría</span>
                <span className="font-mono">: + 4 espacios</span>
              </div>
              <pre className="font-mono text-xs leading-6 text-[#0F172A] dark:text-[#F1F5F9] overflow-x-auto">
                <div>if temperatura &gt;= 28<span className="text-[#0EA5E9] font-bold">:</span></div>
                <div className={hot ? 'bg-[#0EA5E9]/10 rounded px-1' : 'opacity-50 px-1'}>
                  <span className="text-[#94A3B8]">····</span>aviso = &quot;Alerta de calor&quot;
                </div>
                {consejo && (
                  <div className={hot ? 'bg-[#0EA5E9]/10 rounded px-1' : 'opacity-50 px-1'}>
                    <span className="text-[#94A3B8]">····</span>consejo = &quot;Lleva agua&quot;
                  </div>
                )}
                <div>else<span className="text-[#0EA5E9] font-bold">:</span></div>
                <div className={!hot ? 'bg-[#38BDF8]/15 rounded px-1' : 'opacity-50 px-1'}>
                  <span className="text-[#94A3B8]">····</span>aviso = &quot;Clima moderado&quot;
                </div>
              </pre>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] mb-2">
                <span>JavaScript · Bloques con llaves</span>
                <span className="font-mono">{'{ }'} y ;</span>
              </div>
              <pre className="font-mono text-xs leading-6 text-[#0F172A] dark:text-[#F1F5F9] overflow-x-auto">
                <div>if (temperatura &gt;= 28) <span className="text-[#38BDF8] font-bold">{'{'}</span></div>
                <div className={hot ? 'bg-[#0EA5E9]/10 rounded px-1' : 'opacity-50 px-1'}>
                  {'  '}aviso = &quot;Alerta de calor&quot;<span className="text-[#38BDF8]">;</span>
                </div>
                {consejo && (
                  <div className={hot ? 'bg-[#0EA5E9]/10 rounded px-1' : 'opacity-50 px-1'}>
                    {'  '}consejo = &quot;Lleva agua&quot;<span className="text-[#38BDF8]">;</span>
                  </div>
                )}
                <div><span className="text-[#38BDF8] font-bold">{'}'}</span> else <span className="text-[#38BDF8] font-bold">{'{'}</span></div>
                <div className={!hot ? 'bg-[#38BDF8]/15 rounded px-1' : 'opacity-50 px-1'}>
                  {'  '}aviso = &quot;Clima moderado&quot;<span className="text-[#38BDF8]">;</span>
                </div>
                <div><span className="text-[#38BDF8] font-bold">{'}'}</span></div>
              </pre>
            </div>
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.2.2 Casting Converter ("5" + "5" vs 5 + 5)
    if (type === 'casting_converter') {
      const n1 = Number(simValues.entrada1 ?? 5);
      const n2 = Number(simValues.entrada2 ?? 5);
      const cast = Boolean(simValues.aplicarCasting ?? true);

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
              <span>Entradas de formulario:</span>
              <span className="font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                &quot;{n1}&quot; y &quot;{n2}&quot;
              </span>
            </div>
            <button
              type="button"
              onClick={() => updateControl('aplicarCasting', !cast)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                cast
                  ? 'border-[#9EE6CA] bg-[#9EE6CA]/15 text-[#447E6A] dark:text-[#9EE6CA]'
                  : 'border-[#FAD29B] bg-[#FAD29B]/15 text-[#A67546] dark:text-[#FAD29B]'
              }`}
            >
              {cast ? 'Conversión activa: Number() / int()' : 'Sin conversión (Texto puro)'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3.5 text-center">
              <div className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                Cajas originales (Texto)
              </div>
              <div className="mt-1.5 font-mono text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                &quot;{n1}&quot; + &quot;{n2}&quot;
              </div>
            </div>

            <div
              className={`rounded-xl border p-3.5 text-center ${
                cast
                  ? 'border-[#0EA5E9] bg-[#0EA5E9]/10'
                  : 'border-dashed border-[#CBD5E1] dark:border-[#334155] bg-white/60 dark:bg-[#111A2E]/60'
              }`}
            >
              <div className="text-xs font-semibold text-[#0284C7] dark:text-[#0EA5E9]">
                {cast ? 'Paso de Casting' : 'Casting omitido'}
              </div>
              <div className="mt-1.5 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9]">
                {cast ? `${n1} (Número) + ${n2} (Número)` : 'Se concatenan caracteres'}
              </div>
            </div>

            <div
              className={`rounded-xl border p-3.5 text-center ${
                cast
                  ? 'border-[#9EE6CA] bg-[#9EE6CA]/10'
                  : 'border-[#FAD29B] bg-[#FAD29B]/10'
              }`}
            >
              <div className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                Resultado final
              </div>
              <div
                className={`mt-1.5 font-mono text-base font-bold ${
                  cast
                    ? 'text-[#55967F] dark:text-[#9EE6CA]'
                    : 'text-[#A67546] dark:text-[#FAD29B]'
                }`}
              >
                {cast ? `${n1 + n2}` : `"${n1}${n2}"`}
              </div>
              <div className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
                {cast ? 'Suma matemática' : 'Texto pegado'}
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.2.3 Recipe Box (Reusable function calls)
    if (type === 'recipe_box') {
      const llamadas = Number(simValues.llamadas ?? 3);
      const clientes = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elena'].slice(0, llamadas);

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs text-[#475569] dark:text-[#94A3B8]">
            <span>
              1 definición de función ·{' '}
              <strong className="font-mono text-[#0F172A] dark:text-[#F1F5F9]">
                {llamadas} llamadas
              </strong>
            </span>
            <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => updateControl('llamadas', n)}
                  className={`px-2.5 py-1 rounded-md font-mono text-xs ${
                    llamadas === n
                      ? 'bg-[#0F172A] text-white dark:bg-[#0EA5E9] dark:text-[#0B1120] font-semibold'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {n}x
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5 rounded-xl border border-[#0EA5E9] bg-[#0EA5E9]/10 p-3.5">
              <div className="text-xs font-semibold text-[#0284C7] dark:text-[#0EA5E9]">
                Receta única (se escribe 1 vez)
              </div>
              <div className="mt-1.5 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9]">
                saludar(nombre) → &quot;Hola, &quot; + nombre
              </div>
            </div>
            <div className="md:col-span-7 flex flex-wrap gap-2">
              {clientes.map((c, idx) => (
                <div
                  key={c}
                  className="rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] px-3 py-2 text-xs font-mono text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  <span className="text-[#475569] dark:text-[#94A3B8]">#{idx + 1}</span>{' '}
                  saludar(&quot;{c}&quot;)
                </div>
              ))}
            </div>
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.2.4 Return vs Print
    if (type === 'return_vs_print') {
      const monto = Number(simValues.monto ?? 80);
      const usarReturn = Boolean(simValues.usarReturn ?? true);
      const conDescuento = Math.round(monto * 0.9);
      const totalConEnvio = conDescuento + 5;

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
              {[50, 80, 120].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateControl('monto', m)}
                  className={`px-2.5 py-1 rounded-md font-mono text-xs ${
                    monto === m
                      ? 'bg-[#0F172A] text-white dark:bg-[#0EA5E9] dark:text-[#0B1120] font-semibold'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  ${m}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => updateControl('usarReturn', !usarReturn)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                usarReturn
                  ? 'border-[#9EE6CA] bg-[#9EE6CA]/15 text-[#447E6A] dark:text-[#9EE6CA]'
                  : 'border-[#F5A4BC] bg-[#F5A4BC]/15 text-[#B55C76] dark:text-[#F5A4BC]'
              }`}
            >
              {usarReturn ? 'Usando return (entrega valor)' : 'Solo print() (devuelve vacío)'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3.5">
              <div className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                1. Función aplicarDesc(${monto})
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                {usarReturn ? `return ${conDescuento}` : `print(${conDescuento})`}
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3.5">
              <div className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                2. Variable `precio` recibe:
              </div>
              <div
                className={`mt-1 font-mono text-sm font-bold ${
                  usarReturn
                    ? 'text-[#0284C7] dark:text-[#0EA5E9]'
                    : 'text-[#B55C76] dark:text-[#F5A4BC]'
                }`}
              >
                {usarReturn ? `$${conDescuento}` : 'None / undefined'}
              </div>
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                usarReturn
                  ? 'border-[#9EE6CA] bg-[#9EE6CA]/10'
                  : 'border-[#F5A4BC] bg-[#F5A4BC]/10'
              }`}
            >
              <div className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                3. Paso siguiente: `precio + 5`
              </div>
              <div
                className={`mt-1 font-mono text-sm font-bold ${
                  usarReturn
                    ? 'text-[#55967F] dark:text-[#9EE6CA]'
                    : 'text-[#B55C76] dark:text-[#F5A4BC]'
                }`}
              >
                {usarReturn ? `$${totalConEnvio}` : 'Error: no puedes sumar a vacío'}
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.2.5 Array / List Indexed Lockers
    if (type === 'array_boxes') {
      const idx = Number(simValues.indice ?? 0);
      const extra = Boolean(simValues.agregarExtra ?? false);
      const items = extra
        ? ['Diseñar', 'Programar', 'Probar', 'Documentar', 'Publicar']
        : ['Diseñar', 'Programar', 'Probar', 'Documentar'];

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs text-[#475569] dark:text-[#94A3B8]">
            <span>
              Longitud:{' '}
              <strong className="font-mono text-[#0F172A] dark:text-[#F1F5F9]">
                {items.length}
              </strong>{' '}
              · Último índice válido:{' '}
              <strong className="font-mono text-[#0284C7] dark:text-[#0EA5E9]">
                [{items.length - 1}]
              </strong>
            </span>
            <button
              type="button"
              onClick={() => updateControl('agregarExtra', !extra)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                extra
                  ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#0284C7] dark:text-[#0EA5E9]'
                  : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              {extra ? 'Quitar "Publicar"' : '+ Agregar "Publicar"'}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {items.map((item, i) => {
              const selected = idx === i;
              return (
                <button
                  key={`${item}-${i}`}
                  type="button"
                  onClick={() => updateControl('indice', Math.min(i, 3))}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    selected
                      ? 'border-[#0EA5E9] bg-[#0EA5E9]/15'
                      : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] hover:border-[#CBD5E1] dark:hover:border-[#334155]'
                  }`}
                >
                  <div className="font-mono text-xs font-semibold text-[#0284C7] dark:text-[#0EA5E9]">
                    [{i}]
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                    &quot;{item}&quot;
                  </div>
                  <div className="mt-0.5 text-xs text-[#475569] dark:text-[#94A3B8]">
                    Posición #{i + 1}
                  </div>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.2.6 Dictionary / Object Key-Value Card
    if (type === 'dict_card') {
      const precio = Number(simValues.precio ?? 55);
      const stock = Number(simValues.stock ?? 8);
      const disponible = stock > 0;

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="font-mono text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              producto = {'{ clave: valor }'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateControl('precio', precio === 55 ? 75 : 55)}
                className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] font-mono text-xs text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white"
              >
                precio: ${precio}
              </button>
              <button
                type="button"
                onClick={() => updateControl('stock', stock === 0 ? 8 : 0)}
                className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] font-mono text-xs text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white"
              >
                stock: {stock}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              { k: '"nombre"', v: '"Teclado mecánico"', t: 'Texto' },
              { k: '"precio"', v: `$${precio}`, t: 'Número' },
              { k: '"stock"', v: `${stock} u.`, t: 'Número' },
              { k: '"disponible"', v: disponible ? 'true' : 'false', t: 'Booleano' },
            ].map((pair) => (
              <div
                key={pair.k}
                className="flex items-center justify-between rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] px-3.5 py-2.5"
              >
                <div>
                  <div className="font-mono text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                    {pair.k}
                  </div>
                  <div className="text-xs text-[#475569] dark:text-[#94A3B8]">{pair.t}</div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8]" />
                <div className="font-mono text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {pair.v}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.2.7 Scope Rooms (Global vs Local)
    if (type === 'scope_rooms') {
      const tasa = Number(simValues.tasaGlobal ?? 10);
      const leerFuera = Boolean(simValues.leerLocalFuera ?? false);

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Prueba leer una variable local desde el pasillo global:
            </span>
            <button
              type="button"
              onClick={() => updateControl('leerLocalFuera', !leerFuera)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                leerFuera
                  ? 'border-[#F5A4BC] bg-[#F5A4BC]/15 text-[#B55C76] dark:text-[#F5A4BC]'
                  : 'border-[#9EE6CA] bg-[#9EE6CA]/15 text-[#447E6A] dark:text-[#9EE6CA]'
              }`}
            >
              {leerFuera ? 'Intentando leer `impuesto` fuera (Error)' : 'Acceso válido (devuelto con return)'}
            </button>
          </div>

          <div className="rounded-xl border border-[#0EA5E9] bg-white dark:bg-[#111A2E] p-4">
            <div className="flex items-center justify-between text-xs mb-3">
              <span className="font-semibold text-[#0284C7] dark:text-[#0EA5E9]">
                Ámbito Global (visible en todo el archivo)
              </span>
              <span className="font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                TASA_IVA = {tasa}%
              </span>
            </div>

            <div className="rounded-xl border border-dashed border-[#38BDF8] bg-[#38BDF8]/10 p-3.5">
              <div className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                Cuarto privado: calcularImpuesto(100) — Ámbito Local
              </div>
              <div className="mt-1.5 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9]">
                impuesto = 100 * ({tasa} / 100) → {tasa} (vive solo aquí dentro)
              </div>
            </div>

            <div
              className={`mt-3 rounded-lg border px-3 py-2 font-mono text-xs ${
                leerFuera
                  ? 'border-[#F5A4BC] bg-[#F5A4BC]/10 text-[#B55C76] dark:text-[#F5A4BC]'
                  : 'border-[#9EE6CA] bg-[#9EE6CA]/10 text-[#447E6A] dark:text-[#9EE6CA]'
              }`}
            >
              {leerFuera
                ? 'print(impuesto) fuera de la función → NameError / ReferenceError: no existe aquí'
                : `total = calcularImpuesto(100) → $${tasa} recibido de forma segura`}
            </div>
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // 1.2.8 Mini-Project Budget Architecture
    if (type === 'budget_project') {
      const presupuesto = Number(simValues.presupuesto ?? 500);
      const extra = Boolean(simValues.gastoExtra ?? false);
      const gastos = [
        { concepto: 'Comida', monto: 210 },
        { concepto: 'Transporte', monto: 85 },
        { concepto: 'Internet', monto: 45 },
        ...(extra ? [{ concepto: 'Reparación', monto: 120 }] : []),
      ];
      const gastado = gastos.reduce((acc, g) => acc + g.monto, 0);
      const saldo = presupuesto - gastado;
      const pct = Math.min(100, Math.round((gastado / Math.max(1, presupuesto)) * 100));

      return (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-0.5">
              {[350, 500, 750].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => updateControl('presupuesto', p)}
                  className={`px-2.5 py-1 rounded-md font-mono text-xs ${
                    presupuesto === p
                      ? 'bg-[#0F172A] text-white dark:bg-[#0EA5E9] dark:text-[#0B1120] font-semibold'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  ${p}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => updateControl('gastoExtra', !extra)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                extra
                  ? 'border-[#FAD29B] bg-[#FAD29B]/15 text-[#A67546] dark:text-[#FAD29B]'
                  : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              {extra ? 'Quitar imprevisto ($120)' : '+ Gasto imprevisto ($120)'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3">
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3">
              <div className="text-xs text-[#475569] dark:text-[#94A3B8]">Presupuesto</div>
              <div className="mt-0.5 font-mono text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                ${presupuesto}
              </div>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3">
              <div className="text-xs text-[#475569] dark:text-[#94A3B8]">
                Gastado ({gastos.length} fichas)
              </div>
              <div className="mt-0.5 font-mono text-base font-bold text-[#0284C7] dark:text-[#0EA5E9]">
                ${gastado}
              </div>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                saldo >= 0
                  ? 'border-[#9EE6CA] bg-[#9EE6CA]/10'
                  : 'border-[#F5A4BC] bg-[#F5A4BC]/10'
              }`}
            >
              <div className="text-xs text-[#475569] dark:text-[#94A3B8]">Saldo devuelto</div>
              <div
                className={`mt-0.5 font-mono text-base font-bold ${
                  saldo >= 0
                    ? 'text-[#55967F] dark:text-[#9EE6CA]'
                    : 'text-[#B55C76] dark:text-[#F5A4BC]'
                }`}
              >
                {saldo >= 0 ? `$${saldo}` : `-$${Math.abs(saldo)}`}
              </div>
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
            <div
              className={`h-full transition-all ${saldo >= 0 ? 'bg-[#0EA5E9]' : 'bg-[#F5A4BC]'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            {lessonContent.analogy.diagramCaption}
          </p>
        </div>
      );
    }

    // Generic interactive schematic for single-lesson modules
    const firstCtrl = lessonContent.pseudocode.controls[0];
    const currentNum = Number(simValues[firstCtrl.key] ?? firstCtrl.defaultValue);

    return (
      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB]/70 dark:bg-[#0B1120]/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
            {firstCtrl.label}:{' '}
            <strong className="font-mono text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
              {currentNum} {firstCtrl.unit || ''}
            </strong>
          </span>
          {firstCtrl.type === 'number' && (
            <input
              type="range"
              min={firstCtrl.min ?? 0}
              max={firstCtrl.max ?? 100}
              step={firstCtrl.step ?? 1}
              value={currentNum}
              onChange={(e) => updateControl(firstCtrl.key, Number(e.target.value))}
              aria-label={firstCtrl.label}
              className="w-44 accent-[#0EA5E9] cursor-pointer"
            />
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-3.5">
            <div className="text-xs text-[#475569] dark:text-[#94A3B8]">Entrada</div>
            <div className="mt-1 font-mono text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
              {currentNum} {firstCtrl.unit || ''}
            </div>
          </div>

          <div className="rounded-lg border border-[#0EA5E9]/50 bg-[#0EA5E9]/10 p-3.5 text-center">
            <div className="text-xs font-medium text-[#0284C7] dark:text-[#0EA5E9]">
              Regla aplicada
            </div>
            <div className="mt-1 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              {activeLesson.title}
            </div>
          </div>

          <div className="rounded-lg border border-[#9EE6CA]/50 bg-[#9EE6CA]/10 p-3.5">
            <div className="text-xs font-medium text-[#55967F] dark:text-[#9EE6CA]">
              Resultado en vivo
            </div>
            <div className="mt-1 text-xs font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              {pseudoEval.output}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs text-[#475569] dark:text-[#94A3B8]">
          {lessonContent.analogy.diagramCaption}
        </p>
      </div>
    );
  };

  const allChallengesSolved = solvedLevels[1] && solvedLevels[2] && solvedLevels[3];

  const renderOpenReadings = () => {
    if (!module.openReadings) return null;
    return (
      <section className="mt-10 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
          <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#0EA5E9]" />
          <span>Lecturas abiertas recomendadas</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
          {module.openReadings.disclaimer}
        </p>
        <ul className="mt-3.5 divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
          {module.openReadings.references.map((ref) => (
            <li key={ref.title} className="py-2.5 first:pt-0 last:pb-0">
              <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                {ref.title}{' '}
                <span className="font-normal text-[#475569] dark:text-[#94A3B8]">
                  — {ref.author}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#475569] dark:text-[#94A3B8]">
                {ref.note}
              </p>
            </li>
          ))}
        </ul>
      </section>
    );
  };

  return (
    <div className="pb-16">
      {/* Top breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={() => {
            playSound('click');
            onBack();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.lessonBackToRoute}
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
          <span>
            Etapa {module.stageNumber} · Módulo {module.stageNumber}.{module.orderInStage}
          </span>
          <span aria-hidden="true">·</span>
          <span>{module.area}</span>
          {courseBlueprint && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                {courseBlueprint.estimatedHours} h ({courseBlueprint.recommendedWeeks})
              </span>
            </>
          )}
          {isCompleted && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#059669] dark:text-[#34D399] font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Completada
              </span>
            </>
          )}
          {hasMultipleLessons && (
            <button
              type="button"
              onClick={() => {
                playSound('toggle');
                setFocusMode((v) => !v);
              }}
              className="hidden lg:inline-flex items-center gap-1.5 ml-2 px-3 py-1 rounded-full border border-[#CBD5E1] dark:border-[#263B63] bg-white dark:bg-[#111A2E] hover:border-[#0EA5E9] text-xs font-bold text-[#0F172A] dark:text-[#E2E8F0] transition-colors cursor-pointer"
            >
              <ListTree className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
              {focusMode
                ? `Ver índice (${activeLesson.order}/${module.lessons.length})`
                : 'Ocultar índice (Modo enfoque)'}
            </button>
          )}
        </div>
      </div>

      {/* Mobile collapsible course index when module has multiple lessons */}
      {hasMultipleLessons && (
        <div className="lg:hidden mb-6 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileIndexOpen((v) => !v)}
            aria-expanded={mobileIndexOpen}
            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ListTree className="w-4 h-4 text-[#0284C7] dark:text-[#0EA5E9] shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                  {module.stageNumber}.{module.orderInStage} {localizedModuleTitle}
                </div>
                <div className="text-xs font-mono text-[#475569] dark:text-[#94A3B8] tabular-nums">
                  Lección {activeLesson.order} de {module.lessons.length} · {moduleDoneCount}/
                  {module.lessons.length} completadas
                </div>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#475569] transition-transform shrink-0 ${
                mobileIndexOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {mobileIndexOpen && (
            <nav className="border-t border-[#E2E8F0] dark:border-[#1E293B] p-2 space-y-1">
              {module.lessons.map((unit) => {
                const active = unit.id === activeLesson.id;
                const done = completedLessonIds.has(unit.id);
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => {
                      playSound('click');
                      onSelectLesson(unit.id);
                      setMobileIndexOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-start gap-2.5 transition-colors ${
                      active
                        ? 'bg-[#0EA5E9]/15 text-[#0F172A] dark:text-[#F1F5F9] font-semibold'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#F5F7FB] dark:hover:bg-[#0B1120]/60'
                    }`}
                  >
                    <span className="font-mono text-xs tabular-nums shrink-0 mt-0.5">
                      {unit.order}.
                    </span>
                    <span className="flex-1 leading-snug">{unit.title}</span>
                    {done && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#55967F] dark:text-[#9EE6CA] shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      )}

      {/* Main layout: Duolingo-style Centered Focus Mode by default (toggleable module sidebar) */}
      <div
        className={
          hasMultipleLessons && !focusMode
            ? 'flex flex-col lg:flex-row items-start gap-7'
            : 'w-full max-w-[1280px] mx-auto'
        }
      >
        {/* Clean navigable course sidebar on desktop when user exits Focus Mode */}
        {hasMultipleLessons && !focusMode && (
          <aside
            aria-label={`Índice de lecciones de ${module.title}`}
            className="hidden lg:block lg:w-76 shrink-0 sticky top-20 atlas-card relative overflow-hidden rounded-2xl p-4"
          >
            <div className="px-2 pt-1 pb-3.5 border-b border-[#D6E4F5] dark:border-[#233252]">
              <div className="text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
                Módulo {module.stageNumber}.{module.orderInStage}
              </div>
              <h2 className="mt-1 text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                {localizedModuleTitle}
              </h2>
              <div className="mt-2.5 flex items-center justify-between text-xs font-mono font-bold text-[#475569] dark:text-[#C5CEEA] tabular-nums">
                <span>
                  {moduleDoneCount}/{module.lessons.length} {t.lessonsLabel}
                </span>
                <span>{modulePct}%</span>
              </div>
              <div className="mt-1.5 h-2 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
                <div
                  className="h-full atlas-pastel-bar transition-all duration-300"
                  style={{ width: `${modulePct}%` }}
                />
              </div>
            </div>

            <nav className="mt-3 space-y-1.5">
              {module.lessons.map((unit) => {
                const active = unit.id === activeLesson.id;
                const done = completedLessonIds.has(unit.id);
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => {
                      playSound('click');
                      onSelectLesson(unit.id);
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full text-left px-3 py-2.5 rounded-2xl text-sm transition-all flex items-start gap-2.5 ${
                      active
                        ? 'atlas-pastel-active font-bold'
                        : 'text-[#334155] dark:text-[#D5DDF4] font-medium hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F0F9FF] dark:hover:bg-[#1B2448]'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-bold tabular-nums shrink-0 mt-0.5 ${
                        active
                          ? 'text-[#3B2E7E]'
                          : 'text-[#0284C7] dark:text-[#38BDF8]'
                      }`}
                    >
                      {unit.order}.
                    </span>
                    <span className="flex-1 leading-snug">{unit.title}</span>
                    {done && (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          active ? 'text-[#498A73]' : 'text-[#55967F] dark:text-[#9EE6CA]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </nav>
            {courseBlueprint && (
              <div className="mt-3 pt-3 border-t border-[#D6E4F5] dark:border-[#233252]">
                <button
                  type="button"
                  onClick={() => {
                    playSound('toggle');
                    setStudioTab((prev) => (prev === 'programa' ? 'lecciones' : 'programa'));
                  }}
                  className={`btn-tactile-soft w-full px-3 py-2.5 rounded-2xl border text-left text-xs font-extrabold flex items-center justify-between gap-2 ${
                    studioTab === 'programa'
                      ? 'atlas-pastel-active'
                      : 'border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0D1528] text-[#0F172A] dark:text-[#E2E8F0]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
                    <span className="truncate">Guía semanal y proyectos</span>
                  </span>
                  <span className="font-mono text-[#0284C7] dark:text-[#38BDF8] shrink-0">
                    {courseBlueprint.estimatedHours} h
                  </span>
                </button>
              </div>
            )}
          </aside>
        )}

        {/* Active Lesson Content Column */}
        <div className="flex-1 min-w-0 w-full">
          <ConfettiBurst triggerKey={celebration.key} xpLabel={celebration.label} />

          {/* Duolingo-style Gamified Kora Coach + Candy Progress Strip */}
          {studioTab === 'lecciones' && (() => {
            const koraMood: KoraMood = isCompleted
              ? 'celebrating'
              : step === 1
                ? 'happy'
                : step === 2
                  ? 'thinking'
                  : step === 3
                    ? 'excited'
                    : 'celebrating';
            const koraCoachMsg = isCompleted
              ? '¡Lección dominada! +50 XP sumados a tu ruta.'
              : step === 1
                ? 'Paso 1/4 · Entiende el concepto en palabras simples antes del código.'
                : step === 2
                  ? 'Paso 2/4 · Predice qué pasará y juega con los controles en vivo.'
                  : step === 3
                    ? 'Paso 3/4 · Compara código real y pruébalo directo en tu navegador.'
                    : 'Paso 4/4 · ¡Último tramo! Resuelve la práctica y reclama tus +50 XP.';
            const stepPct = isCompleted ? 100 : Math.round((step / 4) * 100);

            return (
              <div className="mb-5 surface-tactile rounded-2xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center gap-3.5 bg-gradient-to-r from-[#F0F9FF] via-white to-[#EEF2FF] dark:from-[#0F1D38] dark:via-[#111A2E] dark:to-[#171A38]">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <KoraMascot mood={koraMood} size="sm" showOrbitals={false} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                        Guía Kora · Paso {step} de 4
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                          isCompleted
                            ? 'bg-[#FEF3C7] dark:bg-[#F59E0B]/20 text-[#B45309] dark:text-[#FDE68A] border-[#FDE68A] dark:border-[#F59E0B]/40'
                            : 'bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 text-[#0369A1] dark:text-[#7DD3FC] border-[#BAE6FD] dark:border-[#0EA5E9]/40'
                        }`}
                      >
                        ⚡ {isCompleted ? '+50 XP ganados' : 'Meta: +50 XP'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] leading-snug">
                      {koraCoachMsg}
                    </p>
                    <div className="mt-2 h-2.5 w-full rounded-full bg-[#DCE9F7] dark:bg-[#1E2E4D] overflow-hidden border border-[#C6DCF2] dark:border-[#2A3F66]">
                      <motion.div
                        initial={false}
                        animate={{ width: `${stepPct}%` }}
                        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                        className="relative h-full rounded-full bg-gradient-to-r from-[#0EA5E9] via-[#6366F1] to-[#38BDF8] kora-xp-shimmer"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Course View Switcher: Lesson vs Full Multi-Hour Syllabus & Projects */}
          {courseBlueprint && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Modo de estudio del módulo"
                className="surface-tactile inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl sm:rounded-full"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={studioTab === 'lecciones'}
                  onClick={() => {
                    playSound('toggle');
                    setStudioTab('lecciones');
                  }}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap ${
                    studioTab === 'lecciones'
                      ? 'atlas-pastel-active'
                      : 'text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  Lección {activeLesson.order} de {module.lessons.length}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={studioTab === 'programa'}
                  onClick={() => {
                    playSound('toggle');
                    setStudioTab('programa');
                  }}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap ${
                    studioTab === 'programa'
                      ? 'atlas-pastel-active'
                      : 'text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  Guía semanal y {courseBlueprint.practiceProjects.length} proyectos ({courseBlueprint.estimatedHours} h)
                </button>
              </div>
            </div>
          )}

          {studioTab === 'programa' && courseBlueprint ? (
            <CourseSyllabusPanel
              module={module}
              blueprint={courseBlueprint}
              onJumpToLessons={() => setStudioTab('lecciones')}
              playSound={playSound}
            />
          ) : (
            <>
          {module.moduleNotice && (
            <div
              role="note"
              className="w-full mb-4 rounded-xl border border-[#BAE6FD] dark:border-[#24426D] bg-[#F0F9FF]/90 dark:bg-[#0F1E36]/90 px-4 py-3 text-xs sm:text-[13px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]"
            >
              {module.moduleNotice}
            </div>
          )}

          {module.stageNumber === 6 && onOpenLab && (
            <div className="w-full mb-5 rounded-xl border border-[#99F6E4] dark:border-[#0D9488]/35 bg-[#F0FDFA] dark:bg-[#0D9488]/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-[13px] font-semibold text-[#0F766E] dark:text-[#99F6E4]">
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>
                  Practica estos conceptos en el <strong>Simulador de Escenarios Laborales</strong> (8 casos interactivos).
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound('step');
                  onOpenLab('laboral');
                }}
                className="btn-tactile-soft self-start sm:self-auto shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#5EEAD4] dark:border-[#0D9488]/50 bg-white dark:bg-[#14233C] text-xs font-extrabold text-[#0F766E] dark:text-[#2DD4BF] whitespace-nowrap"
              >
                Abrir simulador
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="w-full mb-6">
            {hasMultipleLessons && (
              <div className="text-sm font-mono font-bold text-[#0284C7] dark:text-[#38BDF8] mb-1.5 tabular-nums">
                {activeLesson.order}/{module.lessons.length} · {localizedModuleTitle}
              </div>
            )}
            <h1 className="text-3xl sm:text-[34px] font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
              {hasMultipleLessons
                ? `${activeLesson.order}. ${activeLesson.title}`
                : `${module.stageNumber}.${module.orderInStage} ${localizedModuleTitle}`}
            </h1>
            <p className="mt-2.5 text-base leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
              {activeLesson.shortSummary}
            </p>
          </div>

          {activeLesson.deepChapter && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2EAF4] dark:border-[#1E2D4A] bg-[#F8FAFC] dark:bg-[#0D1526] px-4 py-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#334155] dark:text-[#CBD5E1]">
                <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
                <span>
                  {showDeepChapter
                    ? 'Viendo lectura extendida completa de este capítulo.'
                    : 'Modo práctico rápido activado (tarjetas 1 a 1 + simulador).'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound('toggle');
                  setShowDeepChapter((v) => !v);
                }}
                className="px-3.5 py-1.5 rounded-xl border border-[#BAE6FD] dark:border-[#24426D] bg-white dark:bg-[#111A2E] text-xs font-extrabold text-[#0369A1] dark:text-[#7DD3FC] hover:border-[#0EA5E9] transition-colors cursor-pointer"
              >
                {showDeepChapter ? 'Volver al modo interactivo' : 'Abrir lectura extendida opcional'}
              </button>
            </div>
          )}

          {activeLesson.deepChapter && showDeepChapter ? (
            <DeepChapterReader
              key={activeLesson.id}
              chapter={activeLesson.deepChapter}
              lessonId={activeLesson.id}
              isCompleted={isCompleted}
              isDbActive={isDbActive}
              onCompleteLesson={onCompleteLesson}
              nextLessonInModule={nextLessonInModule}
              onSelectLesson={onSelectLesson}
              completedLabelDb={t.lessonCompletedDb}
              completedLabelFree={t.lessonCompletedFree}
              completeCtaLabel={t.lessonComplete}
              playSound={playSound}
            />
          ) : (
            <>
          {/* Animated 4-step segmented stepper */}
          <div
            role="tablist"
            aria-label={localizedModuleTitle}
            className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#121936] border border-[#D6E4F5] dark:border-[#233252] mb-8 shadow-xs"
          >
            {localizedSteps.map((item) => {
              const active = step === item.num;
              const visited = step > item.num;
              const labelShort =
                item.num === 3 && practicalTemplate && t.lessonStep3.includes('Código')
                  ? '3. Plantilla'
                  : item.short;
              return (
                <button
                  key={item.num}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => goToStep(item.num)}
                  className={`relative px-3.5 py-2.5 rounded-xl text-left transition-colors flex items-center justify-between gap-2 ${
                    active
                      ? 'text-[#0C4A6E] dark:text-[#F0F9FF] font-bold'
                      : 'text-[#475569] dark:text-[#C5CEEA] font-semibold hover:bg-[#F0F9FF] dark:hover:bg-[#1B2448]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lessonStepActiveBg"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl atlas-pastel-active"
                    />
                  )}
                  <span className="relative z-10 text-sm whitespace-nowrap">
                    {labelShort}
                  </span>
                  {visited && !active && (
                    <Check className="relative z-10 w-4 h-4 text-[#55967F] dark:text-[#9EE6CA] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Step Content */}
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.section
                key={`${activeLesson.id}-step-1`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="w-full space-y-6"
              >
                {/* Visual-First Animated Explainer for EVERY lesson (178/178) */}
                <LessonVisualScene
                  lessonId={activeLesson.id}
                  moduleId={module.id}
                  lessonTitle={activeLesson.title}
                />

                {/* 1-by-1 Interactive Micro-Flashcards (no walls of text) */}
                {lessonDeepGuide && (
                  <div className="w-full">
                    <LessonDeepGuideCard guide={lessonDeepGuide} />
                  </div>
                )}

                <div className="w-full">
                  <PrimmRealProblemBanner problem={realProblem} />
                </div>

                {simpleGlossaryTerms.length > 0 && (
                  <div className="w-full">
                    <SimpleGlossaryBlock
                      key={`${activeLesson.id}-g1`}
                      terms={simpleGlossaryTerms}
                      contextHint="Si alguno de estos términos técnicos te suena nuevo, revísalo aquí en 10 segundos antes de ver el código:"
                      onToggleSound={() => playSound('click')}
                    />
                  </div>
                )}

                <div className="atlas-card rounded-3xl p-6 sm:p-8 w-full">
                  <div className="text-sm font-bold text-[#0284C7] dark:text-[#38BDF8] mb-2">
                    Analogía visual y práctica interactiva
                  </div>
                  <h2 className="text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {lessonContent.analogy.title}
                  </h2>
                  <p className="mt-3 text-base leading-[1.72] text-[#1E293B] dark:text-[#E2E8F0]">
                    {lessonContent.analogy.everydayStory}
                  </p>

                  <div className="mt-5">{renderAnalogyDiagram()}</div>

                  <div className="mt-5 rounded-2xl border border-[#CBD5E1] dark:border-[#233252] bg-gradient-to-r from-[#F0F9FF] to-[#E0F2FE] dark:from-[#122642] dark:to-[#10243E] p-4 flex items-start gap-3">
                    <Lightbulb className="w-5 h-5 text-[#0284C7] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                    <p className="text-[15px] leading-relaxed text-[#0F172A] dark:text-[#F8FAFC]">
                      <strong className="font-bold">Idea clave para recordar: </strong>
                      {lessonContent.analogy.takeaway}
                    </p>
                  </div>

                  {courseBlueprint && (
                    <details className="mt-5 pt-4 border-t border-[#DCE7F5] dark:border-[#233252] group">
                      <summary className="cursor-pointer text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8] select-none list-none flex items-center justify-between gap-2">
                        <span>Ver notas adicionales de industria y errores frecuentes</span>
                        <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="mt-4 space-y-4">
                        <div>
                          <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                            {courseBlueprint.deepEngineeringContext.whyItMatters}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                            <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Estándar profesional: </strong>
                            {courseBlueprint.deepEngineeringContext.industryStandard}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-[#F3DFC1] dark:border-[#3D2E1D] bg-[#FFFBF5] dark:bg-[#1A150F] p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wide text-[#C2410C] dark:text-[#FDBA74] flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" />
                            Errores frecuentes que debes vigilar al practicar
                          </div>
                          <ul className="space-y-1.5">
                            {courseBlueprint.deepEngineeringContext.commonPitfalls.map((pit) => (
                              <li
                                key={pit}
                                className="text-sm leading-relaxed text-[#334155] dark:text-[#E2E8F0] flex items-start gap-2"
                              >
                                <span className="text-[#EA580C] dark:text-[#FB923C] font-bold">•</span>
                                <span>{pit}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </details>
                  )}
                </div>

                <div className="w-full">
                  <PredictionGateCard
                    lessonId={activeLesson.id}
                    gate={predictionGate}
                    playSound={playSound}
                  />
                </div>

                {activeLesson.embeddedSimulator && (
                  <EmbeddedLessonSimulator
                    spec={activeLesson.embeddedSimulator}
                    playSound={playSound}
                    onOpenLab={onOpenLab}
                    onMarkLabTried={onMarkLabTried}
                  />
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {courseBlueprint && (
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setStudioTab('programa');
                      }}
                      className="btn-tactile-soft inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-bold text-[#334155] dark:text-[#CBD5E1]"
                    >
                      <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                      Ver guía semanal y proyectos ({courseBlueprint.estimatedHours} h)
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="atlas-pastel-cta inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-extrabold whitespace-nowrap ml-auto"
                  >
                    Pasar a Lógica y Simulador
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.section>
            )}

            {step === 2 && (
              <motion.section
                key={`${activeLesson.id}-step-2`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-6"
              >
                <div className="w-full">
                  <div className="text-sm font-bold text-[#0284C7] dark:text-[#38BDF8] mb-1">
                    Paso 2 de 4 · Pseudocódigo en español
                  </div>
                  <p className="text-base leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                    {lessonContent.pseudocode.intro}
                  </p>
                </div>

                {/* Interactive controls bar */}
                <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5 flex flex-wrap items-center gap-6">
                  {lessonContent.pseudocode.controls.map((ctrl) => {
                    const val = simValues[ctrl.key] ?? ctrl.defaultValue;
                    if (ctrl.type === 'number') {
                      const num = Number(val);
                      const stepVal = ctrl.step ?? 1;
                      return (
                        <div key={ctrl.key} className="flex items-center gap-3">
                          <div>
                            <div className="text-xs text-[#475569] dark:text-[#94A3B8]">
                              {ctrl.label}
                            </div>
                            <div className="font-mono text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                              {ctrl.unit === '$'
                                ? `$${num}`
                                : `${num}${ctrl.unit ? ` ${ctrl.unit}` : ''}`}
                            </div>
                          </div>
                          <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB] dark:bg-[#0B1120] p-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateControl(
                                  ctrl.key,
                                  Math.max(ctrl.min ?? 0, num - stepVal)
                                )
                              }
                              aria-label={`Disminuir ${ctrl.label}`}
                              className="w-8 h-8 rounded-md text-sm font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#111A2E] transition-colors"
                            >
                              −
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateControl(
                                  ctrl.key,
                                  Math.min(ctrl.max ?? 999, num + stepVal)
                                )
                              }
                              aria-label={`Aumentar ${ctrl.label}`}
                              className="w-8 h-8 rounded-md text-sm font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#111A2E] transition-colors"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    }

                    if (ctrl.type === 'boolean') {
                      const checked = Boolean(val);
                      return (
                        <div key={ctrl.key} className="flex items-center gap-3">
                          <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
                            {ctrl.label}
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={checked}
                            onClick={() => updateControl(ctrl.key, !checked)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors whitespace-nowrap ${
                              checked
                                ? 'border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#0284C7] dark:text-[#0EA5E9]'
                                : 'border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB] dark:bg-[#0B1120] text-[#475569] dark:text-[#94A3B8]'
                            }`}
                          >
                            {checked ? 'VERDADERO' : 'FALSO'}
                          </button>
                        </div>
                      );
                    }
                    return null;
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setSimValues(defaultValues);
                    }}
                    className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restablecer
                  </button>
                </div>

                {/* Split Stage: Pseudocode + Memory Inspector */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                  <div className="xl:col-span-7 atlas-card rounded-2xl p-5 flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        Pseudocódigo paso a paso
                      </span>
                      <span className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                        Líneas resaltadas = ejecutadas
                      </span>
                    </div>

                    <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1224] border border-[#D6E4F5] dark:border-[#233252] p-3.5 font-mono text-[13.5px] leading-6 overflow-x-auto flex-1 space-y-0.5">
                      {pseudoEval.lines.map((line) => (
                        <div
                          key={line.num}
                          className={`flex items-baseline gap-3 px-2.5 py-0.5 rounded-lg transition-colors ${
                            line.active
                              ? 'bg-[#E0F2FE] dark:bg-[#142D4F] text-[#0C4A6E] dark:text-[#F0F9FF] font-semibold ring-1 ring-inset ring-[#BAE6FD] dark:ring-[#2B6CB0]/60'
                              : 'text-[#64748B] dark:text-[#94A3B8]'
                          }`}
                        >
                          <span className="w-5 text-right text-xs select-none tabular-nums font-bold text-[#64748B] dark:text-[#64748B]">
                            {line.num}
                          </span>
                          <span className="whitespace-pre">{line.text}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 rounded-xl border border-[#CBD5E1] dark:border-[#233252] bg-[#F0F9FF] dark:bg-[#11223E] px-4 py-3 text-sm text-[#1E293B] dark:text-[#E2E8F0]">
                      <span className="font-bold text-[#0284C7] dark:text-[#38BDF8]">
                        Traza:{' '}
                      </span>
                      {pseudoEval.branchSummary}
                    </div>
                  </div>

                  {/* Memory Inspector */}
                  <div className="xl:col-span-5 atlas-card rounded-3xl p-5 flex flex-col">
                    <div className="flex items-center gap-2 mb-3">
                      <Cpu className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                      <span className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        Inspector de Memoria
                      </span>
                    </div>

                    <div className="space-y-2.5 flex-1">
                      {pseudoEval.memory.map((item) => (
                        <motion.div
                          key={item.name}
                          layout
                          className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0E1530] px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="font-mono text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                              {item.name}
                            </div>
                            <div className="text-xs font-medium text-[#475569] dark:text-[#C5CEEA]">
                              {item.type}
                              {item.note ? ` · ${item.note}` : ''}
                            </div>
                          </div>
                          <div className="font-mono text-base font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums shrink-0">
                            {item.value}
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-[#D6E4F5] dark:border-[#2A355B]">
                      <div className="text-xs font-bold text-[#475569] dark:text-[#C5CEEA] mb-1">
                        Salida visible
                      </div>
                      <div className="font-mono text-sm font-bold text-[#498A73] dark:text-[#9EE6CA]">
                        {pseudoEval.output}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Optional interactive Trace Table (Prueba de escritorio) */}
                {pseudoEval.traceTable && (
                  <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5">
                    <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-3">
                      Tabla de prueba (Prueba de escritorio paso a paso)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-[#E2E8F0] dark:border-[#1E293B] text-[#475569] dark:text-[#94A3B8]">
                            <th className="py-2 pr-3 font-medium">Momento</th>
                            {Object.keys(pseudoEval.traceTable[0].vars).map((col) => (
                              <th key={col} className="py-2 pr-3 font-mono font-medium">
                                {col}
                              </th>
                            ))}
                            <th className="py-2 font-medium">Observación</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                          {pseudoEval.traceTable.map((row, idx) => (
                            <tr key={idx}>
                              <td className="py-2.5 pr-3 font-medium text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap">
                                {row.step}
                              </td>
                              {Object.values(row.vars).map((val, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="py-2.5 pr-3 font-mono tabular-nums text-[#0284C7] dark:text-[#0EA5E9]"
                                >
                                  {val}
                                </td>
                              ))}
                              <td className="py-2.5 text-[#475569] dark:text-[#94A3B8]">
                                {row.note}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="atlas-pastel-cta inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-extrabold hover:brightness-[1.03] transition-all whitespace-nowrap"
                  >
                    {practicalTemplate ? 'Ir a plantilla práctica' : 'Saltar a código real'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.section>
            )}

            {step === 3 && (
              <motion.section
                key={`${activeLesson.id}-step-3`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-6"
              >
                {practicalTemplate ? (
                  <>
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div className="max-w-[600px]">
                        <div className="text-sm font-bold text-[#0284C7] dark:text-[#38BDF8] mb-1">
                          Paso 3 de 4 · Plantilla práctica ({practicalTemplate.badge})
                        </div>
                        <p className="text-base leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                          {practicalTemplate.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleCopyTemplate}
                        className="atlas-pastel-cta inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-extrabold hover:brightness-[1.03] transition-all whitespace-nowrap"
                      >
                        {templateCopied ? (
                          <>
                            <Check className="w-4 h-4" />
                            Plantilla copiada
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copiar plantilla (1 clic)
                          </>
                        )}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                      <div className="xl:col-span-8 atlas-card rounded-3xl p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                            <FileText className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                            <span>{practicalTemplate.title}</span>
                          </div>
                          <span className="font-mono text-xs font-semibold text-[#475569] dark:text-[#C5CEEA]">
                            {practicalTemplate.formatLabel}
                          </span>
                        </div>
                        <pre className="rounded-2xl bg-[#0B1024] border border-[#233252] p-4 font-mono text-[13px] leading-6 text-[#F8FAFC] overflow-x-auto whitespace-pre-wrap">
                          {practicalTemplate.content}
                        </pre>
                      </div>

                      <div className="xl:col-span-4 atlas-card rounded-3xl p-5 flex flex-col justify-between gap-4">
                        <div>
                          <div className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-3">
                            Cómo aplicarla bien
                          </div>
                          <ul className="space-y-2.5 text-sm leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                            {practicalTemplate.usageChecklist.map((point, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <CheckCircle2 className="w-4 h-4 text-[#55967F] dark:text-[#9EE6CA] shrink-0 mt-0.5" />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-3 border-t border-[#D6E4F5] dark:border-[#2A355B]">
                          <label className="inline-flex items-center gap-2 text-sm font-medium text-[#3B3264] dark:text-[#D5DDF4] cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={simulateError}
                              onChange={(e) => {
                                setSimulateError(e.target.checked);
                                setRunResult(null);
                              }}
                              className="rounded accent-[#F5A4BC]"
                            />
                            Simular fallo frecuente al aplicarla
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Interactive validation console */}
                    <div className="atlas-card rounded-3xl p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-sm font-medium text-[#3B3264] dark:text-[#D5DDF4]">
                          <Terminal className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                          <span>
                            Verificador rápido · Evalúa los parámetros del Paso 2 frente a esta plantilla
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRunRealCode}
                          className="atlas-pastel-cta inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-extrabold hover:brightness-[1.03] transition-all whitespace-nowrap"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          {simulateError ? 'Simular fallo común' : 'Validar escenario'}
                        </button>
                      </div>

                      {runResult && (
                        <div className="mt-4 space-y-3">
                          <pre
                            className={`rounded-2xl p-4 font-mono text-[13px] leading-6 overflow-x-auto border ${
                              runResult.ok
                                ? 'bg-[#0B1024] text-[#9EE6CA] border-[#233252]'
                                : 'bg-[#FFF3F6] dark:bg-[#F5A4BC]/15 text-[#B55C76] dark:text-[#FFB8CC] border-[#F5A4BC]/60'
                            }`}
                          >
                            {runResult.consoleOutput}
                          </pre>

                          {!runResult.ok && runResult.spanishErrorTitle && (
                            <div className="rounded-2xl border border-[#F5A4BC]/50 bg-white dark:bg-[#0D132B] p-4 space-y-2">
                              <div className="flex items-center gap-2 text-base font-bold text-[#B55C76] dark:text-[#FFB8CC]">
                                <AlertTriangle className="w-4 h-4 shrink-0" />
                                Error frecuente explicado: {runResult.spanishErrorTitle}
                              </div>
                              <p className="text-sm leading-relaxed text-[#1E293B] dark:text-[#E2E8F0]">
                                {runResult.spanishErrorDetail}
                              </p>
                              {runResult.spanishErrorFix && (
                                <p className="text-sm font-mono font-semibold text-[#498A73] dark:text-[#9EE6CA]">
                                  Cómo evitarlo: {runResult.spanishErrorFix}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div className="max-w-[560px]">
                        <div className="text-sm font-bold text-[#0284C7] dark:text-[#38BDF8] mb-1">
                          Paso 3 de 4 · Salto a código real
                        </div>
                        <p className="text-base leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                          {lessonContent.realCode.intro}
                        </p>
                      </div>

                      {/* Language selector */}
                      <div className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#121936] border border-[#D6E4F5] dark:border-[#233252]">
                        {LANG_OPTIONS.map((lang) => (
                          <button
                            key={lang.id}
                            type="button"
                            onClick={() => {
                              playSound('toggle');
                              onChangeLanguage(lang.id);
                            }}
                            className={`px-3.5 py-1.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                              preferredLanguage === lang.id
                                ? 'atlas-pastel-active'
                                : 'text-[#475569] dark:text-[#C5CEEA] hover:text-[#0F172A] dark:hover:text-white'
                            }`}
                          >
                            {lang.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {simpleGlossaryTerms.length > 0 && (
                      <SimpleGlossaryBlock
                        key={`${activeLesson.id}-g3`}
                        terms={simpleGlossaryTerms}
                        contextHint="Repaso rápido sin tecnicismos antes de leer y ejecutar este código:"
                        onToggleSound={() => playSound('click')}
                      />
                    )}

                    {/* Mobile tabs */}
                    <div className="flex xl:hidden items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#111A2E] border border-[#D6E4F5] dark:border-[#233252]">
                      <button
                        type="button"
                        onClick={() => setMobileCompareTab('pseudo')}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                          mobileCompareTab === 'pseudo'
                            ? 'atlas-pastel-active'
                            : 'text-[#475569] dark:text-[#C5CEEA]'
                        }`}
                      >
                        Pseudocódigo
                      </button>
                      <button
                        type="button"
                        onClick={() => setMobileCompareTab('real')}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                          mobileCompareTab === 'real'
                            ? 'atlas-pastel-active'
                            : 'text-[#475569] dark:text-[#C5CEEA]'
                        }`}
                      >
                        Código en {LANG_OPTIONS.find((l) => l.id === preferredLanguage)?.label}
                      </button>
                    </div>

                    {/* Side-by-side comparator */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
                      <div
                        className={`${
                          mobileCompareTab === 'pseudo' ? 'block' : 'hidden'
                        } xl:block rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5`}
                      >
                        <div className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-3">
                          1. Tu lógica (Pseudocódigo)
                        </div>
                        <pre className="rounded-xl bg-[#F5F7FB] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] p-4 font-mono text-[13px] leading-6 text-[#0F172A] dark:text-[#E2E8F0] overflow-x-auto">
                          {lessonContent.realCode.pseudocodeLines.map((line, i) => (
                            <div key={i} className="flex gap-3">
                              <span className="w-6 text-right text-xs text-[#94A3B8] select-none tabular-nums">
                                {i + 1}
                              </span>
                              <span>{line}</span>
                            </div>
                          ))}
                        </pre>
                      </div>

                      <div
                        className={`${
                          mobileCompareTab === 'real' ? 'block' : 'hidden'
                        } xl:block rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-semibold text-[#0284C7] dark:text-[#0EA5E9]">
                            2. Código real (
                            {LANG_OPTIONS.find((l) => l.id === preferredLanguage)?.label})
                          </span>
                          <label className="inline-flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8] cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={simulateError}
                              onChange={(e) => {
                                setSimulateError(e.target.checked);
                                setRunResult(null);
                              }}
                              className="rounded accent-[#F5A4BC]"
                            />
                            Probar error común
                          </label>
                        </div>
                        <pre className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 font-mono text-[13px] leading-6 text-[#F1F5F9] overflow-x-auto">
                          {lessonContent.realCode.snippets[preferredLanguage].map((line, i) => (
                            <div key={i} className="flex gap-3">
                              <span className="w-6 text-right text-xs text-[#64748B] select-none tabular-nums">
                                {i + 1}
                              </span>
                              <span>{line}</span>
                            </div>
                          ))}
                        </pre>
                      </div>
                    </div>

                    {/* Execution toolbar */}
                    <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#C5CEEA]">
                          <Terminal className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                          <span>
                            Consola interactiva local · Usa los valores configurados en el Paso 2
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRunRealCode}
                          className="atlas-pastel-cta inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold hover:brightness-[1.03] transition-all whitespace-nowrap"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          {simulateError ? 'Ejecutar con error' : 'Ejecutar código'}
                        </button>
                      </div>

                      {runResult && (
                        <div className="mt-4 space-y-3">
                          <pre
                            className={`rounded-xl p-4 font-mono text-xs leading-6 overflow-x-auto border ${
                              runResult.ok
                                ? 'bg-[#0B1120] text-[#9EE6CA] border-[#1E293B]'
                                : 'bg-[#F5A4BC]/10 text-[#B55C76] dark:text-[#F5A4BC] border-[#F5A4BC]/40'
                            }`}
                          >
                            {runResult.consoleOutput}
                          </pre>

                          {!runResult.ok && runResult.spanishErrorTitle && (
                            <div className="rounded-xl border border-[#F5A4BC]/40 bg-white dark:bg-[#0B1120]/70 p-4 space-y-2">
                              <div className="flex items-center gap-2 text-sm font-semibold text-[#B55C76] dark:text-[#F5A4BC]">
                                <AlertTriangle className="w-4 h-4 shrink-0" />
                                Error explicado en español: {runResult.spanishErrorTitle}
                              </div>
                              <p className="text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                                {runResult.spanishErrorDetail}
                              </p>
                              {runResult.spanishErrorFix && (
                                <p className="text-xs font-mono text-[#55967F] dark:text-[#9EE6CA]">
                                  Cómo corregirlo: {runResult.spanishErrorFix}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}

                <CommonMistakeCard block={commonMistake} />

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(4)}
                    className="btn-tactile-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-extrabold transition-all whitespace-nowrap"
                  >
                    Ir al reto gradual
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.section>
            )}

            {step === 4 && (
              <motion.section
                key={`${activeLesson.id}-step-4`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="w-full space-y-6"
              >
                <div>
                  <div className="text-sm font-bold text-[#0284C7] dark:text-[#38BDF8] mb-1">
                    6. Acción inmediata · Práctica con fricción real (3 niveles)
                  </div>
                  <p className="text-base text-[#334155] dark:text-[#D5DDF4]">
                    Entrena memoria muscular sin lectura pasiva: predice y completa, depura un error real a partir de su síntoma y construye contemplando casos borde.
                  </p>
                </div>

                {/* Micro-level switcher */}
                <div className="surface-tactile grid grid-cols-3 gap-2 p-1.5 rounded-2xl">
                  {[
                    { id: 1 as const, label: '1 · Predecir y completar' },
                    { id: 2 as const, label: '2 · Depurar (Debug)' },
                    { id: 3 as const, label: '3 · Construir' },
                  ].map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setChallengeLevel(lvl.id);
                      }}
                      className={`px-3 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                        challengeLevel === lvl.id
                          ? 'atlas-pastel-active'
                          : 'text-[#475569] dark:text-[#C5CEEA] hover:bg-[#F0F9FF] dark:hover:bg-[#1B2448]'
                      }`}
                    >
                      {solvedLevels[lvl.id] && (
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            challengeLevel === lvl.id
                              ? 'text-[#498A73]'
                              : 'text-[#55967F] dark:text-[#9EE6CA]'
                          }`}
                        />
                      )}
                      <span className="truncate">{lvl.label}</span>
                    </button>
                  ))}
                </div>

                {/* Level 1 */}
                {challengeLevel === 1 && (
                  <div className="surface-tactile rounded-2xl p-6 space-y-4">
                    <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                      {lessonContent.challenge.level1.prompt}
                    </p>
                    <div className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 font-mono text-sm text-[#F1F5F9] leading-7 overflow-x-auto">
                      <span className="whitespace-pre-wrap">
                        {lessonContent.challenge.level1.codeBefore}
                      </span>
                      <input
                        type="text"
                        value={level1Input}
                        onChange={(e) => {
                          setLevel1Input(e.target.value);
                          setLevel1Status('idle');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleVerifyLevel1();
                        }}
                        placeholder={lessonContent.challenge.level1.blankPlaceholder}
                        aria-label="Espacio por completar en el código"
                        className="inline-block w-24 mx-1 px-2 py-0.5 rounded bg-[#1E293B] border border-[#38BDF8] text-[#0EA5E9] font-mono text-sm focus:outline-none"
                      />
                      <span className="whitespace-pre-wrap">
                        {lessonContent.challenge.level1.codeAfter}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleVerifyLevel1}
                        className="btn-tactile-primary px-5 py-2.5 rounded-xl text-sm font-extrabold transition-all"
                      >
                        Comprobar Nivel 1
                      </button>
                      {level1Status === 'ok' && (
                        <button
                          type="button"
                          onClick={() => setChallengeLevel(2)}
                          className="btn-tactile-soft inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]"
                        >
                          Seguir al Nivel 2 <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {level1Status === 'ok' && (
                      <div className="rounded-xl border border-[#9EE6CA]/40 bg-[#9EE6CA]/10 p-3.5 text-xs text-[#447E6A] dark:text-[#9EE6CA]">
                        {lessonContent.challenge.level1.explanationSuccess}
                      </div>
                    )}
                    {level1Status === 'fail' && (
                      <div className="rounded-xl border border-[#FAD29B]/50 bg-[#FAD29B]/10 p-3.5 text-xs text-[#92400E] dark:text-[#FAD29B]">
                        Pista: {lessonContent.challenge.level1.explanationHint}
                      </div>
                    )}
                  </div>
                )}

                {/* Level 2 */}
                {challengeLevel === 2 && (
                  <div className="surface-tactile rounded-2xl p-6 space-y-4">
                    <div className="flex items-start gap-2.5">
                      <Bug className="w-4 h-4 text-[#F5A4BC] shrink-0 mt-0.5" />
                      <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                        {lessonContent.challenge.level2.prompt}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#FECDD3] dark:border-[#5C2434] bg-[#FFF4F7] dark:bg-[#24121B] px-3.5 py-2.5 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#9F1239] dark:text-[#FDA4AF]">
                        <Terminal className="w-3.5 h-3.5 shrink-0" />
                        <span>Síntoma observado en consola / pantalla</span>
                      </div>
                      <pre className="font-mono text-xs text-[#9F1239] dark:text-[#FECDD3] whitespace-pre-wrap overflow-x-auto">
                        {commonMistake.symptomOutput}
                      </pre>
                    </div>

                    <div className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-3 font-mono text-[13px] space-y-1">
                      {lessonContent.challenge.level2.lines.map((line) => {
                        const picked = selectedBugLine === line.num;
                        const isCorrectBug =
                          picked && line.num === lessonContent.challenge.level2.bugLine;
                        return (
                          <button
                            key={line.num}
                            type="button"
                            onClick={() => {
                              setSelectedBugLine(line.num);
                              playSound(
                                line.num === lessonContent.challenge.level2.bugLine
                                  ? 'step'
                                  : 'error'
                              );
                            }}
                            className={`w-full text-left flex items-center gap-3 px-2.5 py-1.5 rounded-lg transition-colors ${
                              isCorrectBug
                                ? 'bg-[#F5A4BC]/20 text-[#FFB8CC]'
                                : picked
                                  ? 'bg-[#1E293B] text-[#F1F5F9]'
                                  : 'text-[#CBD5E1] hover:bg-[#1E293B]/60'
                            }`}
                          >
                            <span className="w-6 text-right text-xs text-[#64748B] tabular-nums">
                              {line.num}
                            </span>
                            <span className="whitespace-pre">{line.text || ' '}</span>
                          </button>
                        );
                      })}
                    </div>

                    {selectedBugLine !== null &&
                      selectedBugLine !== lessonContent.challenge.level2.bugLine && (
                        <div className="rounded-xl border border-[#FAD29B]/40 bg-[#FAD29B]/10 p-3 text-xs text-[#92400E] dark:text-[#FAD29B]">
                          La línea {selectedBugLine} funciona bien. Observa con atención dónde ocurre el error principal.
                        </div>
                      )}

                    {selectedBugLine === lessonContent.challenge.level2.bugLine && (
                      <div className="space-y-2.5 pt-2">
                        <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                          ¡Detectaste la línea {selectedBugLine}! Elige cómo corregir el bug:
                        </div>
                        {lessonContent.challenge.level2.fixOptions.map((opt) => {
                          const chosen = selectedFixId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handlePickFix(opt.id, opt.isCorrect)}
                              className={`w-full text-left rounded-xl border p-3.5 text-xs transition-colors ${
                                chosen && opt.isCorrect
                                  ? 'border-[#9EE6CA] bg-[#9EE6CA]/10 text-[#447E6A] dark:text-[#9EE6CA]'
                                  : chosen && !opt.isCorrect
                                    ? 'border-[#F5A4BC] bg-[#F5A4BC]/10 text-[#B55C76] dark:text-[#F5A4BC]'
                                    : 'border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#38BDF8] text-[#0F172A] dark:text-[#F1F5F9]'
                              }`}
                            >
                              <div className="font-mono font-medium">{opt.label}</div>
                              {chosen && <div className="mt-1.5 font-sans">{opt.feedback}</div>}
                            </button>
                          );
                        })}
                        {level2Status === 'ok' && (
                          <div className="flex justify-end pt-1">
                            <button
                              type="button"
                              onClick={() => setChallengeLevel(3)}
                              className="btn-tactile-soft inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]"
                            >
                              Seguir al Nivel 3 <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Level 3 */}
                {challengeLevel === 3 && appliedCaseSuite && (
                  <AppliedCaseCard
                    spec={appliedCaseSuite}
                    alreadySolved={solvedLevels[3]}
                    onSolved={() => {
                      setSolvedLevels((prev) => ({ ...prev, 3: true }));
                      onSolveChallengeLevel(activeLesson.id, 3, preferredLanguage);
                    }}
                    playSound={playSound}
                  />
                )}

                {challengeLevel === 3 && !appliedCaseSuite && (
                  <div className="surface-tactile rounded-2xl p-6 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                        {activeRealSuite ? activeRealSuite.description : lessonContent.challenge.level3.prompt}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {realSqlSuite && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] border border-[#A7F3D0] dark:border-[#10B981]/30">
                            <Cpu className="w-3 h-3" />
                            Tests reales · SQLite WASM
                          </span>
                        )}
                        {!practicalTemplate && !realSqlSuite && preferredLanguage === 'javascript' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] border border-[#A7F3D0] dark:border-[#10B981]/30">
                            <Cpu className="w-3 h-3" />
                            {realJsSuite ? 'Tests reales · Web Worker' : 'Sandbox JS real'}
                          </span>
                        )}
                        {!practicalTemplate && !realSqlSuite && preferredLanguage === 'python' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 text-[#0369A1] dark:text-[#7DD3FC] border border-[#BAE6FD] dark:border-[#0EA5E9]/30">
                            <Cpu className="w-3 h-3" />
                            {realPySuite ? 'Tests reales · Pyodide WASM' : 'Python real (Pyodide WASM)'}
                          </span>
                        )}
                        {!activeRealSuite && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E0F2FE] dark:bg-[#0EA5E9]/15 text-[#0369A1] dark:text-[#7DD3FC] border border-[#BAE6FD] dark:border-[#0EA5E9]/30">
                            Tests reales en Python / JS
                          </span>
                        )}
                        <span className="font-mono text-xs text-[#475569] dark:text-[#94A3B8]">
                          {realSqlSuite
                            ? 'SQL (SQLite)'
                            : practicalTemplate
                              ? 'Plantilla / Texto'
                              : LANG_OPTIONS.find((l) => l.id === preferredLanguage)?.label}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                      {realSqlSuite
                        ? `Tu SQL se ejecuta en una base SQLite WASM limpia en memoria (${realSqlSuite.schemaSummary}) contra ${realSqlSuite.tests.length} test(s) real(es).`
                        : realJsSuite
                          ? `Tu código JavaScript se ejecuta de forma real en un Web Worker aislado contra ${realJsSuite.tests.length} casos de prueba (normales y casos borde).`
                          : realPySuite
                            ? `Tu código Python se ejecuta de forma real en Pyodide (WebAssembly) contra ${realPySuite.tests.length} casos de prueba (normales y casos borde).`
                            : 'Esta lección cuenta con suite de tests ejecutables reales en Python (Pyodide) y JavaScript (Web Worker). Cambia a Python o JavaScript para ejecutar y evaluar tu solución.'}
                    </p>

                    <textarea
                      value={level3Code}
                      onChange={(e) => setLevel3Code(e.target.value)}
                      rows={7}
                      spellCheck={false}
                      aria-label="Editor de código del Nivel 3"
                      className="w-full rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 font-mono text-[13px] leading-6 text-[#F1F5F9] focus:outline-none"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          disabled={isRunningSandbox}
                          onClick={handleVerifyLevel3}
                          className="btn-tactile-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold transition-all disabled:opacity-60"
                        >
                          <Code2 className="w-4 h-4" />
                          {isRunningSandbox
                            ? isLoadingSqlite
                              ? 'Cargando SQLite WASM...'
                              : isLoadingPyodide
                                ? 'Cargando Python WASM...'
                                : 'Ejecutando...'
                            : activeRealSuite
                              ? 'Ejecutar y correr tests'
                              : 'Cambiar a Python / JS para evaluar'}
                        </button>

                        {!practicalTemplate && !realSqlSuite && preferredLanguage === 'javascript' && (
                          <button
                            type="button"
                            disabled={isRunningSandbox}
                            onClick={handleRunJsSandboxFree}
                            className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#7DD3FC] dark:border-[#38BDF8]/40 bg-[#F0F9FF] dark:bg-[#10233E] text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] disabled:opacity-60"
                          >
                            <Play className="w-3.5 h-3.5" />
                            Probar consola JS
                          </button>
                        )}

                        {!practicalTemplate && !realSqlSuite && preferredLanguage === 'python' && (
                          <button
                            type="button"
                            disabled={isRunningSandbox}
                            onClick={handleRunPythonSandbox}
                            className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#7DD3FC] dark:border-[#38BDF8]/40 bg-[#F0F9FF] dark:bg-[#10233E] text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] disabled:opacity-60"
                          >
                            <Play className="w-3.5 h-3.5" />
                            {isLoadingPyodide
                              ? 'Cargando Python WASM...'
                              : 'Ejecutar Python real'}
                          </button>
                        )}

                        {visibleHints < lessonContent.challenge.level3.hints.length && (
                          <button
                            type="button"
                            onClick={() => {
                              playSound('click');
                              setVisibleHints((h) => h + 1);
                            }}
                            className="btn-tactile-soft px-3.5 py-2 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#334155] dark:text-[#D5DDF4]"
                          >
                            Ver pista ({visibleHints}/
                            {lessonContent.challenge.level3.hints.length})
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setLevel3Code(
                            activeRealSuite?.starterCode ??
                              lessonContent.challenge.level3.starterByLang[preferredLanguage]
                          );
                          setLevel3Validation(null);
                          setJsSandboxResult(null);
                          setPySandboxResult(null);
                          setSqlSandboxResult(null);
                        }}
                        className="text-xs text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                      >
                        Reiniciar plantilla
                      </button>
                    </div>

                    {jsSandboxResult && (jsSandboxResult.logs.length > 0 || jsSandboxResult.errorTitle || jsSandboxResult.returnPreview !== undefined) && (
                      <div className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 font-mono text-xs space-y-2">
                        <div className="flex items-center justify-between text-[#94A3B8]">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#38BDF8]">
                            <Terminal className="w-3.5 h-3.5" />
                            Consola Sandbox JS
                          </span>
                          <span className="tabular-nums">{jsSandboxResult.durationMs} ms</span>
                        </div>
                        {jsSandboxResult.logs.map((line, i) => (
                          <div key={i} className="text-[#E2E8F0]">
                            &gt; {line}
                          </div>
                        ))}
                        {jsSandboxResult.returnPreview !== undefined && (
                          <div className="text-[#6EE7B7]">
                            ← return {jsSandboxResult.returnPreview}
                          </div>
                        )}
                        {jsSandboxResult.errorTitle && (
                          <div className="rounded-lg border border-[#F43F5E]/40 bg-[#F43F5E]/10 p-3 space-y-1">
                            <div className="font-bold text-[#FDA4AF]">
                              {jsSandboxResult.errorTitle}
                            </div>
                            {jsSandboxResult.errorMessage && (
                              <div className="text-[#FECDD3]">{jsSandboxResult.errorMessage}</div>
                            )}
                            {jsSandboxResult.errorHint && (
                              <div className="font-sans text-[11px] text-[#E2E8F0]">
                                💡 {jsSandboxResult.errorHint}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {pySandboxResult && (
                      <div className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 font-mono text-xs space-y-2">
                        <div className="flex items-center justify-between text-[#94A3B8]">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#38BDF8]">
                            <Terminal className="w-3.5 h-3.5" />
                            Consola Python Real (Pyodide WASM)
                          </span>
                          <span className="tabular-nums">{pySandboxResult.durationMs} ms</span>
                        </div>
                        {pySandboxResult.stdout.length === 0 && pySandboxResult.ok && (
                          <div className="text-[#94A3B8]">
                            (Ejecutado sin errores · usa print(...) para ver salida)
                          </div>
                        )}
                        {pySandboxResult.stdout.map((line, i) => (
                          <div key={i} className="text-[#E2E8F0]">
                            &gt; {line}
                          </div>
                        ))}
                        {pySandboxResult.stderr.map((line, i) => (
                          <div key={`e-${i}`} className="text-[#FCD34D]">
                            [stderr] {line}
                          </div>
                        ))}
                        {pySandboxResult.errorTitle && (
                          <div className="rounded-lg border border-[#F43F5E]/40 bg-[#F43F5E]/10 p-3 space-y-1">
                            <div className="font-bold text-[#FDA4AF]">
                              {pySandboxResult.errorTitle}
                            </div>
                            {pySandboxResult.errorMessage && (
                              <div className="text-[#FECDD3]">{pySandboxResult.errorMessage}</div>
                            )}
                            {pySandboxResult.errorHint && (
                              <div className="font-sans text-[11px] text-[#E2E8F0]">
                                💡 {pySandboxResult.errorHint}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {sqlSandboxResult && (sqlSandboxResult.previewTable || sqlSandboxResult.errorTitle) && (
                      <div className="rounded-xl bg-[#0B1120] border border-[#1E293B] p-4 font-mono text-xs space-y-2">
                        <div className="flex items-center justify-between text-[#94A3B8]">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#34D399]">
                            <Terminal className="w-3.5 h-3.5" />
                            Resultado SQLite WASM
                          </span>
                          <span className="tabular-nums">{sqlSandboxResult.durationMs} ms</span>
                        </div>
                        {sqlSandboxResult.previewTable && (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-[11px] text-[#E2E8F0]">
                              <thead>
                                <tr className="border-b border-[#334155] text-[#7DD3FC]">
                                  {sqlSandboxResult.previewTable.columns.map((col, idx) => (
                                    <th key={idx} className="py-1.5 pr-4 font-bold">
                                      {col}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {sqlSandboxResult.previewTable.rows.slice(0, 8).map((row, rIdx) => (
                                  <tr key={rIdx} className="border-b border-[#1E293B]">
                                    {row.map((cell, cIdx) => (
                                      <td key={cIdx} className="py-1 pr-4">
                                        {cell === null ? 'NULL' : String(cell)}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                        {sqlSandboxResult.errorTitle && (
                          <div className="rounded-lg border border-[#F43F5E]/40 bg-[#F43F5E]/10 p-3 space-y-1">
                            <div className="font-bold text-[#FDA4AF]">
                              {sqlSandboxResult.errorTitle}
                            </div>
                            {sqlSandboxResult.errorMessage && (
                              <div className="text-[#FECDD3]">{sqlSandboxResult.errorMessage}</div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {visibleHints > 0 && (
                      <div className="space-y-2">
                        {lessonContent.challenge.level3.hints
                          .slice(0, visibleHints)
                          .map((hint, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F5F7FB] dark:bg-[#0B1120]/60 px-3.5 py-2.5 text-xs text-[#334155] dark:text-[#CBD5E1]"
                            >
                              <strong className="font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                                Pista {idx + 1}:{' '}
                              </strong>
                              {hint}
                            </div>
                          ))}
                      </div>
                    )}

                    {level3Validation && (
                      <div
                        className={`rounded-xl border p-4 space-y-2.5 ${
                          level3Validation.passed
                            ? 'border-[#9EE6CA]/50 bg-[#9EE6CA]/10'
                            : 'border-[#FAD29B]/50 bg-[#FAD29B]/10'
                        }`}
                      >
                        <div
                          className={`text-xs font-semibold ${
                            level3Validation.passed
                              ? 'text-[#447E6A] dark:text-[#9EE6CA]'
                              : 'text-[#92400E] dark:text-[#FAD29B]'
                          }`}
                        >
                          {level3Validation.message}
                        </div>
                        <ul className="space-y-1">
                          {level3Validation.checks.map((chk, idx) => (
                            <li
                              key={idx}
                              className="flex items-center gap-2 text-xs text-[#0F172A] dark:text-[#E2E8F0]"
                            >
                              <CheckCircle2
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  chk.ok ? 'text-[#9EE6CA]' : 'text-[#94A3B8]'
                                }`}
                              />
                              <span>{chk.label}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Optional Parsons Problem (reordering logic/steps to build mental models) */}
                {parsonsProblem && (
                  <ParsonsProblemCard problem={parsonsProblem} playSound={playSound} />
                )}

                {/* Optional "Dato pro" expandable block */}
                <div className="surface-tactile rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setShowProTip((v) => !v);
                    }}
                    aria-expanded={showProTip}
                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7FB]/60 dark:hover:bg-[#0B1120]/40 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                      <span className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        Dato pro (opcional): {lessonContent.challenge.proTip.title}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#475569] dark:text-[#C5CEEA] transition-transform ${
                        showProTip ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {showProTip && (
                    <div className="px-5 pb-5 pt-1 border-t border-[#D6E4F5] dark:border-[#233252] space-y-3">
                      <p className="text-sm leading-relaxed text-[#334155] dark:text-[#D5DDF4]">
                        {lessonContent.challenge.proTip.body}
                      </p>
                      {lessonContent.challenge.proTip.example && (
                        <pre className="rounded-xl bg-[#0B1120] border border-[#233252] p-3.5 font-mono text-xs text-[#38BDF8] overflow-x-auto">
                          {lessonContent.challenge.proTip.example}
                        </pre>
                      )}
                    </div>
                  )}
                </div>

                {/* Extended Multi-Hour Practice Bridge */}
                {courseBlueprint && courseBlueprint.practiceProjects.length > 0 && (
                  <div className="surface-tactile rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
                        Práctica extendida sin pistas (~{courseBlueprint.hoursBreakdown.projectsAndLabs} h estimadas de proyectos)
                      </div>
                      <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                        Lleva esto a tu editor con los {courseBlueprint.practiceProjects.length} proyectos del módulo
                      </h3>
                      <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
                        Incluye enunciados reales, casos borde obligatorios y rúbrica interactiva de autoevaluación.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('step');
                        setStudioTab('programa');
                      }}
                      className="btn-tactile-soft px-4 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-extrabold text-[#0284C7] dark:text-[#38BDF8] whitespace-nowrap self-start sm:self-auto"
                    >
                      Abrir proyectos del módulo →
                    </button>
                  </div>
                )}

                {localBridgeInfo.shouldShow && (
                  <LocalBridgeCard
                    bridgeId={localBridgeInfo.bridgeId}
                    bridge={localBridgeInfo.bridge}
                    isStageClosing={localBridgeInfo.isStageClosing}
                    onOpenSetupPc={onOpenSetupPc}
                    playSound={playSound}
                  />
                )}

                {/* Complete lesson & continue footer */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#D6E4F5] dark:border-[#233252]">
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] dark:text-[#C5CEEA] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Anterior
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onCompleteLesson(activeLesson.id);
                        awardXp(50);
                        playSound('complete');
                        triggerCelebration('⚡ +50 XP · ¡Lección completada!');
                      }}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-extrabold transition-all whitespace-nowrap ${
                        isCompleted
                          ? 'border border-[#6EE7B7] bg-[#F1FBF6] dark:bg-[#9EE6CA]/15 text-[#498A73] dark:text-[#9EE6CA]'
                          : 'atlas-pastel-cta hover:brightness-[1.03]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isCompleted
                        ? isDbActive
                          ? t.lessonCompletedDb
                          : t.lessonCompletedFree
                        : allChallengesSolved
                          ? t.lessonComplete
                          : t.lessonComplete}
                    </button>

                    {nextLessonInModule ? (
                      <button
                        type="button"
                        onClick={() => {
                          playSound('step');
                          onSelectLesson(nextLessonInModule.id);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#0EA5E9] transition-colors whitespace-nowrap"
                      >
                        {nextLessonInModule.order}. {nextLessonInModule.title}
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    ) : (
                      onOpenNextModule &&
                      nextModuleTitle && (
                        <button
                          type="button"
                          onClick={() => {
                            playSound('step');
                            onOpenNextModule();
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2E] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#0EA5E9] transition-colors whitespace-nowrap"
                        >
                          {nextModuleTitle}
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      )
                    )}
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
            </>
          )}

          {/* Clean "Fuentes oficiales verificables" block at the end of every lesson */}
          {officialSources.length > 0 && (
            <section
              aria-label="Fuentes oficiales verificables"
              className="w-full mt-8 surface-tactile rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                <BookOpen className="w-4 h-4" />
                <span>7. Fuentes oficiales verificables</span>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1]">
                Documentación pública y referencias estables para profundizar este tema sin depender de fuentes de pago.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {officialSources.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#0F172A] hover:bg-white dark:hover:bg-[#16213B] hover:border-[#38BDF8] px-3.5 py-2.5 flex items-center justify-between gap-2.5 transition-colors group"
                  >
                    <span className="text-xs sm:text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] leading-snug">
                      {src.label}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] shrink-0" />
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Discreet "Lecturas abiertas recomendadas" at the bottom of module 1.1 */}
          {module.openReadings && (
            <div className="w-full">{renderOpenReadings()}</div>
          )}

          {/* Extra curated bilingual video resources (Spanish & English) for every module */}
          <div className="w-full mt-8">
            <ModuleVideoResourcesPanel moduleId={module.id} playSound={playSound} />
          </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
