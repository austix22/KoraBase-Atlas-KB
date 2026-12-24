export interface PortfolioChecklistItem {
  id: string;
  label: string;
  detail: string;
}

export interface PortfolioStageSpec {
  stageNumber: 1 | 2 | 3 | 4 | 5 | 6;
  stageTitle: string;
  deliverableTitle: string;
  deliverableSummary: string;
  recommendedModuleId: string;
  recommendedModuleLabel: string;
  recommendedTemplateId?: string;
  recommendedTemplateLabel?: string;
  checks: PortfolioChecklistItem[];
}

export interface PortfolioStageEntry {
  repoUrl: string;
  demoUrl: string;
  stackNote: string;
  completedCheckIds: string[];
}

export interface PortfolioProfileState {
  authorName: string;
  githubProfileUrl: string;
  roleFocus: string;
  stages: Record<number, PortfolioStageEntry>;
  updatedAt: string;
}

export const PORTFOLIO_STORAGE_KEY = 'korabase_portfolio_v1';

export const PORTFOLIO_STAGES: PortfolioStageSpec[] = [
  {
    stageNumber: 1,
    stageTitle: 'Etapa 1 · Fundamentos del Pensamiento Computacional',
    deliverableTitle: 'Script/app de lógica documentada en GitHub + esquema SQL básico',
    deliverableSummary:
      'Demuestra que resuelves problemas con lógica clara, casos borde contemplados y un modelo relacional ordenado con llaves primarias y foráneas.',
    recommendedModuleId: 'etapa-1-bases-datos-sql',
    recommendedModuleLabel: 'Módulo 1.3 · Bases de Datos SQL',
    recommendedTemplateId: 'tpl-readme',
    recommendedTemplateLabel: 'Plantilla README.md',
    checks: [
      {
        id: 'p1-logic-doc',
        label: 'Script o aplicación de lógica documentada en GitHub',
        detail:
          'Código legible (Python, JavaScript u otro), manejo de entradas inválidas y casos borde explicados en el repositorio.',
      },
      {
        id: 'p1-sql-schema',
        label: 'Esquema SQL básico reproducible (PK, FK y consultas)',
        detail:
          'Archivo `.sql` con al menos 2 tablas relacionadas (Primary Key / Foreign Key), datos semilla y consultas `SELECT` / `JOIN`.',
      },
      {
        id: 'p1-readme-run',
        label: 'Instrucciones claras para ejecutar desde cero',
        detail:
          'README breve indicando qué problema resuelve, ejemplos de entrada/salida y cómo correrlo localmente.',
      },
    ],
  },
  {
    stageNumber: 2,
    stageTitle: 'Etapa 2 · Profundización en Código y Datos',
    deliverableTitle: 'Proyecto POO con historial limpio de ramas y commits en Git',
    deliverableSummary:
      'Muestra organización modular del código, encapsulamiento con clases/módulos y disciplina profesional en control de versiones.',
    recommendedModuleId: 'etapa-2-git-terminal',
    recommendedModuleLabel: 'Módulo 2.4 · Git y Terminal',
    recommendedTemplateId: 'tpl-pr',
    recommendedTemplateLabel: 'Plantilla Pull Request',
    checks: [
      {
        id: 'p2-oop-structure',
        label: 'Diseño POO / modular con responsabilidades separadas',
        detail:
          'Entidades de dominio, validaciones y persistencia organizadas en módulos o clases fáciles de leer y mantener.',
      },
      {
        id: 'p2-git-history',
        label: 'Historial limpio de ramas y commits descriptivos',
        detail:
          'Uso real de ramas (`feature/...`, `fix/...`), mensajes claros en commits y `.gitignore` sin archivos temporales ni `node_modules`.',
      },
      {
        id: 'p2-data-layer',
        label: 'Capa de datos persistente (SQL o NoSQL)',
        detail:
          'Lectura y escritura estructurada separada de la consola o interfaz, con esquema o modelo documentado.',
      },
    ],
  },
  {
    stageNumber: 3,
    stageTitle: 'Etapa 3 · Diseño de Sistemas y Desarrollo Web',
    deliverableTitle: 'Aplicación Web Full-Stack (Frontend + API REST) con manejo de errores',
    deliverableSummary:
      'Evidencia capacidad para construir una experiencia web completa de punta a punta con contratos HTTP claros y validación real.',
    recommendedModuleId: 'etapa-3-backend-apis',
    recommendedModuleLabel: 'Módulo 3.4 · Backend y APIs REST',
    recommendedTemplateId: 'tpl-bug',
    recommendedTemplateLabel: 'Plantilla Reporte de Bug',
    checks: [
      {
        id: 'p3-fullstack-flow',
        label: 'Frontend responsivo conectado a API REST propia',
        detail:
          'Flujo CRUD completo (`GET`, `POST`, `PUT`/`PATCH`, `DELETE`) usable tanto en móvil como en escritorio.',
      },
      {
        id: 'p3-error-handling',
        label: 'Manejo consistente de errores HTTP y estados de interfaz',
        detail:
          'Respuestas claras `400/401/404/500` desde la API y estados visibles de carga, vacío y error sin pantallas rotas.',
      },
      {
        id: 'p3-validation-docs',
        label: 'Validación en servidor y endpoints documentados',
        detail:
          'Validación de payloads en el backend y tabla o colección de ejemplos de peticiones/respuestas en el README.',
      },
    ],
  },
  {
    stageNumber: 4,
    stageTitle: 'Etapa 4 · Datos, Redes, Infraestructura y Seguridad',
    deliverableTitle:
      'Proyecto dockerizado con variables de entorno seguras (.env.example, sin secretos expuestos)',
    deliverableSummary:
      'Demuestra que sabes empaquetar, aislar y proteger una aplicación más allá de "en mi máquina sí funciona".',
    recommendedModuleId: 'etapa-4-cloud-seguridad',
    recommendedModuleLabel: 'Módulo 4.4 · Cloud y Seguridad AppSec',
    recommendedTemplateId: 'tpl-adr',
    recommendedTemplateLabel: 'Plantilla ADR corto',
    checks: [
      {
        id: 'p4-dockerized',
        label: 'Contenedor reproducible con Dockerfile (y Docker Compose si aplica)',
        detail:
          'Permite levantar aplicación y dependencias con un solo comando sin pasos manuales ocultos.',
      },
      {
        id: 'p4-env-secrets',
        label: 'Variables de entorno con .env.example y cero secretos en Git',
        detail:
          'Archivo `.env` excluido en `.gitignore`, claves leídas desde `process.env` / entorno y `.env.example` documentado con valores ficticios.',
      },
      {
        id: 'p4-appsec-baseline',
        label: 'Revisión AppSec básica (SQL parametrizado, salida segura y puertos)',
        detail:
          'Sin concatenación directa en SQL, salida escapada frente a XSS y puertos internos protegidos.',
      },
    ],
  },
  {
    stageNumber: 5,
    stageTitle: 'Etapa 5 · Calidad, Gestión y Entrega de Producto',
    deliverableTitle:
      'Proyecto con pruebas automatizadas, README profesional y despliegue público en producción',
    deliverableSummary:
      'Tu proyecto insignia listo para compartir: verificable en vivo, respaldado por tests y explicado con claridad técnica.',
    recommendedModuleId: 'etapa-5-proyecto-final',
    recommendedModuleLabel: 'Módulo 5.6 · Proyecto Final Integrador',
    recommendedTemplateId: 'tpl-readme',
    recommendedTemplateLabel: 'Plantilla README profesional',
    checks: [
      {
        id: 'p5-automated-tests',
        label: 'Pruebas automatizadas ejecutables con un comando',
        detail:
          'Pruebas unitarias y/o de integración cubriendo la lógica crítica y pasando en verde antes de desplegar.',
      },
      {
        id: 'p5-pro-readme',
        label: 'README profesional con arquitectura, capturas y decisiones',
        detail:
          'Explica el problema, arquitectura, cómo correr tests, variables requeridas y posibles mejoras futuras.',
      },
      {
        id: 'p5-public-deploy',
        label: 'Despliegue público funcional con URL de demo activa',
        detail:
          'Aplicación accesible en línea por HTTPS con verificación del flujo principal en entorno desplegado.',
      },
    ],
  },
  {
    stageNumber: 6,
    stageTitle: 'Etapa 6 · Ingeniería en Equipo, Relaciones Humanas y Vida Laboral',
    deliverableTitle:
      'Ejemplo documentado de PR/Code Review, ADR y 2 historias en formato STAR para entrevistas',
    deliverableSummary:
      'Prueba cómo trabajas con otras personas: criterio al revisar código, documentación de decisiones y narrativa clara de logros reales.',
    recommendedModuleId: 'etapa-6-etica-empleabilidad',
    recommendedModuleLabel: 'Módulo 6.4 · Ética, Negocio y Empleabilidad',
    recommendedTemplateId: 'tpl-star',
    recommendedTemplateLabel: 'Plantilla Método STAR',
    checks: [
      {
        id: 'p6-pr-review',
        label: 'Ejemplo documentado de Pull Request y Code Review constructivo',
        detail:
          'PR propio con contexto, pasos de prueba y comentarios técnicos enfocados en el código, no en la persona.',
      },
      {
        id: 'p6-adr-doc',
        label: 'Registro de Decisión de Arquitectura (ADR) publicado en el repo',
        detail:
          'Documento corto (`docs/adr/001-...md`) explicando contexto, decisión tomada, alternativas descartadas y trade-offs.',
      },
      {
        id: 'p6-star-stories',
        label: '2 historias reales redactadas en formato STAR para entrevistas',
        detail:
          'Dos casos concretos (por ejemplo, resolver un bug complejo o negociar alcance) con Situación, Tarea, Acción y Resultado verificable.',
      },
    ],
  },
];

export const TOTAL_PORTFOLIO_CHECKS = PORTFOLIO_STAGES.reduce(
  (sum, stage) => sum + stage.checks.length,
  0
);

export function createEmptyPortfolioState(): PortfolioProfileState {
  const stages: Record<number, PortfolioStageEntry> = {};
  for (const spec of PORTFOLIO_STAGES) {
    stages[spec.stageNumber] = {
      repoUrl: '',
      demoUrl: '',
      stackNote: '',
      completedCheckIds: [],
    };
  }
  return {
    authorName: '',
    githubProfileUrl: '',
    roleFocus: '',
    stages,
    updatedAt: new Date().toISOString(),
  };
}

export function loadPortfolioState(): PortfolioProfileState {
  const fallback = createEmptyPortfolioState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PortfolioProfileState>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const mergedStages: Record<number, PortfolioStageEntry> = {};
    for (const spec of PORTFOLIO_STAGES) {
      const savedStage = parsed.stages?.[spec.stageNumber];
      const validIds = new Set(spec.checks.map((c) => c.id));
      const completedCheckIds = Array.isArray(savedStage?.completedCheckIds)
        ? savedStage.completedCheckIds.filter(
            (id): id is string => typeof id === 'string' && validIds.has(id)
          )
        : [];
      mergedStages[spec.stageNumber] = {
        repoUrl: typeof savedStage?.repoUrl === 'string' ? savedStage.repoUrl : '',
        demoUrl: typeof savedStage?.demoUrl === 'string' ? savedStage.demoUrl : '',
        stackNote: typeof savedStage?.stackNote === 'string' ? savedStage.stackNote : '',
        completedCheckIds,
      };
    }

    return {
      authorName: typeof parsed.authorName === 'string' ? parsed.authorName : '',
      githubProfileUrl:
        typeof parsed.githubProfileUrl === 'string' ? parsed.githubProfileUrl : '',
      roleFocus: typeof parsed.roleFocus === 'string' ? parsed.roleFocus : '',
      stages: mergedStages,
      updatedAt:
        typeof parsed.updatedAt === 'string' ? parsed.updatedAt : fallback.updatedAt,
    };
  } catch {
    return fallback;
  }
}

export function savePortfolioState(state: PortfolioProfileState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Validates that a user-entered external URL uses strictly http(s) before rendering as an anchor.
 */
export function getSafeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProto);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname.includes('.')) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function getPortfolioStats(state: PortfolioProfileState): {
  completedChecks: number;
  totalChecks: number;
  stagesWithLinks: number;
  completedStages: number;
  percent: number;
} {
  let completedChecks = 0;
  let stagesWithLinks = 0;
  let completedStages = 0;

  for (const spec of PORTFOLIO_STAGES) {
    const entry = state.stages[spec.stageNumber];
    const done = entry?.completedCheckIds.length ?? 0;
    completedChecks += done;
    if (entry && (entry.repoUrl.trim() || entry.demoUrl.trim())) {
      stagesWithLinks += 1;
    }
    if (done >= spec.checks.length) {
      completedStages += 1;
    }
  }

  return {
    completedChecks,
    totalChecks: TOTAL_PORTFOLIO_CHECKS,
    stagesWithLinks,
    completedStages,
    percent: Math.round((completedChecks / Math.max(1, TOTAL_PORTFOLIO_CHECKS)) * 100),
  };
}

export function buildPortfolioMarkdown(
  state: PortfolioProfileState,
  completedLessonsCount: number,
  totalLessonsCount: number
): string {
  const stats = getPortfolioStats(state);
  const dateLabel = new Date().toISOString().slice(0, 10);
  const authorLine = state.authorName.trim()
    ? `**Autor/a:** ${state.authorName.trim()}`
    : '**Autor/a:** *(Agrega tu nombre antes de publicar)*';
  const focusLine = state.roleFocus.trim()
    ? `**Enfoque técnico:** ${state.roleFocus.trim()}`
    : '**Enfoque técnico:** Ingeniería de Software · Proyectos prácticos verificables';
  const ghSafe = getSafeExternalUrl(state.githubProfileUrl);
  const githubLine = ghSafe
    ? `**Perfil de GitHub:** [${ghSafe}](${ghSafe})`
    : '**Perfil de GitHub:** *(Opcional: agrega tu URL de GitHub)*';

  const lines: string[] = [
    '# Resumen de Portafolio Técnico — Proyectos Propios',
    '',
    authorLine,
    focusLine,
    githubLine,
    `**Fecha de exportación:** ${dateLabel}`,
    '',
    '## Resumen de progreso personal',
    '',
    '| Indicador | Estado |',
    '| :--- | :--- |',
    `| Criterios de calidad verificados | ${stats.completedChecks} / ${stats.totalChecks} (${stats.percent}%) |`,
    `| Etapas con checklist completo | ${stats.completedStages} / ${PORTFOLIO_STAGES.length} |`,
    `| Etapas con repositorio o demo enlazado | ${stats.stagesWithLinks} / ${PORTFOLIO_STAGES.length} |`,
    `| Módulos de autoestudio registrados localmente | ${completedLessonsCount} / ${totalLessonsCount} lecciones |`,
    '',
    '---',
    '',
  ];

  for (const spec of PORTFOLIO_STAGES) {
    const entry = state.stages[spec.stageNumber] ?? {
      repoUrl: '',
      demoUrl: '',
      stackNote: '',
      completedCheckIds: [],
    };
    const doneSet = new Set(entry.completedCheckIds);
    const repoSafe = getSafeExternalUrl(entry.repoUrl);
    const demoSafe = getSafeExternalUrl(entry.demoUrl);

    lines.push(`## Etapa ${spec.stageNumber}: ${spec.deliverableTitle}`);
    lines.push('');
    lines.push(`> ${spec.deliverableSummary}`);
    lines.push('');
    lines.push(
      `- **Repositorio GitHub:** ${
        repoSafe ? `[${repoSafe}](${repoSafe})` : entry.repoUrl.trim() || '_Pendiente de enlazar_'
      }`
    );
    lines.push(
      `- **Demo / Evidencia pública:** ${
        demoSafe ? `[${demoSafe}](${demoSafe})` : entry.demoUrl.trim() || '_Pendiente de enlazar_'
      }`
    );
    if (entry.stackNote.trim()) {
      lines.push(`- **Stack y notas:** ${entry.stackNote.trim()}`);
    }
    lines.push('');
    lines.push('### Checklist de calidad de producción');
    for (const check of spec.checks) {
      const mark = doneSet.has(check.id) ? 'x' : ' ';
      lines.push(`- [${mark}] **${check.label}** — ${check.detail}`);
    }
    lines.push('');
  }

  lines.push('---');
  lines.push('');
  lines.push(
    '> **Aviso importante:** Este documento es un registro personal de proyectos propios elaborados durante el autoaprendizaje independiente con KoraBase Atlas. **No es un certificado académico, diploma ni acreditación oficial**; su valor reside en el código, la documentación y las demostraciones reales publicadas por su autor/a.'
  );
  lines.push('');

  return lines.join('\n');
}

export function downloadPortfolioMarkdown(markdownContent: string): void {
  const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'PORTAFOLIO_KORABASE.md';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
