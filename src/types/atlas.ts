export type NavSection =
  | 'inicio'
  | 'ruta'
  | 'simuladores'
  | 'practicar'
  | 'atlas'
  | 'portafolio';

export type CodeLanguage = 'python' | 'javascript' | 'java' | 'csharp';

export type CurriculumArea =
  | 'Todos'
  | 'Código'
  | 'Bases de Datos'
  | 'Web'
  | 'Infraestructura'
  | 'Gestión y Calidad';

export interface UiPreferences {
  theme: 'light' | 'dark';
  sound_enabled: boolean;
  preferred_language: CodeLanguage;
  onboarding_seen: boolean;
}

export interface UsuarioConfigRow {
  clave: string;
  valor: string;
  actualizado_en: string;
}

export interface LeccionCompletadaRow {
  leccion_id: string;
  paso_actual: number;
  completada: boolean;
  ultima_visita: string;
}

export interface RetoResueltoRow {
  reto_id: string;
  nivel: 1 | 2 | 3;
  lenguaje: CodeLanguage;
  resuelto_en: string;
}

export interface RepasoSrsRow {
  tarjeta_id: string;
  facilidad: number;
  intervalo_dias: number;
  proximo_repaso: string;
  repeticiones: number;
}

export interface KoraBaseDbState {
  schema_version: string;
  archivo_nombre: string;
  creado_en: string;
  actualizado_en: string;
  usuario_config: UsuarioConfigRow[];
  lecciones_completadas: LeccionCompletadaRow[];
  retos_resueltos: RetoResueltoRow[];
  repasos_srs: RepasoSrsRow[];
}

export interface MemoryVariable {
  name: string;
  type: string;
  value: string;
  note?: string;
}

export type AnalogyDiagramType =
  | 'eps_pipeline'
  | 'typed_boxes'
  | 'logic_gates'
  | 'shipping_gate'
  | 'switch_router'
  | 'while_cycle'
  | 'for_accumulator'
  | 'desk_trace'
  | 'syntax_bridge'
  | 'casting_converter'
  | 'return_vs_print'
  | 'array_boxes'
  | 'dict_card'
  | 'scope_rooms'
  | 'budget_project'
  | 'recipe_box'
  | 'library_index'
  | 'generic_flow';

export interface LessonAnalogyStep {
  title: string;
  everydayStory: string;
  takeaway: string;
  diagramType: AnalogyDiagramType;
  diagramCaption: string;
}

export interface LessonPseudocodeStep {
  intro: string;
  controls: Array<{
    key: string;
    label: string;
    type: 'number' | 'boolean' | 'select';
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
    options?: string[];
    defaultValue: number | boolean | string;
  }>;
  evaluate: (values: Record<string, number | boolean | string>) => {
    lines: Array<{ num: number; text: string; active: boolean }>;
    memory: MemoryVariable[];
    output: string;
    branchSummary: string;
    traceTable?: Array<{ step: string; vars: Record<string, string>; note: string }>;
  };
}

export interface PracticalTemplateSpec {
  badge: string;
  title: string;
  description: string;
  formatLabel: string;
  content: string;
  usageChecklist: string[];
}

export interface LessonCodeStep {
  intro: string;
  pseudocodeLines: string[];
  snippets: Record<CodeLanguage, string[]>;
  practicalTemplate?: PracticalTemplateSpec;
  runSimulation: (
    lang: CodeLanguage,
    values: Record<string, number | boolean | string>,
    simulateError: boolean
  ) => {
    ok: boolean;
    consoleOutput: string;
    spanishErrorTitle?: string;
    spanishErrorDetail?: string;
    spanishErrorFix?: string;
  };
}

export interface LessonChallengeStep {
  level1: {
    prompt: string;
    codeBefore: string;
    blankPlaceholder: string;
    codeAfter: string;
    acceptedAnswers: string[];
    explanationSuccess: string;
    explanationHint: string;
  };
  level2: {
    prompt: string;
    lines: Array<{ num: number; text: string; isBug?: boolean }>;
    bugLine: number;
    fixOptions: Array<{ id: string; label: string; isCorrect: boolean; feedback: string }>;
  };
  level3: {
    prompt: string;
    starterByLang: Record<CodeLanguage, string>;
    hints: string[];
    validate: (
      code: string,
      lang: CodeLanguage
    ) => { passed: boolean; message: string; checks: Array<{ label: string; ok: boolean }> };
  };
  proTip: {
    title: string;
    body: string;
    example?: string;
  };
}

export interface DeepReadingSubsection {
  id: string;
  heading: string;
  paragraphs: string[];
  bulletPoints?: Array<{ title: string; detail: string }>;
  callout?: {
    label: string;
    tone: 'info' | 'warning' | 'architecture';
    body: string;
  };
  comparisonTable?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
  diagramSnippet?: {
    title: string;
    code: string;
  };
}

export interface DeepDeskTraceRow {
  step: string;
  instruction: string;
  values: Record<string, string>;
  note: string;
}

export interface DeepWorkedExample {
  id: string;
  badge: string;
  level: 'Simple' | 'Intermedio' | 'Intermedio · Caso borde';
  title: string;
  statement: string;
  analysis: {
    inputs: string[];
    outputs: string[];
    constraints: string[];
  };
  pseudocode: string;
  traceTitle: string;
  traceColumns: string[];
  traceRows: DeepDeskTraceRow[];
  pythonCode: string;
  javascriptCode: string;
  engineeringNote: string;
}

export interface DeepGuidedPracticeStep {
  stepNumber: 1 | 2 | 3;
  title: string;
  goal: string;
  instructions: string[];
  promptPlaceholder: string;
  solutionSummary: string;
  solutionPseudocode?: string;
  solutionPython?: string;
  solutionJavascript?: string;
  solutionTrace?: {
    columns: string[];
    rows: DeepDeskTraceRow[];
  };
}

export interface DeepGuidedPractice {
  title: string;
  scenario: string;
  contextDetails: string[];
  steps: DeepGuidedPracticeStep[];
}

export interface DeepIndependentProblem {
  id: string;
  number: 1 | 2;
  title: string;
  difficulty: string;
  statement: string;
  requirements: string[];
  ioExamples: Array<{
    label: string;
    input: string;
    expectedOutput: string;
    note?: string;
  }>;
  evaluationCriteria: string[];
  starterScratchpad: Record<'pseudocode' | 'python' | 'javascript', string>;
}

export interface DeepReasoningQuestion {
  id: string;
  number: 1 | 2 | 3;
  title: string;
  scenario: string;
  codeSnippet?: string;
  question: string;
  options: Array<{
    id: string;
    label: string;
    isCorrect: boolean;
  }>;
  detailedFeedback: {
    diagnosis: string;
    whyItFails: string;
    howToFix: string;
    fixedSnippet?: string;
  };
}

export interface DeepChapterContent {
  chapterTag: string;
  estimatedMinutes: string;
  learningObjectives: string[];
  reading: {
    intro: string;
    subsections: DeepReadingSubsection[];
  };
  workedExamples: DeepWorkedExample[];
  guidedPractice: DeepGuidedPractice;
  independentPractice: {
    intro: string;
    problems: DeepIndependentProblem[];
  };
  reasoningQuestions: {
    intro: string;
    questions: DeepReasoningQuestion[];
  };
}

export interface LessonContent {
  analogy: LessonAnalogyStep;
  pseudocode: LessonPseudocodeStep;
  realCode: LessonCodeStep;
  challenge: LessonChallengeStep;
}

export interface EmbeddedSimulatorSpec {
  id: string;
  preset?: string;
  caption?: string;
}

export interface OfficialSourceLink {
  label: string;
  url: string;
}

export interface PredictionGateOption {
  id: string;
  label: string;
  isCorrect: boolean;
  whyTrap?: string;
}

export interface PredictionGateSpec {
  question: string;
  codeLanguage?: string;
  codeLines: string[];
  options: PredictionGateOption[];
  stepByStepTrace: string[];
  explanation: string;
}

export interface LessonPredictBlock {
  prompt: string;
  snippetLanguage?: string;
  snippetLines: string[];
  options: PredictionGateOption[];
  stepByStepTrace?: string[];
  explanation: string;
}

export interface LessonCommonMistakeBlock {
  title: string;
  language?: string;
  brokenCode: string;
  symptomOutput: string;
  fixedCode: string;
  whyItHappens: string;
}

export interface LocalBridgeSpec {
  id?: string;
  title: string;
  goal: string;
  toolHint?: string;
  steps: string[];
  successCriterion: string;
}

export interface LessonPcBridgeBlock {
  title: string;
  goal: string;
  toolHint?: string;
  steps: string[];
  verifyHint: string;
}

export interface LessonUnit {
  id: string;
  order: number;
  title: string;
  shortSummary: string;
  durationMin: number;
  realProblem?: string;
  predictionGate?: PredictionGateSpec;
  predictBlock?: LessonPredictBlock;
  commonMistake?: LessonCommonMistakeBlock;
  localBridge?: LocalBridgeSpec;
  pcBridge?: LessonPcBridgeBlock;
  content: LessonContent;
  deepChapter?: DeepChapterContent;
  embeddedSimulator?: EmbeddedSimulatorSpec;
  officialSources?: OfficialSourceLink[];
}

export interface OpenReadingReference {
  title: string;
  author: string;
  note: string;
  license?: string;
  url?: string;
  type?: 'Material abierto' | 'Libro abierto' | 'Documentación oficial' | 'Currículo abierto' | 'Guía técnica';
}

export interface CourseWeekUnit {
  weekLabel: string;
  focusTitle: string;
  hoursTarget: number;
  objectives: string[];
  practiceDeliverable: string;
}

export interface CoursePracticeProject {
  id: string;
  level: 'Práctica guiada' | 'Problema intermedio' | 'Proyecto integrador';
  estimatedHours: string;
  title: string;
  scenario: string;
  requirements: string[];
  edgeCases: string[];
  evaluationRubric: string[];
}

export interface CourseBlueprint {
  moduleId: string;
  estimatedHours: number;
  recommendedWeeks: string;
  hoursBreakdown: {
    theory: number;
    guidedPractice: number;
    projectsAndLabs: number;
  };
  prerequisites: string[];
  learningOutcomes: string[];
  deepEngineeringContext: {
    whyItMatters: string;
    commonPitfalls: string[];
    industryStandard: string;
  };
  weeklyPlan: CourseWeekUnit[];
  practiceProjects: CoursePracticeProject[];
  openReferences: OpenReadingReference[];
}

export interface StudyPlanPhase {
  title: string;
  stageNumbers: Array<1 | 2 | 3 | 4 | 5 | 6>;
  moduleIds: string[];
  milestoneDeliverable: string;
  focusTip: string;
}

export interface StudyPlanPreset {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  idealFor: string;
  hoursPerWeek: number;
  weeklyRhythm: string;
  dailySessionStructure: string;
  phases: StudyPlanPhase[];
}

export type ModuleTrack = 'core' | 'specialty';

export interface CurriculumModule {
  id: string;
  stageNumber: 1 | 2 | 3 | 4 | 5 | 6;
  orderInStage: number;
  title: string;
  shortDescription: string;
  area: Exclude<CurriculumArea, 'Todos'>;
  track: ModuleTrack;
  durationMin: number;
  estimatedHours?: number;
  recommendedWeeks?: string;
  levelLabel: 'Inicial' | 'Intermedio' | 'Avanzado' | 'Producción';
  tags: string[];
  hasFullInteractiveLesson: boolean;
  moduleNotice?: string;
  lessons: LessonUnit[];
  openReadings?: {
    disclaimer: string;
    references: OpenReadingReference[];
  };
}

export interface CurriculumStage {
  number: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  subtitle: string;
  modules: CurriculumModule[];
  openReadings?: {
    disclaimer: string;
    references: OpenReadingReference[];
  };
}

export interface SrsCard {
  id: string;
  area: Exclude<CurriculumArea, 'Todos'>;
  term: string;
  question: string;
  analogy: string;
  answer: string;
  codeHint?: string;
}

export type EncyclopediaCategory =
  | 'Todos'
  | 'Arquitectura'
  | 'Redes'
  | 'Bases de Datos'
  | 'Código'
  | 'Seguridad'
  | 'Infraestructura';

export interface EncyclopediaEntry {
  id: string;
  term: string;
  category: Exclude<EncyclopediaCategory, 'Todos'>;
  area: Exclude<CurriculumArea, 'Todos'>;
  stageRef: number;
  oneLiner: string;
  analogyTitle: string;
  analogy: string;
  technical: string;
  example: string;
}

export type CommandCategory =
  | 'Git'
  | 'SQL'
  | 'Docker'
  | 'Linux/Bash'
  | 'PowerShell/CMD'
  | 'HTTP';

export interface CommandEntry {
  id: string;
  category: CommandCategory;
  command: string;
  description: string;
  example: string;
}

export interface LanguageProfile {
  id: string;
  name: string;
  category: 'Lenguaje' | 'Frontend y Móvil' | 'Backend y Datos' | 'Infraestructura e IA';
  paradigm: string;
  bestFor: string;
  curve: 'Suave' | 'Moderada' | 'Exigente';
  ecosystem: string[];
  snippet: string;
  relatedModules: Array<{ id: string; label: string }>;
}

export type TechCategoryId =
  | 'frontend-ui'
  | 'backend-apis'
  | 'databases-orms'
  | 'messaging-queues'
  | 'vcs-workflow-docs'
  | 'testing-qa'
  | 'containers-devops'
  | 'networking-deploy'
  | 'observability'
  | 'security-appsec'
  | 'mobile-desktop'
  | 'data-automation-ai';

export interface TechCategoryMeta {
  id: TechCategoryId;
  order: number;
  label: string;
  shortLabel: string;
  description: string;
}

export interface ProductionTechGuide {
  id: string;
  name: string;
  categoryId: TechCategoryId;
  subtitle: string;
  productionPurpose: string;
  whenToUse: string;
  whenNotToUse: string;
  stepsLabel: string;
  practicalSteps: string[];
  codeSnippet: string;
  typicalPitfall: string;
  howToAvoid: string;
  keywords: string[];
  relatedModules: Array<{ id: string; label: string }>;
}

