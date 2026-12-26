/**
 * Sandboxed JavaScript Execution Engine (100% offline, browser Web Worker).
 * Executes student code with strict timeout protection against infinite loops,
 * captures console output, translates common runtime errors into clear Spanish,
 * and runs real automated test cases (including edge cases).
 */

export interface JsTestCaseSpec {
  id: string;
  label: string;
  isEdgeCase?: boolean;
  /** Expression evaluated after user code, e.g. `calcularTotal(4, 3)` */
  callExpr: string;
  /** Expected JSON-serializable return value */
  expected: unknown;
  /** Optional numeric tolerance for floating point comparisons */
  tolerance?: number;
}

export interface JsTestCaseResult {
  id: string;
  label: string;
  isEdgeCase?: boolean;
  passed: boolean;
  expectedDisplay: string;
  actualDisplay: string;
  error?: string;
}

export interface JsRunResult {
  ok: boolean;
  logs: string[];
  returnPreview?: string;
  errorTitle?: string;
  errorMessage?: string;
  errorHint?: string;
  durationMs: number;
  timedOut?: boolean;
  testResults?: JsTestCaseResult[];
}

function explainErrorInSpanish(name: string, message: string): {
  title: string;
  hint: string;
} {
  if (name === 'SyntaxError') {
    return {
      title: 'Error de sintaxis (SyntaxError)',
      hint: 'Revisa paréntesis (), llaves {}, comillas "" o puntos y comas faltantes en tu código.',
    };
  }
  if (name === 'ReferenceError') {
    return {
      title: 'Variable o función no definida (ReferenceError)',
      hint: 'Estás usando un nombre que no existe o tiene una mayúscula/minúscula distinta. Verifica cómo la declaraste.',
    };
  }
  if (name === 'TypeError') {
    return {
      title: 'Operación incompatible con el tipo de dato (TypeError)',
      hint: 'Intentaste llamar a algo que no es función o leer una propiedad de `null` o `undefined`. Valida casos borde primero.',
    };
  }
  if (name === 'RangeError') {
    return {
      title: 'Desbordamiento o rango inválido (RangeError)',
      hint: 'Posible recursión infinita o tamaño de arreglo inválido. Revisa tu condición de parada.',
    };
  }
  return {
    title: name || 'Error en tiempo de ejecución',
    hint: message || 'Revisa la lógica paso a paso con `console.log()` para inspeccionar tus variables.',
  };
}

const WORKER_BOOTSTRAP = `
self.onmessage = function(event) {
  const { code, tests } = event.data;
  const logs = [];
  const start = performance.now();

  const formatVal = (val) => {
    if (typeof val === 'string') return val;
    if (val === undefined) return 'undefined';
    if (val === null) return 'null';
    if (typeof val === 'number' && Number.isNaN(val)) return 'NaN';
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  };

  const sandboxConsole = {
    log: (...args) => logs.push(args.map(formatVal).join(' ')),
    info: (...args) => logs.push(args.map(formatVal).join(' ')),
    warn: (...args) => logs.push('[warn] ' + args.map(formatVal).join(' ')),
    error: (...args) => logs.push('[error] ' + args.map(formatVal).join(' ')),
  };

  const deepEqual = (a, b, tol) => {
    if (typeof a === 'number' && typeof b === 'number') {
      if (Number.isNaN(a) && Number.isNaN(b)) return true;
      if (typeof tol === 'number') return Math.abs(a - b) <= tol;
      return Math.abs(a - b) <= 1e-6;
    }
    if (a === b) return true;
    if (a && b && typeof a === 'object' && typeof b === 'object') {
      try {
        return JSON.stringify(a) === JSON.stringify(b);
      } catch {
        return false;
      }
    }
    return false;
  };

  try {
    if (!tests || tests.length === 0) {
      const fn = new Function('console', '"use strict";\\n' + code);
      const ret = fn(sandboxConsole);
      self.postMessage({
        ok: true,
        logs,
        returnPreview: ret !== undefined ? formatVal(ret) : undefined,
        durationMs: Math.round(performance.now() - start),
      });
      return;
    }

    const testResults = [];
    let allPassed = true;

    for (const tc of tests) {
      try {
        const harness = '"use strict";\\n' + code + '\\n; return (' + tc.callExpr + ');';
        const runner = new Function('console', harness);
        const actual = runner(sandboxConsole);
        const passed = deepEqual(actual, tc.expected, tc.tolerance);
        if (!passed) allPassed = false;
        testResults.push({
          id: tc.id,
          label: tc.label,
          isEdgeCase: Boolean(tc.isEdgeCase),
          passed,
          expectedDisplay: formatVal(tc.expected),
          actualDisplay: formatVal(actual),
        });
      } catch (tcErr) {
        allPassed = false;
        testResults.push({
          id: tc.id,
          label: tc.label,
          isEdgeCase: Boolean(tc.isEdgeCase),
          passed: false,
          expectedDisplay: formatVal(tc.expected),
          actualDisplay: 'Error',
          error: (tcErr && tcErr.name ? tcErr.name + ': ' : '') + (tcErr && tcErr.message ? tcErr.message : String(tcErr)),
        });
      }
    }

    self.postMessage({
      ok: allPassed,
      logs: logs.slice(0, 40),
      testResults,
      durationMs: Math.round(performance.now() - start),
    });
  } catch (err) {
    self.postMessage({
      ok: false,
      logs: logs.slice(0, 40),
      errorName: err && err.name ? err.name : 'Error',
      errorMessage: err && err.message ? err.message : String(err),
      durationMs: Math.round(performance.now() - start),
    });
  }
};
`;

export function runJsInSandbox(
  code: string,
  tests?: JsTestCaseSpec[],
  timeoutMs = 1500
): Promise<JsRunResult> {
  return new Promise((resolve) => {
    if (typeof Worker === 'undefined' || typeof Blob === 'undefined') {
      resolve({
        ok: false,
        logs: [],
        errorTitle: 'Sandbox no disponible',
        errorMessage: 'Este navegador no soporta Web Workers para ejecución aislada.',
        durationMs: 0,
      });
      return;
    }

    const blob = new Blob([WORKER_BOOTSTRAP], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    let settled = false;
    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        ok: false,
        logs: [],
        timedOut: true,
        errorTitle: 'Tiempo límite agotado (1.5 s)',
        errorMessage: 'La ejecución se detuvo automáticamente para proteger tu navegador.',
        errorHint: 'Revisa si tienes un bucle `while` o `for` cuya condición nunca llega a ser falsa.',
        durationMs: timeoutMs,
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      const data = event.data as {
        ok: boolean;
        logs: string[];
        returnPreview?: string;
        errorName?: string;
        errorMessage?: string;
        durationMs: number;
        testResults?: JsTestCaseResult[];
      };

      if (!data.ok && data.errorName) {
        const explained = explainErrorInSpanish(data.errorName, data.errorMessage || '');
        resolve({
          ok: false,
          logs: data.logs || [],
          errorTitle: explained.title,
          errorMessage: data.errorMessage,
          errorHint: explained.hint,
          durationMs: data.durationMs || 0,
        });
        return;
      }

      resolve({
        ok: data.ok,
        logs: data.logs || [],
        returnPreview: data.returnPreview,
        durationMs: data.durationMs || 0,
        testResults: data.testResults,
      });
    };

    worker.onerror = (errEvent) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      const explained = explainErrorInSpanish('SyntaxError', errEvent.message || '');
      resolve({
        ok: false,
        logs: [],
        errorTitle: explained.title,
        errorMessage: errEvent.message || 'Error de compilación en tu código JavaScript.',
        errorHint: explained.hint,
        durationMs: 0,
      });
    };

    worker.postMessage({ code, tests: tests ?? [] });
  });
}
