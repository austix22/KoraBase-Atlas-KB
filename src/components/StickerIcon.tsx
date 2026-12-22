import React from 'react';
import type { LucideProps } from 'lucide-react';

export interface StickerIconProps {
  icon: React.ComponentType<LucideProps>;
  /** Main foreground icon stroke color */
  color: string;
  /** Outer decal sticker border + pure white interior backing (defaults to pure white #FFFFFF) */
  stickerColor?: string;
  /** Thickness of the rounded outer sticker stroke in SVG viewBox units (default 9.2) */
  stickerStrokeWidth?: number;
  /** Foreground icon stroke width (default 2.25) */
  strokeWidth?: number;
  /** Size class applied to both stacked SVG layers (default "w-5 h-5") */
  sizeClass?: string;
  /** Extra classes on the wrapper */
  className?: string;
}

/**
 * True Double-Draw "Sticker / Outer Stroke / Decal" Icon
 * 1. Back layer: solid pure-white vinyl backing (fill + thick rounded outer white stroke + peel drop shadow)
 * 2. Front layer: crisp colored strokes ONLY (fill="none") so interior stays pure white and
 *    no inner geometry (compass needle, house door, book spine, clock hands) is ever obscured.
 */
export const StickerIcon: React.FC<StickerIconProps> = ({
  icon: Icon,
  color,
  stickerColor = '#FFFFFF',
  stickerStrokeWidth = 9.2,
  strokeWidth = 2.25,
  sizeClass = 'w-5 h-5',
  className = '',
}) => {
  return (
    <span
      className={`icon-sticker sticker-decal-wrap relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
    >
      {/* 1. BACK LAYER: Pure white interior backing + thick smooth rounded outer white border */}
      <Icon
        aria-hidden="true"
        color={stickerColor}
        fill={stickerColor}
        strokeWidth={stickerStrokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`sticker-icon-svg sticker-decal-back ${sizeClass} pointer-events-none`}
      />

      {/* 2. FRONT LAYER: Crisp colored vector strokes ONLY (interior stays pure white) */}
      <Icon
        aria-hidden="true"
        color={color}
        fill="none"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`sticker-icon-svg sticker-decal-front ${sizeClass} relative z-10 pointer-events-none`}
      />
    </span>
  );
};
