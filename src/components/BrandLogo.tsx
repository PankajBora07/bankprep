import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-blue-600 to-cyan-500 shadow-glow">
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-white" aria-hidden="true">
          <path d="M12 3L3 8v2h18V8l-9-5z" fill="currentColor" />
          <path d="M5 12v6h2.5v-6H5zm5.75 0v6h2.5v-6h-2.5zM16.5 12v6H19v-6h-2.5z" fill="currentColor" opacity="0.9" />
          <path d="M3 20h18v1.8H3V20z" fill="currentColor" />
        </svg>
        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white dark:border-slate-900 bg-orange-500" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="font-display text-lg font-extrabold tracking-tight">
            <span className="bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">
              BANK
            </span>
            <span className="text-slate-900 dark:text-white">PREP</span>
          </div>
          <div className="text-[10px] font-bold tracking-wide text-slate-500 dark:text-slate-400">
            by Pankaj Bora
          </div>
        </div>
      )}
    </div>
  );
};
