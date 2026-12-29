import React from 'react';
import type { LucideProps } from 'lucide-react';

export interface StickerIconProps {
  icon: React.ComponentType<LucideProps>;
  /** Main accent color for the glossy 3D squircle tile */
  color: string;
  /** Legacy prop preserved for compatibility */
  stickerColor?: string;
  /** Legacy prop preserved for compatibility */
  stickerStrokeWidth?: number;
  /** Foreground icon stroke width (default 2.35) */
  strokeWidth?: number;
  /** Size class applied to the icon (default "w-4 h-4") */
  sizeClass?: string;
  /** Extra classes on the wrapper */
  className?: string;
}

/**
 * Duolingo-inspired Glossy 3D Squircle Icon Badge.
 * Replaces muddy flat stickers with crisp, vibrant colored 3D tiles,
 * subtle top sheen, solid bottom lip, and clean white vector strokes.
 */
export const StickerIcon: React.FC<StickerIconProps> = ({
  icon: Icon,
  color,
  strokeWidth = 2.35,
  sizeClass = 'w-4 h-4',
  className = '',
}) => {
  return (
    <span
      className={`kora-icon-3d relative inline-flex items-center justify-center shrink-0 select-none w-8 h-8 rounded-xl transition-transform duration-200 ${className}`}
      style={{
        background: `linear-gradient(180deg, ${color} 0%, ${color}E6 100%)`,
        boxShadow: `inset 0 1.5px 0 rgba(255,255,255,0.42), 0 3px 0 rgba(15, 23, 42, 0.16), 0 6px 12px -6px ${color}88`,
      }}
    >
      <Icon
        aria-hidden="true"
        color="#FFFFFF"
        fill="none"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`${sizeClass} relative z-10 pointer-events-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]`}
      />
    </span>
  );
};
