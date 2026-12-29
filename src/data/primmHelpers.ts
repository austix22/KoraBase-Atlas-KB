import {
  CodeLanguage,
  CurriculumModule,
  LessonCommonMistakeBlock,
  LessonPcBridgeBlock,
  LessonPredictBlock,
  LessonUnit,
  LocalBridgeSpec,
  OfficialSourceLink,
  PredictionGateOption,
  PredictionGateSpec,
} from '../types/atlas';
import { STAGE1_PRIMM_OVERRIDES } from './primmStage1Overrides';
import { STAGE2_PRIMM_OVERRIDES } from './primmStage2Overrides';
import { STAGE3_CORE_PRIMM_OVERRIDES } from './primmStage3CoreOverrides';
import { CORE_REMAINDER_PRIMM_OVERRIDES } from './primmCoreRemainderOverrides';
import { SPECIALTIES_TECH_PRIMM_OVERRIDES } from './primmSpecialtiesTechOverrides';
import { SPECIALTIES_BUSINESS_PRIMM_OVERRIDES } from './primmSpecialtiesBusinessOverrides';

const LESSON_PRIMM_OVERRIDES = {
  ...STAGE1_PRIMM_OVERRIDES,
  ...STAGE2_PRIMM_OVERRIDES,
  ...STAGE3_CORE_PRIMM_OVERRIDES,
  ...CORE_REMAINDER_PRIMM_OVERRIDES,
  ...SPECIALTIES_TECH_PRIMM_OVERRIDES,
  ...SPECIALTIES_BUSINESS_PRIMM_OVERRIDES,
};

function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

function truncateLabel(text: string, maxLen = 132): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > maxLen ? `${clean.slice(0, maxLen - 3)}...` : clean;
}

/**
 * 1. Problema real (max 3 lines, no dictionary definitions or AI filler).
 */
export function resolveRealProblem(lesson: LessonUnit, module: CurriculumModule): string {
  if (lesson.realProblem && lesson.realProblem.trim()) {
    return lesson.realProblem.trim();
  }
  const cleanSummary = lesson.shortSummary.trim();
  if (cleanSummary.length > 0) {
    return `En ${module.title}, este tema resuelve un problema concreto del día a día: ${cleanSummary}`;
  }
  return `Resuelve un escenario real de ${module.title} aplicando una sola regla verificable antes de escribir código en producción.`;
}

/**
 * 3. Componente "Predice antes de ejecutar" (predictionGate):
 * Displays 4-10 lines of real code/pseudocode, a concrete question, 3-4 plausible options,
 * and hides the step-by-step trace + distractor explanations until the user commits to an answer.
 */
export function resolvePredictionGate(
  lesson: LessonUnit,
  preferredLanguage: CodeLanguage
): PredictionGateSpec {
  if (lesson.predictionGate) {
    return lesson.predictionGate;
  }

  const bespokeGate = LESSON_PRIMM_OVERRIDES[lesson.id]?.predictionGate;
  if (bespokeGate) {
    const shift = hashString(lesson.id) % bespokeGate.options.length;
    const rotated = bespokeGate.options.map(
      (_, i) => bespokeGate.options[(i + shift) % bespokeGate.options.length]
    );
    return {
      ...bespokeGate,
      options: rotated,
    };
  }

  if (lesson.predictBlock) {
    return {
      question: lesson.predictBlock.prompt,
      codeLanguage: lesson.predictBlock.snippetLanguage,
      codeLines: lesson.predictBlock.snippetLines,
      options: lesson.predictBlock.options,
      stepByStepTrace:
        lesson.predictBlock.stepByStepTrace && lesson.predictBlock.stepByStepTrace.length > 0
          ? lesson.predictBlock.stepByStepTrace
          : [lesson.predictBlock.explanation],
      explanation: lesson.predictBlock.explanation,
    };
  }

  const defaults: Record<string, number | boolean | string> = {};
  for (const ctrl of lesson.content.pseudocode.controls) {
    defaults[ctrl.key] = ctrl.defaultValue;
  }

  const evalDefault = lesson.content.pseudocode.evaluate(defaults);
  const simOk = lesson.content.realCode.runSimulation(preferredLanguage, defaults, false);
  const simErr = lesson.content.realCode.runSimulation(preferredLanguage, defaults, true);

  const langSnippets = lesson.content.realCode.snippets[preferredLanguage];
  const pseudoLines = evalDefault.lines.map((l) => l.text);
  const canUseRealSnippet =
    !lesson.content.realCode.practicalTemplate &&
    Array.isArray(langSnippets) &&
    langSnippets.length >= 4;

  let rawLines = canUseRealSnippet
    ? [...langSnippets]
    : pseudoLines.length >= 4
      ? [...pseudoLines]
      : Array.isArray(langSnippets) && langSnippets.length > pseudoLines.length
        ? [...langSnippets]
        : [...pseudoLines];

  const usedRealSnippet =
    canUseRealSnippet ||
    (rawLines.length > 0 &&
      Array.isArray(langSnippets) &&
      rawLines[0] === langSnippets[0] &&
      !lesson.content.realCode.practicalTemplate);

  if (rawLines.length < 4) {
    const commentPrefix = usedRealSnippet && preferredLanguage === 'python' ? '#' : '//';
    const inputContextLines = lesson.content.pseudocode.controls.map(
      (ctrl) => `${commentPrefix} Entrada inicial: ${ctrl.label} = ${String(ctrl.defaultValue)}`
    );
    rawLines = [...inputContextLines, ...rawLines];
    if (rawLines.length < 4) {
      rawLines.push(`${commentPrefix} Evalúa qué imprime o retorna este bloque`);
    }
    while (rawLines.length < 4) {
      rawLines.push(`${commentPrefix} Comprueba el valor final en memoria`);
    }
  }

  const codeLines = rawLines.slice(0, 10);

  const langLabel = !usedRealSnippet
    ? 'Pseudocódigo'
    : preferredLanguage === 'python'
      ? 'Python'
      : preferredLanguage === 'javascript'
        ? 'JavaScript'
        : preferredLanguage === 'java'
          ? 'Java'
          : 'C#';

  // Compute an alternative branch output by changing the first control
  let altBranchOutput = '';
  const altValues = { ...defaults };
  const firstCtrl = lesson.content.pseudocode.controls[0];
  if (firstCtrl) {
    if (firstCtrl.type === 'number') {
      const defNum = Number(firstCtrl.defaultValue);
      const maxNum = firstCtrl.max ?? defNum + 50;
      const minNum = firstCtrl.min ?? 0;
      altValues[firstCtrl.key] = defNum < maxNum ? maxNum : minNum;
    } else if (firstCtrl.type === 'boolean') {
      altValues[firstCtrl.key] = !Boolean(firstCtrl.defaultValue);
    }
    const evalAlt = lesson.content.pseudocode.evaluate(altValues);
    if (evalAlt.output && evalAlt.output !== evalDefault.output) {
      altBranchOutput = evalAlt.output;
    }
  }

  const expectedSummary = (simOk.consoleOutput || evalDefault.output)
    .split('\n')[0]
    .trim();

  const distractor1 =
    altBranchOutput && altBranchOutput !== expectedSummary
      ? altBranchOutput
      : 'Entra en la rama alternativa y devuelve un resultado distinto al esperado';

  const distractor2 = simErr.spanishErrorTitle
    ? `Lanza error al ejecutar: ${simErr.spanishErrorTitle}`
    : 'Se detiene con un error de sintaxis antes de producir salida';

  const baseOptions: PredictionGateOption[] = [
    {
      id: 'opt-correct',
      label: truncateLabel(expectedSummary),
      isCorrect: true,
    },
    {
      id: 'opt-alt',
      label: truncateLabel(distractor1),
      isCorrect: false,
      whyTrap:
        'Esta opción confunde la rama condicional o asume un valor de entrada distinto al inicial; conviene comprobar primero qué condición se cumple con los datos reales.',
    },
    {
      id: 'opt-err',
      label: truncateLabel(distractor2),
      isCorrect: false,
      whyTrap: simErr.spanishErrorDetail
        ? `Ese fallo solo aparece cuando se introduce el bug típico (${simErr.spanishErrorDetail}); en este fragmento los tipos y reglas están bien escritos.`
        : 'Este fragmento no rompe la ejecución con los datos iniciales; el error solo ocurriría si faltara una validación o estuviera mal escrito el operador.',
    },
  ];

  // Deterministic rotation so the right option varies cleanly across A, B, C
  const shift = hashString(lesson.id) % 3;
  const rotatedOptions = [
    baseOptions[(0 + shift) % 3],
    baseOptions[(1 + shift) % 3],
    baseOptions[(2 + shift) % 3],
  ];

  // Concrete question grounded in the actual variables or output
  const primaryMem = evalDefault.memory[evalDefault.memory.length - 1];
  const question = primaryMem
    ? `Con los valores iniciales, ¿qué valor final produce \`${primaryMem.name}\` y qué salida muestra al terminar?`
    : usedRealSnippet
      ? 'Lee estas líneas antes de ejecutar: ¿qué salida exacta producirá este fragmento con los valores iniciales?'
      : 'Recorre este flujo paso a paso antes de mover controles: ¿qué resultado producirá con los datos iniciales?';

  // Build exact step-by-step trace
  const stepByStepTrace: string[] = [];
  if (evalDefault.traceTable && evalDefault.traceTable.length > 0) {
    for (const row of evalDefault.traceTable.slice(0, 5)) {
      const varsSummary = Object.entries(row.vars)
        .map(([k, v]) => `${k} = ${v}`)
        .join(', ');
      stepByStepTrace.push(`${row.step}: ${varsSummary} — ${row.note}`);
    }
  } else {
    if (lesson.content.pseudocode.controls.length > 0) {
      const inputsStr = lesson.content.pseudocode.controls
        .map((c) => `${c.label}: ${String(c.defaultValue)}${c.unit ? ` ${c.unit}` : ''}`)
        .join(' · ');
      stepByStepTrace.push(`Entradas iniciales cargadas → ${inputsStr}.`);
    }
    const activeLines = evalDefault.lines.filter((l) => l.active);
    if (activeLines.length > 0) {
      stepByStepTrace.push(
        `Líneas activas ejecutadas (${activeLines.map((l) => `L${l.num}`).join(', ')}): ${evalDefault.branchSummary}`
      );
    }
    if (evalDefault.memory.length > 0) {
      const memStr = evalDefault.memory
        .slice(0, 4)
        .map((m) => `${m.name} = ${m.value}`)
        .join(' · ');
      stepByStepTrace.push(`Estado final en memoria → ${memStr}.`);
    }
    stepByStepTrace.push(`Salida exacta verificada → ${truncateLabel(expectedSummary, 160)}`);
  }

  return {
    question,
    codeLanguage: langLabel,
    codeLines,
    options: rotatedOptions,
    stepByStepTrace,
    explanation: `${evalDefault.branchSummary} Con estos valores no ocurre excepción y el resultado real es: ${truncateLabel(expectedSummary, 150)}.`,
  };
}

/** Backwards-compatible alias */
export function resolvePredictBlock(
  lesson: LessonUnit,
  preferredLanguage: CodeLanguage
): LessonPredictBlock {
  const gate = resolvePredictionGate(lesson, preferredLanguage);
  return {
    prompt: gate.question,
    snippetLanguage: gate.codeLanguage,
    snippetLines: gate.codeLines,
    options: gate.options,
    stepByStepTrace: gate.stepByStepTrace,
    explanation: gate.explanation,
  };
}

/**
 * 5. Componente "Error típico en la vida real" (commonMistake):
 * Left: broken code + realistic console error. Right: fixed code + concise 2-line root cause.
 */
export function resolveCommonMistakeBlock(
  lesson: LessonUnit,
  preferredLanguage: CodeLanguage
): LessonCommonMistakeBlock {
  if (lesson.commonMistake) {
    return lesson.commonMistake;
  }
  const bespokeMistake = LESSON_PRIMM_OVERRIDES[lesson.id]?.commonMistake;
  if (bespokeMistake) {
    return bespokeMistake;
  }

  const defaults: Record<string, number | boolean | string> = {};
  for (const ctrl of lesson.content.pseudocode.controls) {
    defaults[ctrl.key] = ctrl.defaultValue;
  }

  const simErr = lesson.content.realCode.runSimulation(preferredLanguage, defaults, true);
  const lvl2 = lesson.content.challenge.level2;
  const correctFix = lvl2.fixOptions.find((opt) => opt.isCorrect);

  const brokenCode = lvl2.lines
    .map((line) =>
      line.num === lvl2.bugLine
        ? `${String(line.num).padStart(2, ' ')} | ${line.text}   // <-- aquí falla`
        : `${String(line.num).padStart(2, ' ')} | ${line.text}`
    )
    .join('\n');

  const langSnippets = lesson.content.realCode.snippets[preferredLanguage];
  const fixedCode =
    !lesson.content.realCode.practicalTemplate &&
    Array.isArray(langSnippets) &&
    langSnippets.length >= 2
      ? langSnippets
          .slice(0, 7)
          .map((text, idx) => `${String(idx + 1).padStart(2, ' ')} | ${text}`)
          .join('\n')
      : correctFix
        ? lvl2.lines
            .map((line) =>
              line.num === lvl2.bugLine
                ? `${String(line.num).padStart(2, ' ')} | ${correctFix.label}`
                : `${String(line.num).padStart(2, ' ')} | ${line.text}`
            )
            .join('\n')
        : simErr.spanishErrorFix || 'Valida tipos, límites y condiciones antes de operar.';

  const whyParts = [
    simErr.spanishErrorDetail || correctFix?.feedback || '',
    simErr.spanishErrorFix ? `Corrección clave: ${simErr.spanishErrorFix}` : '',
  ].filter(Boolean);

  return {
    title: simErr.spanishErrorTitle || 'Error frecuente en este tema',
    brokenCode,
    symptomOutput:
      simErr.consoleOutput ||
      `Error en línea ${lvl2.bugLine}: comportamiento inesperado o excepción en tiempo de ejecución.`,
    fixedCode,
    whyItHappens:
      whyParts.join(' ') ||
      'Sin validar la condición o el tipo exacto en esa línea, el programa produce un resultado silenciosamente erróneo o se detiene.',
  };
}

/**
 * 6b. Componente "Puente a tu PC (Sin rueditas)" (localBridge):
 * Concrete verifiable local tasks at the closing of every module or stage.
 */
const MODULE_LOCAL_BRIDGES: Record<string, LocalBridgeSpec> = {
  'etapa-1-logica-pseudocodigo': {
    id: 'bridge-m11',
    title: 'Puente a tu PC: Tu primer algoritmo real en archivo local',
    goal: 'Pasa del navegador a VS Code y ejecuta en tu terminal un script de cálculo con condicionales y ciclo.',
    toolHint: 'VS Code + Python o Node.js',
    steps: [
      'Crea una carpeta `practica-logica/` en tu computadora y abre esa carpeta en VS Code.',
      'Crea un archivo `calculadora_pedidos.py` (o `.js`) que reciba 3 precios, aplique descuento si supera $100 y muestre el total.',
      'Ejecútalo desde la terminal integrada (`python calculadora_pedidos.py` o `node calculadora_pedidos.js`).',
      'Prueba un caso borde: ingresa cantidad `0` o precio negativo y verifica que tu código muestre un aviso claro en lugar de fallar.',
    ],
    successCriterion:
      'Tu terminal imprime el total correcto para un pedido normal y rechaza limpiamente un valor `0` o negativo sin traceback ni `NaN`.',
  },
  'etapa-1-fundamentos-programacion': {
    id: 'bridge-m12',
    title: 'Puente a tu PC: Funciones reutilizables y listas en tu editor',
    goal: 'Organiza lógica real en funciones con retorno y prueba estructuras de datos en tu propia máquina.',
    toolHint: 'VS Code + Python o Node.js',
    steps: [
      'Crea un archivo `inventario_local.py` (o `.js`) con una lista de al menos 4 productos representados como diccionarios/objetos.',
      'Escribe una función pura `filtrar_sin_stock(productos)` que devuelva solo los artículos con `stock == 0` usando `return` (no `print`).',
      'Invoca la función con la lista normal y también con una lista vacía `[]`.',
      'Comprueba en terminal que la salida sea consistente en ambos casos.',
    ],
    successCriterion:
      'Al ejecutar el archivo en terminal, imprime los nombres agotados para tu lista real y devuelve `[]` sin crashear cuando le pasas una lista vacía.',
  },
  'etapa-1-bases-datos-sql': {
    id: 'bridge-m13',
    title: 'Puente a tu PC · Cierre de Etapa 1: Script + Esquema SQL en GitHub',
    goal: 'Construye en local un esquema relacional reproducible con llaves PK/FK y súbelo a un repositorio real.',
    toolHint: 'VS Code + SQLite / PostgreSQL + Git',
    steps: [
      'Crea la carpeta `proyecto-etapa-1/` con tu script de lógica validada (`pedidos.py` o `pedidos.js`) y un archivo `esquema.sql`.',
      'Define en `esquema.sql` las tablas `clientes` (PK) y `pedidos` (PK + FK `cliente_id`) junto con 3 consultas `SELECT` + `INNER JOIN`.',
      'Ejecuta el archivo SQL en SQLite (`sqlite3 tienda.db < esquema.sql`) o PostgreSQL y verifica los resultados en tabla.',
      'Inicializa Git (`git init`), redacta un `README.md` con cómo correrlo y súbelo a GitHub para enlazarlo en Mi Portafolio.',
    ],
    successCriterion:
      'El comando `sqlite3 tienda.db < esquema.sql` termina sin errores, devuelve filas unidas correctamente y tu repositorio muestra los archivos limpios en GitHub.',
  },
  'etapa-2-lenguajes-poo': {
    id: 'bridge-m21',
    title: 'Puente a tu PC: Clases con encapsulación en módulos reales',
    goal: 'Modela entidades de negocio en archivos separados usando POO limpia en tu editor local.',
    toolHint: 'VS Code + Python / TypeScript / Java / C#',
    steps: [
      'Crea una carpeta `proyecto-poo/` con un archivo para la clase `CuentaBancaria` o `CarritoCompras`.',
      'Protege el estado interno para impedir retiros o cantidades mayores al saldo/stock disponible.',
      'Crea un segundo archivo `main` que importe la clase y ejecute 2 operaciones válidas + 1 operación inválida controlada.',
      'Corre el archivo principal desde tu terminal y revisa que no se muten atributos inválidos.',
    ],
    successCriterion:
      'Tu terminal muestra el saldo actualizado tras las operaciones válidas y un mensaje controlado al intentar un retiro mayor al saldo.',
  },
  'etapa-2-bases-datos-nosql': {
    id: 'bridge-m22',
    title: 'Puente a tu PC: Documentos JSON reales y validación de esquema',
    goal: 'Modela documentos orientados a acceso rápido y comprueba cómo se serializan en tu máquina.',
    toolHint: 'VS Code + Node.js o Python',
    steps: [
      'Crea un archivo `catalogo.json` con 3 productos que incluyan subdocumentos (ej. variantes de talla o etiquetas).',
      'Escribe un script local que lea `catalogo.json`, valide que todos tengan `id` y `precio > 0`, y filtre por etiqueta.',
      'Introduce a propósito un JSON mal formado en una copia de prueba y maneja el error con `try/catch` o `try/except`.',
      'Restaura el JSON válido y vuelve a correr el script.',
    ],
    successCriterion:
      'El script filtra correctamente los documentos válidos y captura el error de parseo con un mensaje legible cuando pruebas el archivo roto.',
  },
  'etapa-2-dba': {
    id: 'bridge-m23',
    title: 'Puente a tu PC: Respaldo local e índice medido con EXPLAIN',
    goal: 'Practica tareas reales de administración de bases de datos sin miedo a perder información.',
    toolHint: 'Terminal + SQLite o PostgreSQL',
    steps: [
      'Abre una base de datos local de prueba (`tienda.db`) y genera un respaldo en texto plano (`sqlite3 tienda.db .dump > backup.sql`).',
      'Ejecuta `EXPLAIN QUERY PLAN SELECT * FROM pedidos WHERE cliente_id = 3;` antes de crear un índice.',
      'Crea el índice `CREATE INDEX idx_pedidos_cliente ON pedidos(cliente_id);` y repite el `EXPLAIN QUERY PLAN`.',
      'Restaura `backup.sql` en una base nueva (`sqlite3 copia.db < backup.sql`) y verifica que conserve todas las filas.',
    ],
    successCriterion:
      'El plan de consulta pasa de `SCAN` a `SEARCH USING INDEX` y `copia.db` contiene exactamente el mismo número de filas que `tienda.db`.',
  },
  'etapa-2-git-terminal': {
    id: 'bridge-m24',
    title: 'Puente a tu PC · Cierre de Etapa 2: Ramas, Merge e historial limpio en Git',
    goal: 'Ejecuta un flujo profesional completo de Git en tu propia terminal sobre un proyecto real.',
    toolHint: 'Terminal + Git + VS Code',
    steps: [
      'Abre tu proyecto POO en terminal y crea una rama dedicada: `git switch -c feature/validar-stock`.',
      'Agrega un archivo `.gitignore` apropiado y haz al menos 3 commits pequeños con mensajes descriptivos.',
      'Regresa a `main` (`git switch main`) y fusiona tu rama (`git merge feature/validar-stock`).',
      'Inspecciona el grafo real en terminal con `git log --oneline --graph --all` y confirma estado limpio con `git status`.',
    ],
    successCriterion:
      '`git status` muestra "working tree clean" y `git log --oneline --graph` refleja tus 3 commits integrados en `main` sin archivos temporales rastreados.',
  },
  'etapa-3-estructuras-datos': {
    id: 'bridge-m31',
    title: 'Puente a tu PC: Compara búsqueda lineal vs Hash Map en tiempo real',
    goal: 'Mide con cronómetro real en tu PC la diferencia entre buscar en una lista O(n) y en un diccionario/Map O(1).',
    toolHint: 'VS Code + Python o Node.js',
    steps: [
      'Crea `benchmark_busqueda.py` (o `.js`) que genere 50 000 usuarios ficticios con IDs únicos.',
      'Implementa una búsqueda recorriendo la lista completa y otra usando un `dict` / `Map` indexado por ID.',
      'Mide el tiempo de 1 000 búsquedas con `time.perf_counter()` o `performance.now()`.',
      'Imprime ambos tiempos en milisegundos en tu terminal y anota la diferencia en un comentario.',
    ],
    successCriterion:
      'Tu terminal imprime ambos tiempos en ms y muestra claramente que el acceso por `Map`/`dict` es órdenes de magnitud más rápido que la búsqueda lineal.',
  },
  'etapa-3-analisis-diseno': {
    id: 'bridge-m32',
    title: 'Puente a tu PC: Escribe tu primer ADR y diagrama de arquitectura',
    goal: 'Documenta decisiones técnicas como se hace en equipos profesionales antes de picar código.',
    toolHint: 'VS Code + Markdown + Git',
    steps: [
      'Crea la carpeta `docs/adr/` en uno de tus repositorios locales.',
      'Redacta `001-eleccion-base-datos.md` con 4 secciones: Contexto, Decisión, Alternativas descartadas y Consecuencias.',
      'Agrega un diagrama de flujo en texto o Mermaid dentro del README explicando cómo se comunican cliente, API y datos.',
      'Guarda el cambio con un commit dedicado (`docs: add ADR-001 database choice`).',
    ],
    successCriterion:
      'Existe `docs/adr/001-eleccion-base-datos.md` versionado en tu repositorio y otro desarrollador podría entender tu decisión en menos de 2 minutos.',
  },
  'etapa-3-frontend': {
    id: 'bridge-m33',
    title: 'Puente a tu PC: Interfaz responsive accesible probada con DevTools',
    goal: 'Construye una vista interactiva real en tu navegador local y audítala con teclado y vista móvil.',
    toolHint: 'VS Code + Navegador (DevTools)',
    steps: [
      'Levanta tu proyecto web local (`npm run dev` o Live Server) con un formulario o lista filtrable.',
      'Abre DevTools (`F12`), activa el modo dispositivo móvil (`375px`) y verifica que no exista scroll horizontal roto.',
      'Navega toda la pantalla usando únicamente las teclas `Tab`, `Shift+Tab` y `Enter` comprobando el foco visible.',
      'Revisa la pestaña Console y corrige cualquier error rojo o advertencia de accesibilidad (`label` faltante o contraste bajo).',
    ],
    successCriterion:
      'La interfaz se adapta limpiamente a `375px` y `1440px`, funciona completa con teclado y la consola de DevTools muestra 0 errores.',
  },
  'etapa-3-backend-apis': {
    id: 'bridge-m34',
    title: 'Puente a tu PC · Cierre de Etapa 3: API REST local probada con curl',
    goal: 'Levanta un servidor API real en tu computadora y verifica códigos HTTP auténticos desde la terminal.',
    toolHint: 'VS Code + Node.js / Python + Terminal (`curl`)',
    steps: [
      'Crea un servidor mínimo (Express o FastAPI) con `GET /api/tareas` y `POST /api/tareas` escuchando en `localhost`.',
      'Desde otra terminal, envía un `POST` válido con `curl` y comprueba la respuesta `201 Created`.',
      'Envía un `POST` sin el campo `titulo` y comprueba que tu servidor responda `400 Bad Request` con mensaje JSON claro.',
      'Conecta tu frontend local al endpoint y verifica qué muestra la pantalla cuando apagas temporalmente el backend.',
    ],
    successCriterion:
      'DevTools (pestaña Network) y `curl` muestran `200`/`201` en peticiones válidas, `400` en datos incompletos y tu UI maneja la caída del servidor sin pantalla en blanco.',
  },
  'etapa-4-ciencia-datos': {
    id: 'bridge-m41',
    title: 'Puente a tu PC: Limpia un CSV real y genera métricas reproducibles',
    goal: 'Procesa un archivo CSV con filas sucias en tu computadora y genera un resumen verificable.',
    toolHint: 'VS Code + Python (`csv` / `pandas`)',
    steps: [
      'Crea un archivo `ventas.csv` con 10 filas incluyendo al menos 1 valor vacío y 1 fila duplicada.',
      'Escribe un script local que lea el CSV, elimine duplicados, trate valores faltantes y calcule ventas totales por categoría.',
      'Exporta el resultado limpio a `resumen_ventas.csv` sin sobrescribir el archivo original.',
      'Ejecuta el script dos veces y comprueba que el resultado sea idéntico (reproducible).',
    ],
    successCriterion:
      'Existe `resumen_ventas.csv` con totales exactos, sin filas duplicadas ni `NaN`, y tu archivo original `ventas.csv` permanece intacto.',
  },
  'etapa-4-redes': {
    id: 'bridge-m42',
    title: 'Puente a tu PC: Inspecciona DNS, TLS y cabeceras HTTP reales',
    goal: 'Usa las herramientas de red de tu propia terminal para ver el viaje real de una petición web.',
    toolHint: 'Terminal (`nslookup`/`dig` + `curl`)',
    steps: [
      'Ejecuta `nslookup developer.mozilla.org` (o `dig`) en tu terminal y observa la dirección IP devuelta.',
      'Ejecuta `curl -I https://developer.mozilla.org/es/` para inspeccionar el código HTTP y las cabeceras de respuesta.',
      'Abre DevTools → Network en tu navegador sobre cualquier sitio HTTPS y revisa la pestaña Timing (DNS, Connect, TLS, TTFB).',
      'Anota qué cabecera controla el tipo de contenido (`content-type`) y si hay redirección (`301`/`302`).',
    ],
    successCriterion:
      'Logras identificar en tu terminal la IP resuelta por DNS, el estado `HTTP/2 200` y las cabeceras de seguridad reales de la respuesta.',
  },
  'etapa-4-sistemas-docker': {
    id: 'bridge-m43',
    title: 'Puente a tu PC: Conteneriza una app real con Dockerfile',
    goal: 'Empaqueta tu aplicación en una imagen reproducible que corra igual en cualquier máquina.',
    toolHint: 'VS Code + Docker Desktop + Terminal',
    steps: [
      'Crea un `Dockerfile` y un `.dockerignore` (excluyendo `node_modules` o `.venv` y `.env`) en tu proyecto backend o web.',
      'Construye la imagen localmente con `docker build -t mi-app-local .`.',
      'Arranca el contenedor mapeando el puerto (`docker run --rm -p 3000:3000 mi-app-local`).',
      'Abre `http://localhost:3000` en tu navegador y confirma los logs en tiempo real con `docker ps`.',
    ],
    successCriterion:
      '`docker build` finaliza sin errores y tu aplicación responde desde `http://localhost:3000` ejecutándose dentro del contenedor.',
  },
  'etapa-4-cloud-seguridad': {
    id: 'bridge-m44',
    title: 'Puente a tu PC · Cierre de Etapa 4: Docker + Auditoría de secretos `.env`',
    goal: 'Blinda tu repositorio contra fugas de credenciales y deja tu app lista para desplegarse en la nube.',
    toolHint: 'VS Code + Docker + Git',
    steps: [
      'Mueve toda clave o URL de conexión a variables de entorno (`process.env` / `os.environ`) y añade `.env` a `.gitignore`.',
      'Crea un archivo `.env.example` con los nombres de variables y valores ficticios seguros para documentar la configuración.',
      'Ejecuta en tu repositorio `git grep -i "password\\|secret\\|api_key"` para auditar que no haya secretos hardcodeados.',
      'Levanta tu contenedor con `--env-file .env` y comprueba que la app lee correctamente las variables sin incluir `.env` en la imagen.',
    ],
    successCriterion:
      '`git status` ignora `.env`, `.env.example` está versionado y la auditoría con `git grep` devuelve 0 credenciales reales expuestas.',
  },
  'etapa-5-qa-testing': {
    id: 'bridge-m51',
    title: 'Puente a tu PC: Suite de pruebas automatizadas con casos borde',
    goal: 'Pasa de probar a mano a tener pruebas automáticas que detecten regresiones en segundos.',
    toolHint: 'VS Code + Vitest/Jest o Pytest',
    steps: [
      'Instala `vitest` (JS/TS) o `pytest` (Python) en uno de tus proyectos locales.',
      'Escribe al menos 3 pruebas sobre una función de negocio: 1 caso normal, 1 caso límite (`0` o lista vacía) y 1 entrada inválida.',
      'Ejecuta `npm test` o `pytest` y observa que pasen en verde.',
      'Rompe a propósito una línea de la función, vuelve a correr las pruebas para ver el fallo rojo y luego restaura el arreglo.',
    ],
    successCriterion:
      'Tu comando de pruebas (`npm test` o `pytest`) reporta 3/3 tests en verde y efectivamente falla cuando introduces un bug intencional.',
  },
  'etapa-5-proyecto-final': {
    id: 'bridge-m56',
    title: 'Puente a tu PC · Cierre de Etapa 5: Pruebas, README y despliegue público',
    goal: 'Publica un proyecto completo en una URL real con documentación profesional y pruebas automatizadas.',
    toolHint: 'VS Code + GitHub + Hosting gratuito (Vercel/Render/Pages)',
    steps: [
      'Ejecuta toda tu suite de pruebas automatizadas en local y confirma que el build de producción (`npm run build`) pase sin errores.',
      'Completa tu `README.md` usando la Plantilla del Atlas (qué resuelve, arquitectura, captura y pasos para correr en local).',
      'Despliega tu aplicación en un servicio gratuito con HTTPS y prueba el flujo completo desde una ventana de incógnito.',
      'Clona tu propio repositorio en una carpeta temporal nueva y verifica que cualquiera pueda levantarlo siguiendo tu README.',
    ],
    successCriterion:
      'Tienes una URL pública con HTTPS funcionando sin errores en consola, pruebas pasando en verde y enlaces guardados en Mi Portafolio.',
  },
  'etapa-6-etica-empleabilidad': {
    id: 'bridge-m64',
    title: 'Puente a tu PC · Cierre de Etapa 6: PR real, ADR e historias STAR',
    goal: 'Construye evidencia concreta de cómo trabajas en equipo, decides arquitectura y comunicas impacto.',
    toolHint: 'VS Code + GitHub + Plantillas del Atlas',
    steps: [
      'Abre un Pull Request real en uno de tus repositorios siguiendo la Plantilla de PR del Atlas (contexto, evidencia y cómo probarlo).',
      'Agrega un archivo `docs/adr/001-decision-arquitectura.md` documentando una decisión técnica clave y sus trade-offs.',
      'Redacta en local 2 historias propias en formato STAR (Situación, Tarea, Acción, Resultado medible) basadas en bugs o proyectos reales.',
      'Exporta tu archivo `PORTAFOLIO_KORABASE.md` desde la sección Mi Portafolio y guárdalo en tu carpeta de búsqueda laboral.',
    ],
    successCriterion:
      'Tu repositorio tiene al menos 1 PR documentado + 1 ADR legible, y puedes contar cada historia STAR en voz alta en menos de 2 minutos.',
  },
  'etapa-3-movil-multiplataforma': {
    id: 'bridge-m36',
    title: 'Puente a tu PC · Tu primera app móvil multiplataforma en local',
    goal: 'Levanta una pantalla con navegación y persistencia offline en tu dispositivo físico o emulador.',
    toolHint: 'VS Code + Expo (React Native) o Flutter SDK + emulador/teléfono',
    steps: [
      'Crea un proyecto mínimo en local con `npx create-expo-app@latest mi-app-movil --template blank-typescript` (o `flutter create mi_app_movil`).',
      'Agrega una lista con estado local y guarda los datos en almacenamiento persistente (`@react-native-async-storage/async-storage` o `shared_preferences`).',
      'Ejecuta `npx expo start` (o `flutter run`), abre la app en tu teléfono con Expo Go o en un emulador y cierra/reabre la app para confirmar la persistencia.',
      'Prueba modo avión en el dispositivo y verifica que la UI muestre un estado offline claro sin cerrarse ni quedarse cargando infinito.',
    ],
    successCriterion:
      'La app corre en un dispositivo o emulador, conserva los datos al reiniciarse y maneja la falta de red sin crashear.',
  },
  'etapa-4-redes-empresariales': {
    id: 'bridge-m45',
    title: 'Puente a tu PC · Diagnóstico de red, subredes y rutas reales',
    goal: 'Inspecciona interfaces, tabla de enrutamiento, DNS y saltos de red desde tu propia terminal.',
    toolHint: 'Terminal (PowerShell / Bash) + ip/ipconfig + traceroute + Wireshark o Packet Tracer',
    steps: [
      'Lista tus interfaces y máscara CIDR en local con `ip addr` (Linux/macOS) o `ipconfig /all` (Windows) y calcula manualmente el ID de red y broadcast.',
      'Consulta tu tabla de enrutamiento actual con `ip route` (o `route print`) e identifica cuál es tu default gateway (`0.0.0.0/0`).',
      'Traza el camino hacia un destino público con `traceroute 1.1.1.1` (o `tracert 1.1.1.1`) y verifica resolución DNS con `nslookup` o `dig`.',
      'Documenta en un archivo `red-local.md` tu topología lógica (PC → Router/NAT → ISP) y las diferencias entre IP privada RFC 1918 y tu IP pública.',
    ],
    successCriterion:
      'Identificas tu máscara CIDR, tu puerta de enlace y al menos los primeros 3 saltos de enrutamiento real sin confundir capa 2 con capa 3.',
  },
  'etapa-4-arquitectura-escala': {
    id: 'bridge-m46',
    title: 'Puente a tu PC · Caché, cola de trabajos y prueba de carga local',
    goal: 'Mide latencia real antes y después de añadir caché y procesa una tarea pesada de forma asíncrona.',
    toolHint: 'Docker Compose + Redis + Node.js/Python + k6 o autocannon',
    steps: [
      'Levanta Redis en local con `docker run --rm -p 6379:6379 redis:7-alpine` y conéctalo a un endpoint de lectura que simule una consulta lenta (ej. 300 ms).',
      'Implementa patrón Cache-Aside con TTL de 30 segundos y añade un header `X-Cache: HIT | MISS` para evidenciar el acierto.',
      'Ejecuta una prueba de carga breve con `npx autocannon -c 20 -d 10 http://localhost:3000/catalogo` antes y después de activar caché, comparando latencia p95 y req/s.',
      'Guarda las métricas comparativas (p50, p95, errores) en un archivo `docs/benchmark-cache.md` junto con un diagrama simple de la arquitectura.',
    ],
    successCriterion:
      'Tu benchmark muestra caída medible de latencia p95 entre MISS y HIT, y el endpoint sigue respondiendo si Redis se detiene (fallback seguro).',
  },
  'etapa-4-devsecops': {
    id: 'bridge-m47',
    title: 'Puente a tu PC · Auditoría de dependencias, secretos y contenedor mínimo',
    goal: 'Aplica controles de seguridad automatizados en local antes de subir código a producción.',
    toolHint: 'Terminal + npm audit / pip-audit + Docker + GitHub Actions',
    steps: [
      'Ejecuta `npm audit` (o `pip-audit`) en uno de tus proyectos reales y documenta qué vulnerabilidades críticas/altas existen y cómo mitigarlas.',
      'Escanea tu historial o carpeta actual para asegurar que no hay llaves ni archivos `.env` rastreados (`git ls-files | findstr .env` o `git grep -i "API_KEY"`).',
      'Revisa un `Dockerfile` propio y asegúrate de usar imagen base mínima (`alpine`/`slim`), build multi-stage y un usuario no-root (`USER node` o similar).',
      'Agrega un paso en `.github/workflows/ci.yml` que falle el pipeline si la auditoría encuentra vulnerabilidades críticas o si faltan pruebas.',
    ],
    successCriterion:
      'Cero secretos en Git, contenedor ejecutándose sin usuario root y un check automático de seguridad listo en tu pipeline CI.',
  },
  'etapa-4-ia-aplicada': {
    id: 'bridge-m48',
    title: 'Puente a tu PC · Flujo RAG mínimo con evaluación de respuestas',
    goal: 'Construye un prototipo reproducible que recupere fragmentos propios, cite fuentes y valide salidas estructuradas.',
    toolHint: 'VS Code + Python o Node.js + Ollama (local) o API con JSON Schema',
    steps: [
      'Prepara una carpeta `docs-fuente/` con 3 archivos Markdown cortos (ej. políticas o preguntas frecuentes de tu proyecto) y divídelos en fragmentos (chunks) de ~300–500 palabras.',
      'Implementa un script en local que busque los 2 fragmentos más relevantes para una pregunta (por similitud léxica o embeddings) y los inyecte en el prompt con instrucción estricta de citar la fuente.',
      'Exige una salida JSON estructurada (`{ "respuesta": string, "fuente": string, "sinEvidencia": boolean }`) y valídala con Zod o Pydantic antes de mostrarla.',
      'Crea un set de 5 preguntas de prueba (incluyendo 1 cuya respuesta NO esté en los documentos) y verifica que el sistema responda `sinEvidencia: true` en lugar de inventar.',
    ],
    successCriterion:
      'Tu script devuelve JSON válido en 5/5 pruebas, cita el archivo exacto cuando existe evidencia y rechaza alucinar en la pregunta fuera de contexto.',
  },
  'etapa-5-administracion-finanzas': {
    id: 'bridge-m55',
    title: 'Puente a tu PC · Modelo financiero y punto de equilibrio de tu producto',
    goal: 'Arma una hoja de cálculo real con costos fijos, costos variables, flujo de caja a 12 meses y punto de equilibrio.',
    toolHint: 'LibreOffice Calc / Google Sheets / Excel + Plantillas del Atlas',
    steps: [
      'Crea una hoja de cálculo `finanzas-proyecto.xlsx` con 3 pestañas: Costos (fijos y variables), Ingresos (precio unitario y conversión estimada) y Flujo de Caja 12 meses.',
      'Calcula el margen de contribución unitario (`precio - costo variable`) y el punto de equilibrio en unidades (`costos fijos / margen unitario`).',
      'Modela 3 escenarios (conservador, base y optimista) variando el crecimiento mensual de clientes y observa en qué mes el saldo acumulado deja de ser negativo.',
      'Exporta un resumen ejecutivo de 1 página en PDF o Markdown con tus 3 números clave: burn rate mensual, runway y punto de equilibrio.',
    ],
    successCriterion:
      'Tu hoja recalcula automáticamente el punto de equilibrio al cambiar el precio o los costos fijos, sin valores escritos a mano en las fórmulas.',
  },
  'etapa-6-freelance-liderazgo': {
    id: 'bridge-m65',
    title: 'Puente a tu PC · Propuesta técnica, contrato de alcance y tarifa por hora',
    goal: 'Prepara tu kit profesional reutilizable para cotizar, acotar alcance y cobrar proyectos sin trabajar a pérdida.',
    toolHint: 'VS Code / Markdown / Google Docs + calculadora de tarifa',
    steps: [
      'Calcula tu tarifa hora objetivo en una hoja local considerando horas facturables reales (~100–120 h/mes), impuestos, vacaciones, equipo y margen de reserva.',
      'Redacta un documento `propuesta-tipo.md` con 5 secciones: problema del cliente, entregables concretos, qué queda fuera de alcance, hitos de pago (ej. 40/30/30) y supuestos.',
      'Agrega una cláusula breve de control de cambios ("cualquier cambio fuera de los entregables listados se cotiza en anexo aparte antes de implementarse").',
      'Simula en voz alta una reunión de 5 minutos defendiendo tu presupuesto y explicando el valor del proyecto en términos de negocio, no solo de código.',
    ],
    successCriterion:
      'Tienes una plantilla de propuesta con entregables verificables, límites claros de alcance y una tarifa calculada con respaldo numérico.',
  },
};

const STAGE_FALLBACK_BRIDGES: Record<1 | 2 | 3 | 4 | 5 | 6, LocalBridgeSpec> = {
  1: MODULE_LOCAL_BRIDGES['etapa-1-bases-datos-sql'],
  2: MODULE_LOCAL_BRIDGES['etapa-2-git-terminal'],
  3: MODULE_LOCAL_BRIDGES['etapa-3-backend-apis'],
  4: MODULE_LOCAL_BRIDGES['etapa-4-cloud-seguridad'],
  5: MODULE_LOCAL_BRIDGES['etapa-5-proyecto-final'],
  6: {
    id: 'bridge-stage-6',
    title: 'Puente a tu PC · Práctica de comunicación técnica en tu repositorio',
    goal: 'Aplica comunicación clara y acuerdos escritos directamente en tu flujo real de GitHub y documentación.',
    toolHint: 'VS Code + GitHub + Plantillas de Trabajo',
    steps: [
      'Elige uno de tus repositorios reales y crea una rama pequeña con una mejora puntual.',
      'Redacta la descripción del Pull Request usando contexto, cambios realizados, evidencia visual y pasos para probar.',
      'Revisa tu propio diff línea por línea antes de publicarlo, eliminando `console.log` o comentarios temporales.',
      'Deja al menos 1 comentario explicativo en la decisión más compleja para ahorrar tiempo a quien lea tu código.',
    ],
    successCriterion:
      'Tu Pull Request se entiende sin necesidad de una llamada extra y cualquier colega puede verificar el cambio en menos de 3 minutos.',
  },
};

export const STAGE_CLOSING_MODULE_IDS = new Set<string>([
  'etapa-1-bases-datos-sql',
  'etapa-2-git-terminal',
  'etapa-3-backend-apis',
  'etapa-4-cloud-seguridad',
  'etapa-5-proyecto-final',
  'etapa-6-etica-empleabilidad',
]);

export function resolveLocalBridge(
  lesson: LessonUnit,
  module: CurriculumModule,
  isLastLessonInModule: boolean
): {
  bridge: LocalBridgeSpec;
  bridgeId: string;
  shouldShow: boolean;
  isStageClosing: boolean;
} {
  const isStageClosing =
    STAGE_CLOSING_MODULE_IDS.has(module.id) && isLastLessonInModule;

  if (lesson.localBridge) {
    return {
      bridge: lesson.localBridge,
      bridgeId: lesson.localBridge.id || `lesson-bridge-${lesson.id}`,
      shouldShow: true,
      isStageClosing: isStageClosing || true,
    };
  }

  if (lesson.pcBridge) {
    return {
      bridge: {
        id: `lesson-bridge-${lesson.id}`,
        title: lesson.pcBridge.title,
        goal: lesson.pcBridge.goal,
        toolHint: lesson.pcBridge.toolHint,
        steps: lesson.pcBridge.steps,
        successCriterion: lesson.pcBridge.verifyHint,
      },
      bridgeId: `lesson-bridge-${lesson.id}`,
      shouldShow: true,
      isStageClosing,
    };
  }

  const moduleBridge =
    MODULE_LOCAL_BRIDGES[module.id] ?? STAGE_FALLBACK_BRIDGES[module.stageNumber];

  return {
    bridge: moduleBridge,
    bridgeId: moduleBridge.id || `module-bridge-${module.id}`,
    shouldShow: isLastLessonInModule,
    isStageClosing,
  };
}

/** Backwards-compatible alias */
export function resolvePcBridgeTask(
  lesson: LessonUnit,
  module: CurriculumModule,
  isLastLessonInModule: boolean
): { task: LessonPcBridgeBlock; isStageClosing: boolean } {
  const resolved = resolveLocalBridge(lesson, module, isLastLessonInModule);
  return {
    task: {
      title: resolved.bridge.title,
      goal: resolved.bridge.goal,
      toolHint: resolved.bridge.toolHint,
      steps: resolved.bridge.steps,
      verifyHint: resolved.bridge.successCriterion,
    },
    isStageClosing: resolved.isStageClosing,
  };
}

/**
 * 7. Fuentes oficiales verificables (1-3 stable official docs per lesson).
 */
const OFFICIAL_SOURCES_BY_MODULE: Record<string, OfficialSourceLink[]> = {
  'etapa-1-logica-pseudocodigo': [
    { label: 'Python Official Docs — Tutorial', url: 'https://docs.python.org/3/tutorial/' },
    { label: 'MDN Web Docs — JavaScript Guide', url: 'https://developer.mozilla.org/es/docs/Web/JavaScript/Guide' },
  ],
  'etapa-1-fundamentos-programacion': [
    { label: 'Python Official Docs — Control Flow & Functions', url: 'https://docs.python.org/3/tutorial/' },
    { label: 'MDN Web Docs — JavaScript', url: 'https://developer.mozilla.org/es/docs/Web/JavaScript' },
  ],
  'etapa-1-bases-datos-sql': [
    { label: 'PostgreSQL Official Documentation', url: 'https://www.postgresql.org/docs/' },
    { label: 'SQLite Official Documentation', url: 'https://www.sqlite.org/docs.html' },
  ],
  'etapa-2-lenguajes-poo': [
    { label: 'Python Official Docs — Classes', url: 'https://docs.python.org/3/tutorial/' },
    { label: 'MDN Web Docs — Clases en JavaScript', url: 'https://developer.mozilla.org/es/docs/Web/JavaScript' },
  ],
  'etapa-2-bases-datos-nosql': [
    { label: 'MongoDB Manual Oficial', url: 'https://www.mongodb.com/docs/' },
    { label: 'Redis Official Documentation', url: 'https://redis.io/docs/' },
  ],
  'etapa-2-dba': [
    { label: 'PostgreSQL Official Documentation', url: 'https://www.postgresql.org/docs/' },
  ],
  'etapa-2-git-terminal': [
    { label: 'Git Official Documentation & Pro Git Book', url: 'https://git-scm.com/doc' },
    { label: 'GNU Bash Manual', url: 'https://www.gnu.org/software/bash/manual/' },
  ],
  'etapa-3-estructuras-datos': [
    { label: 'Open Data Structures (Pat Morin)', url: 'https://opendatastructures.org/' },
    { label: 'MDN Web Docs — Estructuras de datos JS', url: 'https://developer.mozilla.org/es/docs/Web/JavaScript' },
  ],
  'etapa-3-analisis-diseno': [
    { label: 'Google Engineering Practices', url: 'https://google.github.io/eng-practices/' },
    { label: 'MDN Web Docs — Arquitectura Web', url: 'https://developer.mozilla.org/es/' },
  ],
  'etapa-3-frontend': [
    { label: 'MDN Web Docs — HTML, CSS y Accesibilidad', url: 'https://developer.mozilla.org/es/' },
    { label: 'React Official Documentation', url: 'https://react.dev/' },
  ],
  'etapa-3-backend-apis': [
    { label: 'MDN Web Docs — Protocolo HTTP', url: 'https://developer.mozilla.org/es/docs/Web/HTTP' },
    { label: 'OWASP API Security Project', url: 'https://owasp.org/www-project-api-security/' },
  ],
  'etapa-4-ciencia-datos': [
    { label: 'PostgreSQL Official Documentation', url: 'https://www.postgresql.org/docs/' },
    { label: 'Python Official Documentation', url: 'https://docs.python.org/3/' },
  ],
  'etapa-4-redes': [
    { label: 'MDN Web Docs — HTTP, TLS y CORS', url: 'https://developer.mozilla.org/es/docs/Web/HTTP' },
    { label: 'Computer Networks: A Systems Approach', url: 'https://book.systemsapproach.org/' },
  ],
  'etapa-4-sistemas-docker': [
    { label: 'Docker Official Documentation', url: 'https://docs.docker.com/' },
    { label: 'Operating Systems: Three Easy Pieces (OSTEP)', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/' },
  ],
  'etapa-4-cloud-seguridad': [
    { label: 'OWASP Top Ten', url: 'https://owasp.org/www-project-top-ten/' },
    { label: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/' },
  ],
  'etapa-5-qa-testing': [
    { label: 'MDN Web Docs — Testing y Depuración', url: 'https://developer.mozilla.org/es/' },
    { label: 'Google Testing Blog / Engineering Practices', url: 'https://google.github.io/eng-practices/' },
  ],
  'etapa-5-gestion-proyectos': [
    { label: 'The Scrum Guide (Oficial)', url: 'https://scrumguides.org/' },
  ],
  'etapa-5-bi': [
    { label: 'PostgreSQL Official Documentation', url: 'https://www.postgresql.org/docs/' },
  ],
  'etapa-5-comunicacion': [
    { label: 'Google Engineering Practices — Documentation', url: 'https://google.github.io/eng-practices/' },
  ],
  'etapa-5-gestion-innovacion': [
    { label: 'The Scrum Guide (Oficial)', url: 'https://scrumguides.org/' },
  ],
  'etapa-5-proyecto-final': [
    { label: 'OWASP Top Ten', url: 'https://owasp.org/www-project-top-ten/' },
    { label: 'Google SRE Book', url: 'https://sre.google/books/' },
  ],
  'etapa-6-comunicacion-feedback': [
    { label: 'Google Engineering Practices — Code Review', url: 'https://google.github.io/eng-practices/review/' },
  ],
  'etapa-6-relaciones-equipo': [
    { label: 'The Scrum Guide (Oficial)', url: 'https://scrumguides.org/' },
  ],
  'etapa-6-autogestion-bienestar': [
    { label: 'Organización Mundial de la Salud (OMS / WHO)', url: 'https://www.who.int/es' },
  ],
  'etapa-6-etica-empleabilidad': [
    { label: 'ACM Code of Ethics and Professional Conduct', url: 'https://www.acm.org/code-of-ethics' },
    { label: 'OWASP Top Ten', url: 'https://owasp.org/www-project-top-ten/' },
  ],
  'etapa-3-movil-multiplataforma': [
    { label: 'React Native Docs (Oficial)', url: 'https://reactnative.dev/docs/getting-started' },
    { label: 'Flutter Docs (Oficial)', url: 'https://docs.flutter.dev/' },
  ],
  'etapa-4-redes-empresariales': [
    { label: 'IETF RFC Editor (Estándares TCP/IP y Routing)', url: 'https://www.rfc-editor.org/' },
    { label: 'Cloudflare Learning Center — Networking', url: 'https://www.cloudflare.com/learning/network-layer/what-is-the-network-layer/' },
  ],
  'etapa-4-arquitectura-escala': [
    { label: 'Google SRE Book', url: 'https://sre.google/books/' },
    { label: 'Redis Documentation (Oficial)', url: 'https://redis.io/docs/latest/' },
  ],
  'etapa-4-devsecops': [
    { label: 'OWASP Top Ten', url: 'https://owasp.org/www-project-top-ten/' },
    { label: 'NIST Secure Software Development Framework (SSDF)', url: 'https://csrc.nist.gov/projects/ssdf' },
  ],
  'etapa-4-ia-aplicada': [
    { label: 'OWASP Top 10 for LLM Applications', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/' },
    { label: 'NIST AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework' },
  ],
  'etapa-5-administracion-finanzas': [
    { label: 'OpenStax — Principles of Finance (CC BY)', url: 'https://openstax.org/details/books/principles-finance' },
    { label: 'OpenStax — Entrepreneurship (CC BY)', url: 'https://openstax.org/details/books/entrepreneurship' },
  ],
  'etapa-6-freelance-liderazgo': [
    { label: 'Google Engineering Practices', url: 'https://google.github.io/eng-practices/' },
    { label: 'OpenStax — Principles of Management (CC BY)', url: 'https://openstax.org/details/books/principles-management' },
  ],
};

export function resolveOfficialSources(
  lesson: LessonUnit,
  module: CurriculumModule
): OfficialSourceLink[] {
  if (lesson.officialSources && lesson.officialSources.length > 0) {
    return lesson.officialSources.slice(0, 3);
  }
  const byMod = OFFICIAL_SOURCES_BY_MODULE[module.id];
  if (byMod && byMod.length > 0) {
    return byMod.slice(0, 3);
  }
  return [
    { label: 'MDN Web Docs', url: 'https://developer.mozilla.org/es/' },
    { label: 'Google Engineering Practices', url: 'https://google.github.io/eng-practices/' },
  ];
}
