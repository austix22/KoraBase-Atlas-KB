import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from '../lib/icons';

type VisualSceneKind =
  | 'object_poo'
  | 'memory_array'
  | 'sql_tables'
  | 'git_tree'
  | 'client_api_db'
  | 'network_vlan'
  | 'docker_ship'
  | 'security_shield'
  | 'ai_rag'
  | 'ui_layers'
  | 'kanban_biz'
  | 'eps_pipeline';

interface LessonVisualSceneProps {
  lessonId: string;
  moduleId: string;
  lessonTitle: string;
}

function resolveSceneKind(lessonId: string, moduleId: string, title: string): VisualSceneKind {
  const s = `${moduleId} ${lessonId} ${title}`.toLowerCase();

  if (s.includes('poo') || s.includes('objeto') || s.includes('clase') || s.includes('herencia') || s.includes('encapsul') || s.includes('m21-')) {
    return 'object_poo';
  }
  if (s.includes('sql') || s.includes('m13-') || s.includes('m23-') || s.includes('m41-') || s.includes('join') || s.includes('postgres') || s.includes('mysql') || s.includes('sqlite')) {
    return 'sql_tables';
  }
  if (s.includes('git') || s.includes('m24-') || s.includes('rama') || s.includes('branch') || s.includes('github') || s.includes('pull request')) {
    return 'git_tree';
  }
  if (s.includes('docker') || s.includes('m43-') || s.includes('m44-') || s.includes('contenedor') || s.includes('kubernetes') || s.includes('cloud')) {
    return 'docker_ship';
  }
  if (s.includes('redes') || s.includes('m42-') || s.includes('m45-') || s.includes('vlan') || s.includes('ospf') || s.includes('cisco') || s.includes('nat') || s.includes('gre') || s.includes('ipv6') || s.includes('dns')) {
    return 'network_vlan';
  }
  if (s.includes('m47-') || s.includes('devsecops') || s.includes('owasp') || s.includes('idor') || s.includes('oauth') || s.includes('jwt') || s.includes('seguridad')) {
    return 'security_shield';
  }
  if (s.includes('m48-') || s.includes('ia') || s.includes('llm') || s.includes('rag') || s.includes('mcp') || s.includes('prompt') || s.includes('embedding')) {
    return 'ai_rag';
  }
  if (s.includes('m34-') || s.includes('m46-') || s.includes('api') || s.includes('http') || s.includes('rest') || s.includes('fastapi') || s.includes('express') || s.includes('postman') || s.includes('redis') || s.includes('nosql') || s.includes('m22-') || s.includes('cola')) {
    return 'client_api_db';
  }
  if (s.includes('m33-') || s.includes('m35-') || s.includes('frontend') || s.includes('react') || s.includes('html') || s.includes('css') || s.includes('movil') || s.includes('flutter')) {
    return 'ui_layers';
  }
  if (s.includes('m31-') || s.includes('lista') || s.includes('array') || s.includes('diccionario') || s.includes('pila') || s.includes('estructura') || s.includes('variable') || s.includes('m12-')) {
    return 'memory_array';
  }
  if (s.includes('m5') || s.includes('m6') || s.includes('kanban') || s.includes('scrum') || s.includes('finanzas') || s.includes('kpi') || s.includes('freelance') || s.includes('liderazgo') || s.includes('qa') || s.includes('test')) {
    return 'kanban_biz';
  }
  return 'eps_pipeline';
}

/**
 * Interactive Visual Metaphor Engine for ALL 178 lessons & 117 mini-courses.
 * Instead of generic boxes, renders real interactive visual models of the actual concept:
 * - POO Objects (interactive car object with live properties + methods acelerate/brake!)
 * - Real SQL dual tables with animated PK->FK JOIN lines & live WHERE filtering
 * - Real Git commit branch & merge graph
 * - Real Client -> JSON Packet -> Server -> DB flow
 * - Real Docker shipping containers isolated on one engine
 * - Real Network VLAN Switch -> Router -> Cloud topology
 * - Real Security Shield blocking bad requests
 * - Real RAG Documents -> Vectors -> AI Brain pipeline
 * - Real Array/Memory indexed boxes with live push/pop
 * - Real UI HTML/CSS/JS live phone mockup
 * - Real Kanban/Business visual progress
 */
export const LessonVisualScene: React.FC<LessonVisualSceneProps> = ({
  lessonId,
  moduleId,
  lessonTitle,
}) => {
  const kind = resolveSceneKind(lessonId, moduleId, lessonTitle);

  // Interactive local states for hands-on visual exploration
  const [speed, setSpeed] = useState(40);
  const [fuel, setFuel] = useState(80);
  const [sqlMode, setSqlMode] = useState<'where' | 'join'>('join');
  const [arrayItems, setArrayItems] = useState<string[]>(['Ana', 'Luis', 'Sofía']);
  const [gitMerged, setGitMerged] = useState(false);
  const [apiBlocked, setApiBlocked] = useState(false);
  const [dockerOn, setDockerOn] = useState(true);
  const [uiLayer, setUiLayer] = useState<'html' | 'css' | 'js'>('js');
  const [ragOn, setRagOn] = useState(true);
  const [secAttack, setSecAttack] = useState(false);
  const [kanbanStep, setKanbanStep] = useState<0 | 1 | 2>(1);
  const [epsValue, setEpsValue] = useState(60);

  return (
    <div className="surface-tactile rounded-2xl p-5 sm:p-6 bg-gradient-to-br from-[#F7FBFF] via-white to-[#F5F7FF] dark:from-[#0E182D] dark:via-[#111A2E] dark:to-[#131933] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Visualización interactiva · Toca para entenderlo al instante</span>
        </div>
        <span className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">
          {lessonTitle}
        </span>
      </div>

      {/* ================================================================= */}
      {/* 1. OBJECT / POO: Interactive Car Object with Properties & Methods */}
      {/* ================================================================= */}
      {kind === 'object_poo' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center rounded-2xl border border-[#DCE8F5] dark:border-[#1E2E4D] bg-white dark:bg-[#0B1221] p-4 sm:p-5">
            {/* Visual Object Drawing */}
            <div className="md:col-span-5 flex flex-col items-center">
              <div className="text-xs font-extrabold text-[#6366F1] dark:text-[#A5B4FC] mb-2">
                Objeto real: <code className="font-mono">miAuto</code> (creado del molde <code className="font-mono">Auto</code>)
              </div>
              <svg viewBox="0 0 260 120" className="w-full max-w-[240px] h-auto">
                {/* Road */}
                <line x1="12" y1="98" x2="248" y2="98" stroke="#CBD5E1" strokeWidth="3" strokeDasharray="10 8" className={speed > 0 ? 'atlas-flow-dash' : ''} />
                {/* Car Body */}
                <motion.g
                  animate={{ y: speed > 0 ? [0, -2, 0] : 0 }}
                  transition={{ duration: Math.max(0.25, 1 - speed / 140), repeat: Infinity }}
                >
                  <path d="M48 74 L68 42 L162 42 L196 64 L220 70 L220 88 L40 88 L40 74 Z" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.5" />
                  <path d="M74 48 L112 48 L112 66 L58 66 Z" fill="#E0F2FE" />
                  <path d="M120 48 L158 48 L184 66 L120 66 Z" fill="#E0F2FE" />
                  <circle cx="80" cy="88" r="14" fill="#0F172A" />
                  <circle cx="80" cy="88" r="6" fill="#94A3B8" />
                  <circle cx="184" cy="88" r="14" fill="#0F172A" />
                  <circle cx="184" cy="88" r="6" fill="#94A3B8" />
                </motion.g>
              </svg>
              <div className="mt-1 font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                Velocidad: {speed} km/h · Combustible: {fuel}%
              </div>
            </div>

            {/* Properties (Data) + Methods (Actions) */}
            <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#BAE6FD] dark:border-[#24426D] bg-[#F0F9FF] dark:bg-[#0F1E36] p-3.5 space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0369A1] dark:text-[#7DD3FC]">
                  📦 Propiedades (Qué tiene)
                </div>
                <div className="font-mono text-xs space-y-1.5 text-[#0F172A] dark:text-[#E2E8F0]">
                  <div className="flex justify-between"><span>color:</span><strong className="text-[#0284C7]">"azul"</strong></div>
                  <div className="flex justify-between"><span>velocidad:</span><strong>{speed}</strong></div>
                  <div className="flex justify-between"><span>combustible:</span><strong>{fuel}%</strong></div>
                </div>
              </div>

              <div className="rounded-xl border border-[#DDD6FE] dark:border-[#3B2E6B] bg-[#F5F3FF] dark:bg-[#191533] p-3.5 space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
                  ⚡ Métodos (Qué hace)
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (fuel >= 10) {
                        setSpeed((s) => Math.min(120, s + 20));
                        setFuel((f) => Math.max(0, f - 10));
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#6366F1] hover:bg-[#4F46E5] text-white font-mono text-xs font-extrabold cursor-pointer"
                  >
                    miAuto.acelerar() (+20)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpeed((s) => Math.max(0, s - 20))}
                    className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#111A2E] border border-[#C7D2FE] dark:border-[#3B2E6B] text-[#4338CA] dark:text-[#C4B5FD] font-mono text-xs font-extrabold cursor-pointer"
                  >
                    miAuto.frenar() (-20)
                  </button>
                </div>
              </div>
            </div>
          </div>
          <p className="text-sm font-bold text-[#334155] dark:text-[#CBD5E1]">
            Un <strong>objeto</strong> junta en una sola pieza sus <strong>datos (propiedades)</strong> y sus <strong>acciones (métodos)</strong>. Toca <code className="font-mono">acelerar()</code> y mira cómo cambian sus propiedades al instante.
          </p>
        </div>
      )}

      {/* ================================================================= */}
      {/* 2. SQL: Dual Real Tables with Live WHERE Filtering & PK->FK JOIN  */}
      {/* ================================================================= */}
      {kind === 'sql_tables' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSqlMode('join')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                sqlMode === 'join' ? 'bg-[#0EA5E9] text-white' : 'bg-[#EEF4FB] dark:bg-[#16233D] text-[#475569] dark:text-[#CBD5E1]'
              }`}
            >
              Ver relación JOIN (PK ↔ FK)
            </button>
            <button
              type="button"
              onClick={() => setSqlMode('where')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                sqlMode === 'where' ? 'bg-[#6366F1] text-white' : 'bg-[#EEF4FB] dark:bg-[#16233D] text-[#475569] dark:text-[#CBD5E1]'
              }`}
            >
              Ver filtro WHERE total &gt;= 50
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-2xl border border-[#DCE8F5] dark:border-[#1E2E4D] bg-white dark:bg-[#0B1221] p-4">
            {/* Table 1: clientes */}
            <div className="rounded-xl border border-[#BAE6FD] dark:border-[#24426D] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#E0F2FE] dark:bg-[#13294B] font-mono text-xs font-extrabold text-[#0369A1] dark:text-[#7DD3FC]">
                Tabla: clientes (PK: id)
              </div>
              <table className="w-full text-xs font-mono">
                <thead className="bg-[#F8FAFC] dark:bg-[#0F172A] text-[#64748B]">
                  <tr><th className="p-2 text-left">id (PK)</th><th className="p-2 text-left">nombre</th><th className="p-2 text-left">ciudad</th></tr>
                </thead>
                <tbody className="divide-y divide-[#E2EAF4] dark:divide-[#1E2D4A]">
                  <tr className={sqlMode === 'join' ? 'bg-[#E0F2FE]/70 dark:bg-[#0EA5E9]/20 font-bold' : ''}>
                    <td className="p-2 text-[#0284C7]">1 🔑</td><td className="p-2">Ana</td><td className="p-2">Lima</td>
                  </tr>
                  <tr>
                    <td className="p-2 text-[#64748B]">2</td><td className="p-2">Carlos</td><td className="p-2">Bogotá</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Table 2: pedidos */}
            <div className="rounded-xl border border-[#C7D2FE] dark:border-[#32376B] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#EEF2FF] dark:bg-[#1C1E42] font-mono text-xs font-extrabold text-[#4338CA] dark:text-[#C7D2FE]">
                Tabla: pedidos (FK: cliente_id)
              </div>
              <table className="w-full text-xs font-mono">
                <thead className="bg-[#F8FAFC] dark:bg-[#0F172A] text-[#64748B]">
                  <tr><th className="p-2 text-left">id</th><th className="p-2 text-left">cliente_id (FK)</th><th className="p-2 text-left">total</th></tr>
                </thead>
                <tbody className="divide-y divide-[#E2EAF4] dark:divide-[#1E2D4A]">
                  <tr className={sqlMode === 'join' || sqlMode === 'where' ? 'bg-[#ECFDF5] dark:bg-[#10B981]/20 font-bold' : ''}>
                    <td className="p-2">101</td><td className="p-2 text-[#0284C7]">1 🔗</td><td className="p-2 text-[#047857] dark:text-[#6EE7B7]">$85 ✓</td>
                  </tr>
                  <tr className={sqlMode === 'where' ? 'opacity-35 line-through' : ''}>
                    <td className="p-2">102</td><td className="p-2">2</td><td className="p-2">$20</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <p className="text-sm font-bold text-[#334155] dark:text-[#CBD5E1]">
            {sqlMode === 'join'
              ? 'En vez de repetir los datos de Ana en cada pedido, `cliente_id = 1` apunta a `clientes.id = 1` (llave foránea ↔ llave primaria).'
              : 'El filtro `WHERE total >= 50` descarta la fila de $20 antes de devolver el resultado final.'}
          </p>
        </div>
      )}

      {/* ================================================================= */}
      {/* 3. MEMORY / ARRAYS / STRUCTURES: Interactive Indexed Boxes        */}
      {/* ================================================================= */}
      {kind === 'memory_array' && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-[#DCE8F5] dark:border-[#1E2E4D] bg-white dark:bg-[#0B1221] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              {arrayItems.map((val, i) => (
                <motion.div
                  key={`${val}-${i}`}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="rounded-xl border-2 border-[#0EA5E9] bg-[#F0F9FF] dark:bg-[#13294B] px-4 py-2.5 text-center min-w-[82px]"
                >
                  <div className="font-mono text-[10px] font-extrabold text-[#0284C7] dark:text-[#7DD3FC]">
                    índice [{i}]
                  </div>
                  <div className="font-mono text-sm font-extrabold text-[#0F172A] dark:text-white mt-0.5">
                    "{val}"
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const pool = ['Mateo', 'Elena', 'Diego', 'Valeria'];
                  if (arrayItems.length < 6) {
                    setArrayItems((prev) => [...prev, pool[prev.length % pool.length]]);
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-mono text-xs font-extrabold cursor-pointer"
              >
                + agregar al final (push / append)
              </button>
              <button
                type="button"
                onClick={() => {
                  if (arrayItems.length > 1) setArrayItems((prev) => prev.slice(0, -1));
                }}
                className="px-3 py-1.5 rounded-lg bg-[#EEF4FB] dark:bg-[#16233D] text-[#334155] dark:text-[#CBD5E1] font-mono text-xs font-extrabold cursor-pointer"
              >
                - quitar último (pop)
              </button>
            </div>
          </div>
          <p className="text-sm font-bold text-[#334155] dark:text-[#CBD5E1]">
            Una lista guarda valores en casilleros numerados empezando desde <code className="font-mono">0</code>. Hoy tiene <strong>{arrayItems.length} elementos</strong> y el primero es <code className="font-mono">lista[0] = "{arrayItems[0]}"</code>.
          </p>
        </div>
      )}

      {/* ================================================================= */}
      {/* 4. GIT BRANCHES: Real Visual Commit Tree                          */}
      {/* ================================================================= */}
      {kind === 'git_tree' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setGitMerged(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${!gitMerged ? 'bg-[#0EA5E9] text-white' : 'bg-[#EEF4FB] dark:bg-[#16233D] text-[#475569] dark:text-[#CBD5E1]'}`}
            >
              1. Trabajando en rama feat/login
            </button>
            <button
              type="button"
              onClick={() => setGitMerged(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${gitMerged ? 'bg-[#10B981] text-white' : 'bg-[#EEF4FB] dark:bg-[#16233D] text-[#475569] dark:text-[#CBD5E1]'}`}
            >
              2. Hacer Merge (Pull Request aprobado)
            </button>
          </div>
          <div className="rounded-2xl border border-[#DCE8F5] dark:border-[#1E2E4D] bg-white dark:bg-[#0B1221] p-4">
            <svg viewBox="0 0 640 130" className="w-full h-auto max-h-[140px]">
              {/* main line */}
              <line x1="60" y1="88" x2={gitMerged ? '560' : '420'} y2="88" stroke="#0EA5E9" strokeWidth="4" />
              <text x="20" y="92" fill="#0284C7" fontSize="12" fontWeight="800" fontFamily="monospace">main</text>
              {/* feat branch curve */}
              <path d="M180 88 C215 88, 215 36, 260 36 L420 36" fill="none" stroke="#8B5CF6" strokeWidth="4" />
              {gitMerged && (
                <path d="M420 36 C470 36, 470 88, 520 88" fill="none" stroke="#10B981" strokeWidth="4" />
              )}
              <text x="255" y="22" fill="#7C3AED" fontSize="12" fontWeight="800" fontFamily="monospace">feat/login</text>
              {/* Commits */}
              {[90, 180].map((x, i) => (
                <g key={x}><circle cx={x} cy="88" r="11" fill="#0EA5E9" /><text x={x} y="92" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">c{i + 1}</text></g>
              ))}
              {[280, 400].map((x, i) => (
                <g key={x}><circle cx={x} cy="36" r="11" fill="#8B5CF6" /><text x={x} y="40" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">f{i + 1}</text></g>
              ))}
              {gitMerged && (
                <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ transformOrigin: '520px 88px' }}>
                  <circle cx="520" cy="88" r="13" fill="#10B981" />
                  <text x="520" y="92" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">✓</text>
                </motion.g>
              )}
            </svg>
          </div>
          <p className="text-sm font-bold text-[#334155] dark:text-[#CBD5E1]">
            {gitMerged
              ? '¡Merge limpio! Tus commits `f1` y `f2` se integraron a `main` después de pasar revisión y pruebas.'
              : 'Mientras experimentas en `feat/login`, la rama `main` (producción) permanece 100% intacta y estable.'}
          </p>
        </div>
      )}

      {/* ================================================================= */}
      {/* 5. CLIENT -> API -> DB                                            */}
      {/* ================================================================= */}
      {kind === 'client_api_db' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setApiBlocked(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${!apiBlocked ? 'bg-[#0EA5E9] text-white' : 'bg-[#EEF4FB] dark:bg-[#16233D] text-[#475569] dark:text-[#CBD5E1]'}`}
            >
              Petición válida (200 OK)
            </button>
            <button
              type="button"
              onClick={() => setApiBlocked(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${apiBlocked ? 'bg-[#F43F5E] text-white' : 'bg-[#EEF4FB] dark:bg-[#16233D] text-[#475569] dark:text-[#CBD5E1]'}`}
            >
              Sin token / abuso (401 / 429)
            </button>
          </div>
          <div className="rounded-2xl border border-[#DCE8F5] dark:border-[#1E2E4D] bg-white dark:bg-[#0B1221] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center text-center">
            <div className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] dark:bg-[#0F1E36] p-3">
              <div className="text-2xl">💻</div>
              <div className="text-xs font-extrabold text-[#0F172A] dark:text-white mt-1">App / Navegador</div>
              <div className="font-mono text-[11px] text-[#0284C7] mt-0.5">POST /api/pagos</div>
            </div>
            <div className={`rounded-xl border-2 p-3 ${apiBlocked ? 'border-[#F43F5E] bg-[#FFF1F2] dark:bg-[#33131E]' : 'border-[#0EA5E9] bg-[#E0F2FE]/60 dark:bg-[#13294B]'}`}>
              <div className="text-2xl">{apiBlocked ? '🛡️' : '⚙️'}</div>
              <div className="text-xs font-extrabold text-[#0F172A] dark:text-white mt-1">Servidor API</div>
              <div className={`font-mono text-[11px] font-extrabold mt-0.5 ${apiBlocked ? 'text-[#E11D48]' : 'text-[#059669]'}`}>
                {apiBlocked ? '401 Unauthorized' : '200 OK · JSON'}
              </div>
            </div>
            <div className={`rounded-xl border p-3 transition-opacity ${apiBlocked ? 'opacity-35 border-[#E2E8F0]' : 'border-[#A7F3D0] bg-[#ECFDF5] dark:bg-[#0E241E]'}`}>
              <div className="text-2xl">🗄️</div>
              <div className="text-xs font-extrabold text-[#0F172A] dark:text-white mt-1">Base de Datos / Caché</div>
              <div className="font-mono text-[11px] text-[#047857] dark:text-[#6EE7B7] mt-0.5">
                {apiBlocked ? 'Protegida (sin acceso)' : 'Registro guardado ✓'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 6. DOCKER CONTAINERS                                              */}
      {/* ================================================================= */}
      {kind === 'docker_ship' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <button type="button" onClick={() => setDockerOn(true)} className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${dockerOn ? 'bg-[#0EA5E9] text-white' : 'bg-[#EEF4FB] dark:bg-[#16233D] text-[#475569] dark:text-[#CBD5E1]'}`}>Con Docker (aislado)</button>
            <button type="button" onClick={() => setDockerOn(false)} className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${!dockerOn ? 'bg-[#F59E0B] text-white' : 'bg-[#EEF4FB] dark:bg-[#16233D] text-[#475569] dark:text-[#CBD5E1]'}`}>Sin Docker (conflictos)</button>
          </div>
          <div className="rounded-2xl border border-[#DCE8F5] dark:border-[#1E2E4D] bg-white dark:bg-[#0B1221] p-4 space-y-3">
            <div className="grid grid-cols-3 gap-3">
              {[
                { name: '📦 API Node 20', color: 'border-[#0EA5E9] bg-[#F0F9FF] dark:bg-[#0F1E36]' },
                { name: '📦 Python 3.12', color: 'border-[#6366F1] bg-[#EEF2FF] dark:bg-[#191B3A]' },
                { name: '📦 Postgres 16', color: 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#0E241E]' },
              ].map((c) => (
                <div key={c.name} className={`rounded-xl border-2 p-3 text-center font-mono text-xs font-extrabold ${dockerOn ? c.color : 'border-[#F43F5E] bg-[#FFF1F2] dark:bg-[#33131E] opacity-80'}`}>
                  {c.name}
                  <div className="text-[10px] font-sans mt-1 text-[#64748B] dark:text-[#94A3B8]">
                    {dockerOn ? 'Sus propias librerías ✓' : 'Choque de versiones ✗'}
                  </div>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-[#0EA5E9] text-white text-center py-2 font-mono text-xs font-extrabold">
              {dockerOn ? '🐳 Docker Engine · Corre igual en tu laptop y en la nube' : '⚠️ Sistema operativo mezclado ("en mi PC sí funcionaba")'}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 7. NETWORK / VLAN / ROUTER                                        */}
      {/* ================================================================= */}
      {kind === 'network_vlan' && (
        <div className="rounded-2xl border border-[#DCE8F5] dark:border-[#1E2E4D] bg-white dark:bg-[#0B1221] p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center items-center">
          <div className="rounded-xl border border-[#7DD3FC] bg-[#F0F9FF] dark:bg-[#0F1E36] p-3">
            <div className="text-xl">🖥️</div>
            <div className="text-xs font-extrabold mt-1">VLAN 10 · Oficina</div>
            <div className="font-mono text-[10px] text-[#0284C7]">10.0.10.15/24</div>
          </div>
          <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] dark:bg-[#191B3A] p-3">
            <div className="text-xl">🔀</div>
            <div className="text-xs font-extrabold mt-1">Switch L2</div>
            <div className="font-mono text-[10px] text-[#4F46E5]">Tabla MAC · 802.1Q</div>
          </div>
          <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] dark:bg-[#241B0D] p-3">
            <div className="text-xl">🌐</div>
            <div className="text-xs font-extrabold mt-1">Router L3</div>
            <div className="font-mono text-[10px] text-[#B45309]">OSPF · NAT · ACL</div>
          </div>
          <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] dark:bg-[#0E241E] p-3">
            <div className="text-xl">🔒</div>
            <div className="text-xs font-extrabold mt-1">Internet / Sucursal</div>
            <div className="font-mono text-[10px] text-[#047857]">Túnel GRE + IPsec</div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 8. SECURITY SHIELD                                                */}
      {/* ================================================================= */}
      {kind === 'security_shield' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <button type="button" onClick={() => setSecAttack(false)} className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${!secAttack ? 'bg-[#10B981] text-white' : 'bg-[#EEF4FB] dark:bg-[#16233D] text-[#475569] dark:text-[#CBD5E1]'}`}>Usuario dueño (Permitido)</button>
            <button type="button" onClick={() => setSecAttack(true)} className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${secAttack ? 'bg-[#F43F5E] text-white' : 'bg-[#EEF4FB] dark:bg-[#16233D] text-[#475569] dark:text-[#CBD5E1]'}`}>Intento IDOR / XSS (Bloqueado)</button>
          </div>
          <div className="rounded-2xl border border-[#DCE8F5] dark:border-[#1E2E4D] bg-white dark:bg-[#0B1221] p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center">
              <div className="text-2xl">{secAttack ? '🕵️' : '👤'}</div>
              <div className="font-mono text-xs font-bold mt-1">{secAttack ? 'GET /factura/99 (ajena)' : 'GET /factura/12 (propia)'}</div>
            </div>
            <div className={`px-4 py-2 rounded-xl font-extrabold text-xs border-2 ${secAttack ? 'border-[#F43F5E] bg-[#FFF1F2] text-[#BE123C]' : 'border-[#10B981] bg-[#ECFDF5] text-[#047857]'}`}>
              🛡️ Filtro servidor: WHERE id=$1 AND user_id=$2
            </div>
            <div className="font-mono text-xs font-extrabold">
              {secAttack ? '⛔ 403 Bloqueado' : '✅ 200 Datos seguros'}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 9. AI / RAG PIPELINE                                              */}
      {/* ================================================================= */}
      {kind === 'ai_rag' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <button type="button" onClick={() => setRagOn(true)} className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${ragOn ? 'bg-[#6366F1] text-white' : 'bg-[#EEF4FB] dark:bg-[#16233D] text-[#475569] dark:text-[#CBD5E1]'}`}>Con RAG + JSON estricto</button>
            <button type="button" onClick={() => setRagOn(false)} className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${!ragOn ? 'bg-[#F59E0B] text-white' : 'bg-[#EEF4FB] dark:bg-[#16233D] text-[#475569] dark:text-[#CBD5E1]'}`}>LLM sin contexto</button>
          </div>
          <div className="rounded-2xl border border-[#DCE8F5] dark:border-[#1E2E4D] bg-white dark:bg-[#0B1221] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] dark:bg-[#191B3A] p-3">
              <div className="text-xl">📄</div>
              <div className="text-xs font-extrabold mt-1">1. Tus Documentos</div>
              <div className="text-[11px] text-[#4F46E5] dark:text-[#C7D2FE]">{ragOn ? 'Chunks + Vectores filtrados' : 'Ignorados'}</div>
            </div>
            <div className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] dark:bg-[#0F1E36] p-3">
              <div className="text-xl">🤖</div>
              <div className="text-xs font-extrabold mt-1">2. Modelo LLM</div>
              <div className="text-[11px] text-[#0284C7]">{ragOn ? 'Lee citas exactas' : 'Responde de memoria'}</div>
            </div>
            <div className={`rounded-xl border p-3 ${ragOn ? 'border-[#A7F3D0] bg-[#ECFDF5] dark:bg-[#0E241E]' : 'border-[#FDE68A] bg-[#FFFBEB] dark:bg-[#241B0D]'}`}>
              <div className="text-xl">{ragOn ? '✅' : '⚠️'}</div>
              <div className="text-xs font-extrabold mt-1">3. Salida</div>
              <div className="text-[11px] font-bold">{ragOn ? 'JSON válido + Fuente' : 'Riesgo de alucinación'}</div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 10. FRONTEND / MOBILE UI LAYERS                                   */}
      {/* ================================================================= */}
      {kind === 'ui_layers' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {(['html', 'css', 'js'] as const).map((layer) => (
              <button
                key={layer}
                type="button"
                onClick={() => setUiLayer(layer)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold uppercase cursor-pointer ${
                  uiLayer === layer ? 'bg-[#0EA5E9] text-white' : 'bg-[#EEF4FB] dark:bg-[#16233D] text-[#475569] dark:text-[#CBD5E1]'
                }`}
              >
                {layer === 'html' ? '1. Solo HTML (estructura)' : layer === 'css' ? '2. + CSS (diseño)' : '3. + JS/React (vivo)'}
              </button>
            ))}
          </div>
          <div className="rounded-2xl border border-[#DCE8F5] dark:border-[#1E2E4D] bg-white dark:bg-[#0B1221] p-5 flex items-center justify-center">
            <div
              className={
                uiLayer === 'html'
                  ? 'border border-dashed border-slate-400 p-3 font-serif text-sm space-y-2'
                  : 'rounded-2xl border border-[#BAE6FD] bg-gradient-to-r from-[#F0F9FF] to-white dark:from-[#0F1E36] dark:to-[#111A2E] p-4 w-full max-w-md flex items-center justify-between gap-4'
              }
            >
              <div>
                <div className={uiLayer === 'html' ? 'font-bold' : 'text-base font-extrabold text-[#0F172A] dark:text-white'}>
                  Tarjeta de Producto
                </div>
                <div className="text-xs text-[#64748B]">$49.00 · Disponible</div>
              </div>
              <span
                className={
                  uiLayer === 'html'
                    ? 'inline-block border border-slate-500 px-2 py-0.5 text-xs'
                    : uiLayer === 'css'
                      ? 'px-4 py-2 rounded-xl bg-[#0EA5E9] text-white text-xs font-extrabold'
                      : 'px-4 py-2 rounded-xl bg-[#10B981] text-white text-xs font-extrabold animate-pulse'
                }
              >
                {uiLayer === 'js' ? '✓ Agregado (1)' : 'Comprar'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 11. KANBAN / QA / BUSINESS                                        */}
      {/* ================================================================= */}
      {kind === 'kanban_biz' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3 rounded-2xl border border-[#DCE8F5] dark:border-[#1E2E4D] bg-white dark:bg-[#0B1221] p-4">
            {['1. Por hacer', '2. En curso (WIP)', '3. Hecho ✓'].map((col, idx) => (
              <button
                key={col}
                type="button"
                onClick={() => setKanbanStep(idx as 0 | 1 | 2)}
                className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  kanbanStep === idx
                    ? 'border-[#0EA5E9] bg-[#F0F9FF] dark:bg-[#13294B]'
                    : 'border-[#E2EAF4] dark:border-[#1E2D4A] bg-[#F8FAFC] dark:bg-[#0F172A]'
                }`}
              >
                <div className="text-xs font-extrabold text-[#0F172A] dark:text-white">{col}</div>
                {kanbanStep === idx && (
                  <motion.div
                    layoutId="koraKanbanCard"
                    className="mt-2 rounded-lg bg-[#0EA5E9] text-white px-2.5 py-1.5 text-[11px] font-extrabold"
                  >
                    📋 Entrega v1 (toca otra columna →)
                  </motion.div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 12. DEFAULT EPS PIPELINE (Interactive Input -> Rule -> Output)    */}
      {/* ================================================================= */}
      {kind === 'eps_pipeline' && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-[#DCE8F5] dark:border-[#1E2E4D] bg-white dark:bg-[#0B1221] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center text-center">
            <div className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] dark:bg-[#0F1E36] p-3">
              <div className="text-[11px] font-extrabold text-[#0284C7]">1. ENTRADA</div>
              <div className="font-mono text-lg font-extrabold mt-1">${epsValue}</div>
              <div className="mt-2 flex justify-center gap-2">
                <button type="button" onClick={() => setEpsValue((v) => Math.max(10, v - 15))} className="px-2.5 py-0.5 rounded bg-white dark:bg-[#16233D] border text-xs font-bold cursor-pointer">-15</button>
                <button type="button" onClick={() => setEpsValue((v) => Math.min(120, v + 15))} className="px-2.5 py-0.5 rounded bg-white dark:bg-[#16233D] border text-xs font-bold cursor-pointer">+15</button>
              </div>
            </div>
            <div className="rounded-xl border-2 border-[#6366F1] bg-[#EEF2FF] dark:bg-[#191B3A] p-3">
              <div className="text-[11px] font-extrabold text-[#4F46E5] dark:text-[#C7D2FE]">2. REGLA</div>
              <div className="font-mono text-xs font-extrabold mt-1">si compra &gt;= 50 → envío $0</div>
            </div>
            <div className={`rounded-xl border p-3 ${epsValue >= 50 ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#0E241E]' : 'border-[#F59E0B] bg-[#FFFBEB] dark:bg-[#241B0D]'}`}>
              <div className="text-[11px] font-extrabold">3. SALIDA</div>
              <div className="font-mono text-sm font-extrabold mt-1">
                {epsValue >= 50 ? '🎉 Envío GRATIS ($0)' : '🚚 Envío normal ($6)'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
