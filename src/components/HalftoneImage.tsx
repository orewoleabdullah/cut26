import { useEffect, useState } from 'react';
import type { ShaderMode } from '../types/cut.ts';
import { computeHalftoneDotRadius, isSafeImageSrc } from '../utils/posterLogic.ts';

interface HalftoneImageProps {
  src: string;
  mode: ShaderMode;
  width: number;
  height: number;
  dotColor?: string;
  bgColor?: string;
  duotoneHighlight?: string;
  duotoneShadow?: string;
  invertHalftone?: boolean;
  className?: string;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b];
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(num)) return [247, 247, 242];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function HalftoneImage({
  src,
  mode,
  width,
  height,
  dotColor = '#0D0D0D',
  bgColor = '#F7F7F2',
  duotoneHighlight = '#FF3B00',
  duotoneShadow = '#0D0D0D',
  invertHalftone = false,
  className = '',
}: HalftoneImageProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isSafeImageSrc(src) || mode === 'vector') {
      setDataUrl(null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      if (cancelled) return;

      const dpr = 2;
      const outCanvas = document.createElement('canvas');
      outCanvas.width = width * dpr;
      outCanvas.height = height * dpr;

      const ctx = outCanvas.getContext('2d');
      if (!ctx) return;

      const offscreen = document.createElement('canvas');
      offscreen.width = width;
      offscreen.height = height;
      const offCtx = offscreen.getContext('2d');
      if (!offCtx) return;

      const imgRatio = img.width / img.height;
      const boxRatio = width / height;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;

      if (imgRatio > boxRatio) {
        sw = img.height * boxRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxRatio;
        sy = (img.height - sh) / 2;
      }

      offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
      const imageData = offCtx.getImageData(0, 0, width, height);
      const pixels = imageData.data;

      ctx.save();
      ctx.scale(dpr, dpr);

      if (mode === 'halftone') {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = dotColor;

        const cellSize = 5;
        for (let y = 0; y < height; y += cellSize) {
          for (let x = 0; x < width; x += cellSize) {
            const sampleX = Math.min(width - 1, Math.floor(x + cellSize / 2));
            const sampleY = Math.min(height - 1, Math.floor(y + cellSize / 2));
            const idx = (sampleY * width + sampleX) * 4;
            const lum =
              0.299 * pixels[idx] +
              0.587 * pixels[idx + 1] +
              0.114 * pixels[idx + 2];

            const radius = computeHalftoneDotRadius(lum, cellSize, invertHalftone);
            if (radius > 0.35) {
              ctx.beginPath();
              ctx.arc(x + cellSize / 2, y + cellSize / 2, radius, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      } else {
        // 'duotone' (Solid 2-tone screenprint ink) or 'noir' (Stark 1-bit black & white)
        const shadowRgb = mode === 'noir' ? [13, 13, 13] : hexToRgb(duotoneShadow);
        const highlightRgb = mode === 'noir' ? [255, 255, 255] : hexToRgb(duotoneHighlight);

        const out = offCtx.createImageData(width, height);
        const outData = out.data;

        for (let i = 0; i < pixels.length; i += 4) {
          const lum =
            (0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]) / 255;
          const pxIdx = i / 4;
          const x = pxIdx % width;
          const y = Math.floor(pxIdx / width);
          // Ordered 2x2 Bayer threshold for crisp editorial screenprint texture
          const bayer = ((x % 2) * 2 + (y % 2)) / 4 - 0.375;

          if (mode === 'noir') {
            // Stark 1-bit black & white
            const bit = lum + bayer * 0.16 >= 0.48 ? 1 : 0;
            const rgb = bit === 1 ? highlightRgb : shadowRgb;
            outData[i] = rgb[0];
            outData[i + 1] = rgb[1];
            outData[i + 2] = rgb[2];
            outData[i + 3] = 255;
          } else {
            // High-contrast solid-ink duotone screenprint
            const boosted = Math.max(0, Math.min(1, (lum - 0.5) * 1.65 + 0.5 + bayer * 0.08));
            const stepped = boosted < 0.32 ? 0 : boosted > 0.68 ? 1 : (boosted - 0.32) / 0.36;
            outData[i] = Math.round(shadowRgb[0] + (highlightRgb[0] - shadowRgb[0]) * stepped);
            outData[i + 1] = Math.round(shadowRgb[1] + (highlightRgb[1] - shadowRgb[1]) * stepped);
            outData[i + 2] = Math.round(shadowRgb[2] + (highlightRgb[2] - shadowRgb[2]) * stepped);
            outData[i + 3] = 255;
          }
        }

        offCtx.putImageData(out, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(offscreen, 0, 0, width, height);
      }

      ctx.restore();
      if (!cancelled) {
        setDataUrl(outCanvas.toDataURL('image/png'));
      }
    };

    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src, mode, width, height, dotColor, bgColor, duotoneHighlight, duotoneShadow, invertHalftone]);

  if (!isSafeImageSrc(src) || mode === 'vector') {
    return null;
  }

  return dataUrl ? (
    <img
      src={dataUrl}
      alt="Processed editorial lead portrait"
      width={width}
      height={height}
      style={{ width: `${width}px`, height: `${height}px` }}
      className={`block object-cover ${className}`}
    />
  ) : (
    <div
      style={{ width: `${width}px`, height: `${height}px`, backgroundColor: bgColor }}
      className={className}
      aria-hidden="true"
    />
  );
}
