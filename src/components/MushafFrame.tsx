'use client';

import { type ReactNode } from 'react';

// ─── Dark palette (permanent) ─────────────────────────────────────────────────

const P = {
  bandFill:   '#2C5282',
  bandShade:  '#1A3652',
  bandLight:  '#4A7CA6',
  vine:       '#C5A059',
  leaf:       '#B8903A',
  leafLight:  '#D4AF37',
  gem:        '#2C6B8A',
  gemHi:      '#4A9BC8',
  parchment:  '#1E2A38',
  cartouche:  '#253544',
  rule1:      '#3D6B99',
  rule2:      '#5D8BB8',
  goldAccent: '#D4AF37',
};

// ─── Public component ─────────────────────────────────────────────────────────

export interface MushafFrameProps {
  children: ReactNode;
  surahName?: string;
  juzLabel?: string;
  pageNumber?: number;
  className?: string;
}

export default function MushafFrame({
  children,
  className = '',
}: MushafFrameProps) {
  return (
    <div
      className={[
        'relative mx-auto w-full max-w-4xl min-h-140',
        'rounded-lg overflow-hidden',
        'shadow-[0_8px_40px_rgba(0,0,0,0.65),0_2px_8px_rgba(0,0,0,0.4)]',
        className,
      ].join(' ')}
      style={{ backgroundColor: P.parchment }}
    >
      <div className="relative z-10 px-5 py-3">
        {children}
      </div>
    </div>
  );
}
