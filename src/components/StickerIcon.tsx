import React from 'react';
import { motion } from 'framer-motion';
import type { LucideProps } from 'lucide-react';

export interface StickerIconProps {
  icon: React.ComponentType<LucideProps>;
  /** Crisp vector stroke color */
  color: string;
  /** Legacy prop preserved for compatibility */
  stickerColor?: string;
  /** Legacy prop preserved for compatibility */
  stickerStrokeWidth?: number;
  /** Foreground icon stroke width (default 1.85 for sleek modern look) */
  strokeWidth?: number;
  /** Size class applied to the icon (default "w-4 h-4") */
  sizeClass?: string;
  /** Extra classes on the wrapper */
  className?: string;
}

/**
 * Sleek Modern Duotone Vector Icon (replaces legacy glossy sticker blobs).
 * Crisp thin strokes + subtle 12% translucent fill + smooth spring hover motion.
 */
export const StickerIcon: React.FC<StickerIconProps> = ({
  icon: Icon,
  color,
  strokeWidth = 1.85,
  sizeClass = 'w-[18px] h-[18px]',
  className = '',
}) => {
  return (
    <motion.span
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
    >
      <Icon
        aria-hidden="true"
        color={color}
        fill={`${color}18`}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`${sizeClass} pointer-events-none`}
      />
    </motion.span>
  );
};
