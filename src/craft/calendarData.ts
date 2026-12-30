import type {
  CalendarArrangement,
  CalendarProject,
  CalendarThemeId,
  CalendarThemePalette,
  CardLayoutId,
  FontStyleId,
  FontStyleOption,
  MonthCardData,
  PaperFormatId,
  PhotoFilterId,
  WeekStartDay,
} from './calendarTypes';

export const YEAR = 2027;

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const MONTH_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
] as const;

export const DEFAULT_MONTH_NOTES = [
  'fresh starts',
  'soft blooms',
  'spring light',
  'rainy mornings',
  'wildflower days',
  'warm breeze',
  'golden hours',
  'slow afternoons',
  'amber leaves',
  'cozy sweaters',
  'quiet gratitude',
  'winter magic',
] as const;

export const FONT_STYLES: Record<FontStyleId, FontStyleOption> = {
  'brush-script': {
    id: 'brush-script',
    label: 'Brush Script',
    preview: '05 May',
    monthFont: "'Satisfy', 'Dancing Script', cursive",
    monthWeight: 400,
    monthSizePt: 10.6,
    monthLetterSpacing: '0.01em',
    bodyFont: "'Quicksand', 'DM Sans', sans-serif",
    noteFont: "'La Belle Aurore', 'Caveat', cursive",
  },
  'coquette-serif': {
    id: 'coquette-serif',
    label: 'Coquette',
    preview: '05 May',
    monthFont: "'Playfair Display', 'Cormorant Garamond', Georgia, serif",
    monthWeight: 500,
    monthSizePt: 9.2,
    monthLetterSpacing: '0.01em',
    bodyFont: "'DM Sans', sans-serif",
    noteFont: "'La Belle Aurore', cursive",
  },
  editorial: {
    id: 'editorial',
    label: 'Editorial',
    preview: '05 May',
    monthFont: "'Instrument Serif', 'Cormorant Garamond', Georgia, serif",
    monthWeight: 400,
    monthSizePt: 10.6,
    monthLetterSpacing: '0.02em',
    bodyFont: "'DM Sans', sans-serif",
    noteFont: "'Caveat', cursive",
  },
  'soft-diary': {
    id: 'soft-diary',
    label: 'Soft Diary',
    preview: '05 May',
    monthFont: "'Dancing Script', 'Caveat', cursive",
    monthWeight: 700,
    monthSizePt: 11.4,
    monthLetterSpacing: '0.01em',
    bodyFont: "'Quicksand', 'DM Sans', sans-serif",
    noteFont: "'Caveat', cursive",
  },
  'retro-pop': {
    id: 'retro-pop',
    label: 'Retro Pop',
    preview: '05 May',
    monthFont: "'Pacifico', 'Satisfy', cursive",
    monthWeight: 400,
    monthSizePt: 9.2,
    monthLetterSpacing: '0.01em',
    bodyFont: "'Quicksand', 'DM Sans', sans-serif",
    noteFont: "'La Belle Aurore', cursive",
  },
  'minimal-sans': {
    id: 'minimal-sans',
    label: 'Airy Sans',
    preview: '05 MAY',
    monthFont: "'Quicksand', 'DM Sans', sans-serif",
    monthWeight: 600,
    monthSizePt: 8.4,
    monthLetterSpacing: '0.1em',
    bodyFont: "'Quicksand', 'DM Sans', sans-serif",
    noteFont: "'La Belle Aurore', cursive",
  },
};

export const FONT_STYLE_LIST: FontStyleOption[] = Object.values(FONT_STYLES);

export const CALENDAR_THEMES: Record<CalendarThemeId, CalendarThemePalette> = {
  'buttercream-coquette': {
    id: 'buttercream-coquette',
    name: 'Buttercream',
    subtitle: 'Cream, blush & soft butter',
    swatches: ['#fdf7ec', '#d98f98', '#f0dfa9'],
    sheetBg: '#ffffff',
    cardBg: '#fdf8f0',
    cardBorder: '#e2cfb8',
    cardInnerBorder: '#ebd2d0',
    ink: '#3a2b29',
    inkMuted: '#937871',
    accent: '#c97c88',
    accentSoft: '#f6e1e2',
    weekendInk: '#c97c88',
    tapeBg: 'rgba(244, 214, 216, 0.72)',
    tapeBorder: 'rgba(218, 173, 178, 0.45)',
    matBg: '#f6ebdd',
    matInk: '#b7978e',
    cutLine: '#cbb9a8',
    headerFont: "'Playfair Display', 'Cormorant Garamond', Georgia, serif",
    noteFont: "'La Belle Aurore', 'Caveat', cursive",
  },
  'matcha-linen': {
    id: 'matcha-linen',
    name: 'Matcha Linen',
    subtitle: 'Oat paper & botanical sage',
    swatches: ['#f6f5ef', '#7d9375', '#d9dfd0'],
    sheetBg: '#ffffff',
    cardBg: '#f7f5ee',
    cardBorder: '#cfd6c2',
    cardInnerBorder: '#c9d4bf',
    ink: '#2d352a',
    inkMuted: '#727f6a',
    accent: '#6f8564',
    accentSoft: '#e4ebdc',
    weekendInk: '#6f8564',
    tapeBg: 'rgba(196, 211, 185, 0.72)',
    tapeBorder: 'rgba(147, 168, 134, 0.4)',
    matBg: '#ebeee4',
    matInk: '#8c9984',
    cutLine: '#bdc4b4',
    headerFont: "'Instrument Serif', 'Cormorant Garamond', Georgia, serif",
    noteFont: "'Caveat', 'La Belle Aurore', cursive",
  },
  'vintage-scrapbook': {
    id: 'vintage-scrapbook',
    name: 'Scrapbook',
    subtitle: 'Parchment, cocoa & clay',
    swatches: ['#f3eadb', '#b56e52', '#705845'],
    sheetBg: '#ffffff',
    cardBg: '#f6efe2',
    cardBorder: '#cfc0a7',
    cardInnerBorder: '#d6bfa4',
    ink: '#3a2a20',
    inkMuted: '#8a6f5b',
    accent: '#ab6549',
    accentSoft: '#f0dfd5',
    weekendInk: '#ab6549',
    tapeBg: 'rgba(229, 206, 174, 0.78)',
    tapeBorder: 'rgba(190, 158, 118, 0.48)',
    matBg: '#ebe0cf',
    matInk: '#9c836c',
    cutLine: '#c4b199',
    headerFont: "'Cormorant Garamond', Georgia, serif",
    noteFont: "'La Belle Aurore', cursive",
  },
  'cloud-ballet': {
    id: 'cloud-ballet',
    name: 'Cloud Ballet',
    subtitle: 'Pearl, powder blue & rose',
    swatches: ['#f7f9fc', '#8aa3c7', '#e6c5cf'],
    sheetBg: '#ffffff',
    cardBg: '#ffffff',
    cardBorder: '#b2a68f',
    cardInnerBorder: '#cfdceb',
    ink: '#1e1f24',
    inkMuted: '#687182',
    accent: '#6389b8',
    accentSoft: '#e4ecf7',
    weekendInk: '#c28496',
    tapeBg: 'rgba(211, 224, 242, 0.74)',
    tapeBorder: 'rgba(164, 187, 219, 0.45)',
    matBg: '#edf2f8',
    matInk: '#8ea0b8',
    cutLine: '#c2cede',
    headerFont: "'Satisfy', 'Playfair Display', Georgia, serif",
    noteFont: "'La Belle Aurore', cursive",
  },
  'minimal-ink': {
    id: 'minimal-ink',
    name: 'Minimal Ink',
    subtitle: 'Gallery white & charcoal',
    swatches: ['#ffffff', '#22211f', '#a79e88'],
    sheetBg: '#ffffff',
    cardBg: '#ffffff',
    cardBorder: '#a99f89',
    cardInnerBorder: '#dad6ce',
    ink: '#1a1917',
    inkMuted: '#6f6b64',
    accent: '#4a6e96',
    accentSoft: '#e8eef5',
    weekendInk: '#b05c5c',
    tapeBg: 'rgba(232, 228, 220, 0.76)',
    tapeBorder: 'rgba(190, 184, 174, 0.5)',
    matBg: '#f3f1ec',
    matInk: '#9c968d',
    cutLine: '#c8c3ba',
    headerFont: "'Instrument Serif', 'Cormorant Garamond', Georgia, serif",
    noteFont: "'Caveat', cursive",
  },
};

export const THEME_LIST: CalendarThemePalette[] = Object.values(CALENDAR_THEMES);

export const CARD_LAYOUT_OPTIONS: {
  id: CardLayoutId;
  label: string;
  desc: string;
}[] = [
  { id: 'notched', label: 'Ticket Card', desc: 'Notched corners (like ref)' },
  { id: 'polaroid', label: 'Polaroid', desc: 'Classic instant frame' },
  { id: 'arch', label: 'Arched', desc: 'Pinterest arch window' },
  { id: 'postage', label: 'Postage', desc: 'Stamped mini ticket' },
  { id: 'split', label: 'Split', desc: 'Edge-to-edge photo band' },
];

export const ARRANGEMENT_OPTIONS: {
  id: CalendarArrangement;
  label: string;
  desc: string;
}[] = [
  { id: 'side-left', label: 'Side Left', desc: '05/May left · big photo' },
  { id: 'side-right', label: 'Side Right', desc: 'Dates left · 05/May right' },
  { id: 'stacked', label: 'Top Header', desc: 'Title above dates' },
  { id: 'footer-bar', label: 'Bottom Bar', desc: 'Dates above title' },
];

export const PAPER_FORMATS: Record<
  PaperFormatId,
  {
    id: PaperFormatId;
    label: string;
    shortLabel: string;
    widthCss: string;
    heightCss: string;
    pageSizeCss: string;
    widthMm: number;
    heightMm: number;
    cols: number;
    rows: number;
    cardSizeHint: string;
  }
> = {
  'a4-portrait': {
    id: 'a4-portrait',
    label: 'A4 Portrait (3 × 4)',
    shortLabel: 'A4 Tall',
    widthCss: '210mm',
    heightCss: '297mm',
    pageSizeCss: 'A4 portrait',
    widthMm: 210,
    heightMm: 297,
    cols: 3,
    rows: 4,
    cardSizeHint: '~61 × 66 mm cards',
  },
  'a4-landscape': {
    id: 'a4-landscape',
    label: 'A4 Landscape (4 × 3)',
    shortLabel: 'A4 Wide',
    widthCss: '297mm',
    heightCss: '210mm',
    pageSizeCss: 'A4 landscape',
    widthMm: 297,
    heightMm: 210,
    cols: 4,
    rows: 3,
    cardSizeHint: '~67 × 62 mm cards',
  },
  'letter-portrait': {
    id: 'letter-portrait',
    label: 'US Letter Portrait (3 × 4)',
    shortLabel: 'Letter Tall',
    widthCss: '215.9mm',
    heightCss: '279.4mm',
    pageSizeCss: 'letter portrait',
    widthMm: 215.9,
    heightMm: 279.4,
    cols: 3,
    rows: 4,
    cardSizeHint: '~63 × 62 mm cards',
  },
  'letter-landscape': {
    id: 'letter-landscape',
    label: 'US Letter Landscape (4 × 3)',
    shortLabel: 'Letter Wide',
    widthCss: '279.4mm',
    heightCss: '215.9mm',
    pageSizeCss: 'letter landscape',
    widthMm: 279.4,
    heightMm: 215.9,
    cols: 4,
    rows: 3,
    cardSizeHint: '~63 × 64 mm cards',
  },
};

export const PHOTO_FILTER_CSS: Record<PhotoFilterId, { label: string; css: string }> = {
  none: { label: 'Original', css: 'none' },
  'warm-film': {
    label: 'Warm Film',
    css: 'contrast(0.96) brightness(1.03) saturate(0.9) sepia(0.14)',
  },
  'soft-bw': {
    label: 'Soft B&W',
    css: 'grayscale(1) contrast(1.04) brightness(1.04)',
  },
  'creamy-matte': {
    label: 'Creamy Matte',
    css: 'contrast(0.9) brightness(1.07) saturate(0.84)',
  },
};

export function createDefaultMonths(): MonthCardData[] {
  return DEFAULT_MONTH_NOTES.map((note, monthIndex) => ({
    monthIndex,
    note,
    photo: null,
    specialDays: [],
    stickers: [
      {
        id: `stk-init-${monthIndex}`,
        kind: 'star-duo',
        x: 81,
        y: 59,
        size: 13.5,
        rotation: monthIndex % 2 === 0 ? -4 : 6,
      },
    ],
  }));
}

export function createDefaultCalendarProject(): CalendarProject {
  return {
    version: 2,
    year: YEAR,
    sheetTitle: '2027 · A Year of Little Things',
    sheetSubtitle: 'twelve mini keepsake cards · cut, pin & collect',
    showSheetHeader: true,
    theme: 'minimal-ink',
    cardLayout: 'notched',
    fontStyle: 'brush-script',
    monthHeaderFormat: 'combined',
    calendarArrangement: 'stacked',
    showYearOnCard: true,
    paperFormat: 'a4-portrait',
    cutGuide: 'crop-marks',
    emptySlotStyle: 'meadow-sky',
    ornament: 'none',
    weekStart: 0,
    highlightWeekends: true,
    showMonthNotes: false,
    showMonthNumber: true,
    months: createDefaultMonths(),
    updatedAt: Date.now(),
  };
}

export interface MonthCalendarGrid {
  monthIndex: number;
  year: number;
  weekdayLabels: string[];
  cells: (number | null)[];
  daysInMonth: number;
  weekRows: number;
  weekendColIndices: number[];
  sundayColIndex: number;
}

const WEEKDAY_SINGLE_SUN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const WEEKDAY_SINGLE_MON = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function buildMonthGrid(
  year: number,
  monthIndex: number,
  weekStart: WeekStartDay
): MonthCalendarGrid {
  const firstDayOfMonth = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leadingBlanks = (firstDayOfMonth - weekStart + 7) % 7;

  const cells: (number | null)[] = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const weekRows = Math.ceil(cells.length / 7);
  const totalCells = weekRows * 7;
  while (cells.length < totalCells) cells.push(null);

  const sundayColIndex = weekStart === 0 ? 0 : 6;
  const saturdayColIndex = weekStart === 0 ? 6 : 5;

  return {
    monthIndex,
    year,
    weekdayLabels: weekStart === 0 ? WEEKDAY_SINGLE_SUN : WEEKDAY_SINGLE_MON,
    cells,
    daysInMonth,
    weekRows,
    weekendColIndices: [sundayColIndex, saturdayColIndex],
    sundayColIndex,
  };
}
