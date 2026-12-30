import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface InteractiveSpotlightCardProps {
  children: React.ReactNode;
  glowColor?: string;
  className?: string;
  onClick?: () => void;
}

/**
 * Stripe / Linear-inspired Interactive Card with smooth mouse-tracking radial
 * spotlight glow and subtle 3D perspective tilt via Framer Motion springs.
 */
export const InteractiveSpotlightCard: React.FC<InteractiveSpotlightCardProps> = ({
  children,
  glowColor = 'rgba(14, 165, 233, 0.16)',
  className = '',
  onClick,
}) => {
  const ref = useRef<HTMLButtonElement | null>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4.5, -4.5]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-4.5, 4.5]), {
    stiffness: 260,
    damping: 22,
  });

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(px - 0.5);
    mouseY.set(py - 0.5);
    setSpot({ x: px * 100, y: py * 100, active: true });
  };

  const handleLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setSpot((prev) => ({ ...prev, active: false }));
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      whileTap={{ scale: 0.985 }}
      className={`relative overflow-hidden ${className}`}
    >
      {/* Dynamic cursor-tracking spotlight sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, ${glowColor}, transparent 72%)`,
        }}
      />
      <div className="relative z-10 flex flex-col justify-between gap-5 h-full w-full">
        {children}
      </div>
    </motion.button>
  );
};
