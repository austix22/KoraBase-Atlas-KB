import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Box,
  Database,
  HardDrive,
  Play,
  Power,
  RefreshCw,
  Send,
  Square,
} from '../../lib/icons';
import { LAB_BY_ID, LabCommonProps } from './labTypes';
import { PulseBeaconDot } from '../MotionPrimitives';

type ServiceId = 'caddy' | 'api' | 'postgres' | 'redis';

interface ContainerState {
  id: ServiceId;
  name: string;
  image: string;
  port: string;
  exposure: 'Público' | 'Solo red interna';
  running: boolean;
  restarts: number;
}

const INITIAL_CONTAINERS: ContainerState[] = [
  {
    id: 'caddy',
    name: 'caddy-proxy',
    image: 'caddy:2-alpine',
    port: '443 → 80',
    exposure: 'Público',
    running: true,
    restarts: 0,
  },
  {
    id: 'api',
    name: 'korabase-api',
    image: 'node:22-slim',
    port: '3000 (interno)',
    exposure: 'Solo red interna',
    running: true,
    restarts: 0,
  },
  {
    id: 'postgres',
    name: 'postgres-db',
    image: 'postgres:16',
    port: '5432 (interno)',
    exposure: 'Solo red interna',
    running: true,
    restarts: 0,
  },
  {
    id: 'redis',
    name: 'redis-cache',
    image: 'redis:7-alpine',
    port: '6379 (interno)',
    exposure: 'Solo red interna',
    running: true,
    restarts: 0,
  },
];

export const DockerVisualLab: React.FC<LabCommonProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
}) => {
  const labMeta = LAB_BY_ID.docker;
  const [containers, setContainers] = useState<ContainerState[]>(INITIAL_CONTAINERS);
  const [volumeMounted, setVolumeMounted] = useState<boolean>(true);
  const [dbRecords, setDbRecords] = useState<number>(3);
  const [trafficStep, setTrafficStep] = useState<number>(0);
  const [logs, setLogs] = useState<string[]>([
    '[compose] Red privada "app_net" creada (bridge).',
    '[compose] 4 contenedores activos y saludables.',
  ]);

  const pushLog = (msg: string) => {
    setLogs((prev) => [...prev.slice(-10), msg]);
  };

  const isRunning = (id: ServiceId) =>
    containers.find((c) => c.id === id)?.running ?? false;

  const toggleContainer = (id: ServiceId) => {
    onMarkTried('docker');
    playSound('toggle');
    setContainers((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const nextRunning = !c.running;
        pushLog(
          nextRunning
            ? `[docker start] ${c.name} iniciado (${c.image}).`
            : `[docker stop] ${c.name} detenido.`
        );
        return { ...c, running: nextRunning };
      })
    );
  };

  const rebuildPostgres = () => {
    onMarkTried('docker');
    playSound('step');
    setContainers((prev) =>
      prev.map((c) =>
        c.id === 'postgres' ? { ...c, running: true, restarts: c.restarts + 1 } : c
      )
    );
    if (volumeMounted) {
      pushLog(
        `[docker recreate] postgres-db recreado. Volumen "pg_data" intacto (${dbRecords} registros salvados).`
      );
    } else {
      setDbRecords(0);
      pushLog(
        '[docker recreate] postgres-db recreado SIN volumen: ¡se perdieron los registros efímeros!'
      );
      playSound('error');
    }
  };

  const composeUp = () => {
    onMarkTried('docker');
    playSound('success');
    setContainers((prev) => prev.map((c) => ({ ...c, running: true })));
    pushLog('[docker compose up -d] Todos los servicios levantados en app_net.');
  };

  const composeDown = () => {
    onMarkTried('docker');
    playSound('click');
    setContainers((prev) => prev.map((c) => ({ ...c, running: false })));
    pushLog('[docker compose down] Contenedores detenidos (volumen pg_data conservado).');
  };

  const simulateWebRequest = () => {
    onMarkTried('docker');
    setTrafficStep((n) => n + 1);

    if (!isRunning('caddy')) {
      playSound('error');
      pushLog('[tráfico] Error de conexión: caddy-proxy (:443) está apagado.');
      return;
    }
    if (!isRunning('api')) {
      playSound('error');
      pushLog('[caddy → api] 502 Bad Gateway: korabase-api no responde en la red interna.');
      return;
    }
    if (!isRunning('postgres')) {
      playSound('error');
      pushLog('[api → postgres] 500 Error: no se puede escribir en postgres-db:5432.');
      return;
    }

    const cacheNote = isRunning('redis') ? 'caché Redis OK (12ms)' : 'sin Redis (consulta directa 68ms)';
    setDbRecords((r) => r + 1);
    playSound('success');
    pushLog(`[201 OK] Internet → caddy → api → postgres (+1 registro) · ${cacheNote}.`);
  };

  return (
    <div className="atlas-card rounded-3xl p-5 sm:p-7 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            {labMeta.title}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#475569] dark:text-[#C5CEEA]">
            Enciende o apaga contenedores, simula tráfico real sobre la red privada de Docker Compose y prueba qué pasa al recrear la base de datos con o sin volumen.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={simulateWebRequest}
            className="atlas-pastel-cta inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-extrabold whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            Simular petición web
          </button>
          <button
            type="button"
            onClick={composeUp}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#A7F3D0] dark:border-[#235443] bg-[#F1FBF6] dark:bg-[#0F3528] text-xs font-mono font-bold text-[#498A73] dark:text-[#9EE6CA]"
          >
            <Play className="w-3.5 h-3.5" />
            compose up -d
          </button>
          <button
            type="button"
            onClick={composeDown}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#FECDD3] dark:border-[#6B273B] bg-[#FFF3F6] dark:bg-[#3A1624] text-xs font-mono font-bold text-[#B55C76] dark:text-[#FFB8CC]"
          >
            <Square className="w-3.5 h-3.5" />
            compose down
          </button>
        </div>
      </div>

      {/* Docker Desktop-style Cluster Network Canvas (Light-first + Dark mode) */}
      <div className="rounded-2xl border border-[#C7DCF2] dark:border-[#1E293B] bg-[#F4F8FF] dark:bg-[#0B1120] text-[#0F172A] dark:text-white p-4 sm:p-5 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono font-bold">
          <span className="inline-flex items-center gap-2 text-[#0284C7] dark:text-[#38BDF8]">
            <PulseBeaconDot colorClass="bg-[#0284C7] dark:bg-[#38BDF8]" ringClass="bg-[#0284C7] dark:bg-[#38BDF8]" />
            <span>docker network: bridge «app_net»</span>
          </span>
          <span className="text-[#475569] dark:text-[#94A3B8] tabular-nums">
            {containers.filter((c) => c.running).length}/4 contenedores UP
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {containers.map((c) => (
            <motion.div
              key={`${c.id}-${trafficStep}`}
              animate={c.running && trafficStep > 0 ? { scale: [1, 1.03, 1] } : {}}
              transition={{ duration: 0.25 }}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                c.running
                  ? 'border-[#7DD3FC] dark:border-[#38BDF8]/50 bg-white dark:bg-[#131C31] shadow-xs'
                  : 'border-[#CBD5E1] dark:border-white/10 bg-[#E2E8F0]/60 dark:bg-[#0F172A]/70 opacity-65'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold text-white">
                    <Box className="w-4 h-4 text-[#38BDF8]" />
                    {c.name}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-extrabold ${
                      c.running ? 'text-[#34D399]' : 'text-[#FB7185]'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${c.running ? 'bg-[#34D399]' : 'bg-[#FB7185]'}`} />
                    {c.running ? 'UP' : 'STOP'}
                  </span>
                </div>

                <div className="font-mono text-xs text-[#94A3B8] space-y-0.5">
                  <div>img: {c.image}</div>
                  <div>port: {c.port}</div>
                  <div>net: {c.exposure}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleContainer(c.id)}
                className={`w-full py-1.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  c.running
                    ? 'border-[#FB7185]/40 text-[#FDA4AF] hover:bg-[#FB7185]/15'
                    : 'border-[#34D399]/40 text-[#6EE7B7] hover:bg-[#34D399]/15'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {c.running ? 'Detener' : 'Iniciar'}
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Persistent Volume Lab + Live Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 rounded-2xl border border-[#CBD5E1] dark:border-[#263659] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              <HardDrive className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              Volumen persistente (`pg_data`)
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
              <Database className="w-3.5 h-3.5" />
              {dbRecords} filas
            </span>
          </div>

          <p className="text-xs leading-relaxed text-[#475569] dark:text-[#C5CEEA]">
            Los contenedores son efímeros. Monta un volumen para que tus datos sobrevivan cuando destruyes o actualizas `postgres-db`.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              role="switch"
              aria-checked={volumeMounted}
              onClick={() => {
                playSound('toggle');
                onMarkTried('docker');
                setVolumeMounted((v) => !v);
              }}
              className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
                volumeMounted
                  ? 'atlas-pastel-active'
                  : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#475569] dark:text-[#C5CEEA]'
              }`}
            >
              Volumen montado: {volumeMounted ? 'SÍ' : 'NO'}
            </button>

            <button
              type="button"
              onClick={rebuildPostgres}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#334155] dark:text-[#D5DDF4] hover:border-[#38BDF8]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Recrear Postgres
            </button>
          </div>
        </div>

        {/* Live Docker Logs */}
        <div className="lg:col-span-7 rounded-2xl border border-[#233252] bg-[#0B1120] p-4 space-y-2">
          <div className="text-xs font-mono font-bold text-[#38BDF8]">
            docker compose logs -f
          </div>
          <div className="font-mono text-xs leading-6 space-y-1 max-h-[140px] overflow-y-auto">
            {logs.map((line, i) => (
              <div
                key={i}
                className={
                  line.includes('Error') || line.includes('502') || line.includes('perdieron')
                    ? 'text-[#FFB8CC]'
                    : line.includes('201 OK') || line.includes('intacto') || line.includes('levantados')
                      ? 'text-[#9EE6CA]'
                      : 'text-[#CBD5E1]'
                }
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-[#D6E4F5] dark:border-[#233252] flex items-center justify-end">
        <button
          type="button"
          onClick={() => {
            playSound('step');
            onOpenModule(labMeta.moduleId);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
        >
          <BookOpen className="w-3.5 h-3.5" />
          Ver explicación ({labMeta.moduleLabel})
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
