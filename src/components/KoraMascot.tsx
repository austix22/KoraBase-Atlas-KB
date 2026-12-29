import React from 'react';
import { motion } from 'framer-motion';

export type KoraMood = 'happy' | 'thinking' | 'excited' | 'celebrating';

interface KoraMascotProps {
  mood?: KoraMood;
  size?: 'sm' | 'md' | 'lg';
  showOrbitals?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 58,
  md: 96,
  lg: 148,
} as const;

/**
 * Kora — Original animated SVG learning companion for KoraBase Atlas.
 * Features smooth floating bob, reactive ground shadow, periodic blinking eyes,
 * expressive face states, and orbiting code/3D-cube/sparkle micro-animations.
 */
export const KoraMascot: React.FC<KoraMascotProps> = ({
  mood = 'happy',
  size = 'md',
  showOrbitals = true,
  className = '',
}) => {
  const px = SIZE_MAP[size];

  const accentPrimary =
    mood === 'celebrating'
      ? '#F59E0B'
      : mood === 'excited'
        ? '#6366F1'
        : mood === 'thinking'
          ? '#8B5CF6'
          : '#0EA5E9';

  const accentSecondary =
    mood === 'celebrating'
      ? '#FDE68A'
      : mood === 'excited'
        ? '#A5B4FC'
        : mood === 'thinking'
          ? '#DDD6FE'
          : '#7DD3FC';

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none shrink-0 ${className}`}
      style={{ width: px, height: px }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 180 180"
        width={px}
        height={px}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        <defs>
          <linearGradient id={`koraBody-${mood}-${size}`} x1="35" y1="25" x2="145" y2="145" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F0F9FF" />
            <stop offset="100%" stopColor={accentSecondary} />
          </linearGradient>
          <linearGradient id={`koraVisor-${mood}-${size}`} x1="50" y1="62" x2="130" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
          <linearGradient id={`koraBadge-${mood}-${size}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={accentPrimary} />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>

        {/* Soft tinted aura blob behind Kora */}
        <motion.circle
          cx="90"
          cy="90"
          r="64"
          fill={accentPrimary}
          fillOpacity="0.11"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '90px 90px' }}
        />

        {/* Reactive ground shadow that shrinks as Kora floats up */}
        <motion.ellipse
          cx="90"
          cy="158"
          rx="36"
          ry="8"
          fill="#0F172A"
          fillOpacity="0.14"
          animate={{ scaleX: [1, 0.82, 1], opacity: [0.16, 0.09, 0.16] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '90px 158px' }}
        />

        {/* Orbiting playful dev elements (</> bubble, isometric cube, sparkles) */}
        {showOrbitals && (
          <>
            {/* Floating </> code bubble (top-left) */}
            <motion.g
              animate={{ y: [-4, 5, -4], rotate: [-4, 4, -4] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '28px 46px' }}
            >
              <rect x="8" y="30" width="40" height="26" rx="11" fill="#0F172A" />
              <text
                x="28"
                y="47"
                textAnchor="middle"
                fill="#38BDF8"
                fontSize="12"
                fontWeight="800"
                fontFamily="monospace"
              >
                {'</>'}
              </text>
            </motion.g>

            {/* Floating isometric mini-cube (top-right) */}
            <motion.g
              animate={{ y: [4, -5, 4], rotate: [0, 8, 0] }}
              transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              style={{ transformOrigin: '154px 44px' }}
            >
              <polygon points="154,28 168,36 154,44 140,36" fill="#38BDF8" />
              <polygon points="140,36 154,44 154,60 140,52" fill="#0284C7" />
              <polygon points="168,36 154,44 154,60 168,52" fill="#6366F1" />
            </motion.g>

            {/* Twinkling 4-point sparkle (bottom-right) */}
            <motion.path
              d="M154 114 L157 123 L166 126 L157 129 L154 138 L151 129 L142 126 L151 123 Z"
              fill="#F59E0B"
              animate={{ scale: [0.75, 1.2, 0.75], rotate: [0, 20, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '154px 126px' }}
            />

            {/* Tiny glowing dot (bottom-left) */}
            <motion.circle
              cx="24"
              cy="122"
              r="5"
              fill="#8B5CF6"
              animate={{ y: [0, -7, 0], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
            />
          </>
        )}

        {/* Main Floating Character Group */}
        <motion.g
          animate={
            mood === 'celebrating'
              ? { y: [0, -14, 0], rotate: [0, -5, 5, 0] }
              : { y: [0, -9, 0], rotate: [-1.5, 1.5, -1.5] }
          }
          transition={{
            duration: mood === 'celebrating' ? 1.2 : 2.8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ transformOrigin: '90px 92px' }}
        >
          {/* Antenna */}
          <line x1="90" y1="34" x2="90" y2="48" stroke={accentPrimary} strokeWidth="5" strokeLinecap="round" />
          <motion.circle
            cx="90"
            cy="27"
            r="8"
            fill={accentPrimary}
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '90px 27px' }}
          />
          <circle cx="87.5" cy="24.5" r="2.5" fill="#FFFFFF" fillOpacity="0.85" />

          {/* Cute side ears / headphones */}
          <rect x="33" y="76" width="12" height="32" rx="6" fill={accentPrimary} />
          <rect x="135" y="76" width="12" height="32" rx="6" fill={accentPrimary} />

          {/* Main rounded squircle body with crisp border + 3D gloss */}
          <rect
            x="42"
            y="46"
            width="96"
            height="92"
            rx="34"
            fill={`url(#koraBody-${mood}-${size})`}
            stroke={accentPrimary}
            strokeWidth="4.5"
          />

          {/* Top glossy reflection highlight */}
          <path
            d="M64 56 C76 52, 104 52, 116 56"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            strokeOpacity="0.9"
          />

          {/* Dark glossy visor screen */}
          <rect
            x="55"
            y="66"
            width="70"
            height="48"
            rx="18"
            fill={`url(#koraVisor-${mood}-${size})`}
          />

          {/* Expressive Eyes with periodic natural blink */}
          <motion.g
            animate={{ scaleY: [1, 1, 1, 1, 0.08, 1] }}
            transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.82, 0.88, 0.92, 0.95, 1] }}
            style={{ transformOrigin: '90px 86px' }}
          >
            {mood === 'celebrating' ? (
              <>
                <path d="M68 88 Q74 79 80 88" stroke="#38BDF8" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                <path d="M100 88 Q106 79 112 88" stroke="#38BDF8" strokeWidth="4.5" strokeLinecap="round" fill="none" />
              </>
            ) : mood === 'thinking' ? (
              <>
                <circle cx="74" cy="86" r="6" fill="#A78BFA" />
                <circle cx="106" cy="83" r="6.5" fill="#A78BFA" />
                <circle cx="76" cy="84" r="2" fill="#FFFFFF" />
                <circle cx="108" cy="81" r="2" fill="#FFFFFF" />
              </>
            ) : (
              <>
                <circle cx="74" cy="86" r="6.5" fill="#38BDF8" />
                <circle cx="106" cy="86" r="6.5" fill="#38BDF8" />
                <circle cx="76" cy="83.5" r="2.2" fill="#FFFFFF" />
                <circle cx="108" cy="83.5" r="2.2" fill="#FFFFFF" />
              </>
            )}
          </motion.g>

          {/* Expressive Mouth */}
          {mood === 'thinking' ? (
            <line x1="83" y1="101" x2="97" y2="101" stroke="#C4B5FD" strokeWidth="3.5" strokeLinecap="round" />
          ) : mood === 'celebrating' || mood === 'excited' ? (
            <path d="M79 97 Q90 109 101 97" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" fill="none" />
          ) : (
            <path d="M81 98 Q90 106 99 98" stroke="#7DD3FC" strokeWidth="3.8" strokeLinecap="round" fill="none" />
          )}

          {/* Rosy glowing cheeks */}
          <ellipse cx="64" cy="98" rx="4.5" ry="2.5" fill="#FB7185" fillOpacity="0.65" />
          <ellipse cx="116" cy="98" rx="4.5" ry="2.5" fill="#FB7185" fillOpacity="0.65" />

          {/* Tiny chest status dot */}
          <rect x="78" y="122" width="24" height="6" rx="3" fill={`url(#koraBadge-${mood}-${size})`} />
        </motion.g>
      </svg>
    </div>
  );
};
