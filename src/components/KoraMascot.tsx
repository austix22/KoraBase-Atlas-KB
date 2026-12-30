import React, { useId } from 'react';
import { motion } from 'framer-motion';

export type KoraMood = 'happy' | 'thinking' | 'excited' | 'celebrating' | 'waving';

interface KoraMascotProps {
  mood?: KoraMood;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showOrbitals?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 56,
  md: 92,
  lg: 146,
  xl: 184,
} as const;

/**
 * Kora 2.0 — Expressive 3D-shaded animated SVG robot companion for KoraBase Atlas.
 * Features hovering thruster glow, articulated waving arms, blinking tracking LED eyes,
 * glossy 3D porcelain-indigo chassis, pulsing antenna orb, and orbiting dev elements.
 */
export const KoraMascot: React.FC<KoraMascotProps> = ({
  mood = 'happy',
  size = 'md',
  showOrbitals = true,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const px = SIZE_MAP[size];

  const primary =
    mood === 'celebrating'
      ? '#F59E0B'
      : mood === 'excited'
        ? '#EC4899'
        : mood === 'thinking'
          ? '#7C3AED'
          : '#4F46E5';

  const secondary =
    mood === 'celebrating'
      ? '#FDE68A'
      : mood === 'excited'
        ? '#FBCFE8'
        : mood === 'thinking'
          ? '#DDD6FE'
          : '#C7D2FE';

  const eyeGlow =
    mood === 'celebrating'
      ? '#FBBF24'
      : mood === 'excited'
        ? '#F472B6'
        : mood === 'thinking'
          ? '#A78BFA'
          : '#38BDF8';

  const isWaving = mood === 'waving' || mood === 'excited' || mood === 'celebrating';

  return (
    <motion.div
      whileHover={{ scale: 1.07, rotate: [0, -2, 2, 0] }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 360, damping: 18 }}
      className={`relative inline-flex items-center justify-center select-none shrink-0 ${className}`}
      style={{ width: px, height: px }}
      aria-hidden="true"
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
          {/* Soft 3D ceramic/porcelain radial gradient for Kora's head & torso */}
          <radialGradient id={`kHead-${uid}`} cx="38%" cy="26%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="62%" stopColor="#F5F7FF" />
            <stop offset="100%" stopColor={secondary} />
          </radialGradient>

          <linearGradient id={`kTorso-${uid}`} x1="65" y1="118" x2="135" y2="165" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#EEF2FF" />
            <stop offset="100%" stopColor={secondary} />
          </linearGradient>

          <linearGradient id={`kVisor-${uid}`} x1="56" y1="54" x2="144" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#13163B" />
            <stop offset="55%" stopColor="#1E1B4B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          <linearGradient id={`kAccent-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={primary} />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>

          <radialGradient id={`kJet-${uid}`} cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor={eyeGlow} stopOpacity="0.85" />
            <stop offset="100%" stopColor={primary} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient pastel aura ring */}
        <motion.circle
          cx="100"
          cy="100"
          r="74"
          fill={primary}
          fillOpacity="0.09"
          animate={{ scale: [0.97, 1.05, 0.97] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '100px 100px' }}
        />

        {/* Delicate dashed orbital ring */}
        {showOrbitals && (
          <motion.circle
            cx="100"
            cy="100"
            r="82"
            stroke={primary}
            strokeOpacity="0.24"
            strokeWidth="1.6"
            strokeDasharray="6 8"
            animate={{ rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '100px 100px' }}
          />
        )}

        {/* Reactive ground shadow */}
        <motion.ellipse
          cx="100"
          cy="182"
          rx="36"
          ry="7.5"
          fill="#13163B"
          fillOpacity="0.16"
          animate={{ scaleX: [1, 0.8, 1], opacity: [0.18, 0.09, 0.18] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '100px 182px' }}
        />

        {/* Orbiting playful dev badges */}
        {showOrbitals && (
          <>
            {/* Code pill </> */}
            <motion.g
              animate={{ y: [-5, 5, -5], rotate: [-4, 4, -4] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '26px 52px' }}
            >
              <rect x="6" y="38" width="40" height="24" rx="10" fill="#13163B" />
              <text
                x="26"
                y="54"
                textAnchor="middle"
                fill="#38BDF8"
                fontSize="11.5"
                fontWeight="800"
                fontFamily="monospace"
              >
                {'</>'}
              </text>
            </motion.g>

            {/* Isometric coral/indigo gem */}
            <motion.g
              animate={{ y: [4, -6, 4], rotate: [0, 10, 0] }}
              transition={{ duration: 2.9, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
              style={{ transformOrigin: '172px 46px' }}
            >
              <polygon points="172,30 186,38 172,46 158,38" fill="#F472B6" />
              <polygon points="158,38 172,46 172,62 158,54" fill="#4F46E5" />
              <polygon points="186,38 172,46 172,62 186,54" fill="#EC4899" />
            </motion.g>

            {/* Golden sparkle */}
            <motion.path
              d="M174 128 L177 137 L186 140 L177 143 L174 152 L171 143 L162 140 L171 137 Z"
              fill="#F59E0B"
              animate={{ scale: [0.7, 1.25, 0.7], rotate: [0, 24, 0] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '174px 140px' }}
            />

            {/* Floating mint pulse dot */}
            <motion.circle
              cx="22"
              cy="134"
              r="5.5"
              fill="#10B981"
              animate={{ y: [0, -8, 0], opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
            />
          </>
        )}

        {/* Main Floating Robot Group */}
        <motion.g
          animate={
            mood === 'celebrating'
              ? { y: [0, -15, 0], rotate: [0, -5, 5, 0] }
              : { y: [0, -9, 0], rotate: [-1.4, 1.4, -1.4] }
          }
          transition={{
            duration: mood === 'celebrating' ? 1.1 : 2.6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ transformOrigin: '100px 104px' }}
        >
          {/* Hover Thruster Glow underneath Torso */}
          <motion.ellipse
            cx="100"
            cy="163"
            rx="16"
            ry="10"
            fill={`url(#kJet-${uid})`}
            animate={{ scaleY: [0.85, 1.25, 0.85], opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '100px 158px' }}
          />

          {/* Compact Rounded Floating Torso */}
          <path
            d="M72 118 C72 114 128 114 128 118 L122 152 C120 158 112 162 100 162 C88 162 80 158 78 152 Z"
            fill={`url(#kTorso-${uid})`}
            stroke={primary}
            strokeWidth="3.8"
          />
          {/* Chest Core Badge (pulsing power crystal) */}
          <rect x="86" y="129" width="28" height="12" rx="6" fill="#13163B" />
          <motion.rect
            x="92"
            y="132.5"
            width="16"
            height="5"
            rx="2.5"
            fill={eyeGlow}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Left Articulated Floating Arm */}
          <motion.g
            animate={
              isWaving
                ? { rotate: [-12, 16, -12], y: [0, -3, 0] }
                : { rotate: [-4, 4, -4] }
            }
            transition={{ duration: isWaving ? 0.9 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '66px 128px' }}
          >
            <rect
              x="47"
              y="120"
              width="17"
              height="29"
              rx="8.5"
              fill={`url(#kHead-${uid})`}
              stroke={primary}
              strokeWidth="3.5"
              transform="rotate(18 55 134)"
            />
          </motion.g>

          {/* Right Articulated Waving Arm */}
          <motion.g
            animate={
              isWaving
                ? { rotate: [-28, 22, -28], y: [-6, -2, -6] }
                : { rotate: [4, -4, 4] }
            }
            transition={{ duration: isWaving ? 0.75 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '134px 126px' }}
          >
            <rect
              x="136"
              y="112"
              width="17"
              height="30"
              rx="8.5"
              fill={`url(#kHead-${uid})`}
              stroke={primary}
              strokeWidth="3.5"
              transform={isWaving ? 'rotate(-36 144 127)' : 'rotate(-16 144 127)'}
            />
          </motion.g>

          {/* Glowing Antenna Stem + Pulsing Energy Orb */}
          <line x1="100" y1="24" x2="100" y2="39" stroke={primary} strokeWidth="4.8" strokeLinecap="round" />
          <motion.circle
            cx="100"
            cy="18"
            r="8.5"
            fill={`url(#kAccent-${uid})`}
            animate={{ scale: [1, 1.24, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '100px 18px' }}
          />
          <circle cx="97.2" cy="15.2" r="2.6" fill="#FFFFFF" fillOpacity="0.9" />

          {/* Side Acoustic Ear Pods */}
          <rect x="37" y="64" width="13" height="30" rx="6.5" fill={`url(#kAccent-${uid})`} />
          <rect x="150" y="64" width="13" height="30" rx="6.5" fill={`url(#kAccent-${uid})`} />
          <circle cx="43.5" cy="79" r="2.5" fill="#FFFFFF" fillOpacity="0.8" />
          <circle cx="156.5" cy="79" r="2.5" fill="#FFFFFF" fillOpacity="0.8" />

          {/* 3D Glossy Helmet Head */}
          <rect
            x="47"
            y="38"
            width="106"
            height="80"
            rx="34"
            fill={`url(#kHead-${uid})`}
            stroke={primary}
            strokeWidth="4.2"
          />

          {/* Top Ceramic Gloss Highlight */}
          <path
            d="M70 48 C84 44, 116 44, 130 48"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            strokeOpacity="0.95"
          />

          {/* Deep Indigo Glass Face Visor */}
          <rect
            x="58"
            y="54"
            width="84"
            height="52"
            rx="20"
            fill={`url(#kVisor-${uid})`}
          />
          {/* Subtle glass diagonal sheen */}
          <path
            d="M66 60 L82 60 L66 76 Z"
            fill="#FFFFFF"
            fillOpacity="0.1"
          />

          {/* Expressive Blinking & Slightly Looking LED Eyes */}
          <motion.g
            animate={{
              scaleY: [1, 1, 1, 1, 0.08, 1],
              x: mood === 'thinking' ? [0, 3, 3, 0] : [0, 1.5, -1.5, 0],
            }}
            transition={{
              scaleY: { duration: 4, repeat: Infinity, times: [0, 0.84, 0.89, 0.93, 0.96, 1] },
              x: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '100px 76px' }}
          >
            {mood === 'celebrating' ? (
              <>
                <path d="M73 79 Q81 69 89 79" stroke={eyeGlow} strokeWidth="4.8" strokeLinecap="round" fill="none" />
                <path d="M111 79 Q119 69 127 79" stroke={eyeGlow} strokeWidth="4.8" strokeLinecap="round" fill="none" />
              </>
            ) : mood === 'excited' ? (
              <>
                <path d="M74 79 Q81 71 88 79" stroke={eyeGlow} strokeWidth="4.6" strokeLinecap="round" fill="none" />
                <circle cx="119" cy="76" r="7" fill={eyeGlow} />
                <circle cx="121.5" cy="73.5" r="2.4" fill="#FFFFFF" />
              </>
            ) : mood === 'thinking' ? (
              <>
                <rect x="74" y="72" width="14" height="8" rx="4" fill={eyeGlow} />
                <circle cx="119" cy="74" r="7.2" fill={eyeGlow} />
                <circle cx="121.5" cy="71.5" r="2.4" fill="#FFFFFF" />
              </>
            ) : (
              <>
                <rect x="74" y="68" width="13" height="16" rx="6.5" fill={eyeGlow} />
                <rect x="113" y="68" width="13" height="16" rx="6.5" fill={eyeGlow} />
                <circle cx="82.5" cy="72.5" r="2.6" fill="#FFFFFF" />
                <circle cx="121.5" cy="72.5" r="2.6" fill="#FFFFFF" />
              </>
            )}
          </motion.g>

          {/* Expressive Mouth */}
          {mood === 'thinking' ? (
            <line x1="92" y1="94" x2="108" y2="94" stroke="#C4B5FD" strokeWidth="3.6" strokeLinecap="round" />
          ) : mood === 'celebrating' || mood === 'excited' ? (
            <path d="M88 90 Q100 102 112 90" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" fill="none" />
          ) : (
            <path d="M90 91 Q100 99 110 91" stroke="#7DD3FC" strokeWidth="3.8" strokeLinecap="round" fill="none" />
          )}

          {/* Soft Coral Glowing Cheeks */}
          <ellipse cx="69" cy="89" rx="5" ry="2.6" fill="#F472B6" fillOpacity="0.65" />
          <ellipse cx="131" cy="89" rx="5" ry="2.6" fill="#F472B6" fillOpacity="0.65" />
        </motion.g>
      </svg>
    </motion.div>
  );
};
