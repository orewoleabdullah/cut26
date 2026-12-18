import { toPng } from 'html-to-image';
import {
  ArrowLeft,
  Download,
  ImagePlus,
  Music,
  RefreshCw,
  Share2,
  Stamp,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { type ChangeEvent, type MouseEvent, useEffect, useRef, useState } from 'react';
import type {
  AspectRatioId,
  ColorwayId,
  CutInput,
  PosterCopy,
  PosterThemeId,
  ShaderMode,
  StampId,
} from '../types/cut.ts';
import { COLORWAY_LIST, SHADER_OPTIONS, STAMP_OPTIONS } from '../types/cut.ts';
import {
  getPosterFilename,
  getStageDimensions,
  isSafeImageSrc,
  validateImageFile,
} from '../utils/posterLogic.ts';
import { soundEngine } from '../utils/soundEngine.ts';
import { PosterStage } from './posters/PosterStage.tsx';

interface PosterStudioProps {
  input: CutInput;
  copy: PosterCopy;
  activeTheme: PosterThemeId;
  aspectRatio: AspectRatioId;
  colorways: Record<PosterThemeId, ColorwayId>;
  photoSrc: string | null;
  shaderMode: ShaderMode;
  activeStamps: StampId[];
  fxEnabled: boolean;
  droneEnabled: boolean;
  isRerolling: boolean;
  isSampleMode?: boolean;
  rerollError?: string | null;
  onChangeTheme: (theme: PosterThemeId) => void;
  onChangeAspectRatio: (ratio: AspectRatioId) => void;
  onChangeColorway: (theme: PosterThemeId, colorway: ColorwayId) => void;
  onPhotoChange: (src: string | null) => void;
  onChangeShaderMode: (mode: ShaderMode) => void;
  onToggleStamp: (stampId: StampId) => void;
  onToggleFx: () => void;
  onToggleDrone: () => void;
  onReroll: () => void;
  onEditAnswers: () => void;
}

type DockTab = 'themes' | 'photo' | 'stamps';

const THEME_TABS: { id: PosterThemeId; label: string; shortLabel: string }[] = [
  { id: 'swiss', label: '01. SWISS BOLD', shortLabel: '01. SWISS' },
  { id: 'a24', label: '02. A24 SCREENPRINT', shortLabel: '02. A24' },
  { id: 'vinyl', label: '03. VINYL SLEEVE', shortLabel: '03. VINYL' },
  { id: 'receipt', label: '04. THERMAL RECEIPT', shortLabel: '04. RECEIPT' },
];

export function PosterStudio({
  input,
  copy,
  activeTheme,
  aspectRatio,
  colorways,
  photoSrc,
  shaderMode,
  activeStamps,
  fxEnabled,
  droneEnabled,
  isRerolling,
  isSampleMode = false,
  rerollError = null,
  onChangeTheme,
  onChangeAspectRatio,
  onChangeColorway,
  onPhotoChange,
  onChangeShaderMode,
  onToggleStamp,
  onToggleFx,
  onToggleDrone,
  onReroll,
  onEditAnswers,
}: PosterStudioProps) {
  const posterRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const studioBarRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  const [dockTab, setDockTab] = useState<DockTab>('themes');
  const [displayWidth, setDisplayWidth] = useState(320);
  const [isExporting, setIsExporting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isDraggingStamp, setIsDraggingStamp] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const updateWidth = () => {
      const vw = window.innerWidth;
      const vh = window.visualViewport?.height ?? window.innerHeight;
      const dims = getStageDimensions(aspectRatio);

      const globalHeaderH = 58; // TopBar h-14 (56px) + border-b-2
      const studioBarH = studioBarRef.current?.offsetHeight ?? 54;
      const dockH = dockRef.current?.offsetHeight ?? (vw < 640 ? 205 : 175);
      const hintH = hintRef.current ? hintRef.current.offsetHeight + 8 : 0;
      const stagePadding = vw < 640 ? 28 : 48;

      const availableHeight = vh - globalHeaderH - studioBarH - dockH - hintH - stagePadding;
      const maxByHeight = Math.floor((Math.max(180, availableHeight) * dims.width) / dims.height);

      if (vw < 420) {
        setDisplayWidth(Math.max(150, Math.min(vw - 36, maxByHeight)));
      } else if (vw < 768) {
        setDisplayWidth(Math.max(200, Math.min(340, maxByHeight)));
      } else {
        setDisplayWidth(Math.max(240, Math.min(360, maxByHeight)));
      }
    };

    updateWidth();
    const rafId = window.requestAnimationFrame(updateWidth);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateWidth);
      if (dockRef.current) observer.observe(dockRef.current);
      if (studioBarRef.current) observer.observe(studioBarRef.current);
      if (hintRef.current) observer.observe(hintRef.current);
    }

    window.addEventListener('resize', updateWidth);
    window.visualViewport?.addEventListener('resize', updateWidth);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', updateWidth);
      window.visualViewport?.removeEventListener('resize', updateWidth);
    };
  }, [aspectRatio, dockTab, isSampleMode, rerollError, photoSrc]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const activeColorway = colorways[activeTheme];

  const handleThemeSelect = (id: PosterThemeId) => {
    if (id === 'receipt') {
      soundEngine.playPaperTear();
    } else {
      soundEngine.playReelTick();
    }
    onChangeTheme(id);
  };

  const handleStageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (isDraggingStamp || window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width - 0.5;
    const yRatio = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-yRatio * 6).toFixed(2)),
      rotateY: Number((xRatio * 6).toFixed(2)),
    });
  };

  const handleStageMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      setToastMessage(check.error);
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && isSafeImageSrc(reader.result)) {
        soundEngine.playShutterClick();
        onPhotoChange(reader.result);
        if (shaderMode === 'vector') {
          onChangeShaderMode('duotone');
        }
      } else {
        setToastMessage('Unsupported image format.');
      }
    };
    reader.onerror = () => {
      setToastMessage('Could not read selected image file.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCreateSamplePortrait = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 400, 400);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.55, '#8c8c88');
    grad.addColorStop(1, '#0d0d0d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 400, 400);

    ctx.fillStyle = '#0d0d0d';
    ctx.beginPath();
    ctx.arc(200, 145, 62, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(200, 320, 118, 120, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    const rim = ctx.createRadialGradient(170, 128, 10, 200, 145, 85);
    rim.addColorStop(0, 'rgba(255,255,255,0.92)');
    rim.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(200, 145, 62, 0, Math.PI * 2);
    ctx.fill();

    soundEngine.playShutterClick();
    onPhotoChange(canvas.toDataURL('image/png'));
    if (shaderMode === 'vector') {
      onChangeShaderMode('duotone');
    }
  };

  const renderPosterPngDataUrl = async (): Promise<{
    dataUrl: string;
    exportWidth: number;
    exportHeight: number;
  }> => {
    if (!posterRef.current) throw new Error('NO_POSTER_REF');
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const dims = getStageDimensions(aspectRatio);
    const options = {
      width: dims.width,
      height: dims.height,
      pixelRatio: 3,
      cacheBust: true,
    };
    // Warm up Google Fonts / canvas serialization twice in sequence for mobile Safari/Chrome
    await toPng(posterRef.current, options);
    const dataUrl = await toPng(posterRef.current, options);
    return {
      dataUrl,
      exportWidth: dims.exportWidth,
      exportHeight: dims.exportHeight,
    };
  };

  const handleDownload = async () => {
    if (!posterRef.current || isExporting) return;
    setIsExporting(true);
    soundEngine.playShutterClick();
    try {
      const { dataUrl, exportWidth, exportHeight } = await renderPosterPngDataUrl();
      const link = document.createElement('a');
      link.download = getPosterFilename(input.leadName, activeTheme, aspectRatio);
      link.href = dataUrl;
      link.click();
      setToastMessage(`Saved ${exportWidth}×${exportHeight} PNG`);
    } catch (err) {
      console.error('PNG export error:', err);
      setToastMessage('Export failed — try again');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (!posterRef.current || isSharing) return;
    setIsSharing(true);
    soundEngine.playShutterClick();
    try {
      const { dataUrl } = await renderPosterPngDataUrl();
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const filename = getPosterFilename(input.leadName, activeTheme, aspectRatio);
      const file = new File([blob], filename, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `CUT // 26 — ${copy.movieTitle}`,
          text: copy.tagline,
        });
        setToastMessage('Shared 2026 Cut');
      } else {
        const link = document.createElement('a');
        link.download = filename;
        link.href = dataUrl;
        link.click();
        setToastMessage('Downloaded PNG for sharing');
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        console.error('Share error:', err);
        setToastMessage('Could not share — use Download PNG');
      }
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <main className="flex-1 w-full bg-[#0D0D0D] flex flex-col justify-between min-h-0">
      {/* Top Studio Bar */}
      <div
        ref={studioBarRef}
        className="w-full border-b-2 border-[#F7F7F2]/15 bg-[#141414] shrink-0"
      >
        <div className="max-w-5xl mx-auto px-2.5 sm:px-6 py-2 flex items-center justify-between gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playReelTick();
              onEditAnswers();
            }}
            className="inline-flex items-center gap-1 sm:gap-1.5 min-h-[38px] px-1.5 sm:px-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] sm:tracking-[0.12em] text-[#F7F7F2] hover:text-[#CCFF00] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            style={{ fontFamily: '"JetBrains Mono", monospace' }}
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <span>Edit</span>
          </button>

          {/* Format Toggle */}
          <div
            role="group"
            aria-label="Poster format"
            className="inline-flex border-2 border-[#F7F7F2]/30 bg-[#0D0D0D] shrink-0"
          >
            {(['9:16', '4:5'] as AspectRatioId[]).map((ratio) => {
              const selected = aspectRatio === ratio;
              return (
                <button
                  key={ratio}
                  type="button"
                  aria-pressed={selected}
                  aria-label={ratio === '9:16' ? '9:16 STORY' : '4:5 POST'}
                  onClick={() => {
                    soundEngine.playReelTick();
                    onChangeAspectRatio(ratio);
                  }}
                  className={`min-h-[34px] px-2.5 sm:px-3 text-[10px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[#CCFF00] text-[#0D0D0D]'
                      : 'text-[#F7F7F2]/75 hover:text-[#F7F7F2]'
                  }`}
                  style={{ fontFamily: '"JetBrains Mono", monospace' }}
                >
                  <span className="sm:hidden">{ratio}</span>
                  <span className="hidden sm:inline">
                    {ratio === '9:16' ? '9:16 STORY' : '4:5 POST'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Audio Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleFx}
              aria-pressed={fxEnabled}
              className={`hidden sm:inline-flex items-center gap-1 min-h-[36px] px-2.5 border-2 text-[10px] font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap ${
                fxEnabled
                  ? 'border-[#F7F7F2] bg-[#F7F7F2] text-[#0D0D0D]'
                  : 'border-[#F7F7F2]/25 bg-[#0D0D0D] text-[#F7F7F2]/65 hover:text-[#F7F7F2]'
              }`}
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              {fxEnabled ? (
                <Volume2 className="w-3 h-3 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <VolumeX className="w-3 h-3 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              )}
              <span>{fxEnabled ? 'FX: ON' : 'FX: OFF'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleDrone}
              aria-pressed={droneEnabled}
              aria-label={droneEnabled ? 'Turn ambient score off' : 'Turn ambient score on'}
              className={`inline-flex items-center gap-1 sm:gap-1.5 min-h-[36px] px-2 sm:px-2.5 border-2 text-[10px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap ${
                droneEnabled
                  ? 'border-[#FF3B00] bg-[#FF3B00] text-[#0D0D0D]'
                  : 'border-[#F7F7F2]/25 bg-[#0D0D0D] text-[#F7F7F2]/75 hover:text-[#F7F7F2]'
              }`}
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              <Music className="w-3 h-3 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span className="sm:hidden">{droneEnabled ? 'ON' : 'SCORE'}</span>
              <span className="hidden sm:inline">{droneEnabled ? 'SCORE: ON' : 'SCORE: OFF'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Centered Poster Stage */}
      <section className="flex-1 min-h-0 flex flex-col items-center justify-center px-3 sm:px-4 py-2.5 sm:py-5">
        {isSampleMode && (
          <p
            ref={hintRef}
            className="mb-2 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#CCFF00] text-center whitespace-nowrap"
            style={{ fontFamily: '"JetBrains Mono", monospace' }}
          >
            <span className="sm:hidden">SAMPLE · DRAG STAMPS ON POSTER</span>
            <span className="hidden sm:inline">SAMPLE ARCHIVE · DRAG STAMPS DIRECTLY ON POSTER</span>
          </p>
        )}

        {rerollError && (
          <div
            role="alert"
            className="mb-3 w-full max-w-[360px] p-3 bg-[#FF3B00] text-[#0D0D0D] border-2 border-[#F7F7F2] text-xs font-bold"
          >
            {rerollError}
          </div>
        )}

        <div
          style={{ perspective: '1100px' }}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
        >
          <motion.div
            key={`${activeTheme}-${activeColorway}-${aspectRatio}`}
            initial={{ opacity: 0.94, scale: 0.99 }}
            animate={{
              opacity: 1,
              scale: 1,
              rotateX: isDraggingStamp ? 0 : tilt.rotateX,
              rotateY: isDraggingStamp ? 0 : tilt.rotateY,
            }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            data-testid="poster-stage"
            className="relative border-2 border-[#F7F7F2]"
            style={{ boxShadow: '0 22px 54px rgba(0,0,0,0.72)' }}
          >
            <PosterStage
              ref={posterRef}
              theme={activeTheme}
              colorway={activeColorway}
              aspectRatio={aspectRatio}
              copy={copy}
              input={input}
              displayWidth={displayWidth}
              photoSrc={photoSrc}
              shaderMode={shaderMode}
              activeStamps={activeStamps}
              interactiveStamps
              onStampDragStart={() => setIsDraggingStamp(true)}
              onStampDragEnd={() => setIsDraggingStamp(false)}
            />
          </motion.div>
        </div>
      </section>

      {/* Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[66px] sm:top-3 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-24px)] px-3.5 py-2 bg-[#CCFF00] text-[#0D0D0D] border-2 border-[#0D0D0D] text-[11px] sm:text-xs font-bold uppercase tracking-[0.1em] sm:tracking-[0.14em] whitespace-nowrap truncate"
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            boxShadow: '4px 4px 0px #0D0D0D',
          }}
        >
          {toastMessage}
        </div>
      )}

      {/* Bottom Studio Control Dock */}
      <section
        ref={dockRef}
        aria-label="Poster studio controls"
        className="w-full bg-[#0D0D0D] border-t-2 border-[#F7F7F2]/20 shrink-0 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        <div className="max-w-4xl mx-auto px-2.5 sm:px-6 pt-2.5 flex flex-col gap-2">
          {/* Dock Sub-Tabs + Re-roll */}
          <div className="flex items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Studio tools"
              className="flex border-2 border-[#F7F7F2]/25 bg-[#141414]"
            >
              {(
                [
                  { id: 'themes', label: 'THEMES', shortLabel: 'THEMES' },
                  { id: 'photo', label: 'VISUAL / SHADER', shortLabel: 'SHADER' },
                  { id: 'stamps', label: 'STAMPS', shortLabel: 'STAMPS' },
                ] as { id: DockTab; label: string; shortLabel: string }[]
              ).map((tab) => {
                const selected = dockTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={tab.label}
                    onClick={() => {
                      soundEngine.playReelTick();
                      setDockTab(tab.id);
                    }}
                    className={`min-h-[34px] px-2.5 sm:px-3 text-[10px] font-bold tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-[#FF3B00] text-[#0D0D0D]'
                        : 'text-[#F7F7F2]/75 hover:text-[#F7F7F2]'
                    }`}
                    style={{ fontFamily: '"JetBrains Mono", monospace' }}
                  >
                    <span className="sm:hidden">{tab.shortLabel}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playShutterClick();
                onReroll();
              }}
              disabled={isRerolling}
              className="min-h-[34px] px-2.5 sm:px-3 border-2 border-[#F7F7F2] bg-[#F7F7F2] hover:bg-[#CCFF00] text-[#0D0D0D] text-[10px] font-bold uppercase tracking-[0.08em] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              <RefreshCw
                className={`w-3 h-3 shrink-0 ${isRerolling ? 'animate-spin' : ''}`}
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>
                {isRerolling ? 'Cutting...' : (
                  <>
                    <span className="sm:hidden">Re-roll</span>
                    <span className="hidden sm:inline">Re-roll Copy</span>
                  </>
                )}
              </span>
            </button>
          </div>

          {/* Active Dock Panel */}
          {dockTab === 'themes' && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label="Poster theme"
                className="grid grid-cols-4 border-2 border-[#F7F7F2]/25 bg-[#141414] flex-1"
              >
                {THEME_TABS.map((tab) => {
                  const isActive = activeTheme === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={tab.label}
                      onClick={() => handleThemeSelect(tab.id)}
                      className={`min-h-[36px] px-1 sm:px-2 text-[8.5px] sm:text-[9.5px] font-bold tracking-[0.01em] sm:tracking-[0.02em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-[#CCFF00] text-[#0D0D0D]'
                          : 'text-[#F7F7F2]/75 hover:text-[#F7F7F2]'
                      }`}
                      style={{ fontFamily: '"JetBrains Mono", monospace' }}
                    >
                      <span className="sm:hidden">{tab.shortLabel}</span>
                      <span className="hidden sm:inline">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                <span
                  className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#F7F7F2]/75 whitespace-nowrap"
                  style={{ fontFamily: '"JetBrains Mono", monospace' }}
                >
                  {COLORWAY_LIST.find((s) => s.id === activeColorway)?.label}
                </span>

                <div className="flex items-center gap-1.5" role="group" aria-label="Colorway">
                  {COLORWAY_LIST.map((swatch) => {
                    const selected = activeColorway === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        aria-label={swatch.label}
                        aria-pressed={selected}
                        onClick={() => {
                          soundEngine.playReelTick();
                          onChangeColorway(activeTheme, swatch.id);
                        }}
                        className={`relative w-7 h-7 min-w-[28px] min-h-[28px] border-2 transition-transform cursor-pointer overflow-hidden ${
                          selected
                            ? 'border-[#F7F7F2] scale-110'
                            : 'border-[#F7F7F2]/40 hover:border-[#F7F7F2]'
                        }`}
                        style={{ backgroundColor: swatch.swatch }}
                      >
                        {swatch.id === 'cadmium' && (
                          <span
                            className="absolute bottom-0 right-0 w-3 h-3 bg-[#FF1E8A]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {dockTab === 'photo' && (
            <div className="flex flex-col gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                onChange={handleFileUpload}
                className="sr-only"
                aria-label="Upload poster photo"
              />

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[36px] px-2.5 sm:px-3 border-2 border-[#F7F7F2] bg-[#F7F7F2] hover:bg-[#CCFF00] text-[11px] sm:text-xs font-bold text-[#0D0D0D] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[#FF3B00] shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  <span>{photoSrc ? 'Replace Photo' : 'Upload Photo'}</span>
                </button>

                {!photoSrc && (
                  <button
                    type="button"
                    onClick={handleCreateSamplePortrait}
                    className="min-h-[36px] px-2 sm:px-3 border-2 border-[#CCFF00] bg-[#0D0D0D] hover:bg-[#CCFF00] text-[#CCFF00] hover:text-[#0D0D0D] text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] cursor-pointer whitespace-nowrap transition-colors"
                    style={{ fontFamily: '"JetBrains Mono", monospace' }}
                  >
                    <span className="sm:hidden">Studio Silhouette</span>
                    <span className="hidden sm:inline">Use Studio Silhouette</span>
                  </button>
                )}

                {photoSrc && (
                  <button
                    type="button"
                    onClick={() => onPhotoChange(null)}
                    className="min-h-[36px] px-2.5 border-2 border-[#F7F7F2]/40 hover:border-[#FF3B00] text-[10px] font-bold uppercase tracking-[0.08em] text-[#F7F7F2]/80 hover:text-[#FF3B00] inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                    style={{ fontFamily: '"JetBrains Mono", monospace' }}
                  >
                    <X className="w-3 h-3" strokeWidth={2.2} aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="group" aria-label="Shader mode">
                {SHADER_OPTIONS.map((mode) => {
                  const active = shaderMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        soundEngine.playReelTick();
                        onChangeShaderMode(mode.id);
                      }}
                      className={`min-h-[34px] px-2 border-2 text-[9px] font-bold uppercase tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? 'bg-[#CCFF00] border-[#CCFF00] text-[#0D0D0D]'
                          : 'bg-[#141414] border-[#F7F7F2]/25 text-[#F7F7F2]/80 hover:border-[#F7F7F2]'
                      }`}
                      style={{ fontFamily: '"JetBrains Mono", monospace' }}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {dockTab === 'stamps' && (
            <div className="flex flex-col gap-1.5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="group" aria-label="Editorial stamps">
                {STAMP_OPTIONS.map((stamp) => {
                  const active = activeStamps.includes(stamp.id);
                  return (
                    <button
                      key={stamp.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        soundEngine.playStampThud();
                        onToggleStamp(stamp.id);
                      }}
                      className={`min-h-[36px] px-2 border-2 text-[9px] font-bold uppercase tracking-[0.04em] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? 'bg-[#CCFF00] border-[#CCFF00] text-[#0D0D0D]'
                          : 'bg-[#141414] border-[#F7F7F2]/25 text-[#F7F7F2]/80 hover:border-[#F7F7F2]'
                      }`}
                      style={{ fontFamily: '"JetBrains Mono", monospace' }}
                    >
                      <Stamp className="w-3 h-3 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                      <span className="truncate">{stamp.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Persistent Export & Share Bar */}
          <div className="grid grid-cols-12 gap-2 pt-1.5 border-t border-[#F7F7F2]/15">
            <button
              type="button"
              onClick={handleShare}
              disabled={isSharing}
              className="col-span-4 min-h-[42px] px-3 border-2 border-[#F7F7F2] bg-[#F7F7F2] hover:bg-[#CCFF00] hover:border-[#CCFF00] text-[#0D0D0D] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>{isSharing ? 'Preparing...' : 'Share'}</span>
            </button>

            <motion.button
              type="button"
              onClick={handleDownload}
              disabled={isExporting}
              whileTap={{ scale: 0.98 }}
              className="col-span-8 min-h-[42px] px-4 bg-[#FF3B00] hover:bg-[#CCFF00] border-2 border-[#FF3B00] hover:border-[#CCFF00] text-[#0D0D0D] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              <Download className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>{isExporting ? 'Exporting PNG...' : 'Download PNG'}</span>
            </motion.button>
          </div>
        </div>
      </section>
    </main>
  );
}
