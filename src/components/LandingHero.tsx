import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { PosterThemeId } from '../types/cut.ts';
import { DEFAULT_COLORWAY } from '../types/cut.ts';
import { SAMPLE_CUT_INPUT, SAMPLE_POSTER_COPY } from '../utils/posterLogic.ts';
import { soundEngine } from '../utils/soundEngine.ts';
import { PosterStage } from './posters/PosterStage.tsx';

interface LandingHeroProps {
  onStart: () => void;
  onInspectSample: (theme: PosterThemeId) => void;
}

const PREVIEW_THEMES: {
  id: PosterThemeId;
  index: string;
  label: string;
  note: string;
  badgeBg: string;
}[] = [
  {
    id: 'swiss',
    index: '01',
    label: 'SWISS BOLD',
    note: '2px architectural grid · Bauhaus vector',
    badgeBg: '#FF3B00',
  },
  {
    id: 'a24',
    index: '02',
    label: 'A24 SCREENPRINT',
    note: 'Two-tone silkscreen · Laurels · Credits',
    badgeBg: '#CCFF00',
  },
  {
    id: 'vinyl',
    index: '03',
    label: 'VINYL SLEEVE',
    note: 'Gatefold matte jacket · Tracklist · Disc',
    badgeBg: '#0047FF',
  },
  {
    id: 'receipt',
    index: '04',
    label: 'THERMAL RECEIPT',
    note: 'Serrated POS slip · Audit · Barcode',
    badgeBg: '#FFD600',
  },
];

export function LandingHero({ onStart, onInspectSample }: LandingHeroProps) {
  return (
    <main className="flex-1 w-full bg-[#0D0D0D] text-[#F7F7F2]">
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-16 sm:pb-16 border-b-2 border-[#F7F7F2]/15">
        <div className="max-w-3xl">
          <span
            className="inline-block px-2.5 py-1 bg-[#CCFF00] text-[#0D0D0D] text-[11px] font-bold uppercase tracking-[0.18em] mb-5"
            style={{ fontFamily: '"JetBrains Mono", monospace' }}
          >
            2026 DIRECTOR&apos;S CUT STUDIO
          </span>

          <h1
            className="text-[40px] sm:text-[62px] lg:text-[72px] font-bold leading-[0.95] tracking-[-0.03em] text-[#F7F7F2] text-balance"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Your year wasn&apos;t a playlist. Make it a poster.
          </h1>

          <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#F7F7F2]/80 max-w-2xl">
            Answer 5 quick prompts. Turn your 2026 chaos into a bright, gallery-grade Swiss print,
            indie film poster, vinyl sleeve, or thermal receipt in 45 seconds.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
            <motion.button
              type="button"
              onClick={() => {
                soundEngine.playShutterClick();
                onStart();
              }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center justify-center gap-3 min-h-[52px] px-7 py-3.5 bg-[#FF3B00] text-[#0D0D0D] border-2 border-[#FF3B00] font-bold text-sm sm:text-base tracking-[-0.01em] hover:bg-[#CCFF00] hover:border-[#CCFF00] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#CCFF00]"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              <span>Cut Your 2026</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            </motion.button>

            <motion.button
              type="button"
              onClick={() => {
                soundEngine.playReelTick();
                onInspectSample('swiss');
              }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center justify-center min-h-[52px] px-6 py-3.5 bg-[#F7F7F2] border-2 border-[#F7F7F2] hover:bg-[#CCFF00] hover:border-[#CCFF00] text-[#0D0D0D] font-bold text-sm sm:text-base tracking-[-0.01em] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B00]"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Open Sample Studio
            </motion.button>
          </div>
        </div>
      </section>

      {/* Interactive 4-Theme Mini-Preview Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p
              className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#CCFF00] mb-1.5"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              FOUR TYPOGRAPHIC SYSTEMS
            </p>
            <h2
              className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#F7F7F2]"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              One brief. Four bright solid-ink prints.
            </h2>
          </div>

          <p
            className="text-xs font-bold text-[#F7F7F2]/65"
            style={{ fontFamily: '"JetBrains Mono", monospace' }}
          >
            9:16 Story &amp; 4:5 Post · Solid Duotone Shader
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PREVIEW_THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundEngine.playReelTick();
                onInspectSample(item.id);
              }}
              className="group text-left bg-[#F7F7F2] text-[#0D0D0D] border-2 border-[#F7F7F2] hover:border-[#FF3B00] transition-transform duration-150 hover:-translate-y-1 p-4 flex flex-col items-center gap-3.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CCFF00]"
            >
              <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b-2 border-[#0D0D0D] min-w-0">
                <span
                  className="text-[10.5px] sm:text-[11px] font-bold tracking-[0.08em] sm:tracking-[0.1em] text-[#0D0D0D] whitespace-nowrap truncate min-w-0"
                  style={{ fontFamily: '"JetBrains Mono", monospace' }}
                >
                  {item.index}. {item.label}
                </span>
                <span
                  className="px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] shrink-0"
                  style={{
                    fontFamily: '"JetBrains Mono", monospace',
                    backgroundColor: item.badgeBg,
                    color: item.id === 'vinyl' ? '#FFFFFF' : '#0D0D0D',
                    border: '1.5px solid #0D0D0D',
                  }}
                >
                  9:16
                </span>
              </div>

              <div
                className="transition-transform duration-150 group-hover:scale-[1.01]"
                style={{ boxShadow: '4px 4px 0px #0D0D0D', border: '2px solid #0D0D0D' }}
              >
                <PosterStage
                  theme={item.id}
                  colorway={DEFAULT_COLORWAY[item.id]}
                  aspectRatio="9:16"
                  copy={SAMPLE_POSTER_COPY}
                  input={SAMPLE_CUT_INPUT}
                  displayWidth={184}
                />
              </div>

              <p
                className="w-full text-[10.5px] font-bold text-[#0D0D0D]/80 pt-2 border-t-2 border-[#0D0D0D]/20"
                style={{ fontFamily: '"JetBrains Mono", monospace' }}
              >
                {item.note}
              </p>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
