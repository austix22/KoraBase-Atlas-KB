import React, { useEffect, useRef } from 'react';

interface InteractiveDotGridProps {
  theme: 'light' | 'dark';
}

export const InteractiveDotGrid: React.FC<InteractiveDotGridProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const spacing = 28;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const handleMove = (e: MouseEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.active = true;
    };

    const handleLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mouseleave', handleLeave);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const isDark = theme === 'dark';
      // Clean neutral dots at rest; CosPalette Cyan/Lilac highlight ONLY near cursor hover
      const baseColor = isDark ? [100, 116, 139] : [148, 163, 184];
      const hoverColor = isDark ? [56, 189, 248] : [14, 165, 233];

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const pointerActive = pointerRef.current.active;
      const influenceRadius = 135;

      const highlighted: Array<{ x: number; y: number; strength: number }> = [];

      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;

      for (let r = 0; r < rows; r++) {
        const y = r * spacing + 12;
        for (let c = 0; c < cols; c++) {
          const x = c * spacing + 12;

          let cursorBoost = 0;
          let drawX = x;
          let drawY = y;

          if (pointerActive && !prefersReducedMotion) {
            const dx = x - px;
            const dy = y - py;
            const dist = Math.hypot(dx, dy);
            if (dist < influenceRadius) {
              cursorBoost = 1 - dist / influenceRadius;
              const shift = Math.sin(cursorBoost * Math.PI) * 3;
              const inv = dist > 0.001 ? 1 / dist : 0;
              drawX += dx * inv * shift;
              drawY += dy * inv * shift;
              if (cursorBoost > 0.45) {
                highlighted.push({ x: drawX, y: drawY, strength: cursorBoost });
              }
            }
          }

          const radius = 1.1 + cursorBoost * 1.1;

          const red = Math.round(
            baseColor[0] * (1 - cursorBoost * 0.7) + hoverColor[0] * (cursorBoost * 0.7)
          );
          const green = Math.round(
            baseColor[1] * (1 - cursorBoost * 0.7) + hoverColor[1] * (cursorBoost * 0.7)
          );
          const blue = Math.round(
            baseColor[2] * (1 - cursorBoost * 0.7) + hoverColor[2] * (cursorBoost * 0.7)
          );

          const alpha = (isDark ? 0.14 : 0.17) + cursorBoost * 0.22;

          ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${Math.min(0.42, alpha)})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Whisper-subtle constellation links strictly behind content so text stays 100% legible
      if (highlighted.length > 1 && !prefersReducedMotion) {
        ctx.lineWidth = 0.85;
        for (let i = 0; i < highlighted.length; i++) {
          const a = highlighted[i];
          for (let j = i + 1; j < highlighted.length; j++) {
            const b = highlighted[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < spacing * 1.45) {
              const lineAlpha = Math.min(a.strength, b.strength) * (isDark ? 0.12 : 0.09);
              ctx.strokeStyle = isDark
                ? `rgba(56, 189, 248, ${lineAlpha})`
                : `rgba(14, 165, 233, ${lineAlpha})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseleave', handleLeave);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-65"
    />
  );
};
