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

interface ReceiptPosterProps {
  copy: PosterCopy;
  input: CutInput;
  colorway: ColorwayId;
  aspectRatio: AspectRatioId;
  photoSrc?: string | null;
  shaderMode?: ShaderMode;
}

function SerratedEdge({ color, flip = false }: { color: string; flip?: boolean }) {
  const teeth = Array.from({ length: 24 }, (_, idx) => {
    const x1 = idx * 12;
    const xMid = x1 + 6;
    const x2 = x1 + 12;
    return flip
      ? `${x1},0 ${xMid},7 ${x2},0`
      : `${x1},7 ${xMid},0 ${x2},7`;
  }).join(' ');

  return (
    <svg
      viewBox="0 0 288 7"
      preserveAspectRatio="none"
      className="w-full h-[7px] block shrink-0"
      aria-hidden="true"
    >
      <polygon points={flip ? `0,0 ${teeth} 288,0` : `0,7 ${teeth} 288,7`} fill={color} />
    </svg>
  );
}

function DeterministicBarcode({ seedText, compact }: { seedText: string; compact: boolean }) {
  const bars: { x: number; w: number }[] = [];
  let cursor = 4;
  const source = (seedText || 'CUT26').toUpperCase();

  for (let i = 0; i < 42; i++) {
    const charCode = source.charCodeAt(i % source.length);
    const width = ((charCode + i * 7) % 3) + 1;
    const gap = ((charCode + i * 3) % 2) + 1.2;
    if (cursor + width < 228) {
      bars.push({ x: cursor, w: width });
      cursor += width + gap;
    }
  }

  return (
    <svg
      viewBox="0 0 232 34"
      className={`${compact ? 'w-[176px] h-[18px]' : 'w-[206px] h-[26px]'} mx-auto block`}
      aria-hidden="true"
    >
      {bars.map((bar, idx) => (
        <rect key={idx} x={bar.x} y={0} width={bar.w} height={34} fill="#0D0D0D" />
      ))}
    </svg>
  );
}

export function ReceiptPoster({
  copy,
  input,
  colorway,
  aspectRatio,
  photoSrc = null,
  shaderMode = 'duotone',
}: ReceiptPosterProps) {
  const palette = SOLID_PALETTES[colorway];
  const isCompact = aspectRatio === '4:5';
  const showPhoto = Boolean(photoSrc && shaderMode !== 'vector');
  const paper = palette.receiptPaper;

  return (
    <div
      className={`w-[360px] ${
        isCompact ? 'h-[450px] px-7 py-2.5' : 'h-[640px] px-8 py-5'
      } flex items-center justify-center overflow-hidden select-none`}
      style={{
        backgroundColor: palette.field,
        fontFamily: '"JetBrains Mono", monospace',
      }}
    >
      <div
        className="w-[292px] flex flex-col"
        style={{ filter: 'drop-shadow(6px 6px 0px #0D0D0D)' }}
      >
        <SerratedEdge color={paper} />

        <div
          className={`relative px-4 ${
            isCompact ? 'py-2 gap-1.5' : 'py-3.5 gap-2.5'
          } text-[#0D0D0D] flex flex-col`}
          style={{
            backgroundColor: paper,
            borderLeft: '2px solid #0D0D0D',
            borderRight: '2px solid #0D0D0D',
          }}
        >
          {/* Header */}
          <div className="text-center flex flex-col gap-0.5">
            <div className={`${isCompact ? 'text-[9px]' : 'text-[9.5px]'} font-bold tracking-[0.05em]`}>
              *** CUT // 26 OFFICIAL RECEIPT ***
            </div>
            <div className="text-[7.5px] font-bold tracking-[0.08em] opacity-75">
              DATE: DEC 2026 &nbsp;|&nbsp; AUTH: A24-POS
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-y-2 border-dashed border-[#0D0D0D] py-1">
            <div className="flex-1 text-[7.5px] leading-[1.45] uppercase min-w-0">
              <div className="flex justify-between gap-2">
                <span>CASHIER:</span>
                <span className="font-bold truncate">{input.leadName.toUpperCase()}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>GENRE:</span>
                <span className="font-bold truncate">{input.genre.toUpperCase()}</span>
              </div>
            </div>

            <div className="shrink-0 border-[1.5px] border-[#0D0D0D] bg-white">
              {showPhoto && photoSrc ? (
                <HalftoneImage
                  src={photoSrc}
                  mode={shaderMode}
                  width={isCompact ? 30 : 38}
                  height={isCompact ? 30 : 38}
                  dotColor="#0D0D0D"
                  bgColor={paper}
                  duotoneHighlight={palette.field}
                  duotoneShadow="#0D0D0D"
                />
              ) : (
                <div style={{ width: isCompact ? 30 : 38, height: isCompact ? 30 : 38 }}>
                  <GenreVectorArt
                    genre={input.genre}
                    bgColor={paper}
                    inkColor="#0D0D0D"
                    accentColor={palette.field}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Feature Film Title */}
          <div className="flex flex-col gap-0.5">
            <span className="text-[7px] font-bold tracking-[0.12em] opacity-70">
              FEATURE:
            </span>
            <h2
              className={`${
                isCompact ? 'text-[12.5px]' : 'text-[14px]'
              } font-bold leading-[1.15] tracking-[-0.02em] uppercase`}
            >
              {copy.movieTitle}
            </h2>
            {!isCompact && (
              <p className="text-[8.5px] leading-[1.3] opacity-85 mt-0.5">
                {copy.tagline}
              </p>
            )}
          </div>

          <div className="border-t-2 border-dashed border-[#0D0D0D]" />

          {/* Itemized Breakdown */}
          <div className={`flex flex-col ${isCompact ? 'gap-1' : 'gap-1.5'}`}>
            <div className="flex justify-between text-[7px] font-bold tracking-[0.1em] opacity-70">
              <span>QTY / ITEM</span>
              <span>AUDIT</span>
            </div>
            {copy.receiptItems.map((entry, idx) => (
              <div key={idx} className="flex items-baseline text-[8px] leading-[1.25]">
                <span className="font-bold shrink-0">
                  0{idx + 1} {entry.item}
                </span>
                <span className="flex-1 border-b border-dotted border-[#0D0D0D] mx-1.5 mb-[2px]" />
                <span className="font-bold tabular-nums shrink-0">{entry.cost}</span>
              </div>
            ))}
          </div>

          <div className="border-t-2 border-dashed border-[#0D0D0D]" />

          {/* Side Quest & Excuse Audit */}
          <div className={`flex flex-col ${isCompact ? 'gap-0.5' : 'gap-1.5'} text-[7.5px] leading-[1.3]`}>
            <div className="flex justify-between gap-2">
              <span className="opacity-70 shrink-0">SIDE QUEST:</span>
              <span className="font-bold uppercase text-right truncate">{copy.sideQuestHeadline}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="opacity-70 shrink-0">EXCUSE AUDIT:</span>
              <span className="font-bold uppercase text-right truncate">{copy.excuseVerdict}</span>
            </div>
          </div>

          {/* Critic Quote */}
          <div
            className={`border-t-2 border-dashed border-[#0D0D0D] ${
              isCompact ? 'pt-1' : 'pt-2'
            } text-center`}
          >
            <p className={`${isCompact ? 'text-[7.5px]' : 'text-[8px]'} leading-[1.3] italic`}>
              {copy.criticQuote}
            </p>
            <p className="text-[7px] font-bold tracking-[0.1em] mt-0.5">
              - {copy.criticSource}
            </p>
          </div>

          {/* Barcode & Closing */}
          <div className={`${isCompact ? 'pt-0.5 gap-1' : 'pt-1 gap-1.5'} flex flex-col items-center`}>
            <DeterministicBarcode
              seedText={`${input.energyWord}-${input.leadName}`}
              compact={isCompact}
            />
            <div className="text-[8px] font-bold tracking-[0.34em] uppercase">
              {input.energyWord.toUpperCase()}
            </div>
            <div className="text-[7px] font-bold tracking-[0.1em] opacity-80 text-center">
              THANK YOU FOR SURVIVING 2026
            </div>
          </div>
        </div>

        <SerratedEdge color={paper} flip />
      </div>
    </div>
  );
}
