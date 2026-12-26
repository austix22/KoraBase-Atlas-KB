import { LessonUnit } from '../types/atlas';

export interface ParsonsBlock {
  id: string;
  code: string;
  hint?: string;
}

export interface ParsonsProblemSpec {
  id: string;
  title: string;
  prompt: string;
  contextBadge: string;
  /** Correct top-to-bottom sequence of blocks */
  correctOrder: ParsonsBlock[];
  /** Explanation shown once the student gets the exact sequence right */
  explanation: string;
}

/**
 * Curated Parsons Problems (reordering logic/code/engineering steps) mapped by lessonId.
 * Builds algorithmic & operational thinking without syntax-typo frustration.
 */
export const PARSONS_PROBLEMS: Record<string, ParsonsProblemSpec> = {
  'm11-l1-algoritmo-eps': {
    id: 'parsons-m11-l1',
    title: 'Ordena el algoritmo Entrada → Proceso → Salida',
    prompt:
      'Coloca los 4 pasos en el orden lógico correcto para calcular el total de un pedido con 10% de propina.',
    contextBadge: 'Pensamiento lógico · 4 pasos',
    correctOrder: [
      { id: 'p1', code: '1. Leer precio y cantidad del pedido (Entrada)' },
      { id: 'p2', code: '2. Calcular subtotal = precio * cantidad' },
      { id: 'p3', code: '3. Calcular total = subtotal * 1.10 (Proceso)' },
      { id: 'p4', code: '4. Mostrar total en el ticket (Salida)' },
    ],
    explanation:
      'Todo algoritmo bien diseñado valida y lee sus entradas primero, transforma los datos en el proceso y emite la salida al final.',
  },
  'm11-l4-condicionales-si-sino': {
    id: 'parsons-m11-l4',
    title: 'Ordena la regla de envío con caso borde primero',
    prompt:
      'Ordena estas líneas de JavaScript para validar primero el caso borde (`monto <= 0`) y luego decidir si el envío es gratis.',
    contextBadge: 'Condicionales · Guard Clause',
    correctOrder: [
      { id: 'c1', code: 'function costoEnvio(monto, esVip) {' },
      { id: 'c2', code: '  if (monto <= 0) return 0;' },
      { id: 'c3', code: '  if (monto >= 50 || esVip) return 0;' },
      { id: 'c4', code: '  return 6;' },
      { id: 'c5', code: '}' },
    ],
    explanation:
      'Evaluar primero los casos borde (guard clauses) evita anidar múltiples `if/else` y hace el código mucho más legible.',
  },
  'm11-l7-ciclos-para-acumuladores': {
    id: 'parsons-m11-l7',
    title: 'Arma el acumulador de ventas sin reiniciar el total',
    prompt:
      'Ordena las líneas para sumar todas las ventas positivas de una lista. Cuidado con dónde inicializas `total = 0` y dónde haces `return`.',
    contextBadge: 'Ciclos · Acumulador',
    correctOrder: [
      { id: 'a1', code: 'let total = 0;' },
      { id: 'a2', code: 'for (const venta of ventas) {' },
      { id: 'a3', code: '  if (venta > 0) total += venta;' },
      { id: 'a4', code: '}' },
      { id: 'a5', code: 'return total;' },
    ],
    explanation:
      'El acumulador `total = 0` debe declararse ANTES del ciclo y devolverse DESPUÉS de cerrarlo; si lo declaras adentro se reinicia en cada vuelta.',
  },
  'm13-l4-select-from-where': {
    id: 'parsons-m13-l4',
    title: 'Orden real en el que SQL ejecuta una consulta',
    prompt:
      'Aunque escribes `SELECT` al principio, el motor de base de datos ejecuta las cláusulas en otro orden. Ordénalas según la ejecución real:',
    contextBadge: 'SQL · Orden interno del motor',
    correctOrder: [
      { id: 's1', code: 'FROM clientes (carga la tabla origen)' },
      { id: 's2', code: 'JOIN pedidos ON pedidos.cliente_id = clientes.id' },
      { id: 's3', code: 'WHERE pedidos.estado = "pagado" (filtra filas)' },
      { id: 's4', code: 'SELECT clientes.nombre, pedidos.total (proyecta columnas)' },
      { id: 's5', code: 'ORDER BY pedidos.total DESC (ordena el resultado final)' },
    ],
    explanation:
      'Por eso un alias creado en `SELECT` no se puede usar en `WHERE`: cuando `WHERE` corre, `SELECT` todavía no se ha ejecutado.',
  },
  'm24-l3-ramas-merge': {
    id: 'parsons-m24-l3',
    title: 'Flujo seguro de Git en equipo (sin romper main)',
    prompt:
      'Ordena los pasos profesionales para desarrollar una mejora en rama propia y fusionarla con seguridad.',
    contextBadge: 'Git · Flujo de ramas',
    correctOrder: [
      { id: 'g1', code: 'git switch main && git pull origin main' },
      { id: 'g2', code: 'git switch -c feat/filtro-pedidos' },
      { id: 'g3', code: 'git add . && git commit -m "feat: filtro por estado"' },
      { id: 'g4', code: 'git push -u origin feat/filtro-pedidos' },
      { id: 'g5', code: 'Abrir Pull Request, pasar tests en CI y hacer Merge' },
    ],
    explanation:
      'Actualizar `main` antes de crear tu rama reduce conflictos, y pasar por Pull Request + CI evita subir bugs directos a producción.',
  },
  'm51-l1-casos-prueba': {
    id: 'parsons-m51-l1',
    title: 'Protocolo real ante un incidente P1 en producción',
    prompt:
      'Un despliegue nuevo disparó errores 504 en el checkout. Ordena la secuencia correcta de respuesta On-Call:',
    contextBadge: 'Producción · Protocolo On-Call',
    correctOrder: [
      { id: 'o1', code: '1. Revisar métricas (error rate, latencia) y logs recientes' },
      { id: 'o2', code: '2. Correlacionar el inicio del fallo con el último deploy' },
      { id: 'o3', code: '3. Mitigar impacto primero (Rollback seguro o Feature Flag)' },
      { id: 'o4', code: '4. Confirmar recuperación del SLO y avisar a negocio' },
      { id: 'o5', code: '5. Hacer postmortem sin culpas + test de regresión' },
    ],
    explanation:
      'En producción la prioridad #1 es restaurar el servicio al cliente de forma reversible; la investigación profunda y el parche definitivo vienen después.',
  },
  'm61-l1-pedir-ayuda-ingeniero': {
    id: 'parsons-m61-l1',
    title: 'Estructura un mensaje técnico que te resuelven en 5 minutos',
    prompt:
      'Ordena los 4 bloques de una consulta profesional en Slack/Teams para evitar 10 mensajes de ida y vuelta.',
    contextBadge: 'Comunicación · Equipo real',
    correctOrder: [
      { id: 'h1', code: '1. Objetivo concreto: qué endpoint o función buscas lograr' },
      { id: 'h2', code: '2. Error textual exacto (en bloque de código, nunca foto borrosa)' },
      { id: 'h3', code: '3. Qué 2 hipótesis o pruebas ya descartaste' },
      { id: 'h4', code: '4. Fragmento mínimo reproducible (10 líneas) y pregunta puntual' },
    ],
    explanation:
      'Dar contexto, error exacto y pruebas previas en un solo mensaje respeta el tiempo de tus compañeros y acelera el diagnóstico.',
  },
};

export function getParsonsProblemForLesson(lessonOrId: string | LessonUnit): ParsonsProblemSpec | null {
  const id = typeof lessonOrId === 'string' ? lessonOrId : lessonOrId.id;
  if (PARSONS_PROBLEMS[id]) {
    return PARSONS_PROBLEMS[id];
  }
  if (typeof lessonOrId === 'string') {
    return null;
  }

  // Smart universal generator so ALL 134 lessons have an active Parsons thinking exercise
  const lesson = lessonOrId;
  const templateChecklist = lesson.content.realCode.practicalTemplate?.usageChecklist;
  if (templateChecklist && templateChecklist.length >= 3) {
    return {
      id: `auto-parsons-${lesson.id}`,
      title: `Ordena la aplicación práctica: ${lesson.title}`,
      prompt: 'Coloca estos pasos de aplicación real en el orden más efectivo para trabajar en equipo:',
      contextBadge: 'Práctica profesional · Orden lógico',
      correctOrder: [
        { id: 'c0', code: `Contexto inicial: ${lesson.shortSummary.slice(0, 95)}` },
        ...templateChecklist.slice(0, 3).map((item, idx) => ({
          id: `c${idx + 1}`,
          code: item,
        })),
      ],
      explanation: lesson.content.analogy.takeaway,
    };
  }

  const jsLines = lesson.content.realCode.snippets.javascript
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('//'));
  const pyLines = lesson.content.realCode.snippets.python
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));
  const sourceLines = jsLines.length >= 3 ? jsLines : pyLines;

  if (sourceLines.length >= 3) {
    const picked = sourceLines.slice(0, 5);
    return {
      id: `auto-parsons-${lesson.id}`,
      title: `Reconstruye el orden lógico: ${lesson.title}`,
      prompt: 'Ordena estas instrucciones reales de arriba hacia abajo para que el flujo funcione sin errores:',
      contextBadge: 'Lógica paso a paso',
      correctOrder: picked.map((code, idx) => ({
        id: `s${idx + 1}`,
        code,
      })),
      explanation: lesson.content.analogy.takeaway,
    };
  }

  const pseudoLines = lesson.content.realCode.pseudocodeLines
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .slice(0, 5);
  if (pseudoLines.length >= 3) {
    return {
      id: `auto-parsons-${lesson.id}`,
      title: `Ordena el flujo lógico: ${lesson.title}`,
      prompt: 'Coloca cada instrucción del algoritmo en el orden exacto de ejecución:',
      contextBadge: 'Algoritmo · Pseudocódigo',
      correctOrder: pseudoLines.map((code, idx) => ({
        id: `p${idx + 1}`,
        code,
      })),
      explanation: lesson.content.analogy.takeaway,
    };
  }

  return null;
}
