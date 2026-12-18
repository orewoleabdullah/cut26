import { Volume2, VolumeX } from 'lucide-react';

interface TopBarProps {
  onGoHome: () => void;
  showHomeAction?: boolean;
  fxEnabled: boolean;
  onToggleFx: () => void;
}

export function TopBar({
  onGoHome,
  showHomeAction = false,
  fxEnabled,
  onToggleFx,
}: TopBarProps) {
  return (
    <header className="w-full border-b-2 border-[#F7F7F2]/15 bg-[#0D0D0D]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {showHomeAction ? (
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center px-2.5 py-1 bg-[#FF3B00] text-[#0D0D0D] border-2 border-[#F7F7F2] text-sm sm:text-base font-bold tracking-[0.1em] hover:bg-[#CCFF00] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#CCFF00]"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            CUT // 26
          </button>
        ) : (
          <span
            className="inline-flex items-center px-2.5 py-1 bg-[#FF3B00] text-[#0D0D0D] border-2 border-[#F7F7F2] text-sm sm:text-base font-bold tracking-[0.1em] whitespace-nowrap shrink-0"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            CUT // 26
          </span>
        )}

        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <span
            className="hidden sm:inline text-[11px] font-bold uppercase tracking-[0.18em] text-[#F7F7F2]/75 whitespace-nowrap"
            style={{ fontFamily: '"JetBrains Mono", monospace' }}
          >
            EDITION 04 // DEC 2026
          </span>

          <button
            type="button"
            onClick={onToggleFx}
            aria-pressed={fxEnabled}
            aria-label={fxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 border-2 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
              fxEnabled
                ? 'border-[#CCFF00] bg-[#CCFF00] text-[#0D0D0D]'
                : 'border-[#F7F7F2]/30 bg-transparent text-[#F7F7F2]/70 hover:text-[#F7F7F2]'
            }`}
            style={{ fontFamily: '"JetBrains Mono", monospace' }}
          >
            {fxEnabled ? (
              <Volume2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            )}
            <span>{fxEnabled ? 'FX: ON' : 'FX: OFF'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
