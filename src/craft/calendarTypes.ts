export type CalendarThemeId =
  | 'buttercream-coquette'
  | 'matcha-linen'
  | 'vintage-scrapbook'
  | 'cloud-ballet'
  | 'minimal-ink';

export type CardLayoutId = 'notched' | 'polaroid' | 'arch' | 'postage' | 'split';

export type FontStyleId =
  | 'brush-script'
  | 'coquette-serif'
  | 'editorial'
  | 'soft-diary'
  | 'retro-pop'
  | 'minimal-sans';

export type MonthHeaderFormat = 'combined' | 'split' | 'name-only';

export type CalendarArrangement =
  | 'stacked'
  | 'side-left'
  | 'side-right'
  | 'footer-bar';

export type PaperFormatId =
  | 'a4-portrait'
  | 'a4-landscape'
  | 'letter-portrait'
  | 'letter-landscape';

export type CutGuideStyle = 'dashed' | 'crop-marks' | 'none';

export type EmptySlotStyle = 'meadow-sky' | 'paste-guide' | 'pastel-mat' | 'clean-white';

export type PhotoFilterId = 'none' | 'warm-film' | 'soft-bw' | 'creamy-matte';

export type OrnamentStyle = 'none' | 'washi-tape' | 'sparkles' | 'bow';

export type WeekStartDay = 0 | 1; // 0 = Sunday, 1 = Monday

export type StickerKind =
  | 'denim-star'
  | 'star-duo'
  | 'cherry-pair'
  | 'daisy'
  | 'heart-patch'
  | 'gingham-bow'
  | 'red-bow'
  | 'strawberry'
  | 'clover'
  | 'cloud'
  | 'butterfly'
  | 'sparkles-gold'
  | 'moon'
  | 'postage-love'
  | 'matcha-cup'
  | 'floral-sprig'
  | 'ribbon-lace'
  | 'tulip'
  | 'tulip-duo'
  | 'croissant'
  | 'letter-wax'
  | 'camera-mini'
  | 'cat-sleep'
  | 'shell-pearl'
  | 'swirl-heart'
  | 'music-note'
  | 'coffee-latte'
  | 'star-clip'
  | 'ladybug'
  | 'tape-heart';

export interface PlacedSticker {
  id: string;
  kind: StickerKind | 'custom';
  customSrc?: string; // data URL if user uploaded their own sticker
  x: number; // % from left of card (0 - 100)
  y: number; // % from top of card (0 - 100)
  size: number; // width in mm (roughly 4 - 26mm)
  rotation: number; // degrees (-180 to 180)
  flipX?: boolean;
}

export interface MonthPhoto {
  src: string;
  zoom: number; // 1.0 - 2.2
  posX: number; // 0 - 100
  posY: number; // 0 - 100
  filter: PhotoFilterId;
}

export interface MonthCardData {
  monthIndex: number; // 0 = Jan ... 11 = Dec
  note: string; // tiny aesthetic subtitle/mood word
  photo: MonthPhoto | null;
  specialDays: number[]; // day-of-month numbers to highlight with tiny dot/circle
  stickers: PlacedSticker[];
}

export interface CalendarProject {
  version: number;
  year: number;
  sheetTitle: string;
  sheetSubtitle: string;
  showSheetHeader: boolean;
  theme: CalendarThemeId;
  cardLayout: CardLayoutId;
  fontStyle: FontStyleId;
  monthHeaderFormat: MonthHeaderFormat;
  calendarArrangement: CalendarArrangement;
  showYearOnCard: boolean;
  paperFormat: PaperFormatId;
  cutGuide: CutGuideStyle;
  emptySlotStyle: EmptySlotStyle;
  ornament: OrnamentStyle;
  weekStart: WeekStartDay;
  highlightWeekends: boolean;
  showMonthNotes: boolean;
  showMonthNumber: boolean;
  months: MonthCardData[];
  updatedAt: number;
}

export interface CalendarThemePalette {
  id: CalendarThemeId;
  name: string;
  subtitle: string;
  swatches: [string, string, string];
  sheetBg: string;
  cardBg: string;
  cardBorder: string;
  cardInnerBorder: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentSoft: string;
  weekendInk: string;
  tapeBg: string;
  tapeBorder: string;
  matBg: string;
  matInk: string;
  cutLine: string;
  headerFont: string;
  noteFont: string;
}

export interface FontStyleOption {
  id: FontStyleId;
  label: string;
  preview: string;
  monthFont: string;
  monthWeight: number;
  monthSizePt: number;
  monthLetterSpacing: string;
  bodyFont: string;
  noteFont: string;
}
