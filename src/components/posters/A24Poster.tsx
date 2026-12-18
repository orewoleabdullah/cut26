import type {
  AspectRatioId,
  ColorwayId,
  CutInput,
  PosterCopy,
  ShaderMode,
} from '../../types/cut.ts';
import { SOLID_PALETTES } from '../../types/cut.ts';
import { GenreVectorArt } from '../GenreVectorArt.tsx';
import { HalftoneImage } from '../HalftoneImage.tsx';

interface A24PosterProps {
  copy: PosterCopy;
  input: CutInput;
  colorway: ColorwayId;
  aspectRatio: AspectRatioId;
  photoSrc?: string | null;
  shaderMode?: ShaderMode;
}

function LaurelMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 38" fill="none" className={className} aria-hidden="true">
      <path
        d="M19 35C11 30 7 21 8 10C8.4 5.8 10 2.8 11.5 1.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M8 25C4.5 23.5 3 20.5 3.5 17.5C6.2 18.5 7.8 21.2 8 25Z"
        fill="currentColor"
      />
      <path
        d="M7.5 18C4.2 16 3 13 4 10C6.5 11.5 7.7 14.5 7.5 18Z"
        fill="currentColor"
      />
      <path
        d="M8.5 11C5.8 8.8 5.2 6 6.5 3.5C8.5 5.2 9.2 8 8.5 11Z"
        fill="currentColor"
      />
      <path
        d="M12.5 30.5C9.2 30.5 6.8 28.5 6 25.5C9 25.5 11.2 27.5 12.5 30.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function A24Poster({
  copy,
  input,
  colorway,
  aspectRatio,
  photoSrc = null,
  shaderMode = 'duotone',
}: A24PosterProps) {
  const palette = SOLID_PALETTES[colorway];
  const isCompact = aspectRatio === '4:5';
  const showPhoto = Boolean(photoSrc && shaderMode !== 'vector');
  const ink = palette.ink;

  const titleLen = copy.movieTitle.length;
  const titleSizeClass = isCompact
    ? titleLen <= 14
      ? 'text-[27px]'
      : titleLen <= 22
        ? 'text-[22px]'
        : 'text-[19px]'
    : titleLen <= 14
      ? 'text-[35px]'
      : titleLen <= 22
        ? 'text-[29px]'
        : 'text-[24px]';

  const frameWidth = isCompact ? 204 : 246;
  const frameHeight = isCompact ? 110 : 186;

  return (
    <div
      className={`relative w-[360px] ${
        isCompact ? 'h-[450px] p-3' : 'h-[640px] p-3.5'
      } overflow-hidden flex flex-col justify-between select-none`}
      style={{ backgroundColor: palette.field, color: ink }}
    >
      {/* Crisp 2px Silkscreen Outer Frame */}
      <div
        className={`w-full h-full ${
          isCompact ? 'px-3.5 py-3' : 'px-4 py-4'
        } flex flex-col justify-between`}
        style={{ border: `2px solid ${ink}` }}
      >
        {/* Top Laurels Header */}
        <header className="flex flex-col items-center text-center">
          <div className="flex items-center justify-center gap-2 max-w-[292px]">
            <LaurelMark className="w-3.5 h-6 shrink-0" />
            <p
              className="text-[7.5px] uppercase tracking-[0.1em] leading-[1.35] font-bold"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              {copy.criticQuote}
            </p>
            <LaurelMark className="w-3.5 h-6 shrink-0 -scale-x-100" />
          </div>
          <p
            className="mt-1 px-2 py-0.5 text-[7px] font-bold uppercase tracking-[0.18em]"
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              backgroundColor: palette.accentBlock,
              color: palette.onAccentBlock,
            }}
          >
            — {copy.criticSource}
          </p>
        </header>

        {/* Centerpiece Screenprint Window + Contrasting Side Bars */}
        <div className="flex flex-col items-center">
          <div className="flex items-stretch justify-center gap-1.5">
            <div
              className="w-2.5 shrink-0"
              style={{
                backgroundColor: palette.accentBlock,
                border: `1.5px solid ${ink}`,
              }}
              aria-hidden="true"
            />
            <div
              className="overflow-hidden"
              style={{
                width: `${frameWidth}px`,
                height: `${frameHeight}px`,
                border: `2px solid ${ink}`,
                backgroundColor: palette.highlight,
              }}
            >
              {showPhoto && photoSrc ? (
                <HalftoneImage
                  src={photoSrc}
                  mode={shaderMode}
                  width={frameWidth}
                  height={frameHeight}
                  dotColor="#0D0D0D"
                  bgColor={palette.highlight === '#FF1E8A' ? '#FFFFFF' : palette.highlight}
                  duotoneHighlight={palette.field}
                  duotoneShadow="#0D0D0D"
                />
              ) : (
                <GenreVectorArt
                  genre={input.genre}
                  bgColor={palette.highlight === '#FF1E8A' ? '#FFFFFF' : palette.highlight}
                  inkColor="#0D0D0D"
                  accentColor={palette.field === '#0047FF' ? '#0047FF' : palette.field}
                  className="w-full h-full"
                />
              )}
            </div>
            <div
              className="w-2.5 shrink-0"
              style={{
                backgroundColor: palette.highlight,
                border: `1.5px solid ${ink}`,
              }}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Dramatic Playfair Title + Tagline */}
        <section className="flex flex-col items-center text-center px-1">
          <span
            className="text-[7.5px] font-bold uppercase tracking-[0.24em] mb-1"
            style={{ fontFamily: '"JetBrains Mono", monospace' }}
          >
            STARRING {input.leadName.toUpperCase()}
          </span>

          <h2
            className={`${titleSizeClass} font-black uppercase leading-[0.94] tracking-[-0.02em] max-w-[300px]`}
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            {copy.movieTitle}
          </h2>

          <p
            className={`${
              isCompact ? 'text-[10.5px] leading-[1.25] mt-1.5' : 'text-[12.5px] leading-[1.32] mt-2'
            } italic font-bold max-w-[276px]`}
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            {copy.tagline}
          </p>
        </section>

        {/* Bottom Metadata Strip + Billing Block */}
        <footer className={`flex flex-col ${isCompact ? 'gap-1.5' : 'gap-2.5'}`}>
          <div
            className={`grid grid-cols-[0.9fr_1.3fr_0.8fr] ${isCompact ? 'py-1.5' : 'py-2'} text-center`}
            style={{
              backgroundColor: palette.highlight,
              color: '#0D0D0D',
              border: `2px solid ${ink}`,
              fontFamily: '"JetBrains Mono", monospace',
            }}
          >
            <div className="flex flex-col gap-0.5 px-1">
              <span className="text-[6px] font-bold tracking-[0.16em] uppercase opacity-70">
                GENRE
              </span>
              <span className="text-[6.5px] tracking-[0.04em] uppercase font-bold leading-tight">
                {input.genre}
              </span>
            </div>

            <div
              className="flex flex-col gap-0.5 px-1"
              style={{
                borderLeft: `1.5px solid #0D0D0D`,
                borderRight: `1.5px solid #0D0D0D`,
              }}
            >
              <span className="text-[6px] font-bold tracking-[0.16em] uppercase opacity-70">
                SIDE QUEST
              </span>
              <span className="text-[6.5px] tracking-[0.03em] uppercase font-bold leading-tight">
                {copy.sideQuestHeadline}
              </span>
            </div>

            <div className="flex flex-col gap-0.5 px-1">
              <span className="text-[6px] font-bold tracking-[0.16em] uppercase opacity-70">
                ENERGY
              </span>
              <span className="text-[6.5px] tracking-[0.06em] uppercase font-bold leading-tight">
                {input.energyWord.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <p
              className="text-[6.5px] font-bold uppercase tracking-[0.06em] leading-[1.35] flex-1"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              {copy.creditsBlock}
            </p>
            <span
              className="px-1.5 py-0.5 text-[7px] font-bold tracking-[0.18em] uppercase shrink-0"
              style={{
                fontFamily: '"Space Grotesk", sans-serif',
                backgroundColor: palette.accentBlock,
                color: palette.onAccentBlock,
              }}
            >
              CUT // 26
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
