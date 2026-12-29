import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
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
type EndingKind = 'solid' | 'debt' | 'crisis';

interface IncidentLogEntry {
  time: string;
  level: 'ERROR' | 'DB' | 'DEPLOY' | 'INFO';
  source: string;
  message: string;
}

interface IncidentMetrics {
  errorRate: number;
  latencyMs: number;
  dbCpu: number;
  lostUsd: number;
}

interface IncidentOption {
  id: string;
  label: string;
  detail: string;
  tradeoffTag: string;
  feedback: string;
  metricsAfter: IncidentMetrics;
  addedLogs: IncidentLogEntry[];
  nextNodeId: string;
}

interface IncidentNode {
  id: string;
  turn: 1 | 2 | 3;
  title: string;
  systemStateSummary: string;
  prompt: string;
  options: IncidentOption[];
}

interface IncidentEnding {
  id: string;
  kind: EndingKind;
  title: string;
  summary: string;
  whyItHappened: string;
  keyLesson: string;
}

const INITIAL_INCIDENT_LOGS: IncidentLogEntry[] = [
  {
    time: '18:02:11',
    level: 'DEPLOY',
    source: 'ci-cd',
    message: 'Release v2.14.0 desplegado en producción (commit 9f4a2c: "Historial de pedidos en checkout").',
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
    message: 'CPU DB en 98%. 42 consultas idénticas esperando lectura completa en tabla `orders`.',
  },
  {
    time: '18:07:30',
    level: 'ERROR',
    source: 'alert-bot',
    message: 'ALERTA P1: Tasa de error en /api/checkout subió de 0.2% a 34.8%. Pérdida estimada: ~$420/min.',
  },
];

const INITIAL_INCIDENT_METRICS: IncidentMetrics = {
  errorRate: 34.8,
  latencyMs: 4820,
  dbCpu: 98,
  lostUsd: 2100,
};

const INCIDENT_NODES: Record<string, IncidentNode> = {
  'inc-n1': {
    id: 'inc-n1',
    turn: 1,
    title: 'Turno 1 · Respuesta inicial al incidente P1',
    systemStateSummary:
      'El checkout pierde ~$420/min desde el deploy v2.14.0. PostgreSQL está al 98% de CPU haciendo Seq Scan sobre 1.4M de filas.',
    prompt: '¿Qué acción ejecutas primero sobre el sistema en producción?',
    options: [
      {
        id: 'inc-1-scale',
        label: 'Escalar la API de 4 a 12 pods inmediatamente para absorber el tráfico',
        detail: 'Añade capacidad web sin tocar la versión desplegada ni la base de datos.',
        tradeoffTag: 'Escalar API sin atacar cuello de botella',
        feedback:
          'Al multiplicar pods sin aliviar PostgreSQL, cada nuevo pod abrió conexiones extra y colapsó el límite `max_connections` de la base de datos.',
        metricsAfter: { errorRate: 64.5, latencyMs: 7400, dbCpu: 100, lostUsd: 5400 },
        addedLogs: [
          { time: '18:09:10', level: 'DEPLOY', source: 'k8s-autoscaler', message: 'checkout-api escalado de 4 → 12 réplicas.' },
          { time: '18:09:42', level: 'DB', source: 'postgres-01', message: 'FATAL: sorry, too many clients already (150/150 conexiones activas).' },
          { time: '18:10:01', level: 'ERROR', source: 'checkout-api', message: 'Tasa de error escaló a 64.5% — ahora también falla /api/login y /api/catalog.' },
        ],
        nextNodeId: 'inc-n2-scale',
      },
      {
        id: 'inc-1-rollback',
        label: 'Ejecutar rollback controlado a v2.13.9 y verificar recuperación de métricas',
        detail: 'Operación reversible en < 2 minutos que elimina la consulta nueva sin índice.',
        tradeoffTag: 'Mitigación reversible primero (Rollback)',
        feedback:
          'Mitigación limpia: al volver a v2.13.9 desapareció el Seq Scan, la CPU de la BD cayó al 22% y el checkout recuperó 99.7% de éxito.',
        metricsAfter: { errorRate: 0.3, latencyMs: 145, dbCpu: 22, lostUsd: 2940 },
        addedLogs: [
          { time: '18:09:05', level: 'DEPLOY', source: 'ci-cd', message: 'Rollback iniciado: checkout-api v2.14.0 → v2.13.9.' },
          { time: '18:10:18', level: 'DB', source: 'postgres-01', message: 'CPU DB normalizada en 22%. Pool de conexiones estable (9/50).' },
          { time: '18:10:40', level: 'INFO', source: 'alert-bot', message: 'OK: Tasa de error en /api/checkout bajó a 0.3% (p95: 145 ms).' },
        ],
        nextNodeId: 'inc-n2-rollback',
      },
      {
        id: 'inc-1-hotindex',
        label: 'Ejecutar `CREATE INDEX` directo en producción sobre `orders` ahora mismo',
        detail: 'Intentar acelerar la consulta sin hacer rollback del deploy v2.14.0.',
        tradeoffTag: 'Parche en caliente bloqueante en BD',
        feedback:
          'Sin `CONCURRENTLY`, PostgreSQL tomó un bloqueo de escritura sobre `orders` (1.4M filas) y frenó el 88% de los pagos entrantes.',
        metricsAfter: { errorRate: 88.0, latencyMs: 9500, dbCpu: 100, lostUsd: 6800 },
        addedLogs: [
          { time: '18:09:12', level: 'DB', source: 'postgres-01', message: 'LOCK: CREATE INDEX idx_orders_email bloqueando escrituras en `orders`.' },
          { time: '18:10:04', level: 'ERROR', source: 'checkout-api', message: '88% de POST /api/checkout en timeout esperando lock de tabla `orders`.' },
        ],
        nextNodeId: 'inc-n2-hotpatch',
      },
    ],
  },
  'inc-n2-rollback': {
    id: 'inc-n2-rollback',
    turn: 2,
    title: 'Turno 2 · Servicio estable tras rollback: corrección raíz',
    systemStateSummary:
      'El checkout opera normal (0.3% error, 145 ms). Producto pregunta cómo volver a lanzar la función de historial sin repetir la caída.',
    prompt: 'Con la presión bajo control, ¿cómo corriges la causa raíz antes de redesplegar v2.14.1?',
    options: [
      {
        id: 'inc-2r-concurrent',
        label: 'Crear el índice con `CREATE INDEX CONCURRENTLY`, validar con `EXPLAIN ANALYZE` y activar feature flag al 10% primero',
        detail: 'Evita bloquear escrituras, verifica Index Scan y limita el radio de impacto.',
        tradeoffTag: 'Índice sin bloqueo + despliegue gradual',
        feedback:
          'El índice se construyó sin impacto en ventas; `EXPLAIN ANALYZE` bajó la consulta de 4,820 ms a 6 ms.',
        metricsAfter: { errorRate: 0.2, latencyMs: 132, dbCpu: 20, lostUsd: 2940 },
        addedLogs: [
          { time: '18:22:00', level: 'DB', source: 'postgres-01', message: 'CREATE INDEX CONCURRENTLY completado (0 bloqueos). EXPLAIN: Index Scan 6.2 ms.' },
          { time: '18:25:10', level: 'DEPLOY', source: 'ci-cd', message: 'v2.14.1 desplegado con canary 10% → 100%. Sin alertas.' },
        ],
        nextNodeId: 'inc-n3-postmortem',
      },
      {
        id: 'inc-2r-cachehack',
        label: 'Mantener la consulta sin índice, pero poner un caché en memoria de 60s en cada pod y subir ya',
        detail: 'Más rápido que tocar migraciones de BD, aunque cada expiración vuelve a golpear la tabla.',
        tradeoffTag: 'Parche de caché sin arreglar query',
        feedback:
          'El checkout resiste tráfico normal, pero cada vez que expira el caché o entra un cliente nuevo la latencia salta a 4 segundos.',
        metricsAfter: { errorRate: 1.8, latencyMs: 920, dbCpu: 61, lostUsd: 3500 },
        addedLogs: [
          { time: '18:24:00', level: 'DEPLOY', source: 'ci-cd', message: 'v2.14.1 desplegado con caché local TTL=60s (sin índice en DB).' },
          { time: '18:27:15', level: 'DB', source: 'postgres-01', message: 'WARN picos periódicos de CPU (61%) por cache miss en clientes nuevos.' },
        ],
        nextNodeId: 'inc-n3-recovery',
      },
    ],
  },
  'inc-n2-hotpatch': {
    id: 'inc-n2-hotpatch',
    turn: 2,
    title: 'Turno 2 · Bloqueo crítico en tabla `orders`',
    systemStateSummary:
      'El `CREATE INDEX` bloqueante detuvo casi todas las ventas (88% error, CPU 100%). Cada minuto perdido cuesta ~$800.',
    prompt: 'Los clientes no pueden pagar y soporte está colapsado. ¿Cómo rompes el bloqueo?',
    options: [
      {
        id: 'inc-2h-cancel',
        label: 'Cancelar el PID de `CREATE INDEX` (`pg_cancel_backend`) y ejecutar rollback inmediato a v2.13.9',
        detail: 'Libera la tabla en segundos y restaura el flujo de ventas.',
        tradeoffTag: 'Contención inmediata + rollback',
        feedback:
          'Al cancelar el bloqueo y revertir a v2.13.9, el checkout volvió a responder en 90 segundos, aunque el incidente duró 8 minutos críticos.',
        metricsAfter: { errorRate: 0.5, latencyMs: 180, dbCpu: 26, lostUsd: 7900 },
        addedLogs: [
          { time: '18:11:20', level: 'DB', source: 'postgres-01', message: 'pg_cancel_backend(4821): lock liberado en tabla `orders`.' },
          { time: '18:12:45', level: 'DEPLOY', source: 'ci-cd', message: 'Rollback v2.13.9 activo. Tasa de error baja a 0.5%.' },
        ],
        nextNodeId: 'inc-n3-recovery',
      },
      {
        id: 'inc-2h-wait',
        label: 'Esperar a que termine `CREATE INDEX` y reiniciar PostgreSQL si tarda más de 5 minutos',
        detail: 'Apostar a que el índice termine antes de que expire todo el tráfico.',
        tradeoffTag: 'Esperar bloqueo / reinicio brusco',
        feedback:
          'Reiniciar la base de datos bajo carga disparó recuperación de WAL y dejó el checkout caído 18 minutos completos.',
        metricsAfter: { errorRate: 95.0, latencyMs: 12000, dbCpu: 92, lostUsd: 16400 },
        addedLogs: [
          { time: '18:16:00', level: 'ERROR', source: 'postgres-01', message: 'Reinicio forzado en curso — recovery WAL activo (checkout offline).' },
          { time: '18:22:30', level: 'ERROR', source: 'alert-bot', message: 'ESCALAMIENTO EJECUTIVO: 18 min de caída total en checkout.' },
        ],
        nextNodeId: 'inc-n3-crisis',
      },
    ],
  },
  'inc-n2-scale': {
    id: 'inc-n2-scale',
    turn: 2,
    title: 'Turno 2 · Efecto cascada por saturación de conexiones',
    systemStateSummary:
      'Escalar a 12 pods agotó `max_connections` (150/150) en PostgreSQL y arrastró también `/api/login` y `/api/catalog` (64.5% error).',
    prompt: 'Ahora fallan 3 servicios por culpa del pool de BD. ¿Qué haces para frenar el efecto cascada?',
    options: [
      {
        id: 'inc-2s-rollback',
        label: 'Volver a 4 pods, ejecutar rollback a v2.13.9 y limitar el pool por instancia',
        detail: 'Corta la tormenta de conexiones y elimina la consulta culpable.',
        tradeoffTag: 'Frenar tormenta + rollback',
        feedback:
          'Login y catálogo se recuperan en 2 minutos junto con checkout, aunque la caída dejó 10 minutos de impacto visible.',
        metricsAfter: { errorRate: 0.4, latencyMs: 170, dbCpu: 25, lostUsd: 6900 },
        addedLogs: [
          { time: '18:12:10', level: 'DEPLOY', source: 'k8s-autoscaler', message: 'checkout-api reducido a 4 réplicas + rollback a v2.13.9.' },
          { time: '18:13:40', level: 'INFO', source: 'alert-bot', message: 'Servicios /login, /catalog y /checkout restaurados (0.4% error).' },
        ],
        nextNodeId: 'inc-n3-recovery',
      },
      {
        id: 'inc-2s-maxconn',
        label: 'Subir `max_connections` en PostgreSQL a 500 y mantener los 12 pods en v2.14.0',
        detail: 'Dar más conexiones a la BD sin quitar el Seq Scan.',
        tradeoffTag: 'Aumentar conexiones sin arreglar CPU',
        feedback:
          '500 conexiones compitiendo por disco y CPU tumbaron PostgreSQL por falta de memoria (OOM Killer).',
        metricsAfter: { errorRate: 99.0, latencyMs: 15000, dbCpu: 100, lostUsd: 18900 },
        addedLogs: [
          { time: '18:14:05', level: 'DB', source: 'postgres-01', message: 'CRITICAL: Out of Memory (OOM) — proceso postgres terminado por kernel.' },
          { time: '18:15:10', level: 'ERROR', source: 'alert-bot', message: 'CAÍDA TOTAL P0: toda la plataforma sin conexión a base de datos.' },
        ],
        nextNodeId: 'inc-n3-crisis',
      },
    ],
  },
  'inc-n3-postmortem': {
    id: 'inc-n3-postmortem',
    turn: 3,
    title: 'Turno 3 · Cierre y prevención estructural',
    systemStateSummary:
      'El servicio se recuperó rápido y v2.14.1 ya corre con Index Scan (6 ms). Falta cerrar el postmortem con el equipo y dirección.',
    prompt: '¿Cómo cierras el incidente para evitar que vuelva a suceder?',
    options: [
      {
        id: 'inc-3p-blameless',
        label: 'Publicar postmortem sin culpas con 2 barreras automáticas: chequeo `EXPLAIN` en CI + alertas de slow_query',
        detail: 'Ataca el proceso que dejó pasar la consulta sin índice, no a la persona.',
        tradeoffTag: 'Postmortem sin culpas + barreras CI',
        feedback:
          'Dirección recibe un reporte claro del impacto y el equipo añade validación automática de índices en PRs.',
        metricsAfter: { errorRate: 0.2, latencyMs: 128, dbCpu: 19, lostUsd: 2940 },
        addedLogs: [
          { time: '19:00:00', level: 'INFO', source: 'sre-ops', message: 'Postmortem #42 publicado: +chequeo EXPLAIN en CI y regla CONCURRENTLY obligatoria.' },
        ],
        nextNodeId: 'inc-end-solid',
      },
      {
        id: 'inc-3p-blame',
        label: 'Enviar correo señalando al autor del commit 9f4a2c y exigir aprobación manual del gerente para cada deploy',
        detail: 'Añade fricción burocrática sin automatizar la detección de slow queries.',
        tradeoffTag: 'Cultura de culpa + cuello de botella manual',
        feedback:
          'Los deploys se vuelven 3 veces más lentos y el equipo oculta errores pequeños por miedo a represalias.',
        metricsAfter: { errorRate: 0.2, latencyMs: 132, dbCpu: 20, lostUsd: 2940 },
        addedLogs: [
          { time: '19:05:00', level: 'INFO', source: 'sre-ops', message: 'Nueva política manual activada; sin cambios en pruebas automáticas.' },
        ],
        nextNodeId: 'inc-end-debt',
      },
    ],
  },
  'inc-n3-recovery': {
    id: 'inc-n3-recovery',
    turn: 3,
    title: 'Turno 3 · Recuperación con secuelas operativas',
    systemStateSummary:
      'El sistema ya responde, pero el incidente dejó pérdidas moderadas o deuda de rendimiento pendiente.',
    prompt: '¿Qué priorizas en las próximas 24 horas?',
    options: [
      {
        id: 'inc-3r-fix',
        label: 'Documentar el incidente con transparencia, programar el índice `CONCURRENTLY` y añadir límite de pool + pruebas de carga',
        detail: 'Convierte el susto en mejoras reales del sistema.',
        tradeoffTag: 'Plan de remediación verificable',
        feedback:
          'Se contienen los riesgos futuros, aunque el incidente inicial ya dejó costo económico y desgaste.',
        metricsAfter: { errorRate: 0.3, latencyMs: 155, dbCpu: 23, lostUsd: 6900 },
        addedLogs: [
          { time: '19:20:00', level: 'INFO', source: 'sre-ops', message: 'Plan de remediación aprobado: índice CONCURRENTLY + límites PgBouncer.' },
        ],
        nextNodeId: 'inc-end-debt',
      },
      {
        id: 'inc-3r-forget',
        label: 'Cerrar la alerta ahora que bajó el error y seguir con las tareas del sprint sin postmortem',
        detail: 'Ahorra 1 hora hoy, pero deja la misma trampa intacta para el próximo pico.',
        tradeoffTag: 'Cerrar sin remediar causa raíz',
        feedback:
          'Al viernes siguiente, una campaña de marketing dispara la misma consulta lenta y tumba el checkout otra vez.',
        metricsAfter: { errorRate: 41.0, latencyMs: 5400, dbCpu: 97, lostUsd: 14200 },
        addedLogs: [
          { time: 'Viernes 19:10', level: 'ERROR', source: 'alert-bot', message: 'REINCIDENCIA P1: mismo cuello de botella en `orders` durante campaña.' },
        ],
        nextNodeId: 'inc-end-crisis',
      },
    ],
  },
  'inc-n3-crisis': {
    id: 'inc-n3-crisis',
    turn: 3,
    title: 'Turno 3 · Contención de caída P0 y comunicación ejecutiva',
    systemStateSummary:
      'La plataforma sufrió una caída total (P0) con pérdidas superiores a $16,000 y dirección exige estatus en vivo.',
    prompt: '¿Cómo lideras la salida de la crisis ahora?',
    options: [
      {
        id: 'inc-3c-warroom',
        label: 'Activar protocolo P0: aislar v2.14.0, restaurar BD en modo solo-lectura verificada y enviar boletines cada 15 min a negocio',
        detail: 'Ordena la recuperación paso a paso con comunicación honesta.',
        tradeoffTag: 'Recuperación ordenada P0',
        feedback:
          'Logran levantar la plataforma tras 25 minutos, pero el incidente activa auditoría formal y compensaciones a clientes.',
        metricsAfter: { errorRate: 1.2, latencyMs: 310, dbCpu: 38, lostUsd: 17500 },
        addedLogs: [
          { time: '18:38:00', level: 'INFO', source: 'war-room', message: 'Servicio restaurado en v2.13.9. Auditoría post-incidente P0 programada.' },
        ],
        nextNodeId: 'inc-end-crisis',
      },
      {
        id: 'inc-3c-silent',
        label: 'No avisar a negocio hasta que vuelva a funcionar para evitar más presión en el chat',
        detail: 'Deja a clientes y soporte sin información durante la caída total.',
        tradeoffTag: 'Silencio durante caída P0',
        feedback:
          'Clientes publican la caída en redes sociales antes de que soporte sepa qué responder, multiplicando el daño reputacional.',
        metricsAfter: { errorRate: 12.0, latencyMs: 2400, dbCpu: 75, lostUsd: 24500 },
        addedLogs: [
          { time: '18:45:00', level: 'ERROR', source: 'support-chat', message: 'Crisis reputacional: clientes reportan cobros duplicados sin aviso oficial.' },
        ],
        nextNodeId: 'inc-end-crisis',
      },
    ],
  },
};

const INCIDENT_ENDINGS: Record<string, IncidentEnding> = {
  'inc-end-solid': {
    id: 'inc-end-solid',
    kind: 'solid',
    title: 'Resolución sólida · Mitigación rápida y sistema más fuerte',
    summary:
      'Priorizaste estabilizar el servicio con un rollback reversible, corregiste la causa raíz sin bloquear la tabla (`CONCURRENTLY`) y dejaste barreras automáticas en CI.',
    whyItHappened:
      'En producción, mitigar primero y depurar después protege ingresos y permite tomar decisiones técnicas limpias sin pánico.',
    keyLesson: 'Estándar SRE: Rollback rápido → Índice `CONCURRENTLY` + `EXPLAIN` → Postmortem sin culpas.',
  },
  'inc-end-debt': {
    id: 'inc-end-debt',
    kind: 'debt',
    title: 'Resolución con deuda · Servicio restaurado con costo oculto',
    summary:
      'El checkout volvió a operar, pero un paso en falso inicial (escalar sin diagnosticar, parche temporal o cultura de culpa) elevó el costo o dejó fragilidad en el proceso.',
    whyItHappened:
      'Atacar síntomas sin leer los logs o cerrar incidentes con controles manuales deja la puerta abierta a futuros problemas.',
    keyLesson: 'Verifica siempre el cuello de botella real en métricas/logs antes de escalar o parchear.',
  },
  'inc-end-crisis': {
    id: 'inc-end-crisis',
    kind: 'crisis',
    title: 'Escalamiento / Crisis · Caída prolongada y pérdidas altas',
    summary:
      'Las acciones bajo presión (bloqueo de tabla, saturación de conexiones u omitir el postmortem) amplificaron el incidente a una caída P0 o reincidencia.',
    whyItHappened:
      'Cuando una base de datos está saturada, añadir más pods o ejecutar DDL bloqueante multiplica el colapso en cascada.',
    keyLesson: 'Ante saturación de BD, reduce la carga (rollback/rate limit) primero; nunca ejecutes cambios bloqueantes a ciegas.',
  },
};

// =========================================================================
// MODO 2: SPRINT DE PRODUCTO Y NEGOCIO (Árbol ramificado de 3 turnos + 3 finales)
// =========================================================================
interface SprintMetrics {
  budget: number;
  mvp: number;
  quality: number;
  morale: number;
}

interface SprintOption {
  id: string;
  label: string;
  rationale: string;
  tradeoffTag: string;
  deltas: SprintMetrics;
  outcome: string;
  nextNodeId: string;
}

interface SprintNode {
  id: string;
  turn: 1 | 2 | 3;
  weekLabel: string;
  role: string;
  situation: string;
  options: SprintOption[];
}

interface SprintEnding {
  id: string;
  kind: EndingKind;
  title: string;
  summary: string;
  whyItHappened: string;
  keyLesson: string;
}

const INITIAL_SPRINT_METRICS: SprintMetrics = {
  budget: 12000,
  mvp: 0,
  quality: 80,
  morale: 80,
};

const SPRINT_NODES: Record<string, SprintNode> = {
  'spr-n1': {
    id: 'spr-n1',
    turn: 1,
    weekLabel: 'Semana 1 · Scope Creep comercial',
    role: 'Cliente B2B + Dirección Comercial',
    situation:
      'Tienes $12,000 y 4 semanas para lanzar el MVP de pedidos. El cliente llama emocionado: "Necesitamos agregar facturación electrónica multi-país para la misma fecha, sin cambiar el presupuesto".',
    options: [
      {
        id: 'spr-1-accept',
        label: 'Decir "sí a todo" para cerrar rápido y pedir horas extra al equipo',
        rationale: 'Evita una negociación incómoda hoy, pero infla el alcance 45%.',
        tradeoffTag: 'Aceptar scope creep sin presupuesto',
        deltas: { budget: -3400, mvp: 20, quality: -20, morale: -22 },
        outcome: 'El equipo entra en modo pánico y comienza a saltarse revisiones y pruebas.',
        nextNodeId: 'spr-n2-crunch',
      },
      {
        id: 'spr-1-negotiate',
        label: 'Proteger el MVP en Fase 1 y cotizar facturación multi-país como Fase 2 (o intercambiar alcance equivalente)',
        rationale: 'Aplica el triángulo alcance-tiempo-costo con transparencia.',
        tradeoffTag: 'Negociación de alcance con datos',
        deltas: { budget: -2600, mvp: 32, quality: 5, morale: 6 },
        outcome: 'El cliente acepta lanzar el MVP sólido a tiempo y deja facturación en el backlog de Fase 2.',
        nextNodeId: 'spr-n2-clean',
      },
      {
        id: 'spr-1-rigid',
        label: 'Responder un "No está en el contrato, no se puede" seco por correo',
        rationale: 'Bloquea el scope creep, pero deteriora la relación comercial.',
        tradeoffTag: 'Rechazo rígido sin alternativa',
        deltas: { budget: -2600, mvp: 28, quality: 0, morale: -6 },
        outcome: 'El cliente escala una queja a Dirección Comercial y exige una auditoría de avance en Semana 2.',
        nextNodeId: 'spr-n2-conflict',
      },
    ],
  },
  'spr-n2-clean': {
    id: 'spr-n2-clean',
    turn: 2,
    weekLabel: 'Semana 2 · Deuda técnica en el módulo de cobros',
    role: 'Tech Lead + QA',
    situation:
      'El MVP va en ritmo, pero el módulo de cobros tiene 0 tests automatizados y código duplicado. QA avisa que cada ajuste rompe otro flujo.',
    options: [
      {
        id: 'spr-2c-tests',
        label: 'Invertir 1.5 días en tests unitarios de cobros y refactor puntual del flujo crítico',
        rationale: 'Previene bugs costosos en producción sin sobrediseñar.',
        tradeoffTag: 'Invertir en pruebas críticas',
        deltas: { budget: -2800, mvp: 34, quality: 14, morale: 6 },
        outcome: 'Las pruebas atrapan 3 bugs de decimales antes de staging. El ritmo de cierre queda muy estable.',
        nextNodeId: 'spr-n3-launch',
      },
      {
        id: 'spr-2c-rush',
        label: 'Seguir sumando pantallas nuevas y "hacer tests después del lanzamiento"',
        rationale: 'Acelera el avance visual hoy, acumulando riesgo silencioso.',
        tradeoffTag: 'Posponer pruebas por velocidad aparente',
        deltas: { budget: -2700, mvp: 40, quality: -22, morale: -8 },
        outcome: 'La demo luce avanzada, pero en Semana 3 aparecen regresiones aleatorias en cobros.',
        nextNodeId: 'spr-n3-rescue',
      },
    ],
  },
  'spr-n2-crunch': {
    id: 'spr-n2-crunch',
    turn: 2,
    weekLabel: 'Semana 2 · Desborde de alcance y fatiga',
    role: 'Tech Lead + Equipo Dev',
    situation:
      'Tras aceptar facturación multi-país, llevan 12 bugs abiertos, 0 tests y el equipo ya trabaja noches. No llegarán con ambos módulos terminados.',
    options: [
      {
        id: 'spr-2cr-reset',
        label: 'Sincerar el desvío hoy con el cliente y mover facturación a Fase 2 para rescatar el MVP',
        rationale: 'Asume una conversación incómoda antes de quemar todo el presupuesto.',
        tradeoffTag: 'Recorte honesto a mitad de sprint',
        deltas: { budget: -3000, mvp: 32, quality: 6, morale: 4 },
        outcome: 'El cliente se molesta al inicio, pero acepta salvar la fecha del MVP principal.',
        nextNodeId: 'spr-n3-rescue',
      },
      {
        id: 'spr-2cr-push',
        label: 'Contratar freelancers de emergencia y mantener horas extra todo el mes',
        rationale: 'Intenta comprar velocidad a fuerza de presupuesto y fatiga (Ley de Brooks).',
        tradeoffTag: 'Sobrecosto + crunch extremo',
        deltas: { budget: -5200, mvp: 22, quality: -18, morale: -20 },
        outcome: 'El onboarding frena al equipo senior, se agota el presupuesto y la calidad cae en picada.',
        nextNodeId: 'spr-n3-emergency',
      },
    ],
  },
  'spr-n2-conflict': {
    id: 'spr-n2-conflict',
    turn: 2,
    weekLabel: 'Semana 2 · Tensión comercial y demo adelantada',
    role: 'Cliente B2B + Dirección Comercial',
    situation:
      'El cliente desconfía del equipo tras el correo seco y exige ver avance real mañana + una hoja de ruta clara para su facturación.',
    options: [
      {
        id: 'spr-2co-align',
        label: 'Presentar demo transparente del MVP + roadmap fechado para Fase 2 de facturación',
        rationale: 'Reconstruye confianza mostrando producto real y opciones concretas.',
        tradeoffTag: 'Demo real + hoja de ruta clara',
        deltas: { budget: -2700, mvp: 34, quality: 6, morale: 4 },
        outcome: 'Al ver el flujo funcionando y fechas claras, el cliente baja la tensión y vuelve a colaborar.',
        nextNodeId: 'spr-n3-launch',
      },
      {
        id: 'spr-2co-fake',
        label: 'Armar pantallas maquilladas sin backend real para salir del paso en la demo',
        rationale: 'Calma la junta de hoy pero crea expectativas falsas.',
        tradeoffTag: 'Demo maquillada (deuda de confianza)',
        deltas: { budget: -3100, mvp: 16, quality: -16, morale: -12 },
        outcome: 'El cliente asume que el sistema casi está listo y pide adelantar la salida a producción.',
        nextNodeId: 'spr-n3-emergency',
      },
    ],
  },
  'spr-n3-launch': {
    id: 'spr-n3-launch',
    turn: 3,
    weekLabel: 'Semana 4 · Decisión de salida a producción',
    role: 'Equipo completo + Operaciones',
    situation:
      'El MVP está al 96%, dentro de presupuesto y con pruebas en verde. Falta decidir la estrategia de lanzamiento.',
    options: [
      {
        id: 'spr-3l-canary',
        label: 'Lanzar con rollout gradual (15% de clientes), alertas de error y plan de rollback probado',
        rationale: 'Cierra con disciplina de producción y métricas observables.',
        tradeoffTag: 'Despliegue gradual + observabilidad',
        deltas: { budget: -2200, mvp: 34, quality: 8, morale: 8 },
        outcome: 'Lanzamiento sin incidentes críticos, margen financiero intacto y cliente firma Fase 2.',
        nextNodeId: 'spr-end-solid',
      },
      {
        id: 'spr-3l-bigbang',
        label: 'Activar al 100% de clientes el viernes a las 6 PM sin alertas configuradas',
        rationale: 'Ahorra medio día de configuración, pero expone a toda la base de golpe.',
        tradeoffTag: 'Big-bang viernes sin alertas',
        deltas: { budget: -2400, mvp: 34, quality: -14, morale: -12 },
        outcome: 'Un bug menor de zona horaria afecta facturas todo el fin de semana hasta que soporte avisa el lunes.',
        nextNodeId: 'spr-end-debt',
      },
    ],
  },
  'spr-n3-rescue': {
    id: 'spr-n3-rescue',
    turn: 3,
    weekLabel: 'Semana 4 · Cierre apretado con deuda acumulada',
    role: 'QA + Dirección de Producto',
    situation:
      'Llegaron a Semana 4 con el MVP funcional pero frágil en cobros o sin tests completos.',
    options: [
      {
        id: 'spr-3r-stabilize',
        label: 'Congelar funciones nuevas 3 días, cerrar bugs críticos de cobros y lanzar versión acotada estable',
        rationale: 'Protege la confiabilidad del lanzamiento aunque quede deuda por pagar en Semana 5.',
        tradeoffTag: 'Congelar alcance y estabilizar',
        deltas: { budget: -2600, mvp: 30, quality: 8, morale: 0 },
        outcome: 'El MVP sale a producción estable, aunque el equipo necesita un sprint de limpieza.',
        nextNodeId: 'spr-end-debt',
      },
      {
        id: 'spr-3r-shipbroken',
        label: 'Lanzar todo igual para cumplir la fecha y parchear bugs en vivo con los usuarios',
        rationale: 'Cumple la fecha en papel, pero traslada QA a los clientes reales.',
        tradeoffTag: 'Lanzar roto para cumplir fecha',
        deltas: { budget: -3200, mvp: 24, quality: -22, morale: -16 },
        outcome: 'Múltiples cobros fallan el primer día y el cliente exige reembolso parcial.',
        nextNodeId: 'spr-end-crisis',
      },
    ],
  },
  'spr-n3-emergency': {
    id: 'spr-n3-emergency',
    turn: 3,
    weekLabel: 'Semana 4 · Presupuesto agotado y producto inestable',
    role: 'Dirección General + Cliente B2B',
    situation:
      'El sobrecosto, la demo maquillada o el crunch dejaron el proyecto sin margen financiero y con fallos severos en staging.',
    options: [
      {
        id: 'spr-3e-delay',
        label: 'Pedir prórroga transparente de 2 semanas con plan de saneamiento técnico sin más horas extra',
        rationale: 'Evita lanzar un sistema roto aunque golpee la rentabilidad del proyecto.',
        tradeoffTag: 'Prórroga honesta de saneamiento',
        deltas: { budget: -1800, mvp: 20, quality: 10, morale: 2 },
        outcome: 'Evitan una catástrofe en producción, pero el proyecto cierra con pérdida financiera y confianza dañada.',
        nextNodeId: 'spr-end-crisis',
      },
      {
        id: 'spr-3e-force',
        label: 'Forzar el lanzamiento hoy con las funciones a medias para facturar el hito',
        rationale: 'Prioriza el cobro inmediato a costa de la operación del cliente.',
        tradeoffTag: 'Lanzamiento forzado sin calidad',
        deltas: { budget: -2500, mvp: 10, quality: -25, morale: -20 },
        outcome: 'El cliente detiene la operación al día siguiente y rescinde el contrato.',
        nextNodeId: 'spr-end-crisis',
      },
    ],
  },
};

const SPRINT_ENDINGS: Record<string, SprintEnding> = {
  'spr-end-solid': {
    id: 'spr-end-solid',
    kind: 'solid',
    title: 'Resolución sólida · MVP rentable, estable y equipo sostenible',
    summary:
      'Negociaste el alcance con transparencia, protegiste el flujo crítico con pruebas y lanzaste de forma gradual con métricas reales.',
    whyItHappened:
      'Equilibraste negocio, ingeniería y bienestar del equipo: cada decisión redujo riesgo en lugar de esconderlo.',
    keyLesson: 'Un MVP exitoso se define por entregar valor confiable a tiempo, no por decir sí a todo.',
  },
  'spr-end-debt': {
    id: 'spr-end-debt',
    kind: 'debt',
    title: 'Resolución con deuda · MVP entregado con costo oculto',
    summary:
      'El producto salió a producción, pero posponer pruebas, aceptar scope creep inicial o lanzar en big-bang dejó deuda técnica y desgaste que frenarán el siguiente sprint.',
    whyItHappened:
      'Los atajos en Semana 1–2 siempre se cobran con intereses al momento de desplegar.',
    keyLesson: 'La velocidad sostenible requiere cuidar pruebas críticas y estrategia de despliegue.',
  },
  'spr-end-crisis': {
    id: 'spr-end-crisis',
    kind: 'crisis',
    title: 'Escalamiento / Crisis · Sobrecosto, retraso o falla en lanzamiento',
    summary:
      'La acumulación de alcance no negociado, crunch o demos irreales llevó a sobrecosto severo, prórroga forzada o pérdida de confianza comercial.',
    whyItHappened:
      'Ocultar el costo real del alcance y la deuda técnica termina convirtiendo un proyecto viable en una crisis comercial.',
    keyLesson: 'Negociar con datos en Semana 1 es siempre más barato que rescatar un proyecto en Semana 4.',
  },
};

function getEndingStyle(kind: EndingKind) {
  if (kind === 'solid') {
    return {
      label: 'Resolución sólida',
      badge: 'bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/30',
      box: 'border-[#A7F3D0] dark:border-[#10B981]/35 bg-[#ECFDF5]/60 dark:bg-[#10B981]/10',
    };
  }
  if (kind === 'debt') {
    return {
      label: 'Resolución con deuda / costo oculto',
      badge: 'bg-[#FEF3C7] dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FCD34D] border-[#FDE68A] dark:border-[#F59E0B]/30',
      box: 'border-[#FDE68A] dark:border-[#F59E0B]/35 bg-[#FFFBEB]/70 dark:bg-[#F59E0B]/10',
    };
  }
  return {
    label: 'Escalamiento / Crisis',
    badge: 'bg-[#FFF1F2] dark:bg-[#E11D48]/15 text-[#BE123C] dark:text-[#FDA4AF] border-[#FECDD3] dark:border-[#E11D48]/30',
    box: 'border-[#FECDD3] dark:border-[#E11D48]/35 bg-[#FFF1F2]/70 dark:bg-[#E11D48]/10',
  };
}

export const ProductionOpsBizLab: React.FC<ProductionOpsBizLabProps> = ({
  embedded = false,
  initialPreset,
  caption,
  playSound,
  onOpenModule,
  onMarkTried,
  onOpenFullSimulator,
}) => {
  const defaultMode: SimMode = initialPreset === 'sprint' ? 'sprint' : 'incident';
  const [mode, setMode] = useState<SimMode>(defaultMode);
  const [logFilter, setLogFilter] = useState<LogFilter>('ALL');

  // Branching state: Incident mode
  const [incNodeId, setIncNodeId] = useState<string>('inc-n1');
  const [incEndingId, setIncEndingId] = useState<string | null>(null);
  const [incMetrics, setIncMetrics] = useState<IncidentMetrics>(INITIAL_INCIDENT_METRICS);
  const [incLogs, setIncLogs] = useState<IncidentLogEntry[]>(INITIAL_INCIDENT_LOGS);
  const [incHistory, setIncHistory] = useState<
    Array<{ turn: number; tradeoffTag: string; feedback: string; errorRate: number }>
  >([]);

  // Branching state: Sprint mode
  const [sprNodeId, setSprNodeId] = useState<string>('spr-n1');
  const [sprEndingId, setSprEndingId] = useState<string | null>(null);
  const [sprMetrics, setSprMetrics] = useState<SprintMetrics>(INITIAL_SPRINT_METRICS);
  const [sprHistory, setSprHistory] = useState<
    Array<{ turn: number; weekLabel: string; tradeoffTag: string; outcome: string }>
  >([]);

  const filteredLogs = useMemo(() => {
    if (logFilter === 'ALL') return incLogs;
    return incLogs.filter((l) => l.level === logFilter);
  }, [incLogs, logFilter]);

  const activeIncNode = incEndingId ? null : INCIDENT_NODES[incNodeId];
  const activeIncEnding = incEndingId ? INCIDENT_ENDINGS[incEndingId] : null;

  const activeSprNode = sprEndingId ? null : SPRINT_NODES[sprNodeId];
  const activeSprEnding = sprEndingId ? SPRINT_ENDINGS[sprEndingId] : null;

  const handleChooseIncident = (opt: IncidentOption) => {
    if (!activeIncNode) return;
    onMarkTried?.('prodops');
    setIncMetrics(opt.metricsAfter);
    setIncLogs((prev) => [...prev, ...opt.addedLogs]);
    setIncHistory((prev) => [
      ...prev,
      {
        turn: activeIncNode.turn,
        tradeoffTag: opt.tradeoffTag,
        feedback: opt.feedback,
        errorRate: opt.metricsAfter.errorRate,
      },
    ]);

    if (INCIDENT_ENDINGS[opt.nextNodeId]) {
      setIncEndingId(opt.nextNodeId);
      const kind = INCIDENT_ENDINGS[opt.nextNodeId].kind;
      playSound?.(kind === 'solid' ? 'success' : kind === 'crisis' ? 'error' : 'step');
    } else {
      setIncNodeId(opt.nextNodeId);
      playSound?.(opt.metricsAfter.errorRate < incMetrics.errorRate ? 'success' : 'error');
    }
  };

  const resetIncident = () => {
    playSound?.('click');
    setIncNodeId('inc-n1');
    setIncEndingId(null);
    setIncMetrics(INITIAL_INCIDENT_METRICS);
    setIncLogs(INITIAL_INCIDENT_LOGS);
    setIncHistory([]);
    setLogFilter('ALL');
  };

  const handleChooseSprint = (opt: SprintOption) => {
    if (!activeSprNode) return;
    onMarkTried?.('prodops');
    setSprMetrics((prev) => ({
      budget: prev.budget + opt.deltas.budget,
      mvp: Math.max(0, Math.min(100, prev.mvp + opt.deltas.mvp)),
      quality: Math.max(0, Math.min(100, prev.quality + opt.deltas.quality)),
      morale: Math.max(0, Math.min(100, prev.morale + opt.deltas.morale)),
    }));
    setSprHistory((prev) => [
      ...prev,
      {
        turn: activeSprNode.turn,
        weekLabel: activeSprNode.weekLabel,
        tradeoffTag: opt.tradeoffTag,
        outcome: opt.outcome,
      },
    ]);

    if (SPRINT_ENDINGS[opt.nextNodeId]) {
      setSprEndingId(opt.nextNodeId);
      const kind = SPRINT_ENDINGS[opt.nextNodeId].kind;
      playSound?.(kind === 'solid' ? 'success' : kind === 'crisis' ? 'error' : 'step');
    } else {
      setSprNodeId(opt.nextNodeId);
      playSound?.(opt.deltas.quality >= 0 ? 'step' : 'error');
    }
  };

  const resetSprint = () => {
    playSound?.('click');
    setSprNodeId('spr-n1');
    setSprEndingId(null);
    setSprMetrics(INITIAL_SPRINT_METRICS);
    setSprHistory([]);
  };

  const meta = LAB_BY_ID.prodops;

  return (
    <div className="space-y-5">
      {/* Header + Mode Switch */}
      <div className="surface-tactile rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
            {embedded
              ? 'Simulador embebido · Árbol de decisiones real'
              : 'Simulador de Producción y Empresa · Árbol de decisiones real'}
          </div>
          <h2 className="mt-1 text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            {meta.title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1]">
            {caption ??
              'Cada decisión modifica en vivo los logs, las métricas y las opciones disponibles del siguiente turno.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-[#F1F5F9] dark:bg-[#0B1120] border border-[#D6E4F5] dark:border-[#233252]">
            <button
              type="button"
              onClick={() => {
                playSound?.('toggle');
                setMode('incident');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 transition-all ${
                mode === 'incident'
                  ? 'atlas-pastel-active'
                  : 'text-[#475569] dark:text-[#CBD5E1]'
              }`}
            >
              <Server className="w-3.5 h-3.5" />
              Incidente P1 (SRE)
            </button>
            <button
              type="button"
              onClick={() => {
                playSound?.('toggle');
                setMode('sprint');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 transition-all ${
                mode === 'sprint'
                  ? 'atlas-pastel-active'
                  : 'text-[#475569] dark:text-[#CBD5E1]'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              Sprint y Negocio
            </button>
          </div>

          {embedded && onOpenFullSimulator && (
            <button
              type="button"
              onClick={onOpenFullSimulator}
              className="btn-tactile-soft inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]"
            >
              Pantalla completa <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* MODE 1: INCIDENT P1 BRANCHING TREE */}
      {mode === 'incident' && (
        <div className="space-y-5">
          {/* Live Telemetry */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="surface-tactile rounded-2xl p-4">
              <div className="text-[11px] font-bold uppercase text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#E11D48]" /> Error /checkout
              </div>
              <div
                className={`mt-1 font-mono text-2xl font-extrabold tabular-nums ${
                  incMetrics.errorRate > 5
                    ? 'text-[#E11D48] dark:text-[#FB7185]'
                    : 'text-[#059669] dark:text-[#34D399]'
                }`}
              >
                {incMetrics.errorRate.toFixed(1)}%
              </div>
            </div>
            <div className="surface-tactile rounded-2xl p-4">
              <div className="text-[11px] font-bold uppercase text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#0284C7]" /> Latencia p95
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                {incMetrics.latencyMs.toLocaleString()} ms
              </div>
            </div>
            <div className="surface-tactile rounded-2xl p-4">
              <div className="text-[11px] font-bold uppercase text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-[#D97706]" /> CPU PostgreSQL
              </div>
              <div
                className={`mt-1 font-mono text-2xl font-extrabold tabular-nums ${
                  incMetrics.dbCpu >= 80
                    ? 'text-[#E11D48] dark:text-[#FB7185]'
                    : 'text-[#059669] dark:text-[#34D399]'
                }`}
              >
                {incMetrics.dbCpu}%
              </div>
            </div>
            <div className="surface-tactile rounded-2xl p-4">
              <div className="text-[11px] font-bold uppercase text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-[#D97706]" /> Impacto acumulado
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-[#B45309] dark:text-[#FCD34D] tabular-nums">
                -${incMetrics.lostUsd.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Live Dynamic Logs Console */}
          <div className="rounded-2xl bg-[#0B1120] border border-[#1E293B] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#38BDF8]">
                <Terminal className="w-4 h-4" />
                <span>Logs de producción en vivo ({incLogs.length} eventos)</span>
              </div>
              <div className="flex items-center gap-1">
                {(['ALL', 'ERROR', 'DB', 'DEPLOY'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLogFilter(lvl)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold transition-colors ${
                      logFilter === lvl
                        ? 'bg-[#0284C7] text-white'
                        : 'bg-[#1E293B] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5 max-h-56 overflow-y-auto font-mono text-xs">
              {filteredLogs.map((log, i) => (
                <div key={i} className="flex items-start gap-2 leading-relaxed">
                  <span className="text-[#64748B] shrink-0">{log.time}</span>
                  <span
                    className={`px-1.5 rounded text-[10px] font-bold shrink-0 ${
                      log.level === 'ERROR'
                        ? 'bg-[#E11D48]/25 text-[#FDA4AF]'
                        : log.level === 'DB'
                          ? 'bg-[#D97706]/25 text-[#FCD34D]'
                          : log.level === 'DEPLOY'
                            ? 'bg-[#0284C7]/25 text-[#7DD3FC]'
                            : 'bg-[#10B981]/25 text-[#6EE7B7]'
                    }`}
                  >
                    {log.level}
                  </span>
                  <span className="text-[#94A3B8] shrink-0">[{log.source}]</span>
                  <span className="text-[#E2E8F0]">{log.message}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Decision History Trail */}
          {incHistory.length > 0 && (
            <div className="space-y-2">
              {incHistory.map((h) => (
                <div
                  key={h.turn}
                  className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] px-4 py-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 font-extrabold text-[#0369A1] dark:text-[#7DD3FC]">
                    <span>
                      Turno {h.turn} · {h.tradeoffTag}
                    </span>
                    <span className="font-mono">Error tras acción: {h.errorRate.toFixed(1)}%</span>
                  </div>
                  <p className="text-[#334155] dark:text-[#CBD5E1]">{h.feedback}</p>
                </div>
              ))}
            </div>
          )}

          {/* Active Incident Node or Ending */}
          {activeIncNode && !activeIncEnding && (
            <motion.div
              key={activeIncNode.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {activeIncNode.title}
                </h3>
                <button
                  type="button"
                  onClick={resetIncident}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#475569] dark:text-[#94A3B8] hover:text-[#0284C7]"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reiniciar incidente
                </button>
              </div>
              <p className="text-xs sm:text-sm text-[#334155] dark:text-[#CBD5E1] bg-[#F5F9FF] dark:bg-[#0B1120] border border-[#D6E4F5] dark:border-[#233252] rounded-xl p-3.5">
                <strong>Estado del sistema:</strong> {activeIncNode.systemStateSummary}
              </p>
              <p className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {activeIncNode.prompt}
              </p>
              <div className="space-y-2.5">
                {activeIncNode.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChooseIncident(opt)}
                    className="w-full text-left rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0F172A] hover:border-[#38BDF8] hover:bg-white dark:hover:bg-[#152042] p-4 transition-all space-y-1"
                  >
                    <div className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {opt.label}
                    </div>
                    <div className="text-xs text-[#475569] dark:text-[#CBD5E1]">{opt.detail}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {activeIncEnding && (
            <div className={`rounded-2xl border p-5 sm:p-6 space-y-3 ${getEndingStyle(activeIncEnding.kind).box}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${getEndingStyle(activeIncEnding.kind).badge}`}>
                  {getEndingStyle(activeIncEnding.kind).label}
                </span>
                <button
                  type="button"
                  onClick={resetIncident}
                  className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-extrabold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Probar otra estrategia
                </button>
              </div>
              <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                {activeIncEnding.title}
              </h3>
              <p className="text-sm text-[#1E293B] dark:text-[#E2E8F0]">{activeIncEnding.summary}</p>
              <p className="text-xs sm:text-sm text-[#334155] dark:text-[#CBD5E1]">
                <strong>Por qué ocurrió:</strong> {activeIncEnding.whyItHappened}
              </p>
              <div className="rounded-xl bg-white/80 dark:bg-[#0B1120]/70 border border-[#D6E4F5] dark:border-[#233252] p-3 text-xs font-semibold text-[#0369A1] dark:text-[#7DD3FC] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{activeIncEnding.keyLesson}</span>
              </div>
              {onOpenModule && (
                <button
                  type="button"
                  onClick={() => onOpenModule('etapa-2-dba')}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Repasar índices y administración DBA (Módulo 2.3)
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: SPRINT & BUSINESS BRANCHING TREE */}
      {mode === 'sprint' && (
        <div className="space-y-5">
          {/* Live Sprint Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="surface-tactile rounded-2xl p-4">
              <div className="text-[11px] font-bold uppercase text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-[#059669]" /> Presupuesto libre
              </div>
              <div
                className={`mt-1 font-mono text-2xl font-extrabold tabular-nums ${
                  sprMetrics.budget < 0
                    ? 'text-[#E11D48] dark:text-[#FB7185]'
                    : 'text-[#0F172A] dark:text-[#F8FAFC]'
                }`}
              >
                ${sprMetrics.budget.toLocaleString()}
              </div>
            </div>
            <div className="surface-tactile rounded-2xl p-4">
              <div className="text-[11px] font-bold uppercase text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-[#0284C7]" /> Avance MVP
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                {sprMetrics.mvp}%
              </div>
            </div>
            <div className="surface-tactile rounded-2xl p-4">
              <div className="text-[11px] font-bold uppercase text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" /> Calidad técnica
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                {sprMetrics.quality}/100
              </div>
            </div>
            <div className="surface-tactile rounded-2xl p-4">
              <div className="text-[11px] font-bold uppercase text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#7C3AED]" /> Moral equipo
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                {sprMetrics.morale}/100
              </div>
            </div>
          </div>

          {sprHistory.length > 0 && (
            <div className="space-y-2">
              {sprHistory.map((h) => (
                <div
                  key={h.turn}
                  className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] px-4 py-3 text-xs space-y-1"
                >
                  <div className="font-extrabold text-[#0369A1] dark:text-[#7DD3FC]">
                    {h.weekLabel} · {h.tradeoffTag}
                  </div>
                  <p className="text-[#334155] dark:text-[#CBD5E1]">{h.outcome}</p>
                </div>
              ))}
            </div>
          )}

          {activeSprNode && !activeSprEnding && (
            <motion.div
              key={activeSprNode.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                    Turno {activeSprNode.turn} de 3 · {activeSprNode.role}
                  </span>
                  <h3 className="mt-0.5 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {activeSprNode.weekLabel}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={resetSprint}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#475569] dark:text-[#94A3B8] hover:text-[#0284C7]"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reiniciar sprint
                </button>
              </div>

              <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1] bg-[#F5F9FF] dark:bg-[#0B1120] border border-[#D6E4F5] dark:border-[#233252] rounded-xl p-4">
                {activeSprNode.situation}
              </p>

              <div className="space-y-2.5">
                {activeSprNode.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChooseSprint(opt)}
                    className="w-full text-left rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0F172A] hover:border-[#38BDF8] hover:bg-white dark:hover:bg-[#152042] p-4 transition-all space-y-1"
                  >
                    <div className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {opt.label}
                    </div>
                    <div className="text-xs text-[#475569] dark:text-[#CBD5E1]">{opt.rationale}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {activeSprEnding && (
            <div className={`rounded-2xl border p-5 sm:p-6 space-y-3 ${getEndingStyle(activeSprEnding.kind).box}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${getEndingStyle(activeSprEnding.kind).badge}`}>
                  {getEndingStyle(activeSprEnding.kind).label}
                </span>
                <button
                  type="button"
                  onClick={resetSprint}
                  className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-extrabold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Probar otra ruta
                </button>
              </div>
              <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                {activeSprEnding.title}
              </h3>
              <p className="text-sm text-[#1E293B] dark:text-[#E2E8F0]">{activeSprEnding.summary}</p>
              <p className="text-xs sm:text-sm text-[#334155] dark:text-[#CBD5E1]">
                <strong>Por qué ocurrió:</strong> {activeSprEnding.whyItHappened}
              </p>
              <div className="rounded-xl bg-white/80 dark:bg-[#0B1120]/70 border border-[#D6E4F5] dark:border-[#233252] p-3 text-xs font-semibold text-[#0369A1] dark:text-[#7DD3FC]">
                {activeSprEnding.keyLesson}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
