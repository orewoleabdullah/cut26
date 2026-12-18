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

interface VinylPosterProps {
  copy: PosterCopy;
  input: CutInput;
  colorway: ColorwayId;
  aspectRatio: AspectRatioId;
  photoSrc?: string | null;
  shaderMode?: ShaderMode;
}

export function VinylPoster({
  copy,
  input,
  colorway,
  aspectRatio,
  photoSrc = null,
  shaderMode = 'duotone',
}: VinylPosterProps) {
  const palette = SOLID_PALETTES[colorway];
  const isCompact = aspectRatio === '4:5';
  const showPhoto = Boolean(photoSrc && shaderMode !== 'vector');
  const ink = palette.ink;

  const titleLen = copy.movieTitle.length;
  const titleSizeClass = isCompact
    ? titleLen <= 14
      ? 'text-[22px]'
      : titleLen <= 22
        ? 'text-[18px]'
        : 'text-[16px]'
    : titleLen <= 14
      ? 'text-[28px]'
      : titleLen <= 22
        ? 'text-[23px]'
        : 'text-[20px]';

  const tracks = [
    { num: '01', title: copy.plotTwistHeadline, dur: '03:42' },
    { num: '02', title: copy.sideQuestHeadline, dur: '04:19' },
    { num: '03', title: copy.excuseVerdict, dur: '02:58' },
  ];

  const discSize = isCompact ? 268 : 326;
  const coverSize = isCompact ? 64 : 104;

  return (
    <div
      className={`relative w-[360px] ${
        isCompact ? 'h-[450px]' : 'h-[640px]'
      } bg-[#0D0D0D] overflow-hidden select-none flex items-center`}
    >
      {/* Crisp Solid Vinyl Record Disc Peeking Out on Right */}
      <div
        className="absolute right-[-194px] rounded-full flex items-center justify-center border-2 border-[#F7F7F2]/25"
        style={{
          width: `${discSize}px`,
          height: `${discSize}px`,
          backgroundColor: '#0D0D0D',
        }}
        aria-hidden="true"
      >
        {/* Crisp Concentric SVG Groove Rings */}
        <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full">
          {[94, 86, 78, 70, 62, 54, 46].map((r) => (
            <circle
              key={r}
              cx="100"
              cy="100"
              r={r}
              fill="none"
              stroke="#2C2C2C"
              strokeWidth="1"
            />
          ))}
        </svg>

        {/* Bright Matching Center Label */}
        <div
          className="relative w-[108px] h-[108px] rounded-full flex items-center justify-start pl-3 border-2 border-[#0D0D0D]"
          style={{ backgroundColor: palette.field, color: palette.ink }}
        >
          <span
            className="text-[7px] font-bold uppercase tracking-[0.14em] -rotate-90 origin-center whitespace-nowrap"
            style={{ fontFamily: '"JetBrains Mono", monospace' }}
          >
            {input.energyWord.toUpperCase()}
          </span>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#0D0D0D] border border-[#F7F7F2]" />
        </div>
      </div>

      {/* Bright Solid Matte Record Jacket */}
      <div
        className={`relative z-10 w-[312px] h-full ${
          isCompact ? 'p-3.5' : 'p-4.5'
        } flex flex-col justify-between overflow-hidden`}
        style={{
          backgroundColor: palette.field,
          color: ink,
          borderRight: `2px solid ${ink}`,
        }}
      >
        {/* Spine crease */}
        <div
          className="pointer-events-none absolute left-1.5 top-0 bottom-0 w-[1.5px] opacity-25"
          style={{ backgroundColor: ink }}
        />

        {/* Top Sleeve Bar */}
        <header
          className="flex items-center justify-between gap-2 pb-2"
          style={{
            borderBottom: `2px solid ${ink}`,
            fontFamily: '"JetBrains Mono", monospace',
          }}
        >
          <span className="text-[7.5px] font-bold uppercase tracking-[0.1em]">
            SIDE A // 2026 ANTHOLOGY
          </span>
          <span
            className="text-[6.5px] font-bold uppercase tracking-[0.08em] px-2 py-0.5 rounded-full whitespace-nowrap"
            style={{
              backgroundColor: palette.accentBlock,
              color: palette.onAccentBlock,
              border: `1.5px solid ${ink}`,
            }}
          >
            STEREO 33⅓ RPM
          </span>
        </header>

        {/* Cover Window + Title Block */}
        <section className={`flex flex-col ${isCompact ? 'gap-1.5 my-1' : 'gap-2.5 my-1.5'}`}>
          <div className="flex items-center gap-3">
            <div
              className="shrink-0 overflow-hidden"
              style={{
                width: `${coverSize}px`,
                height: `${coverSize}px`,
                border: `2px solid ${ink}`,
                backgroundColor: palette.highlight,
              }}
            >
              {showPhoto && photoSrc ? (
                <HalftoneImage
                  src={photoSrc}
                  mode={shaderMode}
                  width={coverSize}
                  height={coverSize}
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
              className="text-[7.5px] font-bold uppercase tracking-[0.14em] leading-[1.5] min-w-0"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              <div
                className="inline-block px-1.5 py-0.5 mb-1 truncate max-w-full"
                style={{ backgroundColor: palette.accentBlock, color: palette.onAccentBlock }}
              >
                {input.leadName.toUpperCase()}
              </div>
              <div className="truncate">{input.genre.toUpperCase()}</div>
              <div>{input.energyWord.toUpperCase()}</div>
            </div>
          </div>

          <h2
            className={`${titleSizeClass} font-bold uppercase leading-[0.94] tracking-[-0.03em]`}
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            {copy.movieTitle}
          </h2>

          <p
            className={`${
              isCompact ? 'text-[10px]' : 'text-[11.5px]'
            } leading-[1.3] italic font-bold`}
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            {copy.tagline}
          </p>
        </section>

        {/* TRACKLIST // 2026 Solid-Bordered Box */}
        <section
          className={`flex flex-col ${isCompact ? 'p-2 gap-1' : 'p-2.5 gap-2'}`}
          style={{
            backgroundColor: palette.highlight,
            color: '#0D0D0D',
            border: `2px solid ${ink}`,
            fontFamily: '"JetBrains Mono", monospace',
          }}
        >
          <div className="flex items-center justify-between text-[7px] font-bold uppercase tracking-[0.16em] pb-1 border-b border-[#0D0D0D]/25">
            <span>TRACKLIST // 2026</span>
            <span>TIME</span>
          </div>

          {tracks.map((track) => (
            <div key={track.num} className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5 min-w-0">
                <span className="text-[7.5px] font-bold shrink-0">
                  {track.num}.
                </span>
                <span className="text-[8px] font-bold uppercase leading-tight truncate">
                  {track.title}
                </span>
              </div>
              <span className="text-[7.5px] font-bold tabular-nums shrink-0">{track.dur}</span>
            </div>
          ))}
        </section>

        {/* Bottom Liner Notes */}
        <footer className="flex flex-col gap-1 pt-1">
          <p
            className="text-[8.5px] italic font-bold leading-[1.3]"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            {copy.criticQuote}{' '}
            <span
              className="not-italic text-[7px] uppercase tracking-[0.1em] font-bold px-1 py-0.5"
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                backgroundColor: palette.accentBlock,
                color: palette.onAccentBlock,
              }}
            >
              — {copy.criticSource}
            </span>
          </p>

          <p
            className="text-[6.5px] font-bold uppercase tracking-[0.06em] leading-[1.35] opacity-85"
            style={{ fontFamily: '"JetBrains Mono", monospace' }}
          >
            {copy.creditsBlock}
          </p>
        </footer>
      </div>
    </div>
  );
}
