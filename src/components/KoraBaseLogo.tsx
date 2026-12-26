import React from 'react';

interface KoraBaseLogoProps {
  className?: string;
}

/**
 * KoraBase Atlas brand icon: transparent brain emblem with navy-blue {> code symbol.
 * Served locally from /korabase-logo.png with no background container.
 */
export const KoraBaseLogo: React.FC<KoraBaseLogoProps> = ({ className = 'w-9 h-9' }) => {
  return (
    <img
      src={`${import.meta.env.BASE_URL}korabase-logo.png`}
      alt="KoraBase Atlas"
      draggable={false}
      className={`object-contain select-none shrink-0 ${className}`}
    />
  );
};
