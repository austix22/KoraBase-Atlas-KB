import React from 'react';
import { motion, useInView } from 'framer-motion';

/**
 * Animated organic morphing blob (pure GPU CSS border-radius morph + subtle scale/drift).
 */
export const MorphingBlob: React.FC<{
  className?: string;
  colorClass?: string;
}> = ({
  className = 'w-64 h-64',
  colorClass = 'bg-gradient-to-br from-[#38BDF8]/20 via-[#6366F1]/15 to-[#0EA5E9]/20',
}) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none kora-morph-blob blur-2xl ${colorClass} ${className}`}
  />
);

/**
 * Animated live audio/activity equalizer bars ("barritas animadas").
 */
export const LiveEqualizerBars: React.FC<{
  colorClass?: string;
  className?: string;
}> = ({ colorClass = 'bg-[#0EA5E9]', className = '' }) => (
  <span
    aria-hidden="true"
    className={`inline-flex items-end gap-[2.5px] h-3.5 shrink-0 ${className}`}
  >
    <span className={`w-[2.5px] rounded-full ${colorClass} kora-eq-bar-1`} />
    <span className={`w-[2.5px] rounded-full ${colorClass} kora-eq-bar-2`} />
    <span className={`w-[2.5px] rounded-full ${colorClass} kora-eq-bar-3`} />
    <span className={`w-[2.5px] rounded-full ${colorClass} kora-eq-bar-4`} />
  </span>
);

/**
 * Animated pulsing radar dot ("bolita animada con onda expansiva").
 */
export const PulseBeaconDot: React.FC<{
  colorClass?: string;
  ringClass?: string;
}> = ({ colorClass = 'bg-[#0EA5E9]', ringClass = 'bg-[#38BDF8]' }) => (
  <span aria-hidden="true" className="relative inline-flex h-2.5 w-2.5 shrink-0">
    <span
      className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-65 ${ringClass}`}
    />
    <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${colorClass}`} />
  </span>
);

/**
 * Animated SVG circular progress ring that progressively draws itself into view.
 */
export const AnimatedProgressRing: React.FC<{
  percent: number;
  size?: number;
  strokeWidth?: number;
  strokeColor?: string;
  trackColor?: string;
  children?: React.ReactNode;
}> = ({
  percent,
  size = 48,
  strokeWidth = 4.5,
  strokeColor = '#0EA5E9',
  trackColor = 'rgba(148, 163, 184, 0.25)',
  children,
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped / 100);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: offset }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">{children}</div>
      )}
    </div>
  );
};

/**
 * Progressive linear bar that fills smoothly when entering viewport + subtle traveling shimmer.
 */
export const AnimatedFillBar: React.FC<{
  percent: number;
  barClass?: string;
  trackClass?: string;
  heightClass?: string;
}> = ({
  percent,
  barClass = 'atlas-pastel-bar',
  trackClass = 'bg-[#E2E8F0] dark:bg-[#222B50]',
  heightClass = 'h-2',
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className={`w-full rounded-full overflow-hidden ${trackClass} ${heightClass}`}>
      <motion.div
        initial={{ width: '0%' }}
        whileInView={{ width: `${clamped}%` }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className={`h-full relative overflow-hidden ${barClass}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 kora-bar-shimmer"
        />
      </motion.div>
    </div>
  );
};

/**
 * Reusable scroll-triggered entrance/zoom/slide-up reveal wrapper.
 */
export const ScrollReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  variant?: 'slideUp' | 'zoom' | 'slideLeft';
  className?: string;
}> = ({ children, delay = 0, variant = 'slideUp', className = '' }) => {
  const initial =
    variant === 'zoom'
      ? { opacity: 0, scale: 0.94, y: 10 }
      : variant === 'slideLeft'
        ? { opacity: 0, x: 18 }
        : { opacity: 0, y: 18 };

  const target =
    variant === 'zoom'
      ? { opacity: 1, scale: 1, y: 0 }
      : variant === 'slideLeft'
        ? { opacity: 1, x: 0 }
        : { opacity: 1, y: 0 };

  return (
    <motion.div
      initial={initial}
      whileInView={target}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.36, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/* =========================================================
 * 7. AnimatedGradientText — Flowing luminous gradient text
 * ========================================================= */
export const AnimatedGradientText: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <span
    className={`kora-text-shimmer bg-gradient-to-r from-[#0284C7] via-[#6366F1] to-[#10B981] dark:from-[#38BDF8] dark:via-[#818CF8] dark:to-[#34D399] bg-clip-text text-transparent inline-block ${className}`}
  >
    {children}
  </span>
);

/* =========================================================
 * 8. AnimatedCounter — Smooth number count-up on view
 * ========================================================= */
export const AnimatedCounter: React.FC<{
  value: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}> = ({ value, suffix = '', prefix = '', className = '' }) => {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const [display, setDisplay] = React.useState(0);

  React.useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const durationMs = 650;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
};

/* =========================================================
 * 9. AnimatedTextLine — Crisp kinetic entrance for headings/copy
 * ========================================================= */
export const AnimatedTextLine: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
}> = ({ children, delay = 0, className = '' }) => (
  <motion.span
    initial={{ opacity: 0, y: 10 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.34, delay, ease: [0.22, 1, 0.36, 1] }}
    className={`inline-block ${className}`}
  >
    {children}
  </motion.span>
);
