import type { GenreId } from '../types/cut.ts';

interface GenreVectorArtProps {
  genre: GenreId;
  bgColor: string;
  inkColor: string;
  accentColor: string;
  className?: string;
}

export function GenreVectorArt({
  genre,
  bgColor,
  inkColor,
  accentColor,
  className = 'w-full h-full',
}: GenreVectorArtProps) {
  return (
    <svg
      viewBox="0 0 200 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`${genre} geometric artwork`}
    >
      <rect width="200" height="140" fill={bgColor} />

      {genre === 'Psychological Thriller' && (
        <g>
          {/* Saul-Bass inspired concentric target rings & crosshair fracture */}
          <circle cx="100" cy="70" r="54" fill={accentColor} stroke={inkColor} strokeWidth="2.5" />
          <circle cx="100" cy="70" r="37" fill={bgColor} stroke={inkColor} strokeWidth="2.5" />
          <circle cx="100" cy="70" r="20" fill={inkColor} />
          <circle cx="100" cy="70" r="7" fill={accentColor} />
          <line x1="0" y1="70" x2="200" y2="70" stroke={inkColor} strokeWidth="2.5" />
          <line x1="100" y1="0" x2="100" y2="140" stroke={inkColor} strokeWidth="2.5" />
          <rect x="14" y="14" width="16" height="16" fill={inkColor} />
          <rect x="170" y="110" width="16" height="16" fill={accentColor} stroke={inkColor} strokeWidth="2" />
        </g>
      )}

      {genre === 'Indie Comedy' && (
        <g>
          {/* Off-kilter kinetic domino blocks & overlapping Bauhaus discs */}
          <rect x="16" y="18" width="56" height="104" fill={accentColor} stroke={inkColor} strokeWidth="2.5" />
          <circle cx="44" cy="46" r="14" fill={inkColor} />
          <circle cx="44" cy="96" r="14" fill={bgColor} stroke={inkColor} strokeWidth="2.5" />
          <g transform="rotate(-11 132 74)">
            <rect x="92" y="20" width="84" height="102" fill={inkColor} />
            <circle cx="134" cy="70" r="28" fill={accentColor} />
            <rect x="122" y="58" width="24" height="24" fill={bgColor} />
          </g>
        </g>
      )}

      {genre === 'Survival Documentary' && (
        <g>
          {/* Brutalist Swiss structural grid + ascending notched summit wedges */}
          <line x1="50" y1="0" x2="50" y2="140" stroke={inkColor} strokeWidth="2" />
          <line x1="100" y1="0" x2="100" y2="140" stroke={inkColor} strokeWidth="2" />
          <line x1="150" y1="0" x2="150" y2="140" stroke={inkColor} strokeWidth="2" />
          <line x1="0" y1="46" x2="200" y2="46" stroke={inkColor} strokeWidth="2" />
          <line x1="0" y1="94" x2="200" y2="94" stroke={inkColor} strokeWidth="2" />
          <polygon points="18,128 84,22 140,128" fill={accentColor} stroke={inkColor} strokeWidth="2.5" />
          <polygon points="86,128 134,42 186,128" fill={inkColor} />
          <circle cx="154" cy="28" r="12" fill={accentColor} stroke={inkColor} strokeWidth="2.5" />
        </g>
      )}

      {genre === 'Slow-Burn Drama' && (
        <g>
          {/* Architectural monolith portal & horizon slabs */}
          <rect x="0" y="96" width="200" height="44" fill={inkColor} />
          <rect x="34" y="20" width="132" height="100" fill={accentColor} stroke={inkColor} strokeWidth="2.5" />
          <path d="M62 120V68C62 47.0132 79.0132 30 100 30C120.987 30 138 47.0132 138 68V120H62Z" fill={bgColor} stroke={inkColor} strokeWidth="2.5" />
          <rect x="86" y="72" width="28" height="48" fill={inkColor} />
          <circle cx="100" cy="52" r="9" fill={accentColor} stroke={inkColor} strokeWidth="2" />
        </g>
      )}

      {genre === 'Chaotic Sci-Fi' && (
        <g>
          {/* Kinetic chevrons & orbital portal diamond */}
          <polygon points="0,0 72,70 0,140" fill={inkColor} />
          <polygon points="200,0 128,70 200,140" fill={accentColor} stroke={inkColor} strokeWidth="2.5" />
          <polygon points="100,14 156,70 100,126 44,70" fill={bgColor} stroke={inkColor} strokeWidth="2.5" />
          <polygon points="100,34 136,70 100,106 64,70" fill={inkColor} />
          <circle cx="100" cy="70" r="14" fill={accentColor} />
          <line x1="16" y1="22" x2="184" y2="22" stroke={inkColor} strokeWidth="2" />
          <line x1="16" y1="118" x2="184" y2="118" stroke={inkColor} strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
