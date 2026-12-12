import React, { useState } from 'react';
import { Movie } from '../types';

interface PosterArtworkProps {
  movie: Movie;
  variant?: 'poster' | 'hero';
  className?: string;
}

export const PosterArtwork: React.FC<PosterArtworkProps> = ({
  movie,
  variant = 'poster',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const src = variant === 'hero' ? movie.heroUrl || movie.posterUrl : movie.posterUrl;
  const showImage = Boolean(src) && !imgFailed;

  if (showImage && src) {
    return (
      <img
        src={src}
        alt={movie.title}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  // Bespoke celestial ink-wash fallback / curated motif artwork for catalog slots beyond image cap
  const { from, via, to, accent, symbol } = movie.motif;

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex flex-col items-center justify-center p-6 select-none ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 34%, ${via} 0%, ${from} 52%, ${to} 100%)`,
      }}
    >
      {/* Subtle geometric celestial rings */}
      <svg
        viewBox="0 0 240 320"
        className="absolute inset-0 w-full h-full opacity-40"
        aria-hidden="true"
      >
        <circle
          cx="120"
          cy="128"
          r="76"
          fill="none"
          stroke={accent}
          strokeWidth="0.75"
          strokeDasharray="3 5"
        />
        <circle
          cx="120"
          cy="128"
          r="54"
          fill="none"
          stroke={accent}
          strokeWidth="0.6"
          opacity="0.65"
        />
        <line x1="120" y1="22" x2="120" y2="236" stroke={accent} strokeWidth="0.5" opacity="0.35" />
        <line x1="28" y1="128" x2="212" y2="128" stroke={accent} strokeWidth="0.5" opacity="0.25" />

        {symbol === 'sword' && (
          <g stroke={accent} strokeWidth="1.4" fill="none" strokeLinecap="round">
            <path d="M120 56 L120 184" />
            <path d="M120 56 L114 76 L120 72 L126 76 Z" fill={accent} opacity="0.7" />
            <path d="M104 164 L136 164" strokeWidth="2" />
            <circle cx="120" cy="191" r="4" />
          </g>
        )}

        {symbol === 'lotus' && (
          <g stroke={accent} strokeWidth="1.2" fill="none">
            <path d="M120 82 C134 104 134 132 120 154 C106 132 106 104 120 82 Z" />
            <path d="M120 154 C146 144 158 122 152 98 C134 106 124 126 120 154 Z" />
            <path d="M120 154 C94 144 82 122 88 98 C106 106 116 126 120 154 Z" />
            <path d="M90 164 Q120 174 150 164" opacity="0.7" />
          </g>
        )}

        {symbol === 'moon' && (
          <g fill="none" stroke={accent} strokeWidth="1.3">
            <path
              d="M138 88 A44 44 0 1 0 138 168 A34 34 0 1 1 138 88 Z"
              fill={accent}
              fillOpacity="0.16"
            />
            <circle cx="152" cy="108" r="2.2" fill={accent} />
            <circle cx="164" cy="134" r="1.4" fill={accent} />
          </g>
        )}

        {symbol === 'seal' && (
          <g stroke={accent} strokeWidth="1.2" fill="none">
            <polygon points="120,74 162,98 162,158 120,182 78,158 78,98" />
            <polygon points="120,90 148,106 148,150 120,166 92,150 92,106" opacity="0.6" />
            <circle cx="120" cy="128" r="12" fill={accent} fillOpacity="0.18" />
          </g>
        )}
      </svg>

      {/* Editorial title lockup inside motif artwork */}
      <div className="relative z-10 mt-auto w-full text-center pb-3">
        <p className="text-[11px] tracking-[0.2em] uppercase text-zinc-400/90 mb-1.5">
          {movie.genres[0]}
        </p>
        <p
          className="text-xl font-semibold text-zinc-100 leading-tight"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {movie.title}
        </p>
      </div>
    </div>
  );
};
