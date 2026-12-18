import { motion } from 'motion/react';
import { forwardRef, useRef } from 'react';
import type {
  AspectRatioId,
  ColorwayId,
  CutInput,
  PosterCopy,
  PosterThemeId,
  ShaderMode,
  StampId,
} from '../../types/cut.ts';
import { STAMP_OPTIONS } from '../../types/cut.ts';
import { getStageDimensions } from '../../utils/posterLogic.ts';
import { A24Poster } from './A24Poster.tsx';
import { ReceiptPoster } from './ReceiptPoster.tsx';
import { SwissPoster } from './SwissPoster.tsx';
import { VinylPoster } from './VinylPoster.tsx';

interface PosterStageProps {
  theme: PosterThemeId;
  colorway: ColorwayId;
  aspectRatio: AspectRatioId;
  copy: PosterCopy;
  input: CutInput;
  displayWidth: number;
  photoSrc?: string | null;
  shaderMode?: ShaderMode;
  activeStamps?: StampId[];
  interactiveStamps?: boolean;
  onStampDragStart?: () => void;
  onStampDragEnd?: () => void;
}

export const PosterStage = forwardRef<HTMLDivElement, PosterStageProps>(
  (
    {
      theme,
      colorway,
      aspectRatio,
      copy,
      input,
      displayWidth,
      photoSrc = null,
      shaderMode = 'duotone',
      activeStamps = [],
      interactiveStamps = false,
      onStampDragStart,
      onStampDragEnd,
    },
    ref
  ) => {
    const constraintsRef = useRef<HTMLDivElement>(null);
    const dims = getStageDimensions(aspectRatio);
    const scale = displayWidth / dims.width;
    const displayHeight = Math.round(displayWidth * (dims.height / dims.width));

    const renderPoster = () => {
      if (theme === 'swiss') {
        return (
          <SwissPoster
            copy={copy}
            input={input}
            colorway={colorway}
            aspectRatio={aspectRatio}
            photoSrc={photoSrc}
            shaderMode={shaderMode}
          />
        );
      }
      if (theme === 'a24') {
        return (
          <A24Poster
            copy={copy}
            input={input}
            colorway={colorway}
            aspectRatio={aspectRatio}
            photoSrc={photoSrc}
            shaderMode={shaderMode}
          />
        );
      }
      if (theme === 'vinyl') {
        return (
          <VinylPoster
            copy={copy}
            input={input}
            colorway={colorway}
            aspectRatio={aspectRatio}
            photoSrc={photoSrc}
            shaderMode={shaderMode}
          />
        );
      }
      return (
        <ReceiptPoster
          copy={copy}
          input={input}
          colorway={colorway}
          aspectRatio={aspectRatio}
          photoSrc={photoSrc}
          shaderMode={shaderMode}
        />
      );
    };

    return (
      <div
        className="relative overflow-hidden shrink-0"
        style={{
          width: `${displayWidth}px`,
          height: `${displayHeight}px`,
        }}
      >
        <div
          style={{
            width: `${dims.width}px`,
            height: `${dims.height}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          <div
            ref={ref}
            className="relative overflow-hidden"
            style={{ width: `${dims.width}px`, height: `${dims.height}px` }}
          >
            <div ref={constraintsRef} className="relative w-full h-full">
              {renderPoster()}

              {/* Tactile Draggable Editorial Stamps Layer */}
              {activeStamps.map((stampId) => {
                const stamp = STAMP_OPTIONS.find((s) => s.id === stampId);
                if (!stamp) return null;
                const clampedY = Math.min(stamp.defaultY, dims.height - 68);
                return (
                  <motion.div
                    key={stamp.id}
                    drag={interactiveStamps}
                    dragConstraints={constraintsRef}
                    dragElastic={0.04}
                    dragMomentum={false}
                    onDragStart={onStampDragStart}
                    onDragEnd={onStampDragEnd}
                    whileDrag={{ scale: 1.06 }}
                    initial={{ scale: 1.16, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      left: `${stamp.defaultX}px`,
                      top: `${clampedY}px`,
                      rotate: `${stamp.rotation}deg`,
                      fontFamily: '"JetBrains Mono", monospace',
                      boxShadow: '3px 3px 0px #0D0D0D',
                    }}
                    className={`absolute z-30 px-2.5 py-1.5 border-2 border-[#0D0D0D] bg-[#F7F7F2] text-[#0D0D0D] select-none ${
                      interactiveStamps
                        ? 'cursor-grab active:cursor-grabbing touch-none'
                        : 'pointer-events-none'
                    }`}
                    aria-label={`${stamp.label} editorial stamp`}
                  >
                    <div className="text-[8.5px] font-bold tracking-[0.12em] uppercase whitespace-nowrap leading-none">
                      {stamp.label}
                    </div>
                    <div className="text-[6.5px] font-bold tracking-[0.16em] uppercase text-[#FF3B00] mt-0.5 leading-none">
                      {stamp.sublabel}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

PosterStage.displayName = 'PosterStage';
