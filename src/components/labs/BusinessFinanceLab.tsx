import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Calculator,
  CheckCircle2,
  DollarSign,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { LAB_BY_ID, LabCommonProps } from './labTypes';

export interface BusinessFinanceLabProps extends Partial<LabCommonProps> {
  embedded?: boolean;
  initialPreset?: string;
  caption?: string;
  onOpenFullSimulator?: () => void;
}

type FinMode = 'saas' | 'quote';

export const BusinessFinanceLab: React.FC<BusinessFinanceLabProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
  embedded = false,
  initialPreset,
  caption,
  onOpenFullSimulator,
}) => {
  const labMeta = LAB_BY_ID.bizfin;
  const [mode, setMode] = useState<FinMode>(initialPreset === 'quote' ? 'quote' : 'saas');

  // Mode 1: SaaS / Product Unit Economics
  const [price, setPrice] = useState(29);
  const [customers, setCustomers] = useState(180);
  const [variableCost, setVariableCost] = useState(6);
  const [fixedCosts, setFixedCosts] = useState(3200);
  const [cac, setCac] = useState(95);
  const [churnPct, setChurnPct] = useState(5);

  // Mode 2: Freelance / Agency Project Quote Simulator
  const [hours, setHours] = useState(80);
  const [hourlyRate, setHourlyRate] = useState(35);
  const [bufferPct, setBufferPct] = useState(20);
  const [taxAndToolsPct, setTaxAndToolsPct] = useState(18);

  const saasMetrics = useMemo(() => {
    const mrr = price * customers;
    const totalVariable = variableCost * customers;
    const grossProfit = mrr - totalVariable;
    const grossMarginPct = mrr > 0 ? Math.round((grossProfit / mrr) * 100) : 0;
    const netProfit = grossProfit - fixedCosts;
    const unitContribution = price - variableCost;
    const breakEvenCustomers =
      unitContribution > 0 ? Math.ceil(fixedCosts / unitContribution) : Infinity;
    const avgLifetimeMonths = churnPct > 0 ? 100 / churnPct : 36;
    const ltv = Math.round(unitContribution * avgLifetimeMonths);
    const ltvCacRatio = cac > 0 ? Number((ltv / cac).toFixed(2)) : 0;
    const paybackMonths =
      unitContribution > 0 ? Number((cac / unitContribution).toFixed(1)) : Infinity;

    return {
      mrr,
      grossMarginPct,
      netProfit,
      breakEvenCustomers,
      ltv,
      ltvCacRatio,
      paybackMonths,
      unitContribution,
    };
  }, [price, customers, variableCost, fixedCosts, cac, churnPct]);

  const quoteMetrics = useMemo(() => {
    const baseLabor = hours * hourlyRate;
    const contingency = Math.round(baseLabor * (bufferPct / 100));
    const subtotal = baseLabor + contingency;
    const overhead = Math.round(subtotal * (taxAndToolsPct / 100));
    const recommendedTotal = subtotal + overhead;
    const milestone1 = Math.round(recommendedTotal * 0.4);
    const milestone2 = Math.round(recommendedTotal * 0.3);
    const milestone3 = recommendedTotal - milestone1 - milestone2;
    return {
      baseLabor,
      contingency,
      overhead,
      recommendedTotal,
      milestone1,
      milestone2,
      milestone3,
    };
  }, [hours, hourlyRate, bufferPct, taxAndToolsPct]);

  const resetSaas = () => {
    playSound?.('click');
    setPrice(29);
    setCustomers(180);
    setVariableCost(6);
    setFixedCosts(3200);
    setCac(95);
    setChurnPct(5);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0D9488] dark:text-[#2DD4BF]">
              <DollarSign className="w-4 h-4" />
              <span>{labMeta.stageLabel} · Finanzas y Rentabilidad</span>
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
                  setMode('saas');
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
                  mode === 'saas'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#475569] dark:text-[#CBD5E1]'
                }`}
              >
                1. Empresa / SaaS (CAC · LTV)
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound?.('toggle');
                  setMode('quote');
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
                  mode === 'quote'
                    ? 'bg-[#0284C7] text-white'
                    : 'text-[#475569] dark:text-[#CBD5E1]'
                }`}
              >
                2. Cotizador de Proyectos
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

      {/* MODE 1: SAAS / PRODUCT UNIT ECONOMICS */}
      {mode === 'saas' && (
        <div className="space-y-5">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="surface-tactile rounded-2xl p-4">
              <div className="text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                Ingresos Mensuales (MRR)
              </div>
              <div className="mt-1 font-mono text-xl font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                ${saasMetrics.mrr.toLocaleString()}
              </div>
              <div className="text-[11px] text-[#64748B]">
                Margen bruto: {saasMetrics.grossMarginPct}%
              </div>
            </div>

            <div className="surface-tactile rounded-2xl p-4">
              <div className="text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                Flujo de Caja Neto / mes
              </div>
              <div
                className={`mt-1 font-mono text-xl font-extrabold tabular-nums ${
                  saasMetrics.netProfit >= 0
                    ? 'text-[#047857] dark:text-[#6EE7B7]'
                    : 'text-[#E11D48] dark:text-[#FDA4AF]'
                }`}
              >
                {saasMetrics.netProfit >= 0 ? '+' : '-'}$
                {Math.abs(saasMetrics.netProfit).toLocaleString()}
              </div>
              <div className="text-[11px] text-[#64748B]">
                Equilibrio:{' '}
                {Number.isFinite(saasMetrics.breakEvenCustomers)
                  ? `${saasMetrics.breakEvenCustomers} clientes`
                  : 'Inviable'}
              </div>
            </div>

            <div className="surface-tactile rounded-2xl p-4">
              <div className="text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                Relación LTV / CAC
              </div>
              <div
                className={`mt-1 font-mono text-xl font-extrabold tabular-nums ${
                  saasMetrics.ltvCacRatio >= 3
                    ? 'text-[#047857] dark:text-[#6EE7B7]'
                    : saasMetrics.ltvCacRatio >= 1.5
                      ? 'text-[#D97706] dark:text-[#FCD34D]'
                      : 'text-[#E11D48] dark:text-[#FDA4AF]'
                }`}
              >
                {saasMetrics.ltvCacRatio}x
              </div>
              <div className="text-[11px] text-[#64748B]">
                LTV ${saasMetrics.ltv} vs CAC ${cac} (meta ≥ 3x)
              </div>
            </div>

            <div className="surface-tactile rounded-2xl p-4">
              <div className="text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                Recuperación CAC (Payback)
              </div>
              <div className="mt-1 font-mono text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                {Number.isFinite(saasMetrics.paybackMonths)
                  ? `${saasMetrics.paybackMonths} meses`
                  : '∞'}
              </div>
              <div className="text-[11px] text-[#64748B]">Objetivo sano: ≤ 12 meses</div>
            </div>
          </div>

          {/* Interactive Sliders */}
          <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#0D9488]" />
                Ajusta las variables del negocio y observa la rentabilidad en vivo
              </h3>
              <button
                type="button"
                onClick={resetSaas}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#475569] dark:text-[#94A3B8] hover:text-[#0284C7]"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restaurar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {[
                {
                  label: `Precio mensual por cliente: $${price}`,
                  min: 5,
                  max: 150,
                  step: 1,
                  val: price,
                  set: setPrice,
                },
                {
                  label: `Clientes activos: ${customers}`,
                  min: 10,
                  max: 1000,
                  step: 10,
                  val: customers,
                  set: setCustomers,
                },
                {
                  label: `Costo variable/cliente (cloud, IA, soporte): $${variableCost}`,
                  min: 0,
                  max: 80,
                  step: 1,
                  val: variableCost,
                  set: setVariableCost,
                },
                {
                  label: `Costos fijos mensuales (equipo/oficina): $${fixedCosts}`,
                  min: 500,
                  max: 15000,
                  step: 250,
                  val: fixedCosts,
                  set: setFixedCosts,
                },
                {
                  label: `CAC (costo de adquirir 1 cliente): $${cac}`,
                  min: 10,
                  max: 500,
                  step: 5,
                  val: cac,
                  set: setCac,
                },
                {
                  label: `Churn mensual (cancelaciones): ${churnPct}%`,
                  min: 1,
                  max: 25,
                  step: 1,
                  val: churnPct,
                  set: setChurnPct,
                },
              ].map((ctrl) => (
                <label
                  key={ctrl.label}
                  className="rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0B1120] p-3.5 space-y-2 font-bold text-[#334155] dark:text-[#CBD5E1]"
                >
                  <div className="font-mono text-[12px] text-[#0F172A] dark:text-[#F8FAFC]">
                    {ctrl.label}
                  </div>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.step}
                    value={ctrl.val}
                    onChange={(e) => {
                      onMarkTried?.('bizfin');
                      ctrl.set(Number(e.target.value));
                    }}
                    className="w-full accent-[#0D9488]"
                  />
                </label>
              ))}
            </div>

            {/* Automatic Executive Diagnosis */}
            <div
              className={`rounded-xl border p-4 text-xs sm:text-sm space-y-1 ${
                saasMetrics.unitContribution <= 0 || saasMetrics.netProfit < 0
                  ? 'border-[#F43F5E]/50 bg-[#FFF1F2] dark:bg-[#E11D48]/12 text-[#9F1239] dark:text-[#FDA4AF]'
                  : saasMetrics.ltvCacRatio >= 3
                    ? 'border-[#10B981]/50 bg-[#ECFDF5] dark:bg-[#10B981]/12 text-[#065F46] dark:text-[#A7F3D0]'
                    : 'border-[#F59E0B]/50 bg-[#FFFBEB] dark:bg-[#F59E0B]/12 text-[#92400E] dark:text-[#FCD34D]'
              }`}
            >
              <div className="font-extrabold inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Diagnóstico financiero en tiempo real</span>
              </div>
              <p>
                {saasMetrics.unitContribution <= 0
                  ? 'Alerta crítica: tu costo variable supera o iguala al precio. Cada cliente nuevo te hace perder dinero. Sube precio o reduce costos de servidor/IA.'
                  : saasMetrics.netProfit < 0
                    ? `Flujo de caja negativo (-$${Math.abs(saasMetrics.netProfit).toLocaleString()}/mes). Necesitas al menos ${saasMetrics.breakEvenCustomers} clientes para alcanzar el punto de equilibrio.`
                    : saasMetrics.ltvCacRatio < 3
                      ? `Eres rentable hoy, pero tu LTV/CAC (${saasMetrics.ltvCacRatio}x) está por debajo de 3x. Bajar el churn (${churnPct}%) o reducir el CAC mejorará el crecimiento.`
                      : `Negocio saludable: flujo positivo (+$${saasMetrics.netProfit.toLocaleString()}/mes), margen bruto del ${saasMetrics.grossMarginPct}% y relación LTV/CAC sólida (${saasMetrics.ltvCacRatio}x).`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: FREELANCE / AGENCY QUOTE SIMULATOR */}
      {mode === 'quote' && (
        <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
              <Calculator className="w-4 h-4" />
              <span>Simulador de Cotización Real (Sin Regalar Tu Trabajo)</span>
            </div>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
              Incluye contingencia por imprevistos, impuestos/herramientas y divide el cobro en 3 hitos claros para proteger tu flujo de caja.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {[
              { label: `Horas reales estimadas: ${hours} h`, min: 10, max: 400, step: 5, val: hours, set: setHours },
              { label: `Tarifa por hora: $${hourlyRate}/h`, min: 10, max: 150, step: 5, val: hourlyRate, set: setHourlyRate },
              { label: `Margen de contingencia (imprevistos): ${bufferPct}%`, min: 0, max: 40, step: 5, val: bufferPct, set: setBufferPct },
              { label: `Impuestos, comisiones y licencias: ${taxAndToolsPct}%`, min: 0, max: 35, step: 2, val: taxAndToolsPct, set: setTaxAndToolsPct },
            ].map((c) => (
              <label
                key={c.label}
                className="rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0B1120] p-3.5 space-y-2 font-bold"
              >
                <div className="font-mono text-[#0F172A] dark:text-[#F8FAFC]">{c.label}</div>
                <input
                  type="range"
                  min={c.min}
                  max={c.max}
                  step={c.step}
                  value={c.val}
                  onChange={(e) => {
                    onMarkTried?.('bizfin');
                    c.set(Number(e.target.value));
                  }}
                  className="w-full accent-[#0284C7]"
                />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
            <div className="rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E] p-4">
              <div className="font-sans text-[#475569] dark:text-[#94A3B8]">Trabajo base + Contingencia</div>
              <div className="mt-1 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                ${(quoteMetrics.baseLabor + quoteMetrics.contingency).toLocaleString()}
              </div>
              <div className="text-[11px] text-[#64748B]">
                (${quoteMetrics.baseLabor.toLocaleString()} + ${quoteMetrics.contingency.toLocaleString()} buffer)
              </div>
            </div>

            <div className="rounded-xl border border-[#0284C7] bg-[#F0F9FF] dark:bg-[#0EA5E9]/15 p-4">
              <div className="font-sans font-bold text-[#0284C7] dark:text-[#38BDF8]">
                Precio Total Recomendado
              </div>
              <div className="mt-1 text-2xl font-extrabold text-[#0C4A6E] dark:text-[#F0F9FF]">
                ${quoteMetrics.recommendedTotal.toLocaleString()}
              </div>
              <div className="text-[11px] text-[#0369A1] dark:text-[#7DD3FC]">
                Incluye ${quoteMetrics.overhead.toLocaleString()} de impuestos/gastos
              </div>
            </div>

            <div className="rounded-xl border border-[#A7F3D0] dark:border-[#10B981]/35 bg-[#ECFDF5] dark:bg-[#10B981]/12 p-4">
              <div className="font-sans font-bold text-[#047857] dark:text-[#6EE7B7] inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Plan de Cobro (40 / 30 / 30)
              </div>
              <div className="mt-1 space-y-0.5 text-[#065F46] dark:text-[#A7F3D0] font-bold">
                <div>1. Inicio (40%): ${quoteMetrics.milestone1.toLocaleString()}</div>
                <div>2. Beta (30%): ${quoteMetrics.milestone2.toLocaleString()}</div>
                <div>3. Entrega (30%): ${quoteMetrics.milestone3.toLocaleString()}</div>
              </div>
            </div>
          </div>

          {bufferPct < 15 && (
            <div className="rounded-xl border border-[#F59E0B]/50 bg-[#FFFBEB] dark:bg-[#F59E0B]/12 p-3.5 text-xs font-bold text-[#92400E] dark:text-[#FCD34D]">
              Consejo práctico: cotizar con menos de 15% de contingencia suele comerse tu ganancia ante el primer cambio del cliente o integración inesperada.
            </div>
          )}
        </div>
      )}

      {!embedded && onOpenModule && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-xs text-[#475569] dark:text-[#94A3B8] inline-flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5" />
            Conecta este simulador con los módulos 5.7 (Finanzas de Empresa) y 6.5 (Freelance y Liderazgo).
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
            Abrir módulo {labMeta.moduleLabel} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
