import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Plus,
  RefreshCw,
  ServerCrash,
  Trash2,
} from '../../lib/icons';
import { LAB_BY_ID, LabCommonProps } from './labTypes';

interface TaskItem {
  id: number;
  titulo: string;
  hecha: boolean;
}

interface HttpExchange {
  id: number;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  requestBody: string;
  status: number;
  statusText: string;
  latencyMs: number;
  responseBody: string;
  spanishNote: string;
}

const INITIAL_TASKS: TaskItem[] = [
  { id: 1, titulo: 'Diseñar endpoints REST', hecha: true },
  { id: 2, titulo: 'Validar JSON en el backend', hecha: false },
];

export const ApiConnectedLab: React.FC<LabCommonProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
}) => {
  const labMeta = LAB_BY_ID.http;
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [jsonDraft, setJsonDraft] = useState<string>(
    '{\n  "titulo": "Conectar PostgreSQL"\n}'
  );
  const [simulate500, setSimulate500] = useState<boolean>(false);
  const [frontendAlert, setFrontendAlert] = useState<{
    tone: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [phase, setPhase] = useState<'idle' | 'request' | 'response'>('idle');
  const [exchange, setExchange] = useState<HttpExchange | null>(null);
  const [mobileCol, setMobileCol] = useState<'frontend' | 'canal' | 'backend'>('frontend');

  const triggerExchange = (
    method: HttpExchange['method'],
    path: string,
    requestBody: string,
    handler: () => {
      status: number;
      statusText: string;
      responseBody: string;
      spanishNote: string;
      alert: { tone: 'ok' | 'err'; text: string };
    }
  ) => {
    onMarkTried('http');
    playSound('step');
    setPhase('request');

    const latencyMs = Math.floor(42 + Math.random() * 55);

    setTimeout(() => {
      let result: ReturnType<typeof handler>;
      if (simulate500) {
        result = {
          status: 500,
          statusText: 'Internal Server Error',
          responseBody: JSON.stringify(
            { error: 'Base de datos desconectada temporalmente' },
            null,
            2
          ),
          spanishNote:
            '500 significa que la culpa es del servidor. El frontend atrapa el fallo y muestra un aviso amigable sin romperse.',
          alert: {
            tone: 'err',
            text: 'El servidor respondió 500. Intenta de nuevo en unos segundos.',
          },
        };
      } else {
        result = handler();
      }

      setExchange({
        id: Date.now(),
        method,
        path,
        requestBody,
        status: result.status,
        statusText: result.statusText,
        latencyMs,
        responseBody: result.responseBody,
        spanishNote: result.spanishNote,
      });
      setFrontendAlert(result.alert);
      setPhase('response');
      playSound(result.status >= 400 ? 'error' : 'success');
    }, 480);
  };

  const handleGetTasks = () => {
    triggerExchange('GET', '/api/tareas', '(sin cuerpo)', () => ({
      status: 200,
      statusText: 'OK',
      responseBody: JSON.stringify(tasks, null, 2),
      spanishNote: '200 OK: El servidor devolvió la lista actual de tareas en formato JSON.',
      alert: { tone: 'ok', text: `Cargadas ${tasks.length} tareas desde el servidor.` },
    }));
  };

  const handleCreateTask = () => {
    triggerExchange('POST', '/api/tareas', jsonDraft, () => {
      try {
        const parsed = JSON.parse(jsonDraft) as { titulo?: unknown };
        if (typeof parsed.titulo !== 'string' || parsed.titulo.trim().length < 2) {
          return {
            status: 400,
            statusText: 'Bad Request',
            responseBody: JSON.stringify(
              { error: 'El campo "titulo" debe ser un texto de al menos 2 letras.' },
              null,
              2
            ),
            spanishNote:
              '400 Bad Request: El JSON es válido, pero falta el campo obligatorio "titulo".',
            alert: { tone: 'err', text: '400: Revisa el campo "titulo" en el JSON.' },
          };
        }
        const nextId = Math.max(0, ...tasks.map((t) => t.id)) + 1;
        const created: TaskItem = {
          id: nextId,
          titulo: parsed.titulo.trim(),
          hecha: false,
        };
        setTasks((prev) => [...prev, created]);
        return {
          status: 201,
          statusText: 'Created',
          responseBody: JSON.stringify(created, null, 2),
          spanishNote: '201 Created: El backend validó el JSON, creó el recurso y devolvió su ID nuevo.',
          alert: { tone: 'ok', text: `Tarea #${nextId} creada con éxito.` },
        };
      } catch {
        return {
          status: 400,
          statusText: 'Bad Request',
          responseBody: JSON.stringify(
            {
              error: 'JSON mal formado (revisa comillas dobles, comas y llaves).',
            },
            null,
            2
          ),
          spanishNote:
            '400 Bad Request: El servidor no pudo leer el cuerpo porque el JSON tiene un error de sintaxis (ej. falta una coma o comilla).',
          alert: { tone: 'err', text: '400: El JSON enviado está roto. Revisa la sintaxis.' },
        };
      }
    });
  };

  const handleToggleTask = (task: TaskItem) => {
    const body = JSON.stringify({ hecha: !task.hecha }, null, 2);
    triggerExchange('PUT', `/api/tareas/${task.id}`, body, () => {
      const updated = { ...task, hecha: !task.hecha };
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
      return {
        status: 200,
        statusText: 'OK',
        responseBody: JSON.stringify(updated, null, 2),
        spanishNote: `200 OK: PUT actualizó el estado de la tarea #${task.id} en el servidor.`,
        alert: { tone: 'ok', text: `Tarea #${task.id} actualizada.` },
      };
    });
  };

  const handleDeleteTask = (task: TaskItem) => {
    triggerExchange('DELETE', `/api/tareas/${task.id}`, '(sin cuerpo)', () => {
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      return {
        status: 200,
        statusText: 'OK',
        responseBody: JSON.stringify({ eliminada: true, id: task.id }, null, 2),
        spanishNote: `200 OK: DELETE borró la tarea #${task.id} y confirmó el cambio al frontend.`,
        alert: { tone: 'ok', text: `Tarea #${task.id} eliminada.` },
      };
    });
  };

  const statusColor = !exchange
    ? 'text-[#64748B]'
    : exchange.status >= 500
      ? 'text-[#B55C76] dark:text-[#FFB8CC]'
      : exchange.status >= 400
        ? 'text-[#A67546] dark:text-[#FDE0A6]'
        : 'text-[#498A73] dark:text-[#9EE6CA]';

  return (
    <div className="atlas-card rounded-3xl p-5 sm:p-7 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
            {labMeta.title}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#4A4370] dark:text-[#C5CEEA]">
            Interactúa con la app de tareas y sigue el paquete HTTP viajando de izquierda a derecha hasta el backend JSON.
          </p>
        </div>

        {/* Toggle 500 Server Crash */}
        <button
          type="button"
          role="switch"
          aria-checked={simulate500}
          onClick={() => {
            playSound('toggle');
            onMarkTried('http');
            setSimulate500((v) => !v);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-bold transition-all self-start lg:self-auto whitespace-nowrap ${
            simulate500
              ? 'border-[#E489A4] bg-[#FFF3F6] dark:bg-[#3A1624] text-[#B55C76] dark:text-[#FFB8CC]'
              : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4]'
          }`}
        >
          <ServerCrash className="w-4 h-4" />
          Simular caída del servidor (500): {simulate500 ? 'ACTIVA' : 'OFF'}
        </button>
      </div>

      {/* Mobile column tabs */}
      <div className="flex lg:hidden items-center gap-1 p-1 rounded-2xl bg-[#F6F2FF] dark:bg-[#18132C] border border-[#D6E4F5] dark:border-[#233252]">
        {[
          { id: 'frontend' as const, label: '1. App Frontend' },
          { id: 'canal' as const, label: '2. Canal HTTP' },
          { id: 'backend' as const, label: '3. Backend JSON' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              playSound('click');
              setMobileCol(t.id);
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-colors ${
              mobileCol === t.id
                ? 'atlas-pastel-active'
                : 'text-[#4A4370] dark:text-[#C5CEEA]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 3-Column Connected Architecture */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Column 1: Simulated Frontend App */}
        <div
          className={`lg:col-span-4 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#18132C] p-4 flex flex-col justify-between gap-4 ${
            mobileCol !== 'frontend' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                1. APP FRONTEND (NAVEGADOR)
              </span>
              <button
                type="button"
                onClick={handleGetTasks}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#16213B] text-xs font-bold text-[#332D57] dark:text-[#D5DDF4] hover:border-[#A78BFA]"
              >
                <RefreshCw className="w-3 h-3" />
                GET
              </button>
            </div>

            <AnimatePresence mode="wait">
              {frontendAlert && (
                <motion.div
                  key={frontendAlert.text}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`rounded-xl px-3 py-2 text-xs font-bold flex items-start gap-2 ${
                    frontendAlert.tone === 'err'
                      ? 'bg-[#FFF3F6] dark:bg-[#3A1624] text-[#B55C76] dark:text-[#FFB8CC] border border-[#FECDD3] dark:border-[#6B273B]'
                      : 'bg-[#F1FBF6] dark:bg-[#0F3528] text-[#498A73] dark:text-[#9EE6CA] border border-[#A7F3D0] dark:border-[#235443]'
                  }`}
                >
                  {frontendAlert.tone === 'err' ? (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  )}
                  <span>{frontendAlert.text}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-2">
              {tasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#16213B] px-3 py-2.5 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleTask(task)}
                    className="flex items-center gap-2 text-left min-w-0 flex-1"
                    title="Enviar PUT para cambiar estado"
                  >
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center text-xs font-bold shrink-0 ${
                        task.hecha
                          ? 'bg-[#6CB59B] border-[#6CB59B] text-white'
                          : 'border-[#CBD5E1] dark:border-[#475569]'
                      }`}
                    >
                      {task.hecha ? '✓' : ''}
                    </span>
                    <span
                      className={`text-sm font-semibold truncate ${
                        task.hecha
                          ? 'line-through text-[#64748B]'
                          : 'text-[#181432] dark:text-[#F8FAFC]'
                      }`}
                    >
                      {task.titulo}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task)}
                    aria-label={`Eliminar ${task.titulo}`}
                    title="Enviar DELETE"
                    className="p-1.5 rounded-lg text-[#64748B] hover:text-[#B55C76] dark:hover:text-[#FFB8CC] hover:bg-[#FFF3F6] dark:hover:bg-[#3A1624]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
              {tasks.length === 0 && (
                <div className="rounded-xl border border-dashed border-[#D4C2FC] dark:border-[#263659] p-4 text-center text-xs text-[#64748B]">
                  Sin tareas. Crea una con POST.
                </div>
              )}
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleCreateTask}
            className="atlas-pastel-cta w-full py-2.5 px-4 rounded-xl text-sm font-extrabold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Crear tarea (POST /api/tareas)
          </motion.button>
        </div>

        {/* Column 2: Animated HTTP Channel */}
        <div
          className={`lg:col-span-4 rounded-2xl border border-[#DDD2FA] dark:border-[#39426C] bg-gradient-to-b from-[#F6FAFF] to-[#E0F2FE] dark:from-[#151D3B] dark:to-[#10243E] p-4 flex flex-col justify-between gap-4 ${
            mobileCol !== 'canal' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="space-y-4">
            <div className="text-xs font-mono font-extrabold text-[#7C6CF6] dark:text-[#A78BFA]">
              2. CANAL HTTP EN VIVO
            </div>

            {/* Animated Request Wire */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-[#181432] dark:text-[#F8FAFC]">
                <span className="inline-flex items-center gap-1">
                  Request <ArrowRight className="w-3.5 h-3.5 text-[#0EA5E9]" />
                </span>
                <span>{exchange ? `${exchange.method} ${exchange.path}` : 'Esperando acción'}</span>
              </div>
              <div className="relative h-3 rounded-full bg-white dark:bg-[#0B1120] border border-[#DDD2FA] dark:border-[#233252] overflow-hidden">
                {phase === 'request' && (
                  <motion.div
                    key={`req-${exchange?.id ?? 'go'}`}
                    initial={{ x: '-30%' }}
                    animate={{ x: '260%' }}
                    transition={{ duration: 0.48, ease: 'easeInOut' }}
                    className="h-full w-1/3 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#C084FC]"
                  />
                )}
                {phase === 'response' && (
                  <div className="h-full w-full bg-[#0EA5E9]/30" />
                )}
              </div>
            </div>

            {/* Animated Response Wire */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono font-bold">
                <span className="inline-flex items-center gap-1 text-[#181432] dark:text-[#F8FAFC]">
                  <ArrowLeft className="w-3.5 h-3.5 text-[#C084FC]" /> Response
                </span>
                <span className={statusColor}>
                  {exchange
                    ? `${exchange.status} ${exchange.statusText} · ${exchange.latencyMs}ms`
                    : '—'}
                </span>
              </div>
              <div className="relative h-3 rounded-full bg-white dark:bg-[#0B1120] border border-[#DDD2FA] dark:border-[#233252] overflow-hidden">
                {phase === 'response' && (
                  <motion.div
                    key={`res-${exchange?.id}`}
                    initial={{ x: '260%' }}
                    animate={{ x: '-30%' }}
                    transition={{ duration: 0.45, ease: 'easeInOut' }}
                    className={`h-full w-1/3 rounded-full ${
                      exchange && exchange.status >= 400
                        ? 'bg-[#E489A4]'
                        : 'bg-[#6CB59B]'
                    }`}
                  />
                )}
              </div>
            </div>

            {/* Plain-Spanish Explanation of Status */}
            <div className="rounded-xl bg-white/85 dark:bg-[#0B1120] border border-[#D6E4F5] dark:border-[#233252] p-3.5 space-y-2">
              <div className="text-xs font-mono font-bold text-[#7C6CF6] dark:text-[#A78BFA]">
                Qué pasó en la red
              </div>
              <p className="text-sm leading-relaxed text-[#241E45] dark:text-[#E2E8F0]">
                {exchange
                  ? exchange.spanishNote
                  : 'Pulsa cualquier botón de la app (GET, Crear, Marcar o Borrar) para observar la petición y respuesta.'}
              </p>
            </div>
          </div>

          {exchange && (
            <div className="rounded-xl bg-[#0B1120] border border-[#3B3062] p-3 font-mono text-xs text-[#38BDF8] overflow-x-auto max-h-[120px]">
              <div className="text-xs text-[#94A3B8] mb-1">Respuesta JSON recibida:</div>
              <pre>{exchange.responseBody}</pre>
            </div>
          )}
        </div>

        {/* Column 3: Editable JSON Payload / Backend Inspector */}
        <div
          className={`lg:col-span-4 rounded-2xl border border-[#3B3062] bg-[#0B1120] p-4 flex flex-col justify-between gap-3 ${
            mobileCol !== 'backend' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-extrabold text-[#A78BFA]">
                3. CUERPO JSON (POST)
              </span>
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  onMarkTried('http');
                  setJsonDraft('{ titulo: "Faltan comillas" ');
                }}
                className="px-2.5 py-1 rounded-lg bg-[#3A1624] border border-[#6B273B] font-mono text-xs font-bold text-[#FFB8CC] hover:brightness-110"
              >
                Romper JSON (400)
              </button>
            </div>

            <p className="text-xs leading-relaxed text-[#A9B6DB]">
              Edita este JSON antes de pulsar <strong>Crear tarea</strong>. Si rompes la sintaxis, verás un error 400 real explicado en español.
            </p>

            <textarea
              value={jsonDraft}
              onChange={(e) => {
                onMarkTried('http');
                setJsonDraft(e.target.value);
              }}
              spellCheck={false}
              rows={7}
              aria-label="Cuerpo JSON de la petición POST"
              className="w-full p-3 rounded-xl bg-[#1B1530] border border-[#24325B] font-mono text-[13px] leading-6 text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8]"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              playSound('click');
              setJsonDraft('{\n  "titulo": "Desplegar API con Docker"\n}');
            }}
            className="w-full py-2 rounded-xl border border-[#3B3062] bg-[#16213B] text-xs font-mono font-bold text-[#38BDF8] hover:border-[#38BDF8]"
          >
            Restaurar JSON válido
          </button>
        </div>
      </div>

      <div className="pt-2 border-t border-[#D6E4F5] dark:border-[#233252] flex items-center justify-end">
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
  );
};
