export type NavSection = 'inicio' | 'ruta' | 'practicar' | 'atlas';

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

export interface LessonContent {
  analogy: LessonAnalogyStep;
  pseudocode: LessonPseudocodeStep;
  realCode: LessonCodeStep;
  challenge: LessonChallengeStep;
}

export interface LessonUnit {
  id: string;
  order: number;
  title: string;
  shortSummary: string;
  durationMin: number;
  content: LessonContent;
}

export interface OpenReadingReference {
  title: string;
  author: string;
  note: string;
  license?: string;
  url?: string;
}

export interface CurriculumModule {
  id: string;
  stageNumber: 1 | 2 | 3 | 4 | 5;
  orderInStage: number;
  title: string;
  shortDescription: string;
  area: Exclude<CurriculumArea, 'Todos'>;
  durationMin: number;
  levelLabel: 'Inicial' | 'Intermedio' | 'Avanzado' | 'Producción';
  tags: string[];
  hasFullInteractiveLesson: boolean;
  lessons: LessonUnit[];
  openReadings?: {
    disclaimer: string;
    references: OpenReadingReference[];
  };
}

export interface CurriculumStage {
  number: 1 | 2 | 3 | 4 | 5;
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

