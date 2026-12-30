import type { FontStyleId, PhotoFilterId, StickerKind } from './calendarTypes';

export type FrameMode = 'duo' | 'trio';

export type DuoLayoutId =
  | 'duo-vertical'
  | 'duo-horizontal'
  | 'duo-editorial'
  | 'duo-polaroid-pair';

export type TrioLayoutId =
  | 'trio-strip'
  | 'trio-row'
  | 'trio-hero-two'
  | 'trio-scrapbook';

export type FrameLayoutId = DuoLayoutId | TrioLayoutId;

export type FrameThemeId =
  | 'pearl-white'
  | 'buttercream'
  | 'blush-coquette'
  | 'matcha-linen'
  | 'vintage-kraft'
  | 'midnight-film';

export type FramePhotoShape = 'soft' | 'sharp' | 'arch';

export interface FramePhotoSlot {
  id: string;
  src: string;
  zoom: number; // 1.0 - 2.2
  posX: number; // 0 - 100
  posY: number; // 0 - 100
  filter: PhotoFilterId;
}

export interface FrameSticker {
  id: string;
  kind: StickerKind | 'custom';
  customSrc?: string;
  x: number; // 0 - 100%
  y: number; // 0 - 100%
  size: number; // px relative to frame base width (24 - 110)
  rotation: number; // -180 to 180
  flipX?: boolean;
}

export interface DuoTrioProject {
  version: number;
  mode: FrameMode;
  layout: FrameLayoutId;
  theme: FrameThemeId;
  photoShape: FramePhotoShape;
  fontStyle: FontStyleId;
  showSprockets: boolean;
  showInnerBorder: boolean;
  showCaption: boolean;
  captionTitle: string;
  captionDate: string;
  gapSize: number; // px (6 - 24)
  paddingSize: number; // px (14 - 44)
  slots: [FramePhotoSlot | null, FramePhotoSlot | null, FramePhotoSlot | null];
  stickers: FrameSticker[];
  updatedAt: number;
}

export interface FrameThemePalette {
  id: FrameThemeId;
  name: string;
  frameBg: string;
  borderColor: string;
  innerBorder: string;
  ink: string;
  inkMuted: string;
  accent: string;
  slotBg: string;
  slotInk: string;
  sprocketColor: string;
  swatch: string;
}

export const FRAME_THEMES: Record<FrameThemeId, FrameThemePalette> = {
  'pearl-white': {
    id: 'pearl-white',
    name: 'Pearl White',
    frameBg: '#ffffff',
    borderColor: '#e3ddd5',
    innerBorder: '#d9d1c6',
    ink: '#29221f',
    inkMuted: '#887b73',
    accent: '#c4838d',
    slotBg: '#f3f0ec',
    slotInk: '#9c928b',
    sprocketColor: '#e6e1db',
    swatch: '#ffffff',
  },
  buttercream: {
    id: 'buttercream',
    name: 'Buttercream',
    frameBg: '#fdf6e9',
    borderColor: '#e5d4bb',
    innerBorder: '#dcc5a4',
    ink: '#3f2f28',
    inkMuted: '#987c6e',
    accent: '#c97c88',
    slotBg: '#f2e6d3',
    slotInk: '#a58a78',
    sprocketColor: '#e7d7be',
    swatch: '#fdf2dc',
  },
  'blush-coquette': {
    id: 'blush-coquette',
    name: 'Blush Rose',
    frameBg: '#fbf0f2',
    borderColor: '#e6cdd2',
    innerBorder: '#dfb8c1',
    ink: '#4d2e35',
    inkMuted: '#9b727c',
    accent: '#c96f80',
    slotBg: '#f2dee2',
    slotInk: '#a87d88',
    sprocketColor: '#e9cdd3',
    swatch: '#f8dde2',
  },
  'matcha-linen': {
    id: 'matcha-linen',
    name: 'Matcha Linen',
    frameBg: '#f4f5ee',
    borderColor: '#d0d7c5',
    innerBorder: '#c1cbb3',
    ink: '#2c3528',
    inkMuted: '#6d7a65',
    accent: '#6f8564',
    slotBg: '#e5e9dc',
    slotInk: '#808e77',
    sprocketColor: '#d5dccb',
    swatch: '#dfe6d3',
  },
  'vintage-kraft': {
    id: 'vintage-kraft',
    name: 'Vintage Kraft',
    frameBg: '#eadec9',
    borderColor: '#cdbba0',
    innerBorder: '#bfa989',
    ink: '#3b2b20',
    inkMuted: '#7a614e',
    accent: '#a96245',
    slotBg: '#dfd0b8',
    slotInk: '#8b725e',
    sprocketColor: '#d2c0a4',
    swatch: '#dfc9aa',
  },
  'midnight-film': {
    id: 'midnight-film',
    name: 'Midnight Film',
    frameBg: '#1f1c1a',
    borderColor: '#3a3430',
    innerBorder: '#4c443f',
    ink: '#f6efe6',
    inkMuted: '#b3a698',
    accent: '#dfb577',
    slotBg: '#2c2724',
    slotInk: '#8b7e73',
    sprocketColor: '#0e0c0b',
    swatch: '#231f1c',
  },
};

export const FRAME_THEME_LIST = Object.values(FRAME_THEMES);

export const DUO_LAYOUTS: {
  id: DuoLayoutId;
  label: string;
  desc: string;
  aspect: string;
}[] = [
  { id: 'duo-vertical', label: 'Duo Strip', desc: '2 stacked frames', aspect: '2 : 3' },
  { id: 'duo-horizontal', label: 'Side by Side', desc: '2 horizontal frames', aspect: '3 : 2' },
  { id: 'duo-editorial', label: 'Hero + Mini', desc: 'Large top + detail', aspect: '3 : 4' },
  { id: 'duo-polaroid-pair', label: 'Polaroid Pair', desc: 'Tilted layered cuts', aspect: '4 : 3' },
];

export const TRIO_LAYOUTS: {
  id: TrioLayoutId;
  label: string;
  desc: string;
  aspect: string;
}[] = [
  { id: 'trio-strip', label: 'Photo Strip', desc: 'Classic 3-cut booth', aspect: '1 : 2.7' },
  { id: 'trio-row', label: 'Filmstrip Row', desc: '3 across cinema bar', aspect: '16 : 7' },
  { id: 'trio-hero-two', label: 'Hero + Two', desc: '1 large + 2 bottom', aspect: '4 : 5' },
  { id: 'trio-scrapbook', label: 'Scrapbook Trio', desc: 'Artful layered snaps', aspect: '5 : 4' },
];

export function createDefaultDuoTrioProject(): DuoTrioProject {
  return {
    version: 1,
    mode: 'trio',
    layout: 'trio-strip',
    theme: 'buttercream',
    photoShape: 'soft',
    fontStyle: 'brush-script',
    showSprockets: false,
    showInnerBorder: false,
    showCaption: true,
    captionTitle: 'little moments',
    captionDate: 'atelier paperie · 2027',
    gapSize: 12,
    paddingSize: 22,
    slots: [null, null, null],
    stickers: [],
    updatedAt: Date.now(),
  };
}
