import React, { useId, useState } from 'react';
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
  lg: 152,
} as const;

/**
 * Kora 2.5 — Expressive animated SVG robot companion with:
 * - Organic morphing aura blob behind the robot
 * - Spinning dashed orbital ring + 2 orbiting glowing dots
 * - Articulated waving arms + hover thruster plasma pulse
 * - Periodic visor light sweep + blinking & tracking LED eyes
 * - Animated chest equalizer bars + click-to-jump interactive delight
 */
export const KoraMascot: React.FC<KoraMascotProps> = ({
  mood = 'happy',
  size = 'md',
  showOrbitals = true,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const px = SIZE_MAP[size];
  const [boopCount, setBoopCount] = useState(0);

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
        ? '#C7D2FE'
        : mood === 'thinking'
          ? '#DDD6FE'
          : '#BAE6FD';

  const eyeColor =
    mood === 'celebrating'
      ? '#FBBF24'
      : mood === 'thinking'
        ? '#C084FC'
        : '#38BDF8';

  const isLively = mood === 'celebrating' || mood === 'excited';

  return (
    <motion.div
      onClick={() => setBoopCount((c) => c + 1)}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      animate={
        boopCount > 0
          ? { y: [0, -14, 0], rotate: [0, -8, 8, 0] }
          : undefined
      }
      key={boopCount}
      transition={{ type: 'spring', stiffness: 420, damping: 16 }}
      className={`relative inline-flex items-center justify-center select-none shrink-0 cursor-pointer ${className}`}
      style={{ width: px, height: px }}
      title="¡Toca a Kora!"
    >
      <svg
        viewBox="0 0 200 200"
        width={px}
        height={px}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        <defs>
          <radialGradient id={`kHead-${uid}`} cx="36%" cy="24%" r="74%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#F0F9FF" />
            <stop offset="100%" stopColor={accentSecondary} />
          </radialGradient>
          <linearGradient id={`kVisor-${uid}`} x1="56" y1="54" x2="144" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
          <radialGradient id={`kJet-${uid}`} cx="50%" cy="25%" r="75%">
            <stop offset="0%" stopColor={eyeColor} stopOpacity="0.9" />
            <stop offset="100%" stopColor={accentPrimary} stopOpacity="0" />
          </radialGradient>
          <clipPath id={`kVisorClip-${uid}`}>
            <rect x="58" y="54" width="84" height="52" rx="20" />
          </clipPath>
        </defs>

        {/* 1. Organic Morphing Aura Blob behind Kora */}
        <motion.path
          fill={accentPrimary}
          fillOpacity="0.12"
          animate={{
            d: [
              'M100,26 C142,24 172,56 170,100 C168,144 140,172 100,170 C58,168 28,142 30,100 C32,56 58,28 100,26 Z',
              'M100,22 C148,30 176,66 168,104 C160,142 136,176 96,172 C56,168 24,138 28,96 C32,54 52,14 100,22 Z',
              'M100,28 C138,20 170,52 174,98 C178,144 144,170 102,174 C60,178 30,148 26,102 C22,56 62,36 100,28 Z',
              'M100,26 C142,24 172,56 170,100 C168,144 140,172 100,170 C58,168 28,142 30,100 C32,56 58,28 100,26 Z',
            ],
          }}
          transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* 2. Spinning Dashed Orbital Ring + Orbiting Glowing Dots */}
        {showOrbitals && (
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '100px 100px' }}
          >
            <circle
              cx="100"
              cy="100"
              r="82"
              stroke={accentPrimary}
              strokeOpacity="0.26"
              strokeWidth="1.6"
              strokeDasharray="6 9"
            />
            <circle cx="100" cy="18" r="5" fill="#0EA5E9" />
            <circle cx="182" cy="100" r="4" fill="#6366F1" />
            <circle cx="34" cy="148" r="4.5" fill="#F59E0B" />
          </motion.g>
        )}

        {/* Reactive ground shadow */}
        <motion.ellipse
          cx="100"
          cy="182"
          rx="36"
          ry="7.5"
          fill="#0F172A"
          fillOpacity="0.14"
          animate={{ scaleX: [1, 0.78, 1], opacity: [0.16, 0.08, 0.16] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '100px 182px' }}
        />

        {/* Floating code & sparkle orbitals */}
        {showOrbitals && (
          <>
            <motion.g
              animate={{ y: [-5, 5, -5], rotate: [-5, 5, -5] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '24px 50px' }}
            >
              <rect x="4" y="36" width="40" height="24" rx="10" fill="#0F172A" />
              <text
                x="24"
                y="52"
                textAnchor="middle"
                fill="#38BDF8"
                fontSize="11.5"
                fontWeight="800"
                fontFamily="monospace"
              >
                {'</>'}
              </text>
            </motion.g>

            <motion.path
              d="M174 126 L177 135 L186 138 L177 141 L174 150 L171 141 L162 138 L171 135 Z"
              fill="#F59E0B"
              animate={{ scale: [0.7, 1.3, 0.7], rotate: [0, 30, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '174px 138px' }}
            />
          </>
        )}

        {/* Main Floating Robot Body */}
        <motion.g
          animate={
            mood === 'celebrating'
              ? { y: [0, -14, 0], rotate: [0, -5, 5, 0] }
              : { y: [0, -9, 0], rotate: [-1.8, 1.8, -1.8] }
          }
          transition={{
            duration: mood === 'celebrating' ? 1.15 : 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ transformOrigin: '100px 104px' }}
        >
          {/* Plasma Hover Thruster Pulse */}
          <motion.ellipse
            cx="100"
            cy="164"
            rx="16"
            ry="10"
            fill={`url(#kJet-${uid})`}
            animate={{ scaleY: [0.8, 1.3, 0.8], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 0.85, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '100px 158px' }}
          />

          {/* Compact Floating Torso */}
          <path
            d="M72 118 C72 114 128 114 128 118 L122 152 C120 158 112 162 100 162 C88 162 80 158 78 152 Z"
            fill={`url(#kHead-${uid})`}
            stroke={accentPrimary}
            strokeWidth="3.8"
          />

          {/* Animated Chest Equalizer Bars ("barritas animadas") */}
          <rect x="84" y="127" width="32" height="16" rx="7" fill="#0F172A" />
          {[0, 1, 2, 3].map((barIdx) => (
            <motion.rect
              key={barIdx}
              x={89 + barIdx * 6}
              y={131}
              width="3.5"
              height="8"
              rx="1.75"
              fill={barIdx % 2 === 0 ? eyeColor : accentPrimary}
              animate={{ scaleY: [0.35, 1.15, 0.45, 1, 0.35] }}
              transition={{
                duration: 1.1 + barIdx * 0.16,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: barIdx * 0.12,
              }}
              style={{ transformOrigin: `${90.75 + barIdx * 6}px 139px` }}
            />
          ))}

          {/* Left Articulated Arm */}
          <motion.g
            animate={isLively ? { rotate: [-14, 16, -14] } : { rotate: [-5, 5, -5] }}
            transition={{ duration: isLively ? 0.85 : 2.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '66px 128px' }}
          >
            <rect
              x="47"
              y="120"
              width="16"
              height="28"
              rx="8"
              fill={`url(#kHead-${uid})`}
              stroke={accentPrimary}
              strokeWidth="3.5"
              transform="rotate(18 55 134)"
            />
          </motion.g>

          {/* Right Waving Arm */}
          <motion.g
            animate={
              isLively
                ? { rotate: [-30, 24, -30], y: [-6, -2, -6] }
                : { rotate: [-10, 12, -10] }
            }
            transition={{ duration: isLively ? 0.72 : 2.1, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '134px 126px' }}
          >
            <rect
              x="137"
              y="112"
              width="16"
              height="29"
              rx="8"
              fill={`url(#kHead-${uid})`}
              stroke={accentPrimary}
              strokeWidth="3.5"
              transform={isLively ? 'rotate(-36 145 126)' : 'rotate(-20 145 126)'}
            />
          </motion.g>

          {/* Pulsing Antenna with Signal Ripple */}
          <line x1="100" y1="24" x2="100" y2="39" stroke={accentPrimary} strokeWidth="4.6" strokeLinecap="round" />
          <motion.circle
            cx="100"
            cy="18"
            r="14"
            stroke={accentPrimary}
            strokeWidth="2"
            animate={{ scale: [0.6, 1.5], opacity: [0.7, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
            style={{ transformOrigin: '100px 18px' }}
          />
          <motion.circle
            cx="100"
            cy="18"
            r="8"
            fill={accentPrimary}
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '100px 18px' }}
          />
          <circle cx="97.5" cy="15.5" r="2.4" fill="#FFFFFF" fillOpacity="0.9" />

          {/* Side Ear Pods */}
          <rect x="37" y="64" width="12" height="30" rx="6" fill={accentPrimary} />
          <rect x="151" y="64" width="12" height="30" rx="6" fill={accentPrimary} />

          {/* Rounded 3D Ceramic Head */}
          <rect
            x="47"
            y="38"
            width="106"
            height="80"
            rx="34"
            fill={`url(#kHead-${uid})`}
            stroke={accentPrimary}
            strokeWidth="4.2"
          />

          {/* Top Gloss Highlight */}
          <path
            d="M70 48 C84 44, 116 44, 130 48"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            strokeOpacity="0.95"
          />

          {/* Dark Glass Visor */}
          <rect x="58" y="54" width="84" height="52" rx="20" fill={`url(#kVisor-${uid})`} />

          {/* Animated Diagonal Glass Shimmer Sweep across Visor */}
          <g clipPath={`url(#kVisorClip-${uid})`}>
            <motion.rect
              x="30"
              y="40"
              width="22"
              height="80"
              fill="#FFFFFF"
              fillOpacity="0.14"
              transform="rotate(20 40 80)"
              animate={{ x: [-30, 175] }}
              transition={{ duration: 3.6, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
            />
          </g>

          {/* Expressive Blinking & Looking LED Eyes */}
          <motion.g
            animate={{
              scaleY: [1, 1, 1, 1, 0.08, 1],
              x: mood === 'thinking' ? [0, 3.5, 3.5, 0] : [0, 2, -2, 0],
            }}
            transition={{
              scaleY: { duration: 3.8, repeat: Infinity, times: [0, 0.84, 0.89, 0.93, 0.96, 1] },
              x: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '100px 76px' }}
          >
            {mood === 'celebrating' ? (
              <>
                <path d="M73 79 Q81 69 89 79" stroke={eyeColor} strokeWidth="4.8" strokeLinecap="round" fill="none" />
                <path d="M111 79 Q119 69 127 79" stroke={eyeColor} strokeWidth="4.8" strokeLinecap="round" fill="none" />
              </>
            ) : mood === 'thinking' ? (
              <>
                <rect x="74" y="72" width="14" height="8" rx="4" fill={eyeColor} />
                <circle cx="119" cy="74" r="7" fill={eyeColor} />
                <circle cx="121.5" cy="71.5" r="2.2" fill="#FFFFFF" />
              </>
            ) : (
              <>
                <rect x="74" y="68" width="13" height="16" rx="6.5" fill={eyeColor} />
                <rect x="113" y="68" width="13" height="16" rx="6.5" fill={eyeColor} />
                <circle cx="82.5" cy="72.5" r="2.5" fill="#FFFFFF" />
                <circle cx="121.5" cy="72.5" r="2.5" fill="#FFFFFF" />
              </>
            )}
          </motion.g>

          {/* Expressive Mouth */}
          {mood === 'thinking' ? (
            <line x1="92" y1="94" x2="108" y2="94" stroke="#C4B5FD" strokeWidth="3.6" strokeLinecap="round" />
          ) : isLively ? (
            <path d="M88 90 Q100 102 112 90" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" fill="none" />
          ) : (
            <path d="M90 91 Q100 99 110 91" stroke="#7DD3FC" strokeWidth="3.8" strokeLinecap="round" fill="none" />
          )}

          {/* Rosy Glowing Cheeks */}
          <ellipse cx="69" cy="89" rx="5" ry="2.6" fill="#FB7185" fillOpacity="0.65" />
          <ellipse cx="131" cy="89" rx="5" ry="2.6" fill="#FB7185" fillOpacity="0.65" />
        </motion.g>
      </svg>
    </motion.div>
  );
};
