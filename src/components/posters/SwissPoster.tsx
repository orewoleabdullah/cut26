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

interface SwissPosterProps {
  copy: PosterCopy;
  input: CutInput;
  colorway: ColorwayId;
  aspectRatio: AspectRatioId;
  photoSrc?: string | null;
  shaderMode?: ShaderMode;
}

export function SwissPoster({
  copy,
  input,
  colorway,
  aspectRatio,
  photoSrc = null,
  shaderMode = 'duotone',
}: SwissPosterProps) {
  const palette = SOLID_PALETTES[colorway];
  const isCompact = aspectRatio === '4:5';
  const showPhoto = Boolean(photoSrc && shaderMode !== 'vector');
  const borderInk = palette.ink;
  const isDarkInk = borderInk === '#0D0D0D';

  const titleLen = copy.movieTitle.length;
  const titleSizeClass = isCompact
    ? titleLen <= 14
      ? 'text-[25px]'
      : titleLen <= 22
        ? 'text-[21px]'
        : 'text-[18px]'
    : titleLen <= 14
      ? 'text-[31px]'
      : titleLen <= 22
        ? 'text-[26px]'
        : 'text-[22px]';

  const visualWidth = isCompact ? 104 : 118;
  const visualHeight = isCompact ? 96 : 142;

  return (
    <div
      className={`w-[360px] ${
        isCompact ? 'h-[450px] p-2.5' : 'h-[640px] p-3'
      } flex flex-col overflow-hidden select-none`}
      style={{
        backgroundColor: palette.field,
        color: palette.ink,
        fontFamily: '"Space Grotesk", sans-serif',
      }}
    >
      {/* Outer Architectural 2px Grid Frame */}
      <div
        className="w-full h-full flex flex-col justify-between"
        style={{ border: `2px solid ${borderInk}` }}
      >
        {/* Top Row: Oversized "26" + Stacked Archive & Lead */}
        <div
          className="grid grid-cols-12"
          style={{ borderBottom: `2px solid ${borderInk}` }}
        >
          <div
            className={`col-span-6 ${
              isCompact ? 'p-2' : 'p-2.5'
            } flex items-end justify-between`}
            style={{ borderRight: `2px solid ${borderInk}` }}
          >
            <span
              className={`${
                isCompact ? 'text-[58px]' : 'text-[78px]'
              } font-bold leading-[0.8] tracking-[-0.06em] tabular-nums`}
            >
              26
            </span>
            <span
              className="w-3.5 h-3.5 mb-1 shrink-0"
              style={{
                backgroundColor: palette.highlight,
                border: `1.5px solid ${borderInk}`,
              }}
              aria-hidden="true"
            />
          </div>

          <div className="col-span-6 flex flex-col">
            <div
              className={`px-2.5 ${isCompact ? 'py-1.5' : 'py-2'} flex items-center justify-between`}
              style={{
                backgroundColor: palette.accentBlock,
                color: palette.onAccentBlock,
                borderBottom: `2px solid ${borderInk}`,
              }}
            >
              <span
                className="text-[8px] font-bold tracking-[0.14em] uppercase"
                style={{ fontFamily: '"JetBrains Mono", monospace' }}
              >
                CUT // 2026
              </span>
              <span
                className="text-[7px] font-bold tracking-[0.1em] uppercase"
                style={{ fontFamily: '"JetBrains Mono", monospace' }}
              >
                DEC
              </span>
            </div>

            <div
              className={`px-2.5 ${isCompact ? 'py-1.5' : 'py-2'} flex-1 flex flex-col justify-center`}
              style={{
                backgroundColor: palette.highlight,
                color: '#0D0D0D',
              }}
            >
              <span
                className="text-[6.5px] font-bold uppercase tracking-[0.16em] opacity-70"
                style={{ fontFamily: '"JetBrains Mono", monospace' }}
              >
                LEAD:
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[-0.01em] leading-tight truncate mt-0.5">
                {input.leadName.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Genre & Energy Bar */}
        <div
          className="px-3 py-1 flex items-center justify-between text-[7.5px] font-bold uppercase tracking-[0.12em]"
          style={{
            borderBottom: `2px solid ${borderInk}`,
            backgroundColor: isDarkInk ? 'rgba(255,255,255,0.22)' : 'rgba(13,13,13,0.28)',
            fontFamily: '"JetBrains Mono", monospace',
          }}
        >
          <span className="truncate">{input.genre}</span>
          <span className="shrink-0 ml-2 px-1.5 py-0.5" style={{ backgroundColor: palette.accentBlock, color: palette.onAccentBlock }}>
            {input.energyWord.toUpperCase()}
          </span>
        </div>

        {/* Main Title + Visual Block */}
        <div
          className={`flex-1 ${
            isCompact ? 'px-2.5 py-2' : 'px-3 py-3.5'
          } flex flex-col justify-between overflow-hidden`}
        >
          <div className="flex items-stretch justify-between gap-2.5">
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <div
                  className="text-[7px] font-bold uppercase tracking-[0.16em] opacity-80 mb-1"
                  style={{ fontFamily: '"JetBrains Mono", monospace' }}
                >
                  DIRECTOR&apos;S CUT
                </div>
                <h2
                  className={`${titleSizeClass} font-bold uppercase leading-[0.92] tracking-[-0.03em]`}
                >
                  {copy.movieTitle}
                </h2>
              </div>

              <p
                className={`${
                  isCompact ? 'mt-1.5 text-[10.5px]' : 'mt-2.5 text-[12px]'
                } font-bold leading-[1.28]`}
              >
                {copy.tagline}
              </p>
            </div>

            <div
              className="shrink-0 overflow-hidden"
              style={{
                width: `${visualWidth}px`,
                height: `${visualHeight}px`,
                border: `2px solid ${borderInk}`,
                backgroundColor: palette.highlight,
              }}
            >
              {showPhoto && photoSrc ? (
                <HalftoneImage
                  src={photoSrc}
                  mode={shaderMode}
                  width={visualWidth}
                  height={visualHeight}
                  dotColor="#0D0D0D"
                  bgColor={palette.highlight === '#FF1E8A' ? '#FFFFFF' : palette.highlight}
                  duotoneHighlight={palette.field}
                  duotoneShadow="#0D0D0D"
                />
              ) : (
                <GenreVectorArt
                  genre={input.genre}
                  bgColor={palette.highlight === '#FF1E8A' ? '#F7F7F2' : palette.highlight}
                  inkColor="#0D0D0D"
                  accentColor={palette.field === '#0047FF' ? '#0047FF' : palette.accentBlock === '#0D0D0D' ? palette.field : palette.accentBlock}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </div>

          {/* Side Quest Strip */}
          <div
            className={`${isCompact ? 'px-2 py-1.5 mt-1.5' : 'px-2.5 py-2 mt-2'} flex items-center justify-between gap-2`}
            style={{
              backgroundColor: palette.highlight,
              color: '#0D0D0D',
              border: `2px solid ${borderInk}`,
            }}
          >
            <span
              className="text-[7px] font-bold uppercase tracking-[0.14em] shrink-0"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              SIDE QUEST:
            </span>
            <span className="text-[9.5px] font-bold uppercase tracking-[0.01em] truncate text-right">
              {copy.sideQuestHeadline}
            </span>
          </div>
        </div>

        {/* 3 Solid Contrast Metric Boxes */}
        <div
          className="grid grid-cols-3"
          style={{
            borderTop: `2px solid ${borderInk}`,
            backgroundColor: palette.highlight,
            color: '#0D0D0D',
          }}
        >
          {copy.receiptItems.map((entry, idx) => (
            <div
              key={idx}
              className={`${isCompact ? 'p-2 min-h-[46px]' : 'p-2.5 min-h-[60px]'} flex flex-col justify-between`}
              style={{
                borderRight: idx < 2 ? `2px solid ${borderInk}` : 'none',
              }}
            >
              <span
                className="text-[6.5px] font-bold uppercase tracking-[0.06em] leading-[1.2] opacity-80"
                style={{ fontFamily: '"JetBrains Mono", monospace' }}
              >
                {entry.item}
              </span>
              <span
                className={`${
                  isCompact ? 'text-[11px] mt-1' : 'text-[13px] mt-1.5'
                } font-bold uppercase tracking-[-0.02em] tabular-nums leading-none`}
              >
                {entry.cost}
              </span>
            </div>
          ))}
        </div>

        {/* Bottom Verdict + Critic Stamp */}
        <div
          className="grid grid-cols-12"
          style={{ borderTop: `2px solid ${borderInk}` }}
        >
          <div
            className={`col-span-8 px-2.5 ${
              isCompact ? 'py-1.5' : 'py-2'
            } flex flex-col justify-center`}
            style={{ borderRight: `2px solid ${borderInk}` }}
          >
            <span
              className="text-[6.5px] font-bold uppercase tracking-[0.15em] opacity-80"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              VERDICT
            </span>
            <span className="text-[8.5px] font-bold uppercase leading-[1.2] mt-0.5">
              {copy.excuseVerdict}
            </span>
          </div>

          <div
            className={`col-span-4 px-2 ${
              isCompact ? 'py-1.5' : 'py-2'
            } flex flex-col items-center justify-center text-center`}
            style={{
              backgroundColor: palette.accentBlock,
              color: palette.onAccentBlock,
            }}
          >
            <span
              className="text-[6px] font-bold uppercase tracking-[0.14em] opacity-80"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              CRITIC
            </span>
            <span
              className="text-[7.5px] font-bold uppercase tracking-[0.04em] leading-[1.15] mt-0.5"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              {copy.criticSource}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
