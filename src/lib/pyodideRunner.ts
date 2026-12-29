/**
 * On-demand real Python execution in the browser via Pyodide (WebAssembly).
 * Zero impact on initial page load: Pyodide is loaded ONLY when the student
 * clicks "Ejecutar Python real" for the first time, then cached in memory.
 */

export interface PythonTestCaseSpec {
  id: string;
  label: string;
  isEdgeCase?: boolean;
  /** Python expression evaluated after user code, e.g. `calcular_total_pedido(4, 3)` */
  callExpr: string;
  /** Expected JSON-serializable return value */
  expected: unknown;
  /** Optional numeric tolerance for floating point comparisons */
  tolerance?: number;
}

export interface PythonTestCaseResult {
  id: string;
  label: string;
  isEdgeCase?: boolean;
  passed: boolean;
  expectedDisplay: string;
  actualDisplay: string;
  error?: string;
}

export interface PythonRunResult {
  ok: boolean;
  stdout: string[];
  stderr: string[];
  errorTitle?: string;
  errorMessage?: string;
  errorHint?: string;
  durationMs: number;
  testResults?: PythonTestCaseResult[];
}

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    get: (name: string) => unknown;
    set: (name: string, val: unknown) => void;
  };
}

declare global {
  interface Window {
    loadPyodide?: (opts?: { indexURL?: string }) => Promise<PyodideInstance>;
  }
}

const PYODIDE_BASE = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
let pyodidePromise: Promise<PyodideInstance> | null = null;

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (window.loadPyodide) {
        resolve();
      } else {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('No se pudo cargar Pyodide')), { once: true });
      }
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error('No se pudo descargar el motor Python WASM (requiere conexión la 1.ª vez).'));
    document.head.appendChild(script);
  });
}

async function getPyodide(): Promise<PyodideInstance> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      await loadScriptOnce(`${PYODIDE_BASE}pyodide.js`);
      if (!window.loadPyodide) {
        throw new Error('El cargador de Pyodide no está disponible en este navegador.');
      }
      return window.loadPyodide({ indexURL: PYODIDE_BASE });
    })().catch((err) => {
      pyodidePromise = null;
      throw err;
    });
  }
  return pyodidePromise;
}

function explainPythonError(raw: string): { title: string; hint: string } {
  if (raw.includes('SyntaxError')) {
    return {
      title: 'Error de sintaxis en Python (SyntaxError)',
      hint: 'Revisa los dos puntos `:` al final de `if`/`for`/`def`, paréntesis o comillas sin cerrar.',
    };
  }
  if (raw.includes('IndentationError')) {
    return {
      title: 'Error de sangría (IndentationError)',
      hint: 'Python usa espacios (4 espacios por nivel) para agrupar bloques. Alinea bien tus líneas.',
    };
  }
  if (raw.includes('NameError')) {
    return {
      title: 'Variable o función no definida (NameError)',
      hint: 'Estás usando un nombre que aún no ha sido creado o tiene una letra diferente.',
    };
  }
  if (raw.includes('TypeError')) {
    return {
      title: 'Tipos incompatibles (TypeError)',
      hint: 'Por ejemplo, sumar texto (`str`) con número (`int`). Convierte explícitamente con `int()` o `str()`.',
    };
  }
  if (raw.includes('ZeroDivisionError')) {
    return {
      title: 'División por cero (ZeroDivisionError)',
      hint: 'Valida siempre `if divisor == 0:` antes de dividir.',
    };
  }
  if (raw.includes('IndexError')) {
    return {
      title: 'Índice fuera de rango (IndexError)',
      hint: 'Intentaste acceder a una posición que no existe en la lista (recuerda que empiezan en 0).',
    };
  }
  return {
    title: 'Error de ejecución en Python',
    hint: 'Lee la última línea del traceback para ver el motivo exacto del fallo.',
  };
}

export function isPyodideLoaded(): boolean {
  return pyodidePromise !== null;
}

export async function runPythonInBrowser(code: string): Promise<PythonRunResult> {
  const start = performance.now();
  try {
    const pyodide = await getPyodide();
    pyodide.globals.set('__korabase_user_code', code);

    const harness = `
import io, contextlib, traceback, json

__kb_out = io.StringIO()
__kb_err = io.StringIO()
__kb_ok = True
__kb_tb = ""

with contextlib.redirect_stdout(__kb_out), contextlib.redirect_stderr(__kb_err):
    try:
        exec(compile(__korabase_user_code, "<korabase.py>", "exec"), {})
    except Exception:
        __kb_ok = False
        __kb_tb = traceback.format_exc()

json.dumps({
    "ok": __kb_ok,
    "stdout": __kb_out.getvalue(),
    "stderr": __kb_err.getvalue(),
    "tb": __kb_tb,
})
`;

    const rawJson = String(await pyodide.runPythonAsync(harness));
    const parsed = JSON.parse(rawJson) as {
      ok: boolean;
      stdout: string;
      stderr: string;
      tb: string;
    };

    const stdoutLines = parsed.stdout
      ? parsed.stdout.replace(/\r\n/g, '\n').split('\n').filter((_, i, a) => !(i === a.length - 1 && a[i] === ''))
      : [];
    const stderrLines = parsed.stderr
      ? parsed.stderr.replace(/\r\n/g, '\n').split('\n').filter(Boolean)
      : [];

    if (!parsed.ok) {
      const explained = explainPythonError(parsed.tb);
      const lastLine = parsed.tb.trim().split('\n').slice(-1)[0] || parsed.tb;
      return {
        ok: false,
        stdout: stdoutLines,
        stderr: stderrLines,
        errorTitle: explained.title,
        errorMessage: lastLine,
        errorHint: explained.hint,
        durationMs: Math.round(performance.now() - start),
      };
    }

    return {
      ok: true,
      stdout: stdoutLines,
      stderr: stderrLines,
      durationMs: Math.round(performance.now() - start),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      stdout: [],
      stderr: [],
      errorTitle: 'Motor Python WASM no disponible',
      errorMessage: msg,
      errorHint: 'La primera carga de Python WASM necesita conexión a internet; después queda en caché.',
      durationMs: Math.round(performance.now() - start),
    };
  }
}

export async function runPythonWithTests(
  code: string,
  tests: PythonTestCaseSpec[]
): Promise<PythonRunResult> {
  const start = performance.now();
  try {
    const pyodide = await getPyodide();
    pyodide.globals.set('__korabase_user_code', code);
    pyodide.globals.set('__korabase_tests_json', JSON.stringify(tests));

    const harness = `
import io, contextlib, traceback, json, math

__kb_out = io.StringIO()
__kb_err = io.StringIO()
__kb_ns = {}
__kb_compile_ok = True
__kb_tb = ""

def __kb_fmt(val):
    if isinstance(val, str):
        return val
    try:
        return json.dumps(val, ensure_ascii=False)
    except Exception:
        return repr(val)

def __kb_eq(actual, expected, tol):
    if isinstance(expected, bool) or isinstance(actual, bool):
        return type(actual) is type(expected) and actual == expected
    if isinstance(expected, (int, float)) and isinstance(actual, (int, float)):
        if math.isnan(actual) and math.isnan(expected):
            return True
        eps = tol if tol is not None else 1e-6
        return abs(actual - expected) <= eps
    if isinstance(expected, list) and isinstance(actual, (list, tuple)):
        if len(actual) != len(expected):
            return False
        return all(__kb_eq(a, b, tol) for a, b in zip(actual, expected))
    if isinstance(expected, dict) and isinstance(actual, dict):
        if set(actual.keys()) != set(expected.keys()):
            return False
        return all(__kb_eq(actual[k], expected[k], tol) for k in expected)
    return actual == expected

with contextlib.redirect_stdout(__kb_out), contextlib.redirect_stderr(__kb_err):
    try:
        exec(compile(__korabase_user_code, "<korabase.py>", "exec"), __kb_ns)
    except Exception:
        __kb_compile_ok = False
        __kb_tb = traceback.format_exc()

__kb_results = []
__kb_all_passed = False

if __kb_compile_ok:
    __kb_tests = json.loads(__korabase_tests_json)
    __kb_all_passed = True
    for tc in __kb_tests:
        with contextlib.redirect_stdout(__kb_out), contextlib.redirect_stderr(__kb_err):
            try:
                actual = eval(tc["callExpr"], __kb_ns)
                tol = tc.get("tolerance", None)
                passed = __kb_eq(actual, tc["expected"], tol)
                if not passed:
                    __kb_all_passed = False
                __kb_results.append({
                    "id": tc["id"],
                    "label": tc["label"],
                    "isEdgeCase": bool(tc.get("isEdgeCase", False)),
                    "passed": bool(passed),
                    "expectedDisplay": __kb_fmt(tc["expected"]),
                    "actualDisplay": __kb_fmt(actual),
                })
            except Exception as ex:
                __kb_all_passed = False
                __kb_results.append({
                    "id": tc["id"],
                    "label": tc["label"],
                    "isEdgeCase": bool(tc.get("isEdgeCase", False)),
                    "passed": False,
                    "expectedDisplay": __kb_fmt(tc["expected"]),
                    "actualDisplay": "Error",
                    "error": f"{type(ex).__name__}: {ex}",
                })

json.dumps({
    "compileOk": __kb_compile_ok,
    "allPassed": __kb_all_passed,
    "stdout": __kb_out.getvalue(),
    "stderr": __kb_err.getvalue(),
    "tb": __kb_tb,
    "testResults": __kb_results,
}, ensure_ascii=False)
`;

    const rawJson = String(await pyodide.runPythonAsync(harness));
    const parsed = JSON.parse(rawJson) as {
      compileOk: boolean;
      allPassed: boolean;
      stdout: string;
      stderr: string;
      tb: string;
      testResults: PythonTestCaseResult[];
    };

    const stdoutLines = parsed.stdout
      ? parsed.stdout.replace(/\r\n/g, '\n').split('\n').filter((_, i, a) => !(i === a.length - 1 && a[i] === ''))
      : [];
    const stderrLines = parsed.stderr
      ? parsed.stderr.replace(/\r\n/g, '\n').split('\n').filter(Boolean)
      : [];

    if (!parsed.compileOk) {
      const explained = explainPythonError(parsed.tb);
      const lastLine = parsed.tb.trim().split('\n').slice(-1)[0] || parsed.tb;
      return {
        ok: false,
        stdout: stdoutLines,
        stderr: stderrLines,
        errorTitle: explained.title,
        errorMessage: lastLine,
        errorHint: explained.hint,
        durationMs: Math.round(performance.now() - start),
      };
    }

    return {
      ok: parsed.allPassed,
      stdout: stdoutLines,
      stderr: stderrLines,
      testResults: parsed.testResults,
      durationMs: Math.round(performance.now() - start),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      stdout: [],
      stderr: [],
      errorTitle: 'Motor Python WASM no disponible',
      errorMessage: msg,
      errorHint: 'La primera carga de Python WASM necesita conexión a internet; después queda en caché.',
      durationMs: Math.round(performance.now() - start),
    };
  }
}
