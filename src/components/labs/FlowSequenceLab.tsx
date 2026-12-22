import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  GitBranch,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from '../../lib/icons';
import { LAB_BY_ID, LabCommonProps } from './labTypes';

type DiagramMode = 'flujo' | 'secuencia';
type TemplateId = 'envio' | 'login' | 'pago' | 'tarea';

interface FlowStepInfo {
  nodeId: 'entrada' | 'condicion' | 'si' | 'sino' | 'salida';
  title: string;
  payload: string;
  explanation: string;
}

interface SequenceStepInfo {
  id: string;
  from: 'frontend' | 'api' | 'db';
  to: 'frontend' | 'api' | 'db';
  label: string;
  payload: string;
  explanation: string;
  statusTone: 'sky' | 'lilac' | 'emerald' | 'rose';
}

interface TemplateConfig {
  id: TemplateId;
  label: string;
  shortDesc: string;
  defaultInputNum: number;
  defaultThreshold: number;
  defaultText: string;
  defaultToggle: boolean;
  inputLabel: string;
  thresholdLabel: string;
  toggleLabel: string;
  textLabel?: string;
  unit?: string;
}

const TEMPLATES: TemplateConfig[] = [
  {
    id: 'envio',
    label: 'Envío gratis',
    shortDesc: 'Decide si el pedido aplica a envío $0 según el monto o si es miembro.',
    defaultInputNum: 65,
    defaultThreshold: 50,
    defaultText: 'Pedido #408',
    defaultToggle: false,
    inputLabel: 'Total compra',
    thresholdLabel: 'Mínimo gratis',
    toggleLabel: 'Es cliente VIP',
    unit: '$',
  },
  {
    id: 'login',
    label: 'Login con token',
    shortDesc: 'Valida credenciales contra la base de datos y devuelve un JWT.',
    defaultInputNum: 1,
    defaultThreshold: 3,
    defaultText: 'ana@korabase.dev',
    defaultToggle: true,
    inputLabel: 'Intentos',
    thresholdLabel: 'Máx. intentos',
    toggleLabel: 'Contraseña válida',
    textLabel: 'Correo',
  },
  {
    id: 'pago',
    label: 'Pago en línea',
    shortDesc: 'Verifica saldo disponible antes de registrar el cobro y emitir recibo.',
    defaultInputNum: 120,
    defaultThreshold: 150,
    defaultText: 'Plan Pro Anual',
    defaultToggle: true,
    inputLabel: 'Monto a cobrar',
    thresholdLabel: 'Saldo disponible',
    toggleLabel: 'Tarjeta activa',
    unit: '$',
  },
  {
    id: 'tarea',
    label: 'Crear tarea',
    shortDesc: 'Valida el título en la API, guarda en SQL y devuelve 201 Created.',
    defaultInputNum: 1,
    defaultThreshold: 1,
    defaultText: 'Aprender SQL JOIN',
    defaultToggle: true,
    inputLabel: 'Prioridad (1-3)',
    thresholdLabel: 'Mín. caracteres',
    toggleLabel: 'Sesión activa',
    textLabel: 'Título de tarea',
  },
];

export const FlowSequenceLab: React.FC<LabCommonProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
}) => {
  const labMeta = LAB_BY_ID.flujo;
  const [mode, setMode] = useState<DiagramMode>('flujo');
  const [templateId, setTemplateId] = useState<TemplateId>('envio');

  const tpl = useMemo(
    () => TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0],
    [templateId]
  );

  const [inputNum, setInputNum] = useState<number>(tpl.defaultInputNum);
  const [threshold, setThreshold] = useState<number>(tpl.defaultThreshold);
  const [textVal, setTextVal] = useState<string>(tpl.defaultText);
  const [flagVal, setFlagVal] = useState<boolean>(tpl.defaultToggle);

  const [stepIdx, setStepIdx] = useState<number>(-1);
  const [autoRunning, setAutoRunning] = useState<boolean>(false);

  const selectTemplate = (id: TemplateId) => {
    playSound('click');
    onMarkTried('flujo');
    const next = TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
    setTemplateId(id);
    setInputNum(next.defaultInputNum);
    setThreshold(next.defaultThreshold);
    setTextVal(next.defaultText);
    setFlagVal(next.defaultToggle);
    setStepIdx(-1);
    setAutoRunning(false);
  };

  // Evaluate live rules for both Flowchart and Sequence diagrams
  const evaluation = useMemo(() => {
    if (templateId === 'envio') {
      const passed = inputNum >= threshold || flagVal;
      const shipping = passed ? 0 : 12;
      const total = inputNum + shipping;
      const conditionText = `total >= $${threshold} O es_vip`;
      const yesText = 'envio = $0 (Gratis)';
      const noText = 'envio = $12 (Tarifa)';
      const outputText = `Total final: $${total}`;

      const flowSteps: FlowStepInfo[] = [
        {
          nodeId: 'entrada',
          title: '1. Entrada recibida',
          payload: `{ compra: $${inputNum}, es_vip: ${flagVal ? 'Sí' : 'No'} }`,
          explanation: 'El algoritmo recibe el subtotal del carrito y si el cliente es VIP.',
        },
        {
          nodeId: 'condicion',
          title: '2. Evaluando condición',
          payload: `${inputNum} >= ${threshold} (${inputNum >= threshold ? 'Sí' : 'No'}) || VIP (${flagVal ? 'Sí' : 'No'}) → ${passed ? 'VERDADERO' : 'FALSO'}`,
          explanation: 'Se decide qué rama seguir. Solo una rama se ejecuta.',
        },
        passed
          ? {
              nodeId: 'si',
              title: '3. Rama SÍ ejecutada',
              payload: 'envio = 0 · ahorro = $12',
              explanation: 'Cumplió la regla, así que se asigna envío sin costo.',
            }
          : {
              nodeId: 'sino',
              title: '3. Rama SINO ejecutada',
              payload: 'envio = 12 · faltan $' + Math.max(0, threshold - inputNum),
              explanation: 'No llegó al mínimo ni es VIP, se suma tarifa fija de envío.',
            },
        {
          nodeId: 'salida',
          title: '4. Salida devuelta',
          payload: `{ total_final: $${total}, envio: $${shipping} }`,
          explanation: 'El resultado queda listo para mostrarlo en el checkout.',
        },
      ];

      const seqSteps: SequenceStepInfo[] = [
        {
          id: 's1',
          from: 'frontend',
          to: 'api',
          label: 'POST /api/envio/calcular',
          payload: `{ subtotal: ${inputNum}, vip: ${flagVal} }`,
          explanation: 'El navegador envía el carrito actual a la API para calcular el envío.',
          statusTone: 'sky',
        },
        {
          id: 's2',
          from: 'api',
          to: 'db',
          label: 'SELECT tarifa_minima FROM reglas',
          payload: `minimo_envio_gratis = $${threshold}`,
          explanation: 'La API consulta las reglas vigentes de envío en la base de datos.',
          statusTone: 'lilac',
        },
        {
          id: 's3',
          from: 'db',
          to: 'api',
          label: '1 fila devuelta',
          payload: `{ minimo: ${threshold}, tarifa: 12 }`,
          explanation: 'La base de datos devuelve la tarifa oficial en milisegundos.',
          statusTone: 'lilac',
        },
        {
          id: 's4',
          from: 'api',
          to: 'frontend',
          label: '200 OK · Resumen listo',
          payload: `{ envio: $${shipping}, total: $${total} }`,
          explanation: 'La API responde al navegador y la pantalla actualiza el total sin recargar.',
          statusTone: passed ? 'emerald' : 'sky',
        },
      ];

      return { passed, conditionText, yesText, noText, outputText, flowSteps, seqSteps };
    }

    if (templateId === 'login') {
      const passed = flagVal && inputNum <= threshold;
      const conditionText = `clave_ok Y intentos <= ${threshold}`;
      const yesText = 'Generar JWT (200 OK)';
      const noText = 'Bloquear / 401';
      const outputText = passed ? 'Sesión iniciada' : 'Acceso denegado';

      const flowSteps: FlowStepInfo[] = [
        {
          nodeId: 'entrada',
          title: '1. Credenciales recibidas',
          payload: `{ correo: "${textVal}", intentos: ${inputNum} }`,
          explanation: 'El formulario envía correo, contraseña (hash) y contador de intentos.',
        },
        {
          nodeId: 'condicion',
          title: '2. Verificando identidad',
          payload: `clave_ok=${flagVal ? 'Sí' : 'No'} Y ${inputNum} <= ${threshold} → ${passed ? 'VÁLIDO' : 'RECHAZADO'}`,
          explanation: 'Comprueba tanto el hash de la contraseña como el límite anti fuerza bruta.',
        },
        passed
          ? {
              nodeId: 'si',
              title: '3. Rama SÍ: Firmar token',
              payload: 'token = "eyJhbGciOi..." (expira en 15m)',
              explanation: 'Se genera un token firmado con la clave secreta del servidor.',
            }
          : {
              nodeId: 'sino',
              title: '3. Rama SINO: Denegar acceso',
              payload: inputNum > threshold ? 'HTTP 429 Too Many Requests' : 'HTTP 401 Unauthorized',
              explanation: 'Se rechaza el intento sin revelar si falló el correo o la clave.',
            },
        {
          nodeId: 'salida',
          title: '4. Respuesta al cliente',
          payload: passed ? '{ autenticado: true, rol: "estudiante" }' : '{ error: "Credenciales inválidas" }',
          explanation: 'El navegador guarda la sesión o muestra el aviso de error.',
        },
      ];

      const seqSteps: SequenceStepInfo[] = [
        {
          id: 's1',
          from: 'frontend',
          to: 'api',
          label: 'POST /api/auth/login',
          payload: `{ email: "${textVal}", password: "••••••" }`,
          explanation: 'El Frontend envía credenciales sobre HTTPS (nunca en la URL).',
          statusTone: 'sky',
        },
        {
          id: 's2',
          from: 'api',
          to: 'db',
          label: 'SELECT id, hash FROM usuarios',
          payload: `WHERE email = '${textVal}'`,
          explanation: 'La API busca el usuario y su hash bcrypt en la base de datos.',
          statusTone: 'lilac',
        },
        {
          id: 's3',
          from: 'db',
          to: 'api',
          label: 'Usuario encontrado',
          payload: `{ id: 14, intentos: ${inputNum}, hash_ok: ${flagVal} }`,
          explanation: 'La base devuelve el registro para que el backend valide el hash.',
          statusTone: 'lilac',
        },
        {
          id: 's4',
          from: 'api',
          to: 'frontend',
          label: passed ? '200 OK + Cookie HttpOnly' : '401 Unauthorized',
          payload: passed ? '{ token: "jwt_ok", user: "' + textVal + '" }' : '{ error: "Acceso denegado" }',
          explanation: passed
            ? 'Sesión iniciada con token firmado.'
            : 'El frontend muestra mensaje claro sin cerrar la página.',
          statusTone: passed ? 'emerald' : 'rose',
        },
      ];

      return { passed, conditionText, yesText, noText, outputText, flowSteps, seqSteps };
    }

    if (templateId === 'pago') {
      const passed = flagVal && inputNum <= threshold;
      const restante = Math.max(0, threshold - inputNum);
      const conditionText = `tarjeta_activa Y $${inputNum} <= $${threshold}`;
      const yesText = `Cobrar $${inputNum}`;
      const noText = 'Rechazar cobro';
      const outputText = passed ? `Recibo OK · Saldo $${restante}` : 'Pago declinado';

      const flowSteps: FlowStepInfo[] = [
        {
          nodeId: 'entrada',
          title: '1. Solicitud de pago',
          payload: `{ monto: $${inputNum}, saldo: $${threshold}, activa: ${flagVal ? 'Sí' : 'No'} }`,
          explanation: 'Entra el importe a cobrar junto al estado de la tarjeta.',
        },
        {
          nodeId: 'condicion',
          title: '2. Validación de fondos',
          payload: `activa=${flagVal ? 'Sí' : 'No'} Y ${inputNum} <= ${threshold} → ${passed ? 'APROBADO' : 'RECHAZADO'}`,
          explanation: 'Ambas condiciones deben ser verdaderas para descontar el dinero.',
        },
        passed
          ? {
              nodeId: 'si',
              title: '3. Rama SÍ: Transacción ACID',
              payload: `saldo_nuevo = $${restante} · recibo = #TX-902`,
              explanation: 'Se descuenta el saldo y se crea el recibo en una sola transacción.',
            }
          : {
              nodeId: 'sino',
              title: '3. Rama SINO: Sin cargos',
              payload: !flagVal ? 'Motivo: Tarjeta inactiva' : `Motivo: Faltan $${inputNum - threshold}`,
              explanation: 'Se cancela la operación y el saldo queda intacto.',
            },
        {
          nodeId: 'salida',
          title: '4. Comprobante emitido',
          payload: passed ? `{ estado: "pagado", saldo_restante: $${restante} }` : '{ estado: "declinado" }',
          explanation: 'La pantalla muestra confirmación o invita a elegir otro medio de pago.',
        },
      ];

      const seqSteps: SequenceStepInfo[] = [
        {
          id: 's1',
          from: 'frontend',
          to: 'api',
          label: 'POST /api/pagos',
          payload: `{ concepto: "${textVal}", monto: $${inputNum} }`,
          explanation: 'El usuario pulsa Pagar y el frontend envía el intento con clave de idempotencia.',
          statusTone: 'sky',
        },
        {
          id: 's2',
          from: 'api',
          to: 'db',
          label: 'BEGIN · Verificar saldo',
          payload: `saldo_actual = $${threshold} · tarjeta_activa = ${flagVal}`,
          explanation: 'La API abre una transacción segura en SQL para evitar cobros dobles.',
          statusTone: 'lilac',
        },
        {
          id: 's3',
          from: 'db',
          to: 'api',
          label: passed ? 'COMMIT · Cobro guardado' : 'ROLLBACK · Cancelado',
          payload: passed ? `{ nuevo_saldo: $${restante} }` : '{ error: "fondos_o_tarjeta" }',
          explanation: passed
            ? 'La base confirma el descuento y guarda el recibo.'
            : 'Se revierte todo automáticamente sin dejar datos a medias.',
          statusTone: passed ? 'emerald' : 'rose',
        },
        {
          id: 's4',
          from: 'api',
          to: 'frontend',
          label: passed ? '201 Created · Recibo listo' : '402 Payment Required',
          payload: passed ? '{ recibo: "#TX-902", pagado: true }' : '{ error: "Pago declinado" }',
          explanation: 'El usuario ve el recibo o el motivo exacto del rechazo.',
          statusTone: passed ? 'emerald' : 'rose',
        },
      ];

      return { passed, conditionText, yesText, noText, outputText, flowSteps, seqSteps };
    }

    // templateId === 'tarea'
    const cleanTitle = textVal.trim();
    const passed = flagVal && cleanTitle.length >= Math.max(1, threshold);
    const conditionText = `sesion Y largo >= ${threshold}`;
    const yesText = 'INSERT INTO tareas';
    const noText = 'Error 400 / 401';
    const outputText = passed ? `Guardada: "${cleanTitle.slice(0, 18)}"` : 'No se pudo crear';

    const flowSteps: FlowStepInfo[] = [
      {
        nodeId: 'entrada',
        title: '1. Formulario enviado',
        payload: `{ titulo: "${cleanTitle}", prioridad: ${inputNum}, sesion: ${flagVal ? 'Sí' : 'No'} }`,
        explanation: 'El usuario escribe el título y elige la prioridad de su nueva tarea.',
      },
      {
        nodeId: 'condicion',
        title: '2. Validando datos',
        payload: `largo(${cleanTitle.length}) >= ${threshold} Y sesion=${flagVal ? 'Sí' : 'No'} → ${passed ? 'OK' : 'INVÁLIDO'}`,
        explanation: 'Evita guardar títulos vacíos o peticiones sin sesión.',
      },
      passed
        ? {
            nodeId: 'si',
            title: '3. Rama SÍ: Persistir tarea',
            payload: `id = 42 · INSERT("${cleanTitle}", P${inputNum})`,
            explanation: 'Se guarda el registro nuevo y se le asigna un ID único.',
          }
        : {
            nodeId: 'sino',
            title: '3. Rama SINO: Rechazar envío',
            payload: !flagVal ? 'HTTP 401 Inicia sesión' : 'HTTP 400 Título demasiado corto',
            explanation: 'Se informa al usuario qué campo debe corregir.',
          },
      {
        nodeId: 'salida',
        title: '4. Lista actualizada',
        payload: passed ? `{ id: 42, titulo: "${cleanTitle}", estado: "pendiente" }` : '{ creada: false }',
        explanation: 'La nueva tarjeta aparece de inmediato en el tablero.',
      },
    ];

    const seqSteps: SequenceStepInfo[] = [
      {
        id: 's1',
        from: 'frontend',
        to: 'api',
        label: 'POST /api/tareas',
        payload: `{ titulo: "${cleanTitle}", prioridad: ${inputNum} }`,
        explanation: 'El botón Crear envía un JSON con la nueva tarea hacia la API.',
        statusTone: 'sky',
      },
      {
        id: 's2',
        from: 'api',
        to: 'db',
        label: passed ? 'INSERT INTO tareas VALUES (...)' : 'Validación fallida (sin tocar BD)',
        payload: passed ? `('${cleanTitle}', ${inputNum}, 'pendiente')` : 'Detenido en la capa de validación',
        explanation: passed
          ? 'La API inserta la fila validada usando parámetros seguros.'
          : 'La API protege la base de datos rechazando datos inválidos antes de escribir.',
        statusTone: passed ? 'lilac' : 'rose',
      },
      {
        id: 's3',
        from: 'db',
        to: 'api',
        label: passed ? 'RETURNING id = 42' : 'Sin cambios en tablas',
        payload: passed ? '{ id: 42, creada_en: "ahora" }' : '{ filas_afectadas: 0 }',
        explanation: passed ? 'PostgreSQL devuelve el ID recién generado.' : 'La tabla se mantiene limpia.',
        statusTone: passed ? 'emerald' : 'rose',
      },
      {
        id: 's4',
        from: 'api',
        to: 'frontend',
        label: passed ? '201 Created' : !flagVal ? '401 Unauthorized' : '400 Bad Request',
        payload: passed ? `{ id: 42, titulo: "${cleanTitle}" }` : '{ error: "Revisa los datos" }',
        explanation: 'El frontend pinta la tarea en pantalla o resalta el error.',
        statusTone: passed ? 'emerald' : 'rose',
      },
    ];

    return { passed, conditionText, yesText, noText, outputText, flowSteps, seqSteps };
  }, [templateId, inputNum, threshold, textVal, flagVal]);

  const totalSteps = mode === 'flujo' ? evaluation.flowSteps.length : evaluation.seqSteps.length;

  useEffect(() => {
    if (!autoRunning) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        const next = prev + 1;
        if (next >= totalSteps) {
          setAutoRunning(false);
          playSound('success');
          return totalSteps - 1;
        }
        playSound('step');
        return next;
      });
    }, 1250);
    return () => window.clearInterval(timer);
  }, [autoRunning, totalSteps, playSound]);

  const handleStepNext = () => {
    onMarkTried('flujo');
    setAutoRunning(false);
    setStepIdx((prev) => {
      const next = prev + 1 >= totalSteps ? 0 : prev + 1;
      playSound(next === totalSteps - 1 ? 'success' : 'step');
      return next;
    });
  };

  const handleToggleAuto = () => {
    onMarkTried('flujo');
    if (autoRunning) {
      playSound('toggle');
      setAutoRunning(false);
      return;
    }
    playSound('step');
    setStepIdx(0);
    setAutoRunning(true);
  };

  const handleReset = () => {
    playSound('click');
    setAutoRunning(false);
    setStepIdx(-1);
  };

  const activeFlowStep =
    mode === 'flujo' && stepIdx >= 0 ? evaluation.flowSteps[stepIdx] ?? null : null;
  const activeSeqStep =
    mode === 'secuencia' && stepIdx >= 0 ? evaluation.seqSteps[stepIdx] ?? null : null;

  const isNodeActive = (id: FlowStepInfo['nodeId']) => activeFlowStep?.nodeId === id;
  const isNodeVisited = (id: FlowStepInfo['nodeId']) =>
    mode === 'flujo' &&
    stepIdx >= 0 &&
    evaluation.flowSteps.slice(0, stepIdx + 1).some((s) => s.nodeId === id);

  return (
    <div className="atlas-card rounded-3xl p-5 sm:p-7 space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
            {labMeta.title}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#4A4370] dark:text-[#C5CEEA]">
            {tpl.shortDesc}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#F6F2FF] dark:bg-[#18132C] border border-[#D6E4F5] dark:border-[#233252] self-start lg:self-auto">
          {[
            { id: 'flujo' as const, label: 'Flujo lógico', icon: GitBranch },
            { id: 'secuencia' as const, label: 'Secuencia (3 capas)', icon: Layers },
          ].map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  playSound('toggle');
                  onMarkTried('flujo');
                  setMode(m.id);
                  setStepIdx(-1);
                  setAutoRunning(false);
                }}
                className={`relative px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'text-[#181432]'
                    : 'text-[#3F3868] dark:text-[#C5CEEA] hover:text-[#181432] dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="flowModePill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="atlas-pastel-active absolute inset-0 rounded-xl"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4" />
                <span className="relative z-10">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Templates + Playback Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {TEMPLATES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectTemplate(item.id)}
              className={`px-3.5 py-2 rounded-xl border text-sm font-bold transition-all whitespace-nowrap ${
                templateId === item.id
                  ? 'atlas-pastel-active'
                  : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4] hover:border-[#A78BFA]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleToggleAuto}
            className="atlas-pastel-cta inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-extrabold whitespace-nowrap"
          >
            {autoRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {autoRunning ? 'Pausar' : 'Ejecutar paso a paso'}
          </motion.button>

          <button
            type="button"
            onClick={handleStepNext}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#16213B] text-sm font-bold text-[#332D57] dark:text-[#D5DDF4] hover:border-[#A78BFA] whitespace-nowrap"
          >
            <SkipForward className="w-4 h-4 text-[#7C6CF6] dark:text-[#A78BFA]" />
            Paso ({stepIdx >= 0 ? stepIdx + 1 : 0}/{totalSteps})
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reiniciar recorrido"
            title="Reiniciar"
            className="p-2 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#4A4370] dark:text-[#C5CEEA] hover:border-[#A78BFA]"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Editable Rule Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-[#D6E4F5] dark:border-[#3B3062] bg-[#F5F9FF] dark:bg-[#0D1528] p-4">
        <label className="space-y-1">
          <span className="block text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
            {tpl.inputLabel} {tpl.unit ? `(${tpl.unit})` : ''}
          </span>
          <input
            type="number"
            value={inputNum}
            onChange={(e) => {
              onMarkTried('flujo');
              setInputNum(Number(e.target.value) || 0);
            }}
            className="w-full px-3 py-2 rounded-xl border border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#16213B] font-mono text-sm font-bold text-[#181432] dark:text-[#F8FAFC] focus:outline-none focus:border-[#A78BFA]"
          />
        </label>

        <label className="space-y-1">
          <span className="block text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
            {tpl.thresholdLabel} {tpl.unit ? `(${tpl.unit})` : ''}
          </span>
          <input
            type="number"
            value={threshold}
            onChange={(e) => {
              onMarkTried('flujo');
              setThreshold(Number(e.target.value) || 0);
            }}
            className="w-full px-3 py-2 rounded-xl border border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#16213B] font-mono text-sm font-bold text-[#181432] dark:text-[#F8FAFC] focus:outline-none focus:border-[#A78BFA]"
          />
        </label>

        {tpl.textLabel && (
          <label className="space-y-1">
            <span className="block text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
              {tpl.textLabel}
            </span>
            <input
              type="text"
              value={textVal}
              onChange={(e) => {
                onMarkTried('flujo');
                setTextVal(e.target.value);
              }}
              className="w-full px-3 py-2 rounded-xl border border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#16213B] font-mono text-sm font-medium text-[#181432] dark:text-[#F8FAFC] focus:outline-none focus:border-[#A78BFA]"
            />
          </label>
        )}

        <div className="flex flex-col justify-end">
          <button
            type="button"
            role="switch"
            aria-checked={flagVal}
            onClick={() => {
              playSound('toggle');
              onMarkTried('flujo');
              setFlagVal((v) => !v);
            }}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-bold transition-all text-left flex items-center justify-between ${
              flagVal
                ? 'atlas-pastel-active'
                : 'border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4]'
            }`}
          >
            <span className="truncate">{tpl.toggleLabel}</span>
            <span className="font-mono text-xs font-extrabold shrink-0 ml-2">
              {flagVal ? 'SÍ' : 'NO'}
            </span>
          </button>
        </div>
      </div>

      {/* Main Live Diagram Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#FBF9FF] dark:bg-[#0B1120] p-4 sm:p-5 overflow-x-auto">
          {mode === 'flujo' ? (
            <svg
              viewBox="0 0 680 270"
              className="w-full min-w-[540px] h-auto"
              role="img"
              aria-label="Diagrama de flujo lógico interactivo"
            >
              <defs>
                <marker
                  id="arrowFlow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
                </marker>
                <marker
                  id="arrowFlowActive"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#0EA5E9" />
                </marker>
              </defs>

              {/* Edges */}
              <motion.line
                x1="145"
                y1="135"
                x2="205"
                y2="135"
                stroke={isNodeVisited('condicion') ? '#0EA5E9' : '#CBD5E1'}
                strokeWidth={isNodeActive('condicion') ? 3.5 : 2}
                markerEnd={isNodeVisited('condicion') ? 'url(#arrowFlowActive)' : 'url(#arrowFlow)'}
              />

              {/* Condition -> YES branch */}
              <motion.path
                d="M 285 88 L 285 52 L 368 52"
                fill="none"
                stroke={evaluation.passed && isNodeVisited('si') ? '#6CB59B' : '#CBD5E1'}
                strokeWidth={evaluation.passed && isNodeActive('si') ? 3.5 : 2}
                markerEnd="url(#arrowFlow)"
              />
              <text x="315" y="42" className="fill-[#498A73] dark:fill-[#9EE6CA] text-[13.5px] font-bold">
                SÍ
              </text>

              {/* Condition -> NO branch */}
              <motion.path
                d="M 285 186 L 285 218 L 368 218"
                fill="none"
                stroke={!evaluation.passed && isNodeVisited('sino') ? '#E489A4' : '#CBD5E1'}
                strokeWidth={!evaluation.passed && isNodeActive('sino') ? 3.5 : 2}
                markerEnd="url(#arrowFlow)"
              />
              <text x="312" y="238" className="fill-[#B55C76] dark:fill-[#F5A4BC] text-[13.5px] font-bold">
                SINO
              </text>

              {/* Branches -> Output */}
              <path
                d="M 512 52 L 542 52 L 542 112 L 554 112"
                fill="none"
                stroke={evaluation.passed && isNodeVisited('salida') ? '#0EA5E9' : '#CBD5E1'}
                strokeWidth={evaluation.passed && isNodeActive('salida') ? 3.5 : 2}
                markerEnd="url(#arrowFlow)"
              />
              <path
                d="M 512 218 L 542 218 L 542 158 L 554 158"
                fill="none"
                stroke={!evaluation.passed && isNodeVisited('salida') ? '#0EA5E9' : '#CBD5E1'}
                strokeWidth={!evaluation.passed && isNodeActive('salida') ? 3.5 : 2}
                markerEnd="url(#arrowFlow)"
              />

              {/* Node 1: Entrada */}
              <g>
                <rect
                  x="12"
                  y="100"
                  width="136"
                  height="70"
                  rx="16"
                  className={
                    isNodeActive('entrada')
                      ? 'fill-[#FFF0F6] dark:fill-[#2D1F42] stroke-[#0EA5E9]'
                      : 'fill-white dark:fill-[#16213B] stroke-[#C4B5FD] dark:stroke-[#39426C]'
                  }
                  strokeWidth={isNodeActive('entrada') ? 3 : 1.75}
                />
                <text x="80" y="128" textAnchor="middle" className="fill-[#7C6CF6] dark:fill-[#A78BFA] text-[13px] font-bold">
                  ENTRADA
                </text>
                <text x="80" y="150" textAnchor="middle" className="fill-[#181432] dark:fill-[#F8FAFC] text-[13.5px] font-mono font-bold">
                  {tpl.unit ? `${tpl.unit}${inputNum}` : textVal.slice(0, 12)}
                </text>
              </g>

              {/* Node 2: Condición (Diamond) */}
              <g>
                <polygon
                  points="285,78 366,135 285,192 204,135"
                  className={
                    isNodeActive('condicion')
                      ? 'fill-[#F0E6FF] dark:fill-[#2C245B] stroke-[#C084FC]'
                      : 'fill-white dark:fill-[#16213B] stroke-[#C4B5FD] dark:stroke-[#39426C]'
                  }
                  strokeWidth={isNodeActive('condicion') ? 3 : 1.75}
                />
                <text x="285" y="128" textAnchor="middle" className="fill-[#7C6CF6] dark:fill-[#A78BFA] text-[12.5px] font-bold">
                  ¿CONDICIÓN?
                </text>
                <text x="285" y="148" textAnchor="middle" className="fill-[#181432] dark:fill-[#F8FAFC] text-[12.5px] font-mono font-bold">
                  {evaluation.conditionText.slice(0, 18)}
                </text>
              </g>

              {/* Node 3A: Proceso SÍ */}
              <g opacity={evaluation.passed ? 1 : 0.45}>
                <rect
                  x="370"
                  y="18"
                  width="142"
                  height="68"
                  rx="14"
                  className={
                    isNodeActive('si')
                      ? 'fill-[#E8F9F0] dark:fill-[#0F3528] stroke-[#6CB59B]'
                      : 'fill-white dark:fill-[#16213B] stroke-[#A7F3D0] dark:stroke-[#235443]'
                  }
                  strokeWidth={isNodeActive('si') ? 3 : 1.75}
                />
                <text x="441" y="45" textAnchor="middle" className="fill-[#498A73] dark:fill-[#9EE6CA] text-[12.5px] font-bold">
                  PROCESO (SÍ)
                </text>
                <text x="441" y="66" textAnchor="middle" className="fill-[#181432] dark:fill-[#F8FAFC] text-[13px] font-mono font-bold">
                  {evaluation.yesText}
                </text>
              </g>

              {/* Node 3B: Proceso SINO */}
              <g opacity={!evaluation.passed ? 1 : 0.45}>
                <rect
                  x="370"
                  y="184"
                  width="142"
                  height="68"
                  rx="14"
                  className={
                    isNodeActive('sino')
                      ? 'fill-[#FFE4E6] dark:fill-[#3A1624] stroke-[#E489A4]'
                      : 'fill-white dark:fill-[#16213B] stroke-[#FECDD3] dark:stroke-[#5C2434]'
                  }
                  strokeWidth={isNodeActive('sino') ? 3 : 1.75}
                />
                <text x="441" y="211" textAnchor="middle" className="fill-[#B55C76] dark:fill-[#FFB8CC] text-[12.5px] font-bold">
                  PROCESO (SINO)
                </text>
                <text x="441" y="232" textAnchor="middle" className="fill-[#181432] dark:fill-[#F8FAFC] text-[13px] font-mono font-bold">
                  {evaluation.noText}
                </text>
              </g>

              {/* Node 4: Salida */}
              <g>
                <rect
                  x="556"
                  y="100"
                  width="118"
                  height="70"
                  rx="16"
                  className={
                    isNodeActive('salida')
                      ? 'fill-[#FFF0F6] dark:fill-[#2D1F42] stroke-[#0EA5E9]'
                      : 'fill-white dark:fill-[#16213B] stroke-[#38BDF8] dark:stroke-[#5E4678]'
                  }
                  strokeWidth={isNodeActive('salida') ? 3 : 1.75}
                />
                <text x="615" y="128" textAnchor="middle" className="fill-[#0284C7] dark:fill-[#38BDF8] text-[12.5px] font-bold">
                  SALIDA
                </text>
                <text x="615" y="149" textAnchor="middle" className="fill-[#181432] dark:fill-[#F8FAFC] text-[12.5px] font-mono font-bold">
                  {evaluation.outputText.slice(0, 15)}
                </text>
              </g>
            </svg>
          ) : (
            /* Sequence Diagram Mode: Frontend -> API -> Base de Datos */
            <div className="min-w-[500px] space-y-4">
              {/* 3 Lifelines Header */}
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { id: 'frontend', label: 'Frontend (Navegador)', accent: 'text-[#0284C7] dark:text-[#38BDF8]' },
                  { id: 'api', label: 'API Backend', accent: 'text-[#7C6CF6] dark:text-[#A78BFA]' },
                  { id: 'db', label: 'Base de Datos (SQL)', accent: 'text-[#498A73] dark:text-[#9EE6CA]' },
                ].map((actor) => {
                  const involved =
                    activeSeqStep &&
                    (activeSeqStep.from === actor.id || activeSeqStep.to === actor.id);
                  return (
                    <div
                      key={actor.id}
                      className={`rounded-xl border px-3 py-2.5 transition-all ${
                        involved
                          ? 'border-[#0EA5E9] bg-[#E0F2FE] dark:bg-[#10243E] shadow-xs'
                          : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#16213B]'
                      }`}
                    >
                      <div className={`text-xs font-mono font-extrabold ${actor.accent}`}>
                        {actor.label}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Sequence arrows */}
              <div className="space-y-3 py-1">
                {evaluation.seqSteps.map((step, i) => {
                  const active = stepIdx === i;
                  const visited = stepIdx >= i;
                  const colMap = { frontend: 0, api: 1, db: 2 };
                  const leftCol = Math.min(colMap[step.from], colMap[step.to]);
                  const rightToLeft = colMap[step.from] > colMap[step.to];
                  const marginClass =
                    leftCol === 0 ? 'ml-[16%] mr-[50%]' : 'ml-[50%] mr-[16%]';

                  return (
                    <motion.button
                      key={step.id}
                      type="button"
                      onClick={() => {
                        playSound('step');
                        onMarkTried('flujo');
                        setAutoRunning(false);
                        setStepIdx(i);
                      }}
                      animate={{
                        scale: active ? 1.02 : 1,
                        opacity: stepIdx === -1 || visited ? 1 : 0.45,
                      }}
                      className={`w-full text-left rounded-xl p-2 transition-colors ${
                        active ? 'bg-[#F3EEFF] dark:bg-[#1C2348]' : 'hover:bg-white/60 dark:hover:bg-[#121A35]'
                      }`}
                    >
                      <div className={`${marginClass} space-y-1.5`}>
                        <div className="flex items-center justify-between gap-2 text-xs font-mono font-bold text-[#181432] dark:text-[#F8FAFC]">
                          <span>
                            {i + 1}. {step.label}
                          </span>
                          <span className="text-xs text-[#7C6CF6] dark:text-[#A78BFA]">
                            {rightToLeft ? '← respuesta' : 'petición →'}
                          </span>
                        </div>
                        <div className="relative h-2 rounded-full bg-[#D6E4F5] dark:bg-[#242F56] overflow-hidden">
                          {active && (
                            <motion.div
                              key={`${step.id}-${stepIdx}`}
                              initial={{ x: rightToLeft ? '100%' : '-100%' }}
                              animate={{ x: rightToLeft ? '-100%' : '100%' }}
                              transition={{ duration: 0.9, ease: 'easeInOut', repeat: Infinity }}
                              className="absolute inset-y-0 w-1/2 rounded-full atlas-pastel-bar"
                            />
                          )}
                          {!active && visited && (
                            <div className="h-full w-full bg-[#0EA5E9]/70 dark:bg-[#38BDF8]/70" />
                          )}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Live Data Traveling Inspector */}
        <div className="lg:col-span-4 rounded-2xl border border-[#DDD2FA] dark:border-[#39426C] bg-gradient-to-br from-[#FAF7FF] to-[#F0F9FF] dark:from-[#151D3B] dark:to-[#10243E] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="text-xs font-mono font-bold text-[#7C6CF6] dark:text-[#A78BFA]">
              Dato viajando en este instante
            </div>

            <AnimatePresence mode="wait">
              {activeFlowStep || activeSeqStep ? (
                <motion.div
                  key={`${mode}-${stepIdx}-${templateId}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="space-y-3"
                >
                  <div className="text-base font-extrabold text-[#181432] dark:text-[#F8FAFC]">
                    {activeFlowStep ? activeFlowStep.title : `${stepIdx + 1}. ${activeSeqStep?.label}`}
                  </div>
                  <div className="rounded-xl bg-[#0B1120] border border-[#233252] p-3 font-mono text-xs leading-relaxed text-[#38BDF8] break-words">
                    {activeFlowStep ? activeFlowStep.payload : activeSeqStep?.payload}
                  </div>
                  <p className="text-sm leading-relaxed text-[#332D57] dark:text-[#D5DDF4]">
                    {activeFlowStep ? activeFlowStep.explanation : activeSeqStep?.explanation}
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-2.5"
                >
                  <div className="text-base font-extrabold text-[#181432] dark:text-[#F8FAFC]">
                    Listo para ejecutar
                  </div>
                  <p className="text-sm leading-relaxed text-[#4A4370] dark:text-[#C5CEEA]">
                    Edita los valores arriba y pulsa <strong>Ejecutar paso a paso</strong> para ver qué dato exacto entra, qué rama se ilumina y qué respuesta sale.
                  </p>
                  <div className="rounded-xl bg-white/80 dark:bg-[#18132C] border border-[#D6E4F5] dark:border-[#233252] p-3 font-mono text-xs text-[#181432] dark:text-[#E2E8F0]">
                    Resultado previsto: <strong>{evaluation.outputText}</strong>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="pt-3 border-t border-[#D6E4F5] dark:border-[#233252] flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#4A4370] dark:text-[#A9B6DB]">
              ¿Quieres la teoría completa?
            </span>
            <button
              type="button"
              onClick={() => {
                playSound('step');
                onOpenModule(labMeta.moduleId);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#7C6CF6] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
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
