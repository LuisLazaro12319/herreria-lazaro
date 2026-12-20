import React from 'react';
import type { CategoryId } from '../data/herreriaData';

export const HerreriaPlaceholder: React.FC<{
  category: Exclude<CategoryId, 'todo'>;
  title?: string;
}> = ({ category, title }) => {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#0F172A] p-4 text-center">
      {/* Grilla metálica sutil */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(250, 204, 21, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(250, 204, 21, 0.25) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Ilustración geométrica de portón / reja en amarillo */}
      <svg
        viewBox="0 0 120 96"
        className="relative z-10 h-20 w-24 text-[#FACC15] drop-shadow-md sm:h-24 sm:w-28"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {category === 'rejas-frente' || category === 'ventanas' ? (
          <>
            <rect x="14" y="14" width="92" height="68" rx="3" />
            <path d="M32 14v68M50 14v68M68 14v68M86 14v68" />
            <path d="M14 36h92M14 60h92" strokeWidth="2.5" opacity="0.8" />
          </>
        ) : category === 'levadizos' ? (
          <>
            <rect x="12" y="18" width="96" height="62" rx="3" />
            <path d="M12 34h96M12 50h96M12 66h96" />
            <path d="M52 24h16" strokeWidth="4" />
          </>
        ) : (
          <>
            <rect x="10" y="16" width="100" height="64" rx="3" />
            <path d="M60 16v64" strokeWidth="3" />
            <path d="M24 26v44M38 26v44M82 26v44M96 26v44" strokeWidth="2.8" />
            <path d="M10 56h100" strokeWidth="3" />
          </>
        )}
      </svg>

      {title && (
        <span className="relative z-10 mt-2 rounded-full border border-[#FACC15]/40 bg-[#0F172A]/80 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#FACC15] uppercase">
          Foto del trabajo
        </span>
      )}
    </div>
  );
};
