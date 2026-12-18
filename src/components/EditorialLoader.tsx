import { useEffect, useState } from 'react';
import { soundEngine } from '../utils/soundEngine.ts';

const STATUS_LINES = [
  '01 // LOGGING 2026 FOOTAGE...',
  '02 // MIXING SOLID PANTONE INKS...',
  '03 // TYPESETTING POSTER GRID...',
];

export function EditorialLoader() {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      soundEngine.playReelTick();
      setLineIndex((prev) => (prev + 1) % STATUS_LINES.length);
    }, 650);
    return () => clearInterval(interval);
  }, []);

  return (
    <main
      className="flex-1 w-full bg-[#0D0D0D] flex items-center justify-center px-6 py-16"
      aria-live="polite"
      aria-busy="true"
    >
      <div
        className="relative w-full max-w-md border-2 border-[#0D0D0D] bg-[#F7F7F2] text-[#0D0D0D] p-8 sm:p-10 text-center"
        style={{ boxShadow: '6px 6px 0px #CCFF00' }}
      >
        <div
          className="inline-block px-2.5 py-1 bg-[#FF3B00] text-[#0D0D0D] text-[10.5px] font-bold uppercase tracking-[0.2em] mb-5"
          style={{ fontFamily: '"JetBrains Mono", monospace' }}
        >
          DARKROOM // ASSEMBLY
        </div>

        <p
          className="text-sm sm:text-base font-bold tracking-[0.08em] text-[#0D0D0D] min-h-[24px]"
          style={{ fontFamily: '"JetBrains Mono", monospace' }}
        >
          {STATUS_LINES[lineIndex]}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-1.5" aria-hidden="true">
          {STATUS_LINES.map((_, idx) => (
            <div
              key={idx}
              className={`h-2.5 border border-[#0D0D0D] transition-colors ${
                idx <= lineIndex ? 'bg-[#FF3B00]' : 'bg-white'
              }`}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
