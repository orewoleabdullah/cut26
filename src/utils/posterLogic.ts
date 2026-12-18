import type {
  AspectRatioId,
  CutInput,
  GenreId,
  PosterCopy,
  PosterThemeId,
  ReceiptItem,
  StampId,
} from '../types/cut.ts';
import { GENRE_OPTIONS, INPUT_LIMITS } from '../types/cut.ts';

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CutInput, string>>;
  sanitized: CutInput;
}

const VALID_GENRES = new Set<string>(GENRE_OPTIONS.map((g) => g.id));

function stripDisallowedTokens(text: unknown): string {
  if (typeof text !== 'string') return '';
  return text
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .replace(/#[A-Za-z0-9_]+/g, '')
    .replace(/!/g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanUserField(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function truncateAtWordBoundary(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(' ');
  if (lastSpace > Math.floor(maxLen * 0.55)) {
    return slice.slice(0, lastSpace).trim();
  }
  return slice.trim();
}

export function validateCutInput(raw: Partial<CutInput>): ValidationResult {
  const errors: Partial<Record<keyof CutInput, string>> = {};

  const safeRaw: Record<string, unknown> =
    raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};

  const genre: GenreId =
    typeof safeRaw.genre === 'string' && VALID_GENRES.has(safeRaw.genre)
      ? (safeRaw.genre as GenreId)
      : 'Psychological Thriller';

  if (typeof safeRaw.genre !== 'string' || !VALID_GENRES.has(safeRaw.genre)) {
    errors.genre = 'Select a 2026 genre.';
  }

  const plotTwist = cleanUserField(safeRaw.plotTwist, INPUT_LIMITS.plotTwist);
  if (!plotTwist) {
    errors.plotTwist = 'Enter your biggest unplanned plot twist.';
  }

  const sideQuest = cleanUserField(safeRaw.sideQuest, INPUT_LIMITS.sideQuest);
  if (!sideQuest) {
    errors.sideQuest = 'Enter a random side quest from 2026.';
  }

  const signatureExcuse = cleanUserField(safeRaw.signatureExcuse, INPUT_LIMITS.signatureExcuse);
  if (!signatureExcuse) {
    errors.signatureExcuse = 'Enter your most used excuse.';
  }

  const leadName = cleanUserField(safeRaw.leadName, INPUT_LIMITS.leadName);
  if (!leadName) {
    errors.leadName = 'Enter a lead credit name.';
  }

  const energyWord = cleanUserField(safeRaw.energyWord, INPUT_LIMITS.energyWord);
  if (!energyWord) {
    errors.energyWord = 'Enter your one-word 2026 energy.';
  }

  const rerollSeed =
    typeof safeRaw.rerollSeed === 'number' && Number.isFinite(safeRaw.rerollSeed) && safeRaw.rerollSeed >= 0
      ? Math.floor(safeRaw.rerollSeed)
      : 0;

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      genre,
      plotTwist,
      sideQuest,
      signatureExcuse,
      leadName,
      energyWord,
      rerollSeed,
    },
  };
}

export function sanitizePosterCopy(raw: Partial<PosterCopy>, input: CutInput): PosterCopy {
  const safeRaw: Partial<PosterCopy> =
    raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};

  const leadUpper = stripDisallowedTokens(input.leadName).toUpperCase().slice(0, 26) || 'LEAD';
  const energyUpper = stripDisallowedTokens(input.energyWord).toUpperCase().slice(0, 20) || 'RELENTLESS';
  const genreUpper = input.genre.toUpperCase();

  const rawTitle = stripDisallowedTokens(
    typeof safeRaw.movieTitle === 'string' && safeRaw.movieTitle.trim()
      ? safeRaw.movieTitle
      : 'UNTITLED 2026'
  ).toUpperCase();
  const movieTitle = truncateAtWordBoundary(rawTitle, 30) || 'UNTITLED 2026';

  const rawTagline = stripDisallowedTokens(
    typeof safeRaw.tagline === 'string' && safeRaw.tagline.trim()
      ? safeRaw.tagline
      : 'Nobody read the script, everybody showed up anyway.'
  );
  const tagline = truncateAtWordBoundary(rawTagline, 65) || 'Nobody read the script, everybody showed up anyway.';

  let quoteInner = stripDisallowedTokens(
    typeof safeRaw.criticQuote === 'string' && safeRaw.criticQuote.trim()
      ? safeRaw.criticQuote
      : 'A relentless study in improvised deadline management.'
  );
  quoteInner = quoteInner.replace(/^["'“”]+|["'“”]+$/g, '').trim();
  const trimmedQuoteInner =
    truncateAtWordBoundary(quoteInner, 80) || 'A relentless study in improvised deadline management.';
  const criticQuote = `"${trimmedQuoteInner}"`;

  const rawSource = stripDisallowedTokens(
    typeof safeRaw.criticSource === 'string' && safeRaw.criticSource.trim()
      ? safeRaw.criticSource
      : 'THE FACE ARCHIVE'
  ).toUpperCase();
  const criticSource = truncateAtWordBoundary(rawSource, 25) || 'SIGHT & SOUND';

  const rawPlotTwist = stripDisallowedTokens(
    typeof safeRaw.plotTwistHeadline === 'string' && safeRaw.plotTwistHeadline.trim()
      ? safeRaw.plotTwistHeadline
      : input.plotTwist
  ).toUpperCase();
  const plotTwistHeadline = truncateAtWordBoundary(rawPlotTwist, 32) || 'UNSCHEDULED SCRIPT CHANGE';

  const rawSideQuest = stripDisallowedTokens(
    typeof safeRaw.sideQuestHeadline === 'string' && safeRaw.sideQuestHeadline.trim()
      ? safeRaw.sideQuestHeadline
      : input.sideQuest
  ).toUpperCase();
  const sideQuestHeadline = truncateAtWordBoundary(rawSideQuest, 32) || 'MIDNIGHT SIDE QUEST';

  const rawExcuse = stripDisallowedTokens(
    typeof safeRaw.excuseVerdict === 'string' && safeRaw.excuseVerdict.trim()
      ? safeRaw.excuseVerdict
      : 'UNVERIFIED NETWORK ANOMALY'
  ).toUpperCase();
  const excuseVerdict = truncateAtWordBoundary(rawExcuse, 42) || 'UNVERIFIED NETWORK ANOMALY';

  const sourceItems = Array.isArray(safeRaw.receiptItems) ? safeRaw.receiptItems : [];
  const defaultItems: ReceiptItem[] = [
    { item: 'UNPLANNED PIVOTS', cost: '03 UNITS' },
    { item: 'SLEEP DEFICIT', cost: '412 HRS' },
    { item: 'PLOT INTEGRITY', cost: '14.2%' },
  ];

  const receiptItems: ReceiptItem[] = [0, 1, 2].map((idx) => {
    const candidate = sourceItems[idx] ?? defaultItems[idx];
    const cleanItem = truncateAtWordBoundary(
      stripDisallowedTokens(
        typeof candidate?.item === 'string' && candidate.item.trim()
          ? candidate.item
          : defaultItems[idx].item
      ).toUpperCase(),
      18
    );
    const cleanCost = truncateAtWordBoundary(
      stripDisallowedTokens(
        typeof candidate?.cost === 'string' && candidate.cost.trim()
          ? candidate.cost
          : defaultItems[idx].cost
      ).toUpperCase(),
      10
    );
    return {
      item: cleanItem || defaultItems[idx].item,
      cost: cleanCost || defaultItems[idx].cost,
    };
  });

  const fallbackCredits = `STARRING ${leadUpper} · ${genreUpper} · RATED ${energyUpper} · DEC 2026`;
  const rawCredits = stripDisallowedTokens(
    typeof safeRaw.creditsBlock === 'string' && safeRaw.creditsBlock.trim()
      ? safeRaw.creditsBlock
      : fallbackCredits
  ).toUpperCase();
  const creditsBlock = truncateAtWordBoundary(rawCredits, 105) || fallbackCredits.slice(0, 105);

  return {
    movieTitle,
    tagline,
    criticQuote,
    criticSource,
    plotTwistHeadline,
    sideQuestHeadline,
    excuseVerdict,
    receiptItems,
    creditsBlock,
  };
}

export function getStageDimensions(aspectRatio: AspectRatioId): {
  width: number;
  height: number;
  exportWidth: number;
  exportHeight: number;
} {
  if (aspectRatio === '4:5') {
    return {
      width: 360,
      height: 450,
      exportWidth: 1080,
      exportHeight: 1350,
    };
  }
  return {
    width: 360,
    height: 640,
    exportWidth: 1080,
    exportHeight: 1920,
  };
}

export function toggleStampSelection(
  current: StampId[],
  stampId: StampId,
  maxStamps = 2
): StampId[] {
  if (current.includes(stampId)) {
    return current.filter((id) => id !== stampId);
  }
  if (current.length >= maxStamps) {
    return [...current.slice(1), stampId];
  }
  return [...current, stampId];
}

export function computeHalftoneDotRadius(
  luminance: number,
  cellSize: number,
  invert = false
): number {
  const clamped = Math.max(0, Math.min(255, luminance));
  const norm = clamped / 255;
  const darkness = invert ? norm : 1 - norm;
  // Slightly boost contrast curve for crisp editorial print dot pop
  const curved = Math.pow(darkness, 1.15);
  return Math.max(0, Math.min(cellSize * 0.48, curved * cellSize * 0.48));
}

export function getPosterFilename(
  leadName: string,
  theme: PosterThemeId,
  aspectRatio: AspectRatioId = '9:16'
): string {
  const slug = leadName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 20);
  const safeSlug = slug || 'archive';
  const ratioSlug = aspectRatio === '4:5' ? '4x5' : '9x16';
  return `cut-26-${safeSlug}-${theme}-${ratioSlug}.png`;
}

export const MAX_IMAGE_FILE_BYTES = 15 * 1024 * 1024;

export function isSafeImageSrc(src: unknown): src is string {
  if (typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('blob:')) return true;
  if (lower.startsWith('data:image/') && !lower.startsWith('data:image/svg+xml')) {
    return true;
  }
  return false;
}

export function validateImageFile(file: {
  type?: string;
  size?: number;
}): { valid: true } | { valid: false; error: string } {
  const mime = typeof file.type === 'string' ? file.type.toLowerCase().trim() : '';
  if (!mime.startsWith('image/') || mime.includes('svg')) {
    return { valid: false, error: 'Please choose a PNG, JPG, or WebP image file.' };
  }
  const size = typeof file.size === 'number' ? file.size : 0;
  if (size <= 0) {
    return { valid: false, error: 'Selected image file appears empty.' };
  }
  if (size > MAX_IMAGE_FILE_BYTES) {
    return { valid: false, error: 'Image must be 15 MB or smaller.' };
  }
  return { valid: true };
}

export const SAMPLE_CUT_INPUT: CutInput = {
  genre: 'Psychological Thriller',
  plotTwist: 'Joined a hackathon for fun, ended up pitching a startup',
  sideQuest: 'Learning embedded C++ at 2 AM',
  signatureExcuse: 'My network is acting up right now',
  leadName: 'ABDULLAH',
  energyWord: 'RELENTLESS',
  rerollSeed: 0,
};

export const SAMPLE_POSTER_COPY: PosterCopy = {
  movieTitle: 'THE 2AM DEPLOYMENT',
  tagline: 'He came for the free pizza. He left with a term sheet.',
  criticQuote: '"Tightly wound, caffeine-soaked, and alarmingly relatable."',
  criticSource: 'THE FACE ARCHIVE',
  plotTwistHeadline: 'ACCIDENTAL STARTUP PITCH',
  sideQuestHeadline: 'BARE-METAL C++ AT 2 AM',
  excuseVerdict: 'SUSPECT PACKET LOSS DETECTED',
  receiptItems: [
    { item: 'UNPLANNED PITCH', cost: '01 LIVE' },
    { item: '2AM COMPILER', cost: '1,420 HRS' },
    { item: 'NETWORK ALIBIS', cost: '99.4%' },
  ],
  creditsBlock:
    'A CUT // 26 PRODUCTION · STARRING ABDULLAH · PSYCHOLOGICAL THRILLER · ENERGY RELENTLESS · DEC 2026',
};
