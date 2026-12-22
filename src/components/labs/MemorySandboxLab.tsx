import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowUpRight,
  BookOpen,
  Cpu,
  Play,
  RotateCcw,
  SkipForward,
  Terminal,
} from '../../lib/icons';
import { LAB_BY_ID, LabCommonProps } from './labTypes';

interface RamEntry {
  name: string;
  address: string;
  value: string | number | boolean;
  type: 'número' | 'texto' | 'booleano';
  changed?: boolean;
  copiedFrom?: string;
}

interface ExecStep {
  lineNumber: number;
  code: string;
  ram: RamEntry[];
  output: string[];
  note: string;
  transfer?: { from: string; to: string; value: string };
}

interface ExecResult {
  steps: ExecStep[];
  error: {
    lineNumber: number;
    title: string;
    detail: string;
    tip: string;
  } | null;
}

interface CodePreset {
  id: string;
  label: string;
  code: string;
}

const PRESETS: CodePreset[] = [
  {
    id: 'swap',
    label: 'Intercambio (a ↔ b)',
    code: `a = 10
b = 25
temporal = a
a = b
b = temporal
mostrar("a ahora vale " + a)
mostrar("b ahora vale " + b)`,
  },
  {
    id: 'descuento',
    label: 'Envío y descuento',
    code: `precio = 80
es_vip = verdadero
descuento = 15
si (precio >= 50)
  total = precio - descuento
sino
  total = precio
mostrar("Total a pagar: $" + total)`,
  },
  {
    id: 'bucle',
    label: 'Bucle acumulador',
    code: `suma = 0
contador = 1
mientras (contador <= 4)
  suma = suma + contador
  contador = contador + 1
mostrar("Suma final: " + suma)`,
  },
  {
    id: 'error',
    label: 'Error común (demo)',
    code: `precio = 50
descuento = 10
total = precio - descuentoo
mostrar(total)`,
  },
];

type Val = string | number | boolean;

function detectType(v: Val): 'número' | 'texto' | 'booleano' {
  if (typeof v === 'number') return 'número';
  if (typeof v === 'boolean') return 'booleano';
  return 'texto';
}

function formatVal(v: Val): string {
  if (typeof v === 'string') return `"${v}"`;
  if (typeof v === 'boolean') return v ? 'verdadero' : 'falso';
  return String(v);
}

/**
 * Safe deterministic expression evaluator (ZERO eval / new Function).
 * Supports literals, variables, +, -, *, /, %, comparisons, and simple parentheses.
 */
function evalSafeExpression(
  rawExpr: string,
  env: Record<string, Val>,
  lineNumber: number
): { value: Val; sourceVar?: string } {
  const expr = rawExpr.trim().replace(/;$/, '').trim();
  if (!expr) {
    throw {
      lineNumber,
      title: 'SyntaxError · Expresión vacía',
      detail: 'Falta un valor a la derecha del signo igual (=) o dentro del paréntesis.',
      tip: 'Escribe un número (ej. 10), texto entre comillas ("hola") o el nombre de una variable.',
    };
  }

  // Unwrap balanced outer parentheses
  if (expr.startsWith('(') && expr.endsWith(')')) {
    let depth = 0;
    let wrapsAll = true;
    for (let i = 0; i < expr.length - 1; i++) {
      if (expr[i] === '(') depth++;
      if (expr[i] === ')') depth--;
      if (depth === 0) {
        wrapsAll = false;
        break;
      }
    }
    if (wrapsAll) {
      return evalSafeExpression(expr.slice(1, -1), env, lineNumber);
    }
  }

  // Boolean literals
  if (expr === 'true' || expr === 'verdadero' || expr === 'Verdadero') return { value: true };
  if (expr === 'false' || expr === 'falso' || expr === 'Falso') return { value: false };

  // Numeric literal
  if (/^-?\d+(\.\d+)?$/.test(expr)) {
    return { value: Number(expr) };
  }

  // String literal (single quoted block)
  if (
    (expr.startsWith('"') && expr.endsWith('"') && expr.slice(1, -1).indexOf('"') === -1) ||
    (expr.startsWith("'") && expr.endsWith("'") && expr.slice(1, -1).indexOf("'") === -1)
  ) {
    return { value: expr.slice(1, -1) };
  }

  // Unclosed quotes check
  const doubleCount = (expr.match(/"/g) || []).length;
  const singleCount = (expr.match(/'/g) || []).length;
  if (doubleCount % 2 !== 0 || singleCount % 2 !== 0) {
    throw {
      lineNumber,
      title: 'SyntaxError · Comillas sin cerrar',
      detail: 'Abriste un texto con comillas pero olvidaste cerrarlo en la misma línea.',
      tip: 'Asegúrate de que cada texto empiece y termine con comillas iguales, ej: "Hola".',
    };
  }

  // Comparison operators (outside quotes)
  const compOps = ['>=', '<=', '===', '==', '!=', '>', '<'] as const;
  for (const op of compOps) {
    const idx = findOperatorOutsideQuotes(expr, op);
    if (idx !== -1) {
      const left = evalSafeExpression(expr.slice(0, idx), env, lineNumber).value;
      const right = evalSafeExpression(expr.slice(idx + op.length), env, lineNumber).value;
      switch (op) {
        case '>=':
          return { value: Number(left) >= Number(right) };
        case '<=':
          return { value: Number(left) <= Number(right) };
        case '===':
        case '==':
          return { value: left === right };
        case '!=':
          return { value: left !== right };
        case '>':
          return { value: Number(left) > Number(right) };
        case '<':
          return { value: Number(left) < Number(right) };
      }
    }
  }

  // Additive operators (+, -) scanning right-to-left outside quotes
  const addIdx = findLastAdditiveOutsideQuotes(expr);
  if (addIdx !== -1) {
    const op = expr[addIdx];
    const left = evalSafeExpression(expr.slice(0, addIdx), env, lineNumber).value;
    const right = evalSafeExpression(expr.slice(addIdx + 1), env, lineNumber).value;
    if (op === '+') {
      if (typeof left === 'string' || typeof right === 'string') {
        return { value: `${left}${right}` };
      }
      return { value: Number(left) + Number(right) };
    }
    if (typeof left === 'string' || typeof right === 'string') {
      throw {
        lineNumber,
        title: 'TypeError · No puedes restar texto',
        detail: `Intentaste restar ${formatVal(left)} y ${formatVal(right)}.`,
        tip: 'Convierte los textos a número antes de hacer operaciones matemáticas.',
      };
    }
    return { value: Number(left) - Number(right) };
  }

  // Multiplicative operators (*, /, %)
  const mulIdx = findLastMultiplicativeOutsideQuotes(expr);
  if (mulIdx !== -1) {
    const op = expr[mulIdx];
    const left = evalSafeExpression(expr.slice(0, mulIdx), env, lineNumber).value;
    const right = evalSafeExpression(expr.slice(mulIdx + 1), env, lineNumber).value;
    if (op === '*') return { value: Number(left) * Number(right) };
    if (op === '/') {
      if (Number(right) === 0) {
        throw {
          lineNumber,
          title: 'ZeroDivisionError · División por cero',
          detail: 'La computadora no puede dividir un número entre 0.',
          tip: 'Verifica con un «si (divisor != 0)» antes de dividir.',
        };
      }
      return { value: Number((Number(left) / Number(right)).toFixed(2)) };
    }
    return { value: Number(left) % Number(right) };
  }

  // Variable lookup
  if (/^[a-zA-ZáéíóúñÁÉÍÓÚÑ_][a-zA-Z0-9áéíóúñÁÉÍÓÚÑ_]*$/.test(expr)) {
    if (Object.prototype.hasOwnProperty.call(env, expr)) {
      return { value: env[expr], sourceVar: expr };
    }
    const existing = Object.keys(env);
    const suggestion = existing.find(
      (k) =>
        k.toLowerCase().startsWith(expr.slice(0, 3).toLowerCase()) ||
        expr.toLowerCase().startsWith(k.slice(0, 3).toLowerCase())
    );
    throw {
      lineNumber,
      title: `ReferenceError · «${expr}» no existe en memoria`,
      detail: `Usaste la variable «${expr}», pero todavía no tiene ninguna caja asignada en RAM.`,
      tip: suggestion
        ? `¿Quisiste escribir «${suggestion}»? Revisa una letra de más o mayúsculas.`
        : `Declara primero «${expr} = valor» en una línea anterior.`,
    };
  }

  throw {
    lineNumber,
    title: 'SyntaxError · Instrucción no reconocida',
    detail: `No pude interpretar «${expr}» en esta línea.`,
    tip: 'Usa asignaciones simples (x = 10), si (condición), mientras (condición) o mostrar(x).',
  };
}

function findOperatorOutsideQuotes(expr: string, op: string): number {
  let inSingle = false;
  let inDouble = false;
  let depth = 0;
  for (let i = 0; i <= expr.length - op.length; i++) {
    const ch = expr[i];
    if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (!inSingle && !inDouble) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (depth === 0 && expr.slice(i, i + op.length) === op) {
        return i;
      }
    }
  }
  return -1;
}

function findLastAdditiveOutsideQuotes(expr: string): number {
  let inSingle = false;
  let inDouble = false;
  let depth = 0;
  let found = -1;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (!inSingle && !inDouble) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (depth === 0 && (ch === '+' || ch === '-') && i > 0) {
        found = i;
      }
    }
  }
  return found;
}

function findLastMultiplicativeOutsideQuotes(expr: string): number {
  let inSingle = false;
  let inDouble = false;
  let depth = 0;
  let found = -1;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (!inSingle && !inDouble) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (depth === 0 && (ch === '*' || ch === '/' || ch === '%')) {
        found = i;
      }
    }
  }
  return found;
}

function compileAndRun(source: string): ExecResult {
  const rawLines = source.split('\n');
  const env: Record<string, Val> = {};
  const addresses: Record<string, string> = {};
  let nextAddr = 0x1a0;
  const output: string[] = [];
  const steps: ExecStep[] = [];

  const snapshotRam = (changedName?: string, copiedFrom?: string): RamEntry[] =>
    Object.keys(env).map((name) => ({
      name,
      address: addresses[name],
      value: env[name],
      type: detectType(env[name]),
      changed: name === changedName,
      copiedFrom: name === changedName ? copiedFrom : undefined,
    }));

  const getIndent = (line: string) => line.length - line.trimStart().length;

  let i = 0;
  let safetyTicks = 0;

  try {
    while (i < rawLines.length) {
      safetyTicks += 1;
      if (safetyTicks > 80) {
        return {
          steps,
          error: {
            lineNumber: i + 1,
            title: 'Bucle infinito prevenido',
            detail: 'El bucle se repitió demasiadas veces sin llegar a una condición de salida.',
            tip: 'Asegúrate de actualizar el contador dentro del «mientras» (ej. contador = contador + 1).',
          },
        };
      }

      const raw = rawLines[i];
      const trimmed = raw.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed === '{' || trimmed === '}') {
        i += 1;
        continue;
      }

      const lineNumber = i + 1;

      // Print: mostrar(...) or console.log(...) or print(...)
      const printMatch = trimmed.match(/^(?:mostrar|console\.log|print)\s*\((.*)\)\s*;?$/i);
      if (printMatch) {
        const res = evalSafeExpression(printMatch[1], env, lineNumber);
        output.push(String(res.value));
        steps.push({
          lineNumber,
          code: trimmed,
          ram: snapshotRam(),
          output: [...output],
          note: `Imprime en consola: ${formatVal(res.value)}`,
        });
        i += 1;
        continue;
      }

      // Conditional: si (...) or if (...)
      const ifMatch = trimmed.match(/^(?:si|if)\s*\((.*)\)\s*:?\s*\{?$/i);
      if (ifMatch) {
        const cond = Boolean(evalSafeExpression(ifMatch[1], env, lineNumber).value);
        const baseIndent = getIndent(raw);
        steps.push({
          lineNumber,
          code: trimmed,
          ram: snapshotRam(),
          output: [...output],
          note: `Condición evaluada como ${cond ? 'VERDADERA (entra al bloque SÍ)' : 'FALSA (salta al SINO)'}`,
        });

        // Find end of if-block and optional else-block
        let j = i + 1;
        const ifBody: number[] = [];
        while (j < rawLines.length) {
          const t = rawLines[j].trim();
          if (!t) {
            j++;
            continue;
          }
          if (getIndent(rawLines[j]) > baseIndent) {
            ifBody.push(j);
            j++;
          } else {
            break;
          }
        }

        let elseLine = -1;
        const elseBody: number[] = [];
        if (j < rawLines.length && /^(?:sino|else)\s*:?\s*\{?$/i.test(rawLines[j].trim())) {
          elseLine = j;
          j++;
          while (j < rawLines.length) {
            const t = rawLines[j].trim();
            if (!t) {
              j++;
              continue;
            }
            if (getIndent(rawLines[j]) > baseIndent) {
              elseBody.push(j);
              j++;
            } else {
              break;
            }
          }
        }

        const branchLines = cond ? ifBody : elseBody;
        for (const bIdx of branchLines) {
          const bTrim = rawLines[bIdx].trim();
          const bNum = bIdx + 1;
          const bPrint = bTrim.match(/^(?:mostrar|console\.log|print)\s*\((.*)\)\s*;?$/i);
          if (bPrint) {
            const res = evalSafeExpression(bPrint[1], env, bNum);
            output.push(String(res.value));
            steps.push({
              lineNumber: bNum,
              code: bTrim,
              ram: snapshotRam(),
              output: [...output],
              note: `Imprime en consola: ${formatVal(res.value)}`,
            });
            continue;
          }
          const bAssign = bTrim.match(
            /^(?:let\s+|const\s+|var\s+)?([a-zA-ZáéíóúñÁÉÍÓÚÑ_][a-zA-Z0-9áéíóúñÁÉÍÓÚÑ_]*)\s*=\s*(.+)$/
          );
          if (bAssign) {
            const varName = bAssign[1];
            const res = evalSafeExpression(bAssign[2], env, bNum);
            if (!addresses[varName]) {
              addresses[varName] = '0x' + nextAddr.toString(16).toUpperCase();
              nextAddr += 4;
            }
            env[varName] = res.value;
            steps.push({
              lineNumber: bNum,
              code: bTrim,
              ram: snapshotRam(varName, res.sourceVar),
              output: [...output],
              note: `Guarda ${formatVal(res.value)} en «${varName}» (${addresses[varName]})`,
              transfer: res.sourceVar
                ? { from: res.sourceVar, to: varName, value: formatVal(res.value) }
                : undefined,
            });
          }
        }
        i = elseLine !== -1 ? j : j;
        continue;
      }

      // While loop: mientras (...) or while (...)
      const whileMatch = trimmed.match(/^(?:mientras|while)\s*\((.*)\)\s*:?\s*\{?$/i);
      if (whileMatch) {
        const baseIndent = getIndent(raw);
        let j = i + 1;
        const bodyLines: number[] = [];
        while (j < rawLines.length) {
          const t = rawLines[j].trim();
          if (!t) {
            j++;
            continue;
          }
          if (getIndent(rawLines[j]) > baseIndent) {
            bodyLines.push(j);
            j++;
          } else {
            break;
          }
        }

        let iter = 0;
        while (iter < 25) {
          const cond = Boolean(evalSafeExpression(whileMatch[1], env, lineNumber).value);
          steps.push({
            lineNumber,
            code: trimmed,
            ram: snapshotRam(),
            output: [...output],
            note: cond
              ? `Vuelta ${iter + 1}: condición verdadera, entra al bucle`
              : `Condición falsa: termina el bucle tras ${iter} vueltas`,
          });
          if (!cond) break;
          iter++;

          for (const bIdx of bodyLines) {
            const bTrim = rawLines[bIdx].trim();
            const bNum = bIdx + 1;
            const bPrint = bTrim.match(/^(?:mostrar|console\.log|print)\s*\((.*)\)\s*;?$/i);
            if (bPrint) {
              const res = evalSafeExpression(bPrint[1], env, bNum);
              output.push(String(res.value));
              steps.push({
                lineNumber: bNum,
                code: bTrim,
                ram: snapshotRam(),
                output: [...output],
                note: `Imprime en consola: ${formatVal(res.value)}`,
              });
              continue;
            }
            const bAssign = bTrim.match(
              /^(?:let\s+|const\s+|var\s+)?([a-zA-ZáéíóúñÁÉÍÓÚÑ_][a-zA-Z0-9áéíóúñÁÉÍÓÚÑ_]*)\s*=\s*(.+)$/
            );
            if (bAssign) {
              const varName = bAssign[1];
              const res = evalSafeExpression(bAssign[2], env, bNum);
              if (!addresses[varName]) {
                addresses[varName] = '0x' + nextAddr.toString(16).toUpperCase();
                nextAddr += 4;
              }
              env[varName] = res.value;
              steps.push({
                lineNumber: bNum,
                code: bTrim,
                ram: snapshotRam(varName, res.sourceVar),
                output: [...output],
                note: `Actualiza «${varName}» = ${formatVal(res.value)}`,
                transfer: res.sourceVar
                  ? { from: res.sourceVar, to: varName, value: formatVal(res.value) }
                  : undefined,
              });
            }
          }
        }
        if (iter >= 25) {
          return {
            steps,
            error: {
              lineNumber,
              title: 'Bucle detenido por seguridad (25 vueltas)',
              detail: 'La condición del «mientras» nunca se volvió falsa.',
              tip: 'Revisa que la variable del bucle cambie en cada repetición.',
            },
          };
        }
        i = j;
        continue;
      }

      // Variable assignment
      const assignMatch = trimmed.match(
        /^(?:let\s+|const\s+|var\s+)?([a-zA-ZáéíóúñÁÉÍÓÚÑ_][a-zA-Z0-9áéíóúñÁÉÍÓÚÑ_]*)\s*=\s*(.+)$/
      );
      if (assignMatch) {
        const varName = assignMatch[1];
        const res = evalSafeExpression(assignMatch[2], env, lineNumber);
        const isNew = !addresses[varName];
        if (isNew) {
          addresses[varName] = '0x' + nextAddr.toString(16).toUpperCase();
          nextAddr += 4;
        }
        env[varName] = res.value;
        steps.push({
          lineNumber,
          code: trimmed,
          ram: snapshotRam(varName, res.sourceVar),
          output: [...output],
          note: res.sourceVar
            ? `Copia el valor de «${res.sourceVar}» (${formatVal(res.value)}) dentro de «${varName}»`
            : isNew
              ? `Crea caja «${varName}» en ${addresses[varName]} con valor ${formatVal(res.value)}`
              : `Sobrescribe «${varName}» con ${formatVal(res.value)}`,
          transfer: res.sourceVar
            ? { from: res.sourceVar, to: varName, value: formatVal(res.value) }
            : undefined,
        });
        i += 1;
        continue;
      }

      throw {
        lineNumber,
        title: 'SyntaxError · Línea no comprendida',
        detail: `No entendí la instrucción «${trimmed}».`,
        tip: 'Escribe una asignación (ej. edad = 20), un condicional si (...), un bucle mientras (...) o mostrar(...).',
      };
    }

    return { steps, error: null };
  } catch (err) {
    const typed = err as { lineNumber?: number; title?: string; detail?: string; tip?: string };
    return {
      steps,
      error: {
        lineNumber: typed.lineNumber || i + 1,
        title: typed.title || 'Error de ejecución',
        detail: typed.detail || 'Ocurrió un problema interpretando esa línea.',
        tip: typed.tip || 'Revisa nombres de variables y comillas.',
      },
    };
  }
}

export const MemorySandboxLab: React.FC<LabCommonProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
}) => {
  const labMeta = LAB_BY_ID.memoria;
  const [presetId, setPresetId] = useState<string>('swap');
  const [code, setCode] = useState<string>(PRESETS[0].code);
  const [stepIndex, setStepIndex] = useState<number>(-1);

  const execution = useMemo(() => compileAndRun(code), [code]);
  const lines = useMemo(() => code.split('\n'), [code]);

  const currentStep: ExecStep | null =
    stepIndex >= 0 && stepIndex < execution.steps.length
      ? execution.steps[stepIndex]
      : null;

  const showError =
    execution.error !== null &&
    (stepIndex >= execution.steps.length || (execution.steps.length === 0 && stepIndex >= 0));

  const handleSelectPreset = (preset: CodePreset) => {
    playSound('click');
    onMarkTried('memoria');
    setPresetId(preset.id);
    setCode(preset.code);
    setStepIndex(-1);
  };

  const handleStep = () => {
    onMarkTried('memoria');
    const maxStep = execution.error ? execution.steps.length : execution.steps.length - 1;
    if (stepIndex >= maxStep) {
      playSound('click');
      setStepIndex(0);
      return;
    }
    const next = stepIndex + 1;
    setStepIndex(next);
    if (execution.error && next === execution.steps.length) {
      playSound('error');
    } else if (!execution.error && next === execution.steps.length - 1) {
      playSound('success');
    } else {
      playSound('step');
    }
  };

  const handleRunAll = () => {
    onMarkTried('memoria');
    if (execution.error) {
      setStepIndex(execution.steps.length);
      playSound('error');
    } else if (execution.steps.length > 0) {
      setStepIndex(execution.steps.length - 1);
      playSound('success');
    }
  };

  const handleReset = () => {
    playSound('click');
    setStepIndex(-1);
  };

  return (
    <div className="atlas-card rounded-3xl p-5 sm:p-7 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
            {labMeta.title}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#4A4370] dark:text-[#C5CEEA]">
            Edita el pseudocódigo o JS básico y observa cada variable en RAM con su dirección hexadecimal y tipo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleStep}
            className="atlas-pastel-cta inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-extrabold whitespace-nowrap"
          >
            <SkipForward className="w-4 h-4" />
            Ejecutar paso a paso
          </motion.button>
          <button
            type="button"
            onClick={handleRunAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#16213B] text-sm font-bold text-[#332D57] dark:text-[#D5DDF4] hover:border-[#A78BFA] whitespace-nowrap"
          >
            <Play className="w-4 h-4 text-[#55967F] dark:text-[#9EE6CA]" />
            Correr todo
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-sm font-bold text-[#4A4370] dark:text-[#C5CEEA] hover:border-[#A78BFA]"
          >
            <RotateCcw className="w-4 h-4" />
            Reiniciar
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handleSelectPreset(p)}
            className={`px-3.5 py-1.5 rounded-xl border text-sm font-bold transition-all whitespace-nowrap ${
              presetId === p.id
                ? 'atlas-pastel-active'
                : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4] hover:border-[#A78BFA]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Main Split: Code Editor + Line Highlighter (Left) | RAM Inspector + Console (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Code & Active Execution Line */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-2xl border border-[#3B3062] bg-[#0B1120] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#1E2949] flex items-center justify-between text-xs font-mono text-[#A9B6DB]">
              <span>Editor editable (pseudocódigo / JS)</span>
              <span>
                {currentStep
                  ? `Ejecutando línea ${currentStep.lineNumber}`
                  : showError && execution.error
                    ? `Error en línea ${execution.error.lineNumber}`
                    : `${lines.length} líneas`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#1E2949]">
              {/* Editable textarea */}
              <textarea
                value={code}
                onChange={(e) => {
                  onMarkTried('memoria');
                  setPresetId('custom');
                  setCode(e.target.value);
                  setStepIndex(-1);
                }}
                spellCheck={false}
                rows={Math.max(8, lines.length + 1)}
                aria-label="Código del algoritmo"
                className="w-full p-4 bg-[#0B1120] font-mono text-[13px] leading-6 text-[#F8FAFC] focus:outline-none resize-y"
              />

              {/* Live line-by-line execution trace view */}
              <div className="p-3 bg-[#1B1530] font-mono text-[13px] leading-6 overflow-x-auto">
                <div className="text-xs font-bold text-[#38BDF8] mb-1.5 px-2">
                  Traza en vivo
                </div>
                {lines.map((line, idx) => {
                  const num = idx + 1;
                  const isActiveLine = currentStep?.lineNumber === num;
                  const isErrorLine = showError && execution.error?.lineNumber === num;
                  return (
                    <div
                      key={idx}
                      className={`px-2 py-0.5 rounded-md flex items-center gap-2 whitespace-pre transition-colors ${
                        isErrorLine
                          ? 'bg-[#E489A4]/25 text-[#FFB8CC] font-bold'
                          : isActiveLine
                            ? 'bg-gradient-to-r from-[#C084FC]/30 to-[#0EA5E9]/25 text-white font-bold'
                            : 'text-[#8FA1C7]'
                      }`}
                    >
                      <span className="w-6 text-right text-xs opacity-70 select-none shrink-0">
                        {num}
                      </span>
                      <span>{line || ' '}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Step narrative banner */}
          <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#111A2E] px-4 py-3 text-sm font-medium text-[#241E45] dark:text-[#E2E8F0]">
            {currentStep
              ? currentStep.note
              : showError
                ? 'Ejecución detenida: revisa el traductor de errores a la derecha.'
                : 'Pulsa «Ejecutar paso a paso» para recorrer el algoritmo línea por línea.'}
          </div>
        </div>

        {/* Right: Animated RAM Inspector + Console + Spanish Error Translator */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-2xl border border-[#DDD2FA] dark:border-[#39426C] bg-[#FAF7FF] dark:bg-[#18132C] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#181432] dark:text-[#F8FAFC]">
                <Cpu className="w-4 h-4 text-[#7C6CF6] dark:text-[#A78BFA]" />
                <span>Inspector de Memoria RAM</span>
              </div>
              <span className="font-mono text-xs font-bold text-[#7C6CF6] dark:text-[#38BDF8] tabular-nums">
                {currentStep ? `${currentStep.ram.length} cajas activas` : '0 cajas activas'}
              </span>
            </div>

            {/* Animated Transfer / Swap indicator */}
            <AnimatePresence mode="wait">
              {currentStep?.transfer && (
                <motion.div
                  key={`${stepIndex}-${currentStep.transfer.to}`}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl bg-gradient-to-r from-[#EFE5FF] to-[#E3F5FF] dark:from-[#261E52] dark:to-[#30214A] border border-[#C4B5FD] dark:border-[#634C87] px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-mono font-bold text-[#181432] dark:text-[#F8FAFC]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[#7C6CF6] dark:text-[#38BDF8]" />
                    Copia en RAM: {currentStep.transfer.from} → {currentStep.transfer.to}
                  </span>
                  <span className="text-[#0284C7] dark:text-[#38BDF8]">
                    {currentStep.transfer.value}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* RAM Boxes */}
            {currentStep && currentStep.ram.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentStep.ram.map((slot) => (
                  <motion.div
                    key={slot.name}
                    layout
                    initial={{ scale: 0.94, opacity: 0 }}
                    animate={{
                      scale: slot.changed ? [1, 1.03, 1] : 1,
                      opacity: 1,
                    }}
                    transition={{ duration: 0.25 }}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      slot.changed
                        ? 'border-[#0EA5E9] bg-[#E0F2FE] dark:bg-[#10243E] shadow-xs'
                        : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#16213B]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-xs font-bold">
                      <span className="text-[#7C6CF6] dark:text-[#A78BFA]">
                        {slot.address}
                      </span>
                      <span className="text-[#4A4370] dark:text-[#A9B6DB]">
                        {slot.type}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-[#181432] dark:text-[#F8FAFC] truncate">
                        {slot.name}
                      </span>
                      <motion.span
                        key={String(slot.value)}
                        initial={{ scale: 0.85 }}
                        animate={{ scale: 1 }}
                        className="font-mono text-base font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums"
                      >
                        {formatVal(slot.value)}
                      </motion.span>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#D4C2FC] dark:border-[#263659] p-5 text-center text-sm text-[#5E5785] dark:text-[#98A4C7]">
                La RAM está vacía. Avanza un paso para ver cómo se reservan direcciones (`0x1A0`, `0x1A4`...).
              </div>
            )}
          </div>

          {/* Output Console */}
          <div className="rounded-2xl border border-[#3B3062] bg-[#0B1120] p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#38BDF8]">
              <Terminal className="w-3.5 h-3.5" />
              <span>Consola de salida</span>
            </div>
            <div className="font-mono text-xs leading-6 text-[#E2E8F0] min-h-[46px]">
              {currentStep && currentStep.output.length > 0 ? (
                currentStep.output.map((out, idx) => (
                  <div key={idx} className="text-[#9EE6CA]">
                    › {out}
                  </div>
                ))
              ) : (
                <div className="text-[#64748B]">Sin salidas todavía...</div>
              )}
            </div>
          </div>

          {/* Spanish Error Translator */}
          <AnimatePresence>
            {showError && execution.error && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl border border-[#FECDD3] dark:border-[#6B273B] bg-[#FFF4F7] dark:bg-[#2A131E] p-4 space-y-2"
              >
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#B55C76] dark:text-[#FFB8CC]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    Línea {execution.error.lineNumber} · {execution.error.title}
                  </span>
                </div>
                <p className="text-sm text-[#181432] dark:text-[#F8FAFC]">
                  {execution.error.detail}
                </p>
                <p className="text-xs font-semibold text-[#498A73] dark:text-[#9EE6CA]">
                  Cómo arreglarlo: {execution.error.tip}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                playSound('step');
                onOpenModule(labMeta.moduleId);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#7C6CF6] dark:text-[#38BDF8] hover:underline"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Ver explicación ({labMeta.moduleLabel})
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
