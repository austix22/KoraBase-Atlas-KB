import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Sparkles } from '../lib/icons';

type VisualSceneKind =
  | 'eps_flow'
  | 'memory_boxes'
  | 'sql_tables'
  | 'nosql_docs'
  | 'git_branches'
  | 'frontend_dom'
  | 'client_server_api'
  | 'network_packets'
  | 'docker_containers'
  | 'security_shield'
  | 'ai_rag_pipeline'
  | 'qa_pyramid'
  | 'agile_kanban'
  | 'business_team';

interface LessonVisualSceneProps {
  lessonId: string;
  moduleId: string;
  lessonTitle: string;
}

function resolveSceneKind(lessonId: string, moduleId: string): VisualSceneKind {
  const id = `${moduleId} ${lessonId}`.toLowerCase();
  if (id.includes('m13-') || id.includes('sql') || id.includes('m23-') || id.includes('m41-')) {
    return 'sql_tables';
  }
  if (id.includes('m22-') || id.includes('nosql') || id.includes('redis') || id.includes('mongo')) {
    return 'nosql_docs';
  }
  if (id.includes('m24-') || id.includes('git') || id.includes('branch') || id.includes('pr-')) {
    return 'git_branches';
  }
  if (id.includes('m33-') || id.includes('m35-') || id.includes('frontend') || id.includes('movil') || id.includes('react')) {
    return 'frontend_dom';
  }
  if (id.includes('m34-') || id.includes('m46-') || id.includes('api') || id.includes('http') || id.includes('escala')) {
    return 'client_server_api';
  }
  if (id.includes('m42-') || id.includes('m45-') || id.includes('redes') || id.includes('vlan') || id.includes('ospf') || id.includes('gre')) {
    return 'network_packets';
  }
  if (id.includes('m43-') || id.includes('m44-') || id.includes('docker') || id.includes('cloud')) {
    return 'docker_containers';
  }
  if (id.includes('m47-') || id.includes('devsecops') || id.includes('owasp') || id.includes('oauth')) {
    return 'security_shield';
  }
  if (id.includes('m48-') || id.includes('ia-') || id.includes('llm') || id.includes('rag') || id.includes('mcp')) {
    return 'ai_rag_pipeline';
  }
  if (id.includes('m51-') || id.includes('qa') || id.includes('test')) {
    return 'qa_pyramid';
  }
  if (id.includes('m52-') || id.includes('m53-') || id.includes('m55-') || id.includes('m56-') || id.includes('kanban') || id.includes('scrum')) {
    return 'agile_kanban';
  }
  if (id.includes('m54-') || id.includes('m57-') || id.includes('m6') || id.includes('finanzas') || id.includes('freelance')) {
    return 'business_team';
  }
  if (id.includes('m21-') || id.includes('m31-') || id.includes('variable') || id.includes('lista') || id.includes('diccionario') || id.includes('poo')) {
    return 'memory_boxes';
  }
  return 'eps_flow';
}

const SCENE_META: Record<
  VisualSceneKind,
  {
    badge: string;
    heading: string;
    toggleA: string;
    toggleB: string;
    captionA: string;
    captionB: string;
  }
> = {
  eps_flow: {
    badge: 'Esquema visual · Flujo de datos',
    heading: 'Cómo viajan los datos paso a paso',
    toggleA: 'Caso normal',
    toggleB: 'Caso borde / error',
    captionA: 'Los datos entran, pasan por una regla clara y producen una salida predecible.',
    captionB: 'Si validas los casos borde (cero, vacío o negativo), tu programa nunca se rompe.',
  },
  memory_boxes: {
    badge: 'Esquema visual · Memoria RAM',
    heading: 'Cómo guarda y organiza datos la computadora',
    toggleA: 'Guardar en cajas',
    toggleB: 'Actualizar valor',
    captionA: 'Cada variable o estructura tiene un nombre, un tipo y un espacio ordenado en memoria.',
    captionB: 'Al actualizar una caja, el valor nuevo reemplaza al anterior sin cambiar cajas pasadas.',
  },
  sql_tables: {
    badge: 'Esquema visual · Motor SQL',
    heading: 'Cómo filtra y une filas una base de datos',
    toggleA: 'Filtrar con WHERE',
    toggleB: 'Unir tablas (JOIN)',
    captionA: 'SQL toma la tabla (FROM), descarta filas que no cumplen (WHERE) y devuelve solo lo pedido.',
    captionB: 'JOIN conecta dos tablas usando llaves (PK ↔ FK) para no duplicar datos.',
  },
  nosql_docs: {
    badge: 'Esquema visual · Documentos y Caché',
    heading: 'Documentos flexibles y velocidad en RAM',
    toggleA: 'Documento JSON',
    toggleB: 'Caché Redis (< 1 ms)',
    captionA: 'En NoSQL cada registro es un documento JSON flexible que puede guardar listas anidadas.',
    captionB: 'Redis guarda respuestas frecuentes en RAM con TTL para responder 50× más rápido.',
  },
  git_branches: {
    badge: 'Esquema visual · Ramas Git',
    heading: 'Trabaja en paralelo sin romper producción',
    toggleA: 'Rama aislada',
    toggleB: 'Merge limpio a main',
    captionA: 'Creas una rama nueva para experimentar seguro mientras `main` sigue estable.',
    captionB: 'Cuando pasan las pruebas y el Pull Request, fusionas tus cambios limpiamente.',
  },
  frontend_dom: {
    badge: 'Esquema visual · Capas de Interfaz',
    heading: 'Estructura + Diseño + Interacción en pantalla',
    toggleA: 'Vista Desktop',
    toggleB: 'Vista Móvil',
    captionA: 'HTML da significado, CSS organiza la cuadrícula y JS/React actualiza solo lo que cambia.',
    captionB: 'Un diseño responsive reorganiza bloques automáticamente para leerse perfecto en celular.',
  },
  client_server_api: {
    badge: 'Esquema visual · Cliente ↔ API ↔ BD',
    heading: 'El viaje real de una petición HTTP',
    toggleA: 'Petición válida (200)',
    toggleB: 'Bloqueada (401 / 429)',
    captionA: 'El cliente envía JSON + credenciales; el servidor valida, consulta BD y responde 200/201.',
    captionB: 'Sin permiso o por exceso de intentos, la API protege el sistema con 401/403/429.',
  },
  network_packets: {
    badge: 'Esquema visual · Viaje del Paquete',
    heading: 'Cómo cruza un paquete Switches y Routers',
    toggleA: 'Red local (LAN / VLAN)',
    toggleB: 'Entre sucursales (WAN)',
    captionA: 'El Switch reenvía por MAC dentro de la misma VLAN; el Router separa y conecta subredes.',
    captionB: 'NAT/PAT y túneles cifrados (GRE+IPsec) conectan redes privadas de forma segura.',
  },
  docker_containers: {
    badge: 'Esquema visual · Contenedores',
    heading: 'Empaqueta tu app para que corra igual en todos lados',
    toggleA: 'Sin Docker (frágil)',
    toggleB: 'Con Docker (aislado)',
    captionA: 'Sin contenedores, versiones distintas de Python/Node rompen el despliegue en servidor.',
    captionB: 'Cada contenedor lleva su código y librerías exactas, listo para subir a la nube.',
  },
  security_shield: {
    badge: 'Esquema visual · Defensa en Capas',
    heading: 'Cómo bloqueas ataques reales antes de que dañen datos',
    toggleA: 'Tráfico legítimo',
    toggleB: 'Ataque bloqueado',
    captionA: 'El usuario autenticado con cookie HttpOnly accede únicamente a sus propios registros.',
    captionB: 'El firewall, las consultas parametrizadas y los filtros de dueño detienen SQLi/IDOR/SSRF.',
  },
  ai_rag_pipeline: {
    badge: 'Esquema visual · IA Aplicada (RAG)',
    heading: 'Cómo responde una IA usando tus datos reales',
    toggleA: 'Sin RAG (adivina)',
    toggleB: 'Con RAG + Esquema',
    captionA: 'Sin contexto, un LLM puede inventar políticas o responder texto libre que rompe tu código.',
    captionB: 'RAG busca primero fragmentos autorizados y exige salida JSON validada con citas.',
  },
  qa_pyramid: {
    badge: 'Esquema visual · Pirámide de Pruebas',
    heading: 'Detecta bugs en segundos antes del cliente',
    toggleA: 'Tests rápidos (CI)',
    toggleB: 'Flujo completo (E2E)',
    captionA: 'Muchas pruebas unitarias rápidas validan cada regla y caso borde en milisegundos.',
    captionB: 'Pruebas de integración y E2E confirman que todo el flujo clave funcione de punta a punta.',
  },
  agile_kanban: {
    badge: 'Esquema visual · Flujo de Entrega',
    heading: 'De idea a entrega real sin acumular trabajo a medias',
    toggleA: 'Flujo sano (WIP bajo)',
    toggleB: 'Cuello de botella',
    captionA: 'Limitar tareas en curso (WIP) permite terminar rápido, medir KPIs reales e iterar.',
    captionB: 'Abrir 10 tareas a la vez satura revisión y retrasa todas las entregas.',
  },
  business_team: {
    badge: 'Esquema visual · Criterio Profesional',
    heading: 'Decisiones claras con datos, margen y buena comunicación',
    toggleA: 'Con método y datos',
    toggleB: 'A ciegas',
    captionA: 'Definir alcance, margen unitario y acuerdos escritos evita conflictos y mejora resultados.',
    captionB: 'Prometer sin medir costos, riesgos ni alcance genera retrabajo y desgaste.',
  },
};

export const LessonVisualScene: React.FC<LessonVisualSceneProps> = ({
  lessonId,
  moduleId,
  lessonTitle,
}) => {
  const kind = resolveSceneKind(lessonId, moduleId);
  const meta = SCENE_META[kind];
  const [modeB, setModeB] = useState(false);

  const primaryStroke = modeB ? '#F59E0B' : '#0EA5E9';
  const secondaryFill = modeB ? '#FEF3C7' : '#E0F2FE';
  const secondaryText = modeB ? '#B45309' : '#0369A1';

  return (
    <div className="surface-tactile rounded-2xl p-5 sm:p-6 bg-gradient-to-br from-[#F7FBFF] via-white to-[#F5F7FF] dark:from-[#0E182D] dark:via-[#111A2E] dark:to-[#131933] space-y-4">
      {/* Header + Interactive Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{meta.badge}</span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-white mt-0.5">
            {meta.heading}
          </h3>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EEF4FB] dark:bg-[#0B1221] border border-[#D6E4F5] dark:border-[#1E2E4D]">
          <button
            type="button"
            onClick={() => setModeB(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
              !modeB
                ? 'bg-white dark:bg-[#172847] text-[#0284C7] dark:text-[#7DD3FC] shadow-2xs'
                : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
            }`}
          >
            {meta.toggleA}
          </button>
          <button
            type="button"
            onClick={() => setModeB(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
              modeB
                ? 'bg-white dark:bg-[#172847] text-[#D97706] dark:text-[#FDE68A] shadow-2xs'
                : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
            }`}
          >
            {meta.toggleB}
          </button>
        </div>
      </div>

      {/* Animated Interactive SVG Stage */}
      <div className="rounded-2xl border border-[#DCE8F5] dark:border-[#1E2E4D] bg-white dark:bg-[#0B1221] p-4 sm:p-5 overflow-hidden">
        <svg
          viewBox="0 0 720 170"
          className="w-full h-auto max-h-[190px]"
          role="img"
          aria-label={`Diagrama visual interactivo de ${lessonTitle}`}
        >
          {/* Background subtle grid dots */}
          <defs>
            <pattern id={`grid-${kind}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="#94A3B8" fillOpacity="0.22" />
            </pattern>
          </defs>
          <rect width="720" height="170" fill={`url(#grid-${kind})`} rx="12" />

          {/* Connecting Animated Flow Lines */}
          <line
            x1="190"
            y1="85"
            x2="275"
            y2="85"
            stroke={primaryStroke}
            strokeWidth="3"
            strokeDasharray="7 6"
            className="atlas-flow-dash"
          />
          <line
            x1="445"
            y1="85"
            x2="530"
            y2="85"
            stroke={primaryStroke}
            strokeWidth="3"
            strokeDasharray="7 6"
            className="atlas-flow-dash"
          />

          {/* Animated Traveling Data Packet */}
          <motion.circle
            cy="85"
            r="6"
            fill={primaryStroke}
            animate={{ cx: [192, 272, 448, 528] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Node 1 (Input / Origin) */}
          <motion.g
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect
              x="24"
              y="38"
              width="166"
              height="94"
              rx="18"
              fill="#F8FAFC"
              stroke="#CBD5E1"
              strokeWidth="2"
              className="dark:fill-[#111A2E] dark:stroke-[#263B63]"
            />
            <rect x="40" y="52" width="54" height="20" rx="10" fill="#E0F2FE" />
            <text x="67" y="66" textAnchor="middle" fill="#0369A1" fontSize="10.5" fontWeight="800">
              PASO 1
            </text>
            <text
              x="40"
              y="93"
              fill="#0F172A"
              fontSize="14"
              fontWeight="800"
              className="dark:fill-white"
            >
              {kind === 'sql_tables'
                ? 'Tabla origen'
                : kind === 'client_server_api'
                  ? 'Cliente / App'
                  : kind === 'network_packets'
                    ? 'PC / Origen'
                    : kind === 'git_branches'
                      ? 'Rama main'
                      : kind === 'ai_rag_pipeline'
                        ? 'Pregunta + Rol'
                        : kind === 'docker_containers'
                          ? 'Tu Código'
                          : kind === 'security_shield'
                            ? modeB
                              ? 'Petición intrusa'
                              : 'Usuario válido'
                            : 'Entrada'}
            </text>
            <text x="40" y="114" fill="#64748B" fontSize="11.5" fontWeight="600">
              {kind === 'sql_tables'
                ? 'FROM pedidos'
                : kind === 'client_server_api'
                  ? 'JSON + Token'
                  : kind === 'network_packets'
                    ? 'IP + MAC'
                    : kind === 'git_branches'
                      ? 'Versión estable'
                      : kind === 'ai_rag_pipeline'
                        ? 'Consulta real'
                        : modeB
                          ? 'Dato extremo'
                          : 'Datos iniciales'}
            </text>
          </motion.g>

          {/* Node 2 (Core Engine / Rule / Transformation) */}
          <motion.g
            animate={{ scale: [1, 1.025, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '360px 85px' }}
          >
            <rect
              x="275"
              y="28"
              width="170"
              height="114"
              rx="22"
              fill={secondaryFill}
              stroke={primaryStroke}
              strokeWidth="2.5"
            />
            <rect x="293" y="44" width="66" height="20" rx="10" fill={primaryStroke} />
            <text x="326" y="58" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="800">
              NÚCLEO
            </text>
            <text x="293" y="88" fill="#0F172A" fontSize="14.5" fontWeight="800">
              {kind === 'sql_tables'
                ? modeB
                  ? 'INNER / LEFT JOIN'
                  : 'Filtro WHERE'
                : kind === 'client_server_api'
                  ? modeB
                    ? 'Auth / Rate Limit'
                    : 'Servidor API'
                  : kind === 'network_packets'
                    ? modeB
                      ? 'Router + Túnel'
                      : 'Switch VLAN'
                    : kind === 'git_branches'
                      ? modeB
                        ? 'Pull Request'
                        : 'Rama feat/'
                      : kind === 'ai_rag_pipeline'
                        ? modeB
                          ? 'Vectores + RAG'
                          : 'Solo LLM'
                        : kind === 'docker_containers'
                          ? modeB
                            ? 'Contenedor'
                            : 'Instalación manual'
                          : kind === 'security_shield'
                            ? 'Escudo OWASP'
                            : 'Regla / Proceso'}
            </text>
            <text x="293" y="110" fill={secondaryText} fontSize="11.5" fontWeight="700">
              {modeB ? meta.toggleB : meta.toggleA}
            </text>
          </motion.g>

          {/* Node 3 (Verified Output / Outcome) */}
          <motion.g
            animate={{ y: [0, 3, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          >
            <rect
              x="530"
              y="38"
              width="166"
              height="94"
              rx="18"
              fill={modeB && kind === 'security_shield' ? '#FFF1F2' : '#ECFDF5'}
              stroke={modeB && kind === 'security_shield' ? '#FB7185' : '#34D399'}
              strokeWidth="2"
              className="dark:fill-[#0E241E] dark:stroke-[#10B981]/60"
            />
            <rect
              x="546"
              y="52"
              width="74"
              height="20"
              rx="10"
              fill={modeB && kind === 'security_shield' ? '#FFE4E6' : '#D1FAE5'}
            />
            <text
              x="583"
              y="66"
              textAnchor="middle"
              fill={modeB && kind === 'security_shield' ? '#BE123C' : '#047857'}
              fontSize="10.5"
              fontWeight="800"
            >
              RESULTADO
            </text>
            <text
              x="546"
              y="93"
              fill="#0F172A"
              fontSize="14"
              fontWeight="800"
              className="dark:fill-white"
            >
              {kind === 'client_server_api'
                ? modeB
                  ? '401 / 429 Seguro'
                  : '200 OK · JSON'
                : kind === 'security_shield'
                  ? modeB
                    ? 'Bloqueado 403'
                    : 'Acceso seguro'
                  : kind === 'sql_tables'
                    ? 'Filas exactas'
                    : kind === 'ai_rag_pipeline'
                      ? modeB
                        ? 'Cita verificada'
                        : 'Riesgo alucinar'
                      : 'Salida limpia'}
            </text>
            <text x="546" y="114" fill="#475569" fontSize="11.5" fontWeight="600" className="dark:fill-[#94A3B8]">
              {modeB ? 'Comportamiento real' : 'Listo para usar'}
            </text>
          </motion.g>
        </svg>
      </div>

      {/* Plain-language takeaway caption under the visual diagram */}
      <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#F0F9FF] dark:bg-[#13223D] border border-[#BAE6FD] dark:border-[#233B66] text-sm font-bold text-[#0C4A6E] dark:text-[#E0F2FE]">
        <Play className="w-4 h-4 text-[#0EA5E9] shrink-0 mt-0.5" />
        <span>{modeB ? meta.captionB : meta.captionA}</span>
      </div>
    </div>
  );
};
