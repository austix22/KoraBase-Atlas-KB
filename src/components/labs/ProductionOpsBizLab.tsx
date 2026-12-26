import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  RotateCcw,
  Server,
  ShieldCheck,
  Terminal,
  TrendingUp,
  Users,
} from 'lucide-react';
import { LAB_BY_ID, LabCommonProps } from './labTypes';

export interface ProductionOpsBizLabProps extends Partial<LabCommonProps> {
  embedded?: boolean;
  initialPreset?: string;
  caption?: string;
  onOpenFullSimulator?: () => void;
}

type SimMode = 'incident' | 'sprint';
type LogFilter = 'ALL' | 'ERROR' | 'DB' | 'DEPLOY';

interface IncidentLogEntry {
  time: string;
  level: 'ERROR' | 'DB' | 'DEPLOY' | 'INFO';
  source: string;
  message: string;
}

const INCIDENT_LOGS: IncidentLogEntry[] = [
  {
    time: '18:02:11',
    level: 'DEPLOY',
    source: 'ci-cd',
    message: 'Release v2.14.0 desplegado en producción (commit 9f4a2c: "Mostrar historial en checkout").',
  },
  {
    time: '18:04:05',
    level: 'DB',
    source: 'postgres-01',
    message: 'WARN slow_query (4,820 ms): SELECT * FROM orders WHERE customer_email = $1 ORDER BY created_at DESC (Seq Scan · 1.4M filas)',
  },
  {
    time: '18:05:19',
    level: 'ERROR',
    source: 'checkout-api',
    message: '504 Gateway Timeout en POST /api/checkout — pool de conexiones DB agotado (50/50 ocupadas).',
  },
  {
    time: '18:06:02',
    level: 'DB',
    source: 'postgres-01',
    message: 'CPU DB en 98%. 42 consultas idénticas esperando bloqueo de lectura en tabla `orders`.',
  },
  {
    time: '18:07:30',
    level: 'ERROR',
    source: 'alert-bot',
    message: 'ALERTA P1: Tasa de error en /api/checkout subió de 0.2% a 34.8%. Ventas afectadas: ~$420/min.',
  },
  {
    time: '18:08:10',
    level: 'INFO',
    source: 'support-chat',
    message: 'Soporte reporta 19 tickets en 3 minutos: "El botón Pagar se queda girando y da error".',
  },
];

interface IncidentStepOption {
  id: string;
  label: string;
  detail: string;
  isBest: boolean;
  feedback: string;
  metricsAfter: { errorRate: number; latencyMs: number; dbCpu: number };
}

const INCIDENT_PHASES: Array<{
  step: number;
  title: string;
  prompt: string;
  options: IncidentStepOption[];
}> = [
  {
    step: 1,
    title: '1. Diagnóstico basado en evidencia',
    prompt:
      'Inspecciona los logs arriba. ¿Cuál es la causa raíz más probable del incidente en /api/checkout?',
    options: [
      {
        id: 'diag-cdn',
        label: 'Fallo del proveedor de DNS / CDN por exceso de imágenes',
        detail: 'Escalar el CDN y limpiar caché del frontend.',
        isBest: false,
        feedback:
          'Los logs no muestran fallos de DNS ni de activos estáticos: el cuello de botella está en PostgreSQL (CPU 98% y Seq Scan de 4.8s).',
        metricsAfter: { errorRate: 36, latencyMs: 5200, dbCpu: 99 },
      },
      {
        id: 'diag-seqscan',
        label: 'Release v2.14.0 agregó una consulta sin índice (Seq Scan) en `orders` que satura la BD',
        detail: 'El pool de 50 conexiones se llena esperando lecturas de 1.4M de filas.',
        isBest: true,
        feedback:
          'Exacto. El horario del deploy (18:02) coincide con el inicio de los slow_query (Seq Scan en `customer_email`) y el agotamiento del pool DB.',
        metricsAfter: { errorRate: 34.8, latencyMs: 4820, dbCpu: 98 },
      },
      {
        id: 'diag-ddos',
        label: 'Ataque DDoS externo contra la pasarela de pagos',
        detail: 'Bloquear IPs del país principal inmediatamente.',
        isBest: false,
        feedback:
          'Bloquear tráfico legítimo sin evidencia agrava la caída de ventas. Los logs apuntan claramente al commit 9f4a2c y una consulta lenta.',
        metricsAfter: { errorRate: 45, latencyMs: 4900, dbCpu: 96 },
      },
    ],
  },
  {
    step: 2,
    title: '2. Mitigación inmediata (estabilizar primero)',
    prompt:
      'El negocio pierde ~$420/min. ¿Qué acción ejecutas primero para restaurar el servicio de forma segura?',
    options: [
      {
        id: 'mit-rollback',
        label: 'Hacer rollback controlado a v2.13.9 (o apagar el feature flag del historial) y verificar métricas',
        detail: 'Restaura el checkout en < 2 min; luego creas el índice con calma usando `CREATE INDEX CONCURRENTLY`.',
        isBest: true,
        feedback:
          'Decisión de ingeniería senior: primero mitigas el impacto al cliente con una operación reversible (rollback), después corriges la causa raíz sin presión.',
        metricsAfter: { errorRate: 0.3, latencyMs: 145, dbCpu: 22 },
      },
      {
        id: 'mit-lock-index',
        label: 'Ejecutar `CREATE INDEX` bloqueante directo en producción ahora mismo',
        detail: 'Intentar acelerar la tabla mientras 1.4M de filas reciben escrituras.',
        isBest: false,
        feedback:
          'Un `CREATE INDEX` sin `CONCURRENTLY` bloquea escrituras en `orders` y puede tumbar el 100% de las compras durante varios minutos.',
        metricsAfter: { errorRate: 88, latencyMs: 9500, dbCpu: 100 },
      },
      {
        id: 'mit-restart',
        label: 'Reiniciar el servidor de la API cada 5 minutos hasta el lunes',
        detail: 'Medida temporal sin tocar el despliegue.',
        isBest: false,
        feedback:
          'Reiniciar la API no elimina la consulta lenta; en 2 minutos el pool vuelve a saturarse y se pierden pedidos en curso.',
        metricsAfter: { errorRate: 29, latencyMs: 4100, dbCpu: 95 },
      },
    ],
  },
  {
    step: 3,
    title: '3. Comunicación ejecutiva y prevención (Postmortem sin culpas)',
    prompt:
      'El checkout ya volvió a la normalidad (0.3% error, 145 ms). ¿Cómo cierras el incidente con negocio y equipo?',
    options: [
      {
        id: 'post-blame',
        label: 'Enviar un correo señalando al desarrollador que hizo el commit 9f4a2c',
        detail: 'Pedir que no vuelva a tocar producción sin permiso.',
        isBest: false,
        feedback:
          'Culpar personas destruye la seguridad psicológica y oculta fallos del sistema. El problema real fue no tener pruebas de carga ni revisión de índices en CI.',
        metricsAfter: { errorRate: 0.3, latencyMs: 145, dbCpu: 22 },
      },
      {
        id: 'post-blameless',
        label: 'Comunicar estatus claro a negocio (impacto + resuelto) y documentar 2 acciones de sistema: índice `CONCURRENTLY` + chequeo `EXPLAIN` en PRs',
        detail: 'Postmortem enfocado en procesos y barreras automáticas, no en culpables.',
        isBest: true,
        feedback:
          'Excelente cierre: negocio recibe claridad en lenguaje entendible y el equipo blinda el proceso para que el fallo no vuelva a ocurrir.',
        metricsAfter: { errorRate: 0.2, latencyMs: 130, dbCpu: 19 },
      },
    ],
  },
];

interface SprintDecision {
  id: string;
  label: string;
  rationale: string;
  deltas: { budget: number; mvp: number; quality: number; morale: number };
  outcome: string;
}

interface SprintWeek {
  week: number;
  title: string;
  role: string;
  situation: string;
  decisions: SprintDecision[];
}

const SPRINT_WEEKS: SprintWeek[] = [
  {
    week: 1,
    title: 'Semana 1 · Scope Creep del cliente',
    role: 'Cliente B2B + Dirección Comercial',
    situation:
      'Arrancan las 4 semanas para lanzar el MVP de pedidos (presupuesto $12,000). El cliente llama emocionado: "Necesitamos agregar también facturación electrónica multi-país para la misma fecha, sin cambiar el presupuesto".',
    decisions: [
      {
        id: 'w1-negotiate',
        label: 'Negociar con datos: proteger el MVP en Fase 1 y cotizar facturación como Fase 2 (o sacar otra función equivalente)',
        rationale: 'Aplica el triángulo alcance-tiempo-costo con transparencia.',
        deltas: { budget: -2500, mvp: 28, quality: 5, morale: 6 },
        outcome:
          'El cliente entiende el impacto real, aprueba lanzar el MVP limpio a tiempo y deja la facturación en el backlog de Fase 2.',
      },
      {
        id: 'w1-accept',
        label: 'Decir "sí a todo" para quedar bien y pedir horas extra al equipo',
        rationale: 'Evita una conversación incómoda hoy, pero dispara el riesgo.',
        deltas: { budget: -3200, mvp: 18, quality: -18, morale: -22 },
        outcome:
          'El alcance creció 45% sin más tiempo. El equipo entra en modo pánico y empieza a saltarse pruebas.',
      },
      {
        id: 'w1-refuse',
        label: 'Responder un "No se puede, lea el contrato" seco por correo',
        rationale: 'Protege el alcance pero daña la relación comercial.',
        deltas: { budget: -2500, mvp: 25, quality: 2, morale: -4 },
        outcome:
          'El alcance se mantiene, pero el cliente escala una queja por falta de colaboración.',
      },
    ],
  },
  {
    week: 2,
    title: 'Semana 2 · Deuda técnica vs Velocidad aparente',
    role: 'Tech Lead + QA',
    situation:
      'El módulo de cobros funciona en demo, pero tiene 0 pruebas automatizadas y código duplicado. QA avisa que cada cambio rompe otro flujo.',
    decisions: [
      {
        id: 'w2-tests',
        label: 'Invertir 1.5 días en pruebas unitarias de cobros y refactor puntual del flujo crítico',
        rationale: 'Reduce riesgo de incidentes en producción sin sobrediseñar.',
        deltas: { budget: -2800, mvp: 24, quality: 16, morale: 8 },
        outcome:
          'Las pruebas atrapan 3 bugs de decimales antes de llegar a staging. El ritmo de Semana 3 será mucho más predecible.',
      },
      {
        id: 'w2-rush',
        label: 'Seguir agregando pantallas nuevas y "hacer tests después del lanzamiento"',
        rationale: 'Muestra avance visual rápido, pero acumula intereses de deuda técnica.',
        deltas: { budget: -2600, mvp: 30, quality: -24, morale: -10 },
        outcome:
          'Hay más pantallas listas, pero los bugs en cobros empiezan a multiplicarse y bloquean a QA.',
      },
      {
        id: 'w2-rewrite',
        label: 'Detener todo 1 semana para reescribir toda la arquitectura en microservicios',
        rationale: 'Sobre-ingeniería para un MVP de 4 semanas.',
        deltas: { budget: -4200, mvp: 5, quality: 6, morale: -12 },
        outcome:
          'Se consumió gran parte del presupuesto y el MVP quedó peligrosamente atrasado.',
      },
    ],
  },
  {
    week: 3,
    title: 'Semana 3 · BI y Métricas de Vanidad en Beta',
    role: 'Marketing + Analítica (BI)',
    situation:
      'En la beta abierta, Marketing celebra "+12,000 visitas esta semana", pero el tablero muestra que solo 0.8% completa el primer pedido (antes era 3.4%) y el costo por adquisición (CAC) se duplicó.',
    decisions: [
      {
        id: 'w3-funnel',
        label: 'Auditar el embudo por pasos, pausar pauta ineficiente y corregir el cuello de botella en el formulario de registro',
        rationale: 'Prioriza métricas accionables (conversión y retención) sobre vanidad (visitas).',
        deltas: { budget: -2200, mvp: 26, quality: 10, morale: 7 },
        outcome:
          'Detectan que el formulario fallaba en móviles Android. Al corregirlo, la conversión sube a 3.9% y se ahorra presupuesto.',
      },
      {
        id: 'w3-ads',
        label: 'Duplicar el gasto en anuncios para conseguir 25,000 visitas más',
        rationale: 'Echar agua a una cubeta con agujeros quema presupuesto.',
        deltas: { budget: -4500, mvp: 14, quality: -5, morale: -6 },
        outcome:
          'Las visitas suben en la presentación, pero el presupuesto queda casi agotado sin mejorar ventas.',
      },
    ],
  },
  {
    week: 4,
    title: 'Semana 4 · Decisión Go / No-Go de Lanzamiento',
    role: 'Comité de Lanzamiento (Producto + Ops + Negocio)',
    situation:
      'Faltan 24 horas para salir a producción. Quedan 2 hallazgos: (A) un error de permisos que expone facturas ajenas si se cambia el ID en la URL (IDOR), y (B) una desalineación menor de 4px en un botón secundario.',
    decisions: [
      {
        id: 'w4-security-first',
        label: 'Corregir y probar el bug de permisos (IDOR) como bloqueante, lanzar con monitoreo + plan de rollback, y dejar el detalle de 4px para el siguiente parche',
        rationale: 'Prioriza seguridad y confiabilidad real frente a cosmética menor.',
        deltas: { budget: -2000, mvp: 24, quality: 14, morale: 6 },
        outcome:
          'Lanzamiento estable, cero fugas de datos, cliente satisfecho y equipo con energía para iterar.',
      },
      {
        id: 'w4-ship-broken',
        label: 'Lanzar ya con ambos bugs para cumplir la hora exacta del anuncio',
        rationale: 'Un fallo de seguridad (IDOR) en producción puede costar clientes y sanciones.',
        deltas: { budget: -2000, mvp: 22, quality: -35, morale: -18 },
        outcome:
          'A las 3 horas un cliente reporta ver facturas de otra empresa. Toca bajar el servicio de emergencia.',
      },
      {
        id: 'w4-delay-cosmetic',
        label: 'Postergar todo el lanzamiento 10 días hasta que cada píxel sea perfecto',
        rationale: 'Perfeccionismo sin criterio de negocio retrasa ingresos y feedback real.',
        deltas: { budget: -3500, mvp: 10, quality: 5, morale: -8 },
        outcome:
          'Se pierde la ventana comercial comprometida por un ajuste visual mínimo.',
      },
    ],
  },
];

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

export const ProductionOpsBizLab: React.FC<ProductionOpsBizLabProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
  embedded = false,
  initialPreset,
  caption,
  onOpenFullSimulator,
}) => {
  const labMeta = LAB_BY_ID.prodops;
  const [mode, setMode] = useState<SimMode>(
    initialPreset === 'sprint' || initialPreset === 'biz' ? 'sprint' : 'incident'
  );

  // Mode 1: On-Call Incident state
  const [logFilter, setLogFilter] = useState<LogFilter>('ALL');
  const [incidentStepIdx, setIncidentStepIdx] = useState(0);
  const [incidentPicks, setIncidentPicks] = useState<Record<number, string>>({});

  // Mode 2: Sprint & Business state
  const [sprintWeekIdx, setSprintWeekIdx] = useState(0);
  const [sprintPicks, setSprintPicks] = useState<Record<number, string>>({});

  const visibleLogs = useMemo(() => {
    if (logFilter === 'ALL') return INCIDENT_LOGS;
    return INCIDENT_LOGS.filter((l) => l.level === logFilter);
  }, [logFilter]);

  const currentIncidentPhase = INCIDENT_PHASES[incidentStepIdx];
  const currentIncidentPickId = incidentPicks[currentIncidentPhase.step];
  const currentIncidentOption = currentIncidentPhase.options.find(
    (o) => o.id === currentIncidentPickId
  );

  // Compute live observability metrics from latest answered incident step
  const liveMetrics = useMemo(() => {
    let m = { errorRate: 34.8, latencyMs: 4820, dbCpu: 98 };
    for (const phase of INCIDENT_PHASES) {
      const pickId = incidentPicks[phase.step];
      if (!pickId) continue;
      const opt = phase.options.find((o) => o.id === pickId);
      if (opt) m = opt.metricsAfter;
    }
    return m;
  }, [incidentPicks]);

  const incidentBestCount = useMemo(() => {
    return INCIDENT_PHASES.filter((phase) => {
      const pick = incidentPicks[phase.step];
      return phase.options.find((o) => o.id === pick)?.isBest;
    }).length;
  }, [incidentPicks]);

  const incidentAllAnswered = Object.keys(incidentPicks).length === INCIDENT_PHASES.length;

  // Compute live Sprint & Business metrics
  const sprintStats = useMemo(() => {
    let budget = 12000;
    let mvp = 0;
    let quality = 65;
    let morale = 75;
    for (const w of SPRINT_WEEKS) {
      const pickId = sprintPicks[w.week];
      if (!pickId) continue;
      const d = w.decisions.find((opt) => opt.id === pickId);
      if (!d) continue;
      budget += d.deltas.budget;
      mvp += d.deltas.mvp;
      quality += d.deltas.quality;
      morale += d.deltas.morale;
    }
    return {
      budget,
      mvp: clamp(mvp),
      quality: clamp(quality),
      morale: clamp(morale),
    };
  }, [sprintPicks]);

  const currentSprintWeek = SPRINT_WEEKS[sprintWeekIdx];
  const currentSprintPickId = sprintPicks[currentSprintWeek.week];
  const currentSprintDecision = currentSprintWeek.decisions.find(
    (d) => d.id === currentSprintPickId
  );
  const sprintAllAnswered = Object.keys(sprintPicks).length === SPRINT_WEEKS.length;

  const handlePickIncident = (step: number, option: IncidentStepOption) => {
    onMarkTried?.('prodops');
    playSound?.(option.isBest ? 'success' : 'error');
    setIncidentPicks((prev) => ({ ...prev, [step]: option.id }));
  };

  const handlePickSprint = (week: number, decision: SprintDecision) => {
    onMarkTried?.('prodops');
    playSound?.(decision.deltas.quality >= 0 && decision.deltas.morale >= 0 ? 'success' : 'click');
    setSprintPicks((prev) => ({ ...prev, [week]: decision.id }));
  };

  const resetIncident = () => {
    playSound?.('click');
    setIncidentPicks({});
    setIncidentStepIdx(0);
    setLogFilter('ALL');
  };

  const resetSprint = () => {
    playSound?.('click');
    setSprintPicks({});
    setSprintWeekIdx(0);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0D9488] dark:text-[#2DD4BF]">
              <Server className="w-4 h-4" />
              <span>{labMeta.stageLabel} · Simulador Dual</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              {labMeta.title}
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1] max-w-2xl">
              {caption || labMeta.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0B1120] p-1">
              <button
                type="button"
                onClick={() => {
                  playSound?.('toggle');
                  setMode('incident');
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
                  mode === 'incident'
                    ? 'bg-[#0284C7] text-white'
                    : 'text-[#475569] dark:text-[#CBD5E1]'
                }`}
              >
                1. Incidente Producción
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound?.('toggle');
                  setMode('sprint');
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
                  mode === 'sprint'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#475569] dark:text-[#CBD5E1]'
                }`}
              >
                2. Sprint y Empresa
              </button>
            </div>

            {embedded && onOpenFullSimulator && (
              <button
                type="button"
                onClick={() => {
                  playSound?.('step');
                  onOpenFullSimulator();
                }}
                className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#7DD3FC] dark:border-[#38BDF8]/40 bg-white dark:bg-[#16213B] text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]"
              >
                Pantalla completa <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* MODE 1: ON-CALL PRODUCTION INCIDENT */}
      {mode === 'incident' && (
        <div className="space-y-5">
          {/* Live Telemetry Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="surface-tactile rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                <span>Tasa de Error (/checkout)</span>
                <AlertTriangle
                  className={`w-4 h-4 ${
                    liveMetrics.errorRate > 5 ? 'text-[#E11D48]' : 'text-[#10B981]'
                  }`}
                />
              </div>
              <div
                className={`mt-1.5 font-mono text-2xl font-extrabold tabular-nums ${
                  liveMetrics.errorRate > 5
                    ? 'text-[#E11D48] dark:text-[#FDA4AF]'
                    : 'text-[#047857] dark:text-[#6EE7B7]'
                }`}
              >
                {liveMetrics.errorRate}%
              </div>
              <div className="mt-1 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                SLO objetivo: &lt; 0.5%
              </div>
            </div>

            <div className="surface-tactile rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                <span>Latencia P95</span>
                <Clock className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              </div>
              <div
                className={`mt-1.5 font-mono text-2xl font-extrabold tabular-nums ${
                  liveMetrics.latencyMs > 800
                    ? 'text-[#D97706] dark:text-[#FCD34D]'
                    : 'text-[#047857] dark:text-[#6EE7B7]'
                }`}
              >
                {liveMetrics.latencyMs} ms
              </div>
              <div className="mt-1 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                Umbral saludable: &lt; 300 ms
              </div>
            </div>

            <div className="surface-tactile rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                <span>CPU Base de Datos</span>
                <Activity className="w-4 h-4 text-[#0D9488] dark:text-[#2DD4BF]" />
              </div>
              <div
                className={`mt-1.5 font-mono text-2xl font-extrabold tabular-nums ${
                  liveMetrics.dbCpu > 75
                    ? 'text-[#E11D48] dark:text-[#FDA4AF]'
                    : 'text-[#047857] dark:text-[#6EE7B7]'
                }`}
              >
                {liveMetrics.dbCpu}%
              </div>
              <div className="mt-1 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                Normal: 15% – 35%
              </div>
            </div>
          </div>

          {/* Filterable Production Logs */}
          <div className="rounded-2xl bg-[#0B1120] border border-[#1E293B] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#38BDF8]">
                <Terminal className="w-4 h-4" />
                <span>Consola de Logs en Vivo · prod-cluster-us</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(['ALL', 'ERROR', 'DB', 'DEPLOY'] as const).map((flt) => (
                  <button
                    key={flt}
                    type="button"
                    onClick={() => {
                      playSound?.('click');
                      setLogFilter(flt);
                    }}
                    className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-bold transition-colors ${
                      logFilter === flt
                        ? 'bg-[#0EA5E9] text-[#0B1120]'
                        : 'bg-[#16213B] text-[#CBD5E1] hover:bg-[#1E2E52]'
                    }`}
                  >
                    {flt}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 font-mono text-xs overflow-x-auto">
              {visibleLogs.map((entry, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap sm:flex-nowrap items-baseline gap-2 py-1 border-b border-[#1E293B]/60 last:border-0"
                >
                  <span className="text-[#64748B] shrink-0">{entry.time}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold shrink-0 ${
                      entry.level === 'ERROR'
                        ? 'bg-[#E11D48]/20 text-[#FDA4AF]'
                        : entry.level === 'DB'
                          ? 'bg-[#F59E0B]/20 text-[#FCD34D]'
                          : entry.level === 'DEPLOY'
                            ? 'bg-[#0EA5E9]/20 text-[#7DD3FC]'
                            : 'bg-[#334155] text-[#CBD5E1]'
                    }`}
                  >
                    {entry.level}
                  </span>
                  <span className="text-[#38BDF8] shrink-0">[{entry.source}]</span>
                  <span className="text-[#E2E8F0] leading-relaxed">{entry.message}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Incident Decision Card */}
          <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {INCIDENT_PHASES.map((p, idx) => {
                  const answered = Boolean(incidentPicks[p.step]);
                  const active = idx === incidentStepIdx;
                  return (
                    <button
                      key={p.step}
                      type="button"
                      onClick={() => setIncidentStepIdx(idx)}
                      className={`px-3 py-1 rounded-full text-xs font-extrabold border transition-colors ${
                        active
                          ? 'bg-[#0284C7] text-white border-[#0284C7]'
                          : answered
                            ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/30'
                            : 'bg-white dark:bg-[#16213B] text-[#475569] dark:text-[#CBD5E1] border-[#D6E4F5] dark:border-[#263659]'
                      }`}
                    >
                      Fase {p.step}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={resetIncident}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#475569] dark:text-[#94A3B8] hover:text-[#0284C7]"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reiniciar incidente
              </button>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                {currentIncidentPhase.title}
              </h3>
              <p className="mt-1 text-sm text-[#334155] dark:text-[#CBD5E1]">
                {currentIncidentPhase.prompt}
              </p>
            </div>

            <div className="space-y-2.5">
              {currentIncidentPhase.options.map((opt) => {
                const chosen = currentIncidentPickId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handlePickIncident(currentIncidentPhase.step, opt)}
                    className={`w-full text-left rounded-xl border p-4 transition-all ${
                      chosen && opt.isBest
                        ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/15'
                        : chosen && !opt.isBest
                          ? 'border-[#F43F5E] bg-[#FFF1F2] dark:bg-[#E11D48]/15'
                          : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E] hover:border-[#38BDF8]'
                    }`}
                  >
                    <div className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {opt.label}
                    </div>
                    <div className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                      {opt.detail}
                    </div>
                    {chosen && (
                      <div className="mt-2.5 pt-2.5 border-t border-current/15 text-xs font-semibold leading-relaxed text-[#0F172A] dark:text-[#E2E8F0]">
                        {opt.feedback}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {currentIncidentOption && incidentStepIdx < INCIDENT_PHASES.length - 1 && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    playSound?.('step');
                    setIncidentStepIdx((i) => i + 1);
                  }}
                  className="btn-tactile-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold"
                >
                  Siguiente fase <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {incidentAllAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-[#7DD3FC] dark:border-[#0EA5E9]/40 bg-[#F0F9FF] dark:bg-[#0F1E36] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      Resumen On-Call: {incidentBestCount}/{INCIDENT_PHASES.length} decisiones óptimas
                    </span>
                  </div>
                  <p className="text-xs text-[#334155] dark:text-[#CBD5E1]">
                    {incidentBestCount === 3
                      ? 'Protocolo impecable: diagnosticaste con evidencia, mitigaste primero sin bloquear producción y cerraste con un postmortem constructivo.'
                      : 'Revisa las fases donde elegiste una acción riesgosa y vuelve a probar para ver cómo cambian la latencia y la tasa de error.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playSound?.('toggle');
                    setMode('sprint');
                  }}
                  className="btn-tactile-soft px-4 py-2 rounded-full border border-[#0D9488]/40 bg-white dark:bg-[#16213B] text-xs font-extrabold text-[#0D9488] dark:text-[#2DD4BF] shrink-0"
                >
                  Probar Simulador de Sprint →
                </button>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* MODE 2: SPRINT, BUDGET & BUSINESS SIMULATOR */}
      {mode === 'sprint' && (
        <div className="space-y-5">
          {/* 4 Executive Meters */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="surface-tactile rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                <span>Presupuesto</span>
                <DollarSign className="w-4 h-4 text-[#0D9488] dark:text-[#2DD4BF]" />
              </div>
              <div
                className={`mt-1.5 font-mono text-xl font-extrabold tabular-nums ${
                  sprintStats.budget < 1000
                    ? 'text-[#E11D48] dark:text-[#FDA4AF]'
                    : 'text-[#0F172A] dark:text-[#F8FAFC]'
                }`}
              >
                ${sprintStats.budget.toLocaleString()}
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Inicial: $12,000</div>
            </div>

            <div className="surface-tactile rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                <span>Avance MVP</span>
                <TrendingUp className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              </div>
              <div className="mt-1.5 font-mono text-xl font-extrabold tabular-nums text-[#0284C7] dark:text-[#38BDF8]">
                {sprintStats.mvp}%
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
                <div
                  className="h-full bg-[#0EA5E9] transition-all duration-300"
                  style={{ width: `${sprintStats.mvp}%` }}
                />
              </div>
            </div>

            <div className="surface-tactile rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                <span>Calidad / Riesgo</span>
                <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              </div>
              <div
                className={`mt-1.5 font-mono text-xl font-extrabold tabular-nums ${
                  sprintStats.quality < 45
                    ? 'text-[#E11D48] dark:text-[#FDA4AF]'
                    : 'text-[#047857] dark:text-[#6EE7B7]'
                }`}
              >
                {sprintStats.quality}/100
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    sprintStats.quality < 45 ? 'bg-[#E11D48]' : 'bg-[#10B981]'
                  }`}
                  style={{ width: `${sprintStats.quality}%` }}
                />
              </div>
            </div>

            <div className="surface-tactile rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                <span>Moral del Equipo</span>
                <Users className="w-4 h-4 text-[#D97706] dark:text-[#FCD34D]" />
              </div>
              <div
                className={`mt-1.5 font-mono text-xl font-extrabold tabular-nums ${
                  sprintStats.morale < 50
                    ? 'text-[#D97706] dark:text-[#FCD34D]'
                    : 'text-[#0F172A] dark:text-[#F8FAFC]'
                }`}
              >
                {sprintStats.morale}/100
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
                <div
                  className="h-full bg-[#F59E0B] transition-all duration-300"
                  style={{ width: `${sprintStats.morale}%` }}
                />
              </div>
            </div>
          </div>

          {/* Weekly Business & Project Decision */}
          <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {SPRINT_WEEKS.map((w, idx) => {
                  const answered = Boolean(sprintPicks[w.week]);
                  const active = idx === sprintWeekIdx;
                  return (
                    <button
                      key={w.week}
                      type="button"
                      onClick={() => setSprintWeekIdx(idx)}
                      className={`px-3 py-1 rounded-full text-xs font-extrabold border transition-colors ${
                        active
                          ? 'bg-[#0D9488] text-white border-[#0D9488]'
                          : answered
                            ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/30'
                            : 'bg-white dark:bg-[#16213B] text-[#475569] dark:text-[#CBD5E1] border-[#D6E4F5] dark:border-[#263659]'
                      }`}
                    >
                      Sem {w.week}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={resetSprint}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#475569] dark:text-[#94A3B8] hover:text-[#0D9488]"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reiniciar proyecto
              </button>
            </div>

            <div className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0F172A] p-4 space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0D9488] dark:text-[#2DD4BF]">
                <Briefcase className="w-3.5 h-3.5" />
                <span>{currentSprintWeek.role}</span>
              </div>
              <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                {currentSprintWeek.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                {currentSprintWeek.situation}
              </p>
            </div>

            <div className="space-y-2.5">
              {currentSprintWeek.decisions.map((dec) => {
                const chosen = currentSprintPickId === dec.id;
                return (
                  <button
                    key={dec.id}
                    type="button"
                    onClick={() => handlePickSprint(currentSprintWeek.week, dec)}
                    className={`w-full text-left rounded-xl border p-4 transition-all ${
                      chosen
                        ? 'border-[#0D9488] bg-[#F0FDFA] dark:bg-[#0D9488]/15'
                        : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E] hover:border-[#2DD4BF]'
                    }`}
                  >
                    <div className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {dec.label}
                    </div>
                    <div className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                      {dec.rationale}
                    </div>
                    {chosen && (
                      <div className="mt-3 pt-2.5 border-t border-[#0D9488]/20 space-y-2">
                        <p className="text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
                          {dec.outcome}
                        </p>
                        <div className="flex flex-wrap gap-1.5 font-mono text-[11px] font-bold">
                          <span className="px-2 py-0.5 rounded bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155]">
                            Presupuesto: {dec.deltas.budget >= 0 ? '+' : ''}${dec.deltas.budget}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155]">
                            MVP: +{dec.deltas.mvp}%
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155]">
                            Calidad: {dec.deltas.quality >= 0 ? '+' : ''}
                            {dec.deltas.quality}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155]">
                            Moral: {dec.deltas.morale >= 0 ? '+' : ''}
                            {dec.deltas.morale}
                          </span>
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {currentSprintDecision && sprintWeekIdx < SPRINT_WEEKS.length - 1 && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    playSound?.('step');
                    setSprintWeekIdx((i) => i + 1);
                  }}
                  className="btn-tactile-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold"
                >
                  Avanzar a Semana {currentSprintWeek.week + 1}{' '}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {sprintAllAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-[#99F6E4] dark:border-[#0D9488]/40 bg-[#F0FDFA] dark:bg-[#0F2928] p-4 space-y-2"
              >
                <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0F766E] dark:text-[#2DD4BF]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Cierre de Sprint · Evaluación Ejecutiva</span>
                </div>
                <p className="text-xs sm:text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                  {sprintStats.mvp >= 90 &&
                  sprintStats.quality >= 75 &&
                  sprintStats.budget >= 0 &&
                  sprintStats.morale >= 70
                    ? '¡Lanzamiento sobresaliente! Entregaste el MVP dentro de presupuesto, con calidad de producción, datos reales de BI y un equipo sostenible.'
                    : sprintStats.quality < 50
                      ? 'El proyecto salió o avanzó, pero la deuda técnica y los fallos de seguridad ponen en riesgo a la empresa. Prueba priorizar pruebas y seguridad.'
                      : sprintStats.budget < 0
                        ? 'Te quedaste sin presupuesto antes del cierre. Vigila el scope creep y las métricas de vanidad antes de gastar.'
                        : 'Resultado intermedio: el proyecto avanzó, pero aún puedes optimizar la negociación de alcance y la priorización de negocio.'}
                </p>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* Link to Stage 5 Module */}
      {!embedded && onOpenModule && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
            Conecta esta práctica con los módulos de QA, Gestión de Proyectos y BI (Etapa 5).
          </span>
          <button
            type="button"
            onClick={() => {
              playSound?.('step');
              onOpenModule(labMeta.moduleId);
            }}
            className="btn-tactile-soft inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Abrir módulo {labMeta.moduleLabel}
          </button>
        </div>
      )}
    </div>
  );
};
