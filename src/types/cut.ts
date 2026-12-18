export type GenreId =
  | 'Psychological Thriller'
  | 'Indie Comedy'
  | 'Survival Documentary'
  | 'Slow-Burn Drama'
  | 'Chaotic Sci-Fi';

export interface GenreOption {
  id: GenreId;
  title: GenreId;
  description: string;
  code: string;
}

export const GENRE_OPTIONS: GenreOption[] = [
  {
    id: 'Psychological Thriller',
    title: 'Psychological Thriller',
    description: 'Sleepless nights, paranoia, high stakes',
    code: 'G-01',
  },
  {
    id: 'Indie Comedy',
    title: 'Indie Comedy',
    description: 'Deadpan absurdity, awkward timing, low-stakes chaos',
    code: 'G-02',
  },
  {
    id: 'Survival Documentary',
    title: 'Survival Documentary',
    description: 'Grit, endurance, improbable odds',
    code: 'G-03',
  },
  {
    id: 'Slow-Burn Drama',
    title: 'Slow-Burn Drama',
    description: 'Quiet character development, heavy atmosphere',
    code: 'G-04',
  },
  {
    id: 'Chaotic Sci-Fi',
    title: 'Chaotic Sci-Fi',
    description: 'Simulation glitches, timeline anomalies',
    code: 'G-05',
  },
];

export interface CutInput {
  genre: GenreId;
  plotTwist: string;
  sideQuest: string;
  signatureExcuse: string;
  leadName: string;
  energyWord: string;
  rerollSeed?: number;
}

export interface ReceiptItem {
  item: string;
  cost: string;
}

export interface PosterCopy {
  movieTitle: string;
  tagline: string;
  criticQuote: string;
  criticSource: string;
  plotTwistHeadline: string;
  sideQuestHeadline: string;
  excuseVerdict: string;
  receiptItems: ReceiptItem[];
  creditsBlock: string;
}

export type PosterThemeId = 'swiss' | 'a24' | 'vinyl' | 'receipt';

export type AspectRatioId = '9:16' | '4:5';

export type ShaderMode = 'duotone' | 'halftone' | 'noir' | 'vector';

export type StampId = 'directors-cut' | 'true-story' | 'censors' | 'real-chaos';

export interface StampInstance {
  id: StampId;
  label: string;
  sublabel: string;
  rotation: number;
  defaultX: number;
  defaultY: number;
}

export const STAMP_OPTIONS: StampInstance[] = [
  {
    id: 'directors-cut',
    label: "DIRECTOR'S CUT",
    sublabel: '2026 ARCHIVE',
    rotation: -5,
    defaultX: 24,
    defaultY: 58,
  },
  {
    id: 'true-story',
    label: 'BASED ON A TRUE STORY',
    sublabel: 'UNVERIFIED',
    rotation: 4,
    defaultX: 162,
    defaultY: 108,
  },
  {
    id: 'censors',
    label: 'PASSED BY CENSORS',
    sublabel: 'CERT. 26',
    rotation: -3,
    defaultX: 30,
    defaultY: 318,
  },
  {
    id: 'real-chaos',
    label: '100% REAL CHAOS',
    sublabel: 'NO AI SLOP',
    rotation: 5,
    defaultX: 186,
    defaultY: 24,
  },
];

export const SHADER_OPTIONS: { id: ShaderMode; label: string }[] = [
  { id: 'duotone', label: 'SOLID DUOTONE' },
  { id: 'halftone', label: 'HALFTONE DOTS' },
  { id: 'noir', label: 'HIGH-CONTRAST NOIR' },
  { id: 'vector', label: 'BOLD GEOMETRIC VECTOR' },
];

export type ColorwayId = 'orange' | 'volt' | 'cobalt' | 'cadmium';

export interface SolidPaletteSpec {
  id: ColorwayId;
  label: string;
  swatch: string;
  field: string;
  ink: string;
  highlight: string;
  accentBlock: string;
  onAccentBlock: string;
  receiptPaper: string;
}

export const SOLID_PALETTES: Record<ColorwayId, SolidPaletteSpec> = {
  orange: {
    id: 'orange',
    label: 'International Orange',
    swatch: '#FF3B00',
    field: '#FF3B00',
    ink: '#0D0D0D',
    highlight: '#F7F7F2',
    accentBlock: '#0D0D0D',
    onAccentBlock: '#F7F7F2',
    receiptPaper: '#F7F7F2',
  },
  volt: {
    id: 'volt',
    label: 'Acid Volt',
    swatch: '#CCFF00',
    field: '#CCFF00',
    ink: '#0D0D0D',
    highlight: '#FFFFFF',
    accentBlock: '#0D0D0D',
    onAccentBlock: '#CCFF00',
    receiptPaper: '#FFFFFF',
  },
  cobalt: {
    id: 'cobalt',
    label: 'Electric Cobalt',
    swatch: '#0047FF',
    field: '#0047FF',
    ink: '#FFFFFF',
    highlight: '#FFD600',
    accentBlock: '#FFD600',
    onAccentBlock: '#0D0D0D',
    receiptPaper: '#FFF9D6',
  },
  cadmium: {
    id: 'cadmium',
    label: 'Cadmium & Pink',
    swatch: '#FFD600',
    field: '#FFD600',
    ink: '#0D0D0D',
    highlight: '#FF1E8A',
    accentBlock: '#FF1E8A',
    onAccentBlock: '#FFFFFF',
    receiptPaper: '#FFEBF4',
  },
};

export const COLORWAY_LIST: SolidPaletteSpec[] = [
  SOLID_PALETTES.orange,
  SOLID_PALETTES.volt,
  SOLID_PALETTES.cobalt,
  SOLID_PALETTES.cadmium,
];

export const DEFAULT_COLORWAY: Record<PosterThemeId, ColorwayId> = {
  swiss: 'orange',
  a24: 'volt',
  vinyl: 'cobalt',
  receipt: 'cadmium',
};

export const INPUT_LIMITS = {
  plotTwist: 90,
  sideQuest: 70,
  signatureExcuse: 70,
  leadName: 26,
  energyWord: 20,
} as const;
