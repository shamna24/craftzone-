import type { PlacedSticker, StickerKind } from './calendarTypes';

export interface StickerCatalogItem {
  kind: StickerKind;
  label: string;
  defaultSize: number; // mm
  category: 'patch' | 'coquette' | 'nature' | 'cute';
}

export const STICKER_CATALOG: StickerCatalogItem[] = [
  // Patches & Stamps
  { kind: 'star-duo', label: 'Star Duo', defaultSize: 13.5, category: 'patch' },
  { kind: 'denim-star', label: 'Denim Star', defaultSize: 9.5, category: 'patch' },
  { kind: 'heart-patch', label: 'Heart Patch', defaultSize: 9.5, category: 'patch' },
  { kind: 'postage-love', label: 'Air Stamp', defaultSize: 11, category: 'patch' },
  { kind: 'letter-wax', label: 'Love Letter', defaultSize: 11, category: 'patch' },
  { kind: 'tape-heart', label: 'Heart Tape', defaultSize: 12.5, category: 'patch' },
  { kind: 'camera-mini', label: 'Film Cam', defaultSize: 10.5, category: 'patch' },
  // Coquette & Soft Girl
  { kind: 'red-bow', label: 'Red Bow', defaultSize: 11, category: 'coquette' },
  { kind: 'gingham-bow', label: 'Blush Bow', defaultSize: 11, category: 'coquette' },
  { kind: 'ribbon-lace', label: 'Lace Ribbon', defaultSize: 11.5, category: 'coquette' },
  { kind: 'cherry-pair', label: 'Cherries', defaultSize: 10.5, category: 'coquette' },
  { kind: 'strawberry', label: 'Strawberry', defaultSize: 9.5, category: 'coquette' },
  { kind: 'swirl-heart', label: 'Swirl Heart', defaultSize: 9.5, category: 'coquette' },
  { kind: 'star-clip', label: 'Star Clip', defaultSize: 10, category: 'coquette' },
  { kind: 'shell-pearl', label: 'Pearl Shell', defaultSize: 10, category: 'coquette' },
  // Nature & Garden
  { kind: 'daisy', label: 'Daisy', defaultSize: 9.5, category: 'nature' },
  { kind: 'tulip', label: 'Pink Tulip', defaultSize: 9, category: 'nature' },
  { kind: 'tulip-duo', label: 'Tulip Pair', defaultSize: 10.5, category: 'nature' },
  { kind: 'floral-sprig', label: 'Sprig', defaultSize: 10, category: 'nature' },
  { kind: 'clover', label: 'Clover', defaultSize: 9.5, category: 'nature' },
  { kind: 'butterfly', label: 'Butterfly', defaultSize: 10.5, category: 'nature' },
  { kind: 'ladybug', label: 'Ladybug', defaultSize: 8.5, category: 'nature' },
  // Cozy & Cute
  { kind: 'cloud', label: 'Puffy Cloud', defaultSize: 12, category: 'cute' },
  { kind: 'moon', label: 'Crescent', defaultSize: 9.5, category: 'cute' },
  { kind: 'sparkles-gold', label: 'Sparkles', defaultSize: 10, category: 'cute' },
  { kind: 'matcha-cup', label: 'Matcha', defaultSize: 9, category: 'cute' },
  { kind: 'coffee-latte', label: 'Latte Cup', defaultSize: 10.5, category: 'cute' },
  { kind: 'croissant', label: 'Croissant', defaultSize: 11, category: 'cute' },
  { kind: 'cat-sleep', label: 'Sleepy Cat', defaultSize: 11, category: 'cute' },
  { kind: 'music-note', label: 'Music Notes', defaultSize: 10, category: 'cute' },
];

export const STICKER_PRESETS: {
  id: string;
  label: string;
  desc: string;
  build: (monthIndex: number) => Omit<PlacedSticker, 'id'>[];
}[] = [
  {
    id: 'stitched-stars',
    label: 'Star Duo',
    desc: 'Like your example card',
    build: (i) => [
      {
        kind: 'star-duo',
        x: i % 2 === 0 ? 81 : 79,
        y: i % 2 === 0 ? 59 : 58,
        size: 13.5,
        rotation: i % 2 === 0 ? -4 : 6,
      },
    ],
  },
  {
    id: 'pinterest-mix',
    label: 'Pinterest Mix',
    desc: 'Curated seasonal stickers',
    build: (i) => {
      const sequence: { kind: StickerKind; size: number; rot: number }[] = [
        { kind: 'star-duo', size: 13, rot: -4 },
        { kind: 'heart-patch', size: 9.5, rot: 8 },
        { kind: 'daisy', size: 9.5, rot: -6 },
        { kind: 'cloud', size: 12, rot: -3 },
        { kind: 'star-duo', size: 13.5, rot: 5 },
        { kind: 'cherry-pair', size: 10.5, rot: -6 },
        { kind: 'strawberry', size: 9.5, rot: 8 },
        { kind: 'butterfly', size: 10.5, rot: -10 },
        { kind: 'floral-sprig', size: 10, rot: 10 },
        { kind: 'matcha-cup', size: 9, rot: -5 },
        { kind: 'clover', size: 9.5, rot: 6 },
        { kind: 'sparkles-gold', size: 10, rot: -4 },
      ];
      const pick = sequence[i % sequence.length];
      return [
        {
          kind: pick.kind,
          x: i % 2 === 0 ? 82 : 18,
          y: 53,
          size: pick.size,
          rotation: pick.rot,
        },
      ];
    },
  },
  {
    id: 'coquette-bows',
    label: 'Coquette Bows',
    desc: 'Dainty bows & hearts',
    build: (i) => [
      {
        kind: i % 3 === 0 ? 'red-bow' : i % 3 === 1 ? 'gingham-bow' : 'cherry-pair',
        x: i % 2 === 0 ? 81 : 19,
        y: 52,
        size: 11,
        rotation: i % 2 === 0 ? 7 : -7,
      },
    ],
  },
  {
    id: 'dreamy-botanical',
    label: 'Garden Pack',
    desc: 'Daisies, clovers & sprigs',
    build: (i) => {
      const seq: StickerKind[] = ['daisy', 'clover', 'floral-sprig', 'butterfly'];
      return [
        {
          kind: seq[i % seq.length],
          x: i % 2 === 0 ? 82 : 18,
          y: 52,
          size: 10,
          rotation: i % 2 === 0 ? 8 : -8,
        },
      ];
    },
  },
];

export function StickerArt({
  kind,
  uid,
}: {
  kind: StickerKind;
  uid: string;
}) {
  const denimId = `denim-${uid}`;
  const denimDarkId = `denimd-${uid}`;
  const pinkDenimId = `pdenim-${uid}`;

  switch (kind) {
    case 'denim-star':
      return (
        <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
          <defs>
            <pattern id={denimId} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
              <rect width="5" height="5" fill="#9bc2df" />
              <line x1="0" y1="0" x2="0" y2="5" stroke="#c7e1f4" strokeWidth="1.4" />
              <line x1="2.5" y1="0" x2="2.5" y2="5" stroke="#7da6c8" strokeWidth="0.9" />
            </pattern>
          </defs>
          <path
            d="M32 6 L39.5 22.8 L57.8 24.4 L43.9 36.4 L48 54.4 L32 45.1 L16 54.4 L20.1 36.4 L6.2 24.4 L24.5 22.8 Z"
            fill="#fff"
            stroke="#fff"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M32 6 L39.5 22.8 L57.8 24.4 L43.9 36.4 L48 54.4 L32 45.1 L16 54.4 L20.1 36.4 L6.2 24.4 L24.5 22.8 Z"
            fill={`url(#${denimId})`}
            stroke="#274066"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M32 10.2 L38.2 24.4 L53.6 25.8 L41.9 35.8 L45.3 50.9 L32 43.1 L18.7 50.9 L22.1 35.8 L10.4 25.8 L25.8 24.4 Z"
            fill="none"
            stroke="#eef6fc"
            strokeWidth="1.2"
            strokeDasharray="2.5 2.2"
            strokeLinejoin="round"
            opacity="0.9"
          />
        </svg>
      );

    case 'star-duo':
      return (
        <svg viewBox="0 0 92 78" width="100%" height="100%" aria-hidden="true">
          <defs>
            <pattern id={denimId} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
              <rect width="5" height="5" fill="#9bc2df" />
              <line x1="0" y1="0" x2="0" y2="5" stroke="#cfe6f7" strokeWidth="1.4" />
              <line x1="2.5" y1="0" x2="2.5" y2="5" stroke="#789fc2" strokeWidth="0.9" />
            </pattern>
            <pattern id={denimDarkId} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)">
              <rect width="4" height="4" fill="#88b2d4" />
              <line x1="0" y1="0" x2="0" y2="4" stroke="#bdd9ef" strokeWidth="1.2" />
            </pattern>
          </defs>
          {/* Small top-left star */}
          <g transform="translate(3, 2) rotate(-14 19 19)">
            <path
              d="M19 3 L23.5 13 L34.4 14 L26 21.2 L28.5 31.8 L19 26.2 L9.5 31.8 L12 21.2 L3.6 14 L14.5 13 Z"
              fill="#fff"
              stroke="#fff"
              strokeWidth="4.6"
              strokeLinejoin="round"
            />
            <path
              d="M19 3 L23.5 13 L34.4 14 L26 21.2 L28.5 31.8 L19 26.2 L9.5 31.8 L12 21.2 L3.6 14 L14.5 13 Z"
              fill={`url(#${denimDarkId})`}
              stroke="#243c60"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path
              d="M19 6 L22.6 14.2 L31.6 15 L24.6 20.9 L26.7 29.5 L19 24.9 L11.3 29.5 L13.4 20.9 L6.4 15 L15.4 14.2 Z"
              fill="none"
              stroke="#ebf5fc"
              strokeWidth="0.95"
              strokeDasharray="2 1.8"
              strokeLinejoin="round"
            />
          </g>
          {/* Large bottom-right star */}
          <g transform="translate(28, 16) rotate(12 29 29)">
            <path
              d="M29 4 L36.1 19.8 L53.4 21.2 L40.2 32.5 L44.2 49.4 L29 40.5 L13.8 49.4 L17.8 32.5 L4.6 21.2 L21.9 19.8 Z"
              fill="#fff"
              stroke="#fff"
              strokeWidth="5.2"
              strokeLinejoin="round"
            />
            <path
              d="M29 4 L36.1 19.8 L53.4 21.2 L40.2 32.5 L44.2 49.4 L29 40.5 L13.8 49.4 L17.8 32.5 L4.6 21.2 L21.9 19.8 Z"
              fill={`url(#${denimId})`}
              stroke="#243c60"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M29 8.2 L34.9 21.2 L49.4 22.4 L38.3 31.8 L41.6 46 L29 38.6 L16.4 46 L19.7 31.8 L8.6 22.4 L23.1 21.2 Z"
              fill="none"
              stroke="#eef7fd"
              strokeWidth="1.15"
              strokeDasharray="2.3 2"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      );

    case 'heart-patch':
      return (
        <svg viewBox="0 0 64 60" width="100%" height="100%" aria-hidden="true">
          <defs>
            <pattern id={pinkDenimId} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
              <rect width="5" height="5" fill="#e9a9b5" />
              <line x1="0" y1="0" x2="0" y2="5" stroke="#f6cdd5" strokeWidth="1.4" />
              <line x1="2.5" y1="0" x2="2.5" y2="5" stroke="#d18494" strokeWidth="0.9" />
            </pattern>
          </defs>
          <path
            d="M32 52 C14 39 7 29 7 19 C7 11 13.2 6 20.5 6 C25.5 6 29.8 8.7 32 13 C34.2 8.7 38.5 6 43.5 6 C50.8 6 57 11 57 19 C57 29 50 39 32 52 Z"
            fill="#fff"
            stroke="#fff"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M32 52 C14 39 7 29 7 19 C7 11 13.2 6 20.5 6 C25.5 6 29.8 8.7 32 13 C34.2 8.7 38.5 6 43.5 6 C50.8 6 57 11 57 19 C57 29 50 39 32 52 Z"
            fill={`url(#${pinkDenimId})`}
            stroke="#7d3b4d"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M32 47.4 C16.6 36.4 10.6 27.9 10.6 19.3 C10.6 13.2 15.1 9.6 20.6 9.6 C25 9.6 28.9 12 32 16.8 C35.1 12 39 9.6 43.4 9.6 C48.9 9.6 53.4 13.2 53.4 19.3 C53.4 27.9 47.4 36.4 32 47.4 Z"
            fill="none"
            stroke="#fff4f6"
            strokeWidth="1.2"
            strokeDasharray="2.5 2.2"
          />
        </svg>
      );

    case 'red-bow':
      return (
        <svg viewBox="0 0 76 58" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
            <path d="M38 22 C24 6 6 9 8 22 C10 33 25 30 38 24 Z" />
            <path d="M38 22 C52 6 70 9 68 22 C66 33 51 30 38 24 Z" />
            <path d="M36 25 C28 34 22 44 17 51 L26 48 L30 53 C33 44 36 34 38 26 Z" />
            <path d="M40 25 C48 34 54 44 59 51 L50 48 L46 53 C43 44 40 34 38 26 Z" />
          </g>
          <path d="M36 25 C28 34 22 44 17 51 L26 48 L30 53 C33 44 36 34 38 26 Z" fill="#b83847" stroke="#7c1f2b" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M40 25 C48 34 54 44 59 51 L50 48 L46 53 C43 44 40 34 38 26 Z" fill="#c73f4f" stroke="#7c1f2b" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M38 22 C24 6 6 9 8 22 C10 33 25 30 38 24 Z" fill="#cf4354" stroke="#7c1f2b" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M38 22 C52 6 70 9 68 22 C66 33 51 30 38 24 Z" fill="#d94c5d" stroke="#7c1f2b" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M16 17 C20 15 26 17 31 21" fill="none" stroke="#f7b7bf" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M60 17 C56 15 50 17 45 21" fill="none" stroke="#f7b7bf" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="33.5" y="18" width="9" height="9" rx="3.2" fill="#e05667" stroke="#7c1f2b" strokeWidth="1.8" />
        </svg>
      );

    case 'gingham-bow':
      return (
        <svg viewBox="0 0 76 58" width="100%" height="100%" aria-hidden="true">
          <defs>
            <pattern id={`g-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse">
              <rect width="6" height="6" fill="#fbe7eb" />
              <rect width="3" height="6" fill="#e6a6b5" fillOpacity="0.55" />
              <rect width="6" height="3" fill="#e6a6b5" fillOpacity="0.55" />
            </pattern>
          </defs>
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
            <path d="M38 22 C23 5 6 8 8 22 C10 34 25 30 38 24 Z" />
            <path d="M38 22 C53 5 70 8 68 22 C66 34 51 30 38 24 Z" />
            <path d="M36 25 C28 34 22 44 17 51 L26 48 L30 53 C33 44 36 34 38 26 Z" />
            <path d="M40 25 C48 34 54 44 59 51 L50 48 L46 53 C43 44 40 34 38 26 Z" />
          </g>
          <path d="M36 25 C28 34 22 44 17 51 L26 48 L30 53 C33 44 36 34 38 26 Z" fill={`url(#g-${uid})`} stroke="#9e5d6c" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M40 25 C48 34 54 44 59 51 L50 48 L46 53 C43 44 40 34 38 26 Z" fill={`url(#g-${uid})`} stroke="#9e5d6c" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M38 22 C23 5 6 8 8 22 C10 34 25 30 38 24 Z" fill={`url(#g-${uid})`} stroke="#9e5d6c" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M38 22 C53 5 70 8 68 22 C66 34 51 30 38 24 Z" fill={`url(#g-${uid})`} stroke="#9e5d6c" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="33.5" y="18" width="9" height="9" rx="3.2" fill="#e8adb9" stroke="#9e5d6c" strokeWidth="1.7" />
        </svg>
      );

    case 'cherry-pair':
      return (
        <svg viewBox="0 0 68 64" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M34 10 C31 24 22 33 20 42" />
            <path d="M34 10 C39 22 47 31 48 40" />
            <ellipse cx="45" cy="14" rx="11" ry="5.5" transform="rotate(-22 45 14)" />
            <circle cx="20" cy="45" r="12" />
            <circle cx="48" cy="43" r="12" />
          </g>
          <path d="M34 10 C31 24 22 33 20 42" fill="none" stroke="#5c7e47" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M34 10 C39 22 47 31 48 40" fill="none" stroke="#5c7e47" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="45" cy="14" rx="11" ry="5.5" transform="rotate(-22 45 14)" fill="#78a15c" stroke="#456133" strokeWidth="1.8" />
          <circle cx="20" cy="45" r="11.5" fill="#cf3d4b" stroke="#7d1f29" strokeWidth="2" />
          <circle cx="48" cy="43" r="11.5" fill="#dc4957" stroke="#7d1f29" strokeWidth="2" />
          <ellipse cx="16" cy="41" rx="3" ry="4.2" transform="rotate(-25 16 41)" fill="#f8a7b0" />
          <ellipse cx="44" cy="39" rx="3" ry="4.2" transform="rotate(-25 44 39)" fill="#f8a7b0" />
        </svg>
      );

    case 'strawberry':
      return (
        <svg viewBox="0 0 60 66" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round">
            <path d="M30 58 C12 46 8 28 16 19 C22 13 38 13 44 19 C52 28 48 46 30 58 Z" />
            <path d="M30 10 C24 14 16 14 16 20 C22 20 26 18 30 22 C34 18 38 20 44 20 C44 14 36 14 30 10 Z" />
          </g>
          <path d="M30 58 C12 46 8 28 16 19 C22 13 38 13 44 19 C52 28 48 46 30 58 Z" fill="#e05664" stroke="#852630" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M30 11 L30 6" stroke="#4d7339" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M30 11 C24 15 16 15 16 21 C22 21 26 19 30 23 C34 19 38 21 44 21 C44 15 36 15 30 11 Z" fill="#7da960" stroke="#456133" strokeWidth="1.9" strokeLinejoin="round" />
          <g fill="#ffe9ad">
            <ellipse cx="22" cy="29" rx="1.6" ry="2.2" />
            <ellipse cx="32" cy="28" rx="1.6" ry="2.2" />
            <ellipse cx="40" cy="31" rx="1.6" ry="2.2" />
            <ellipse cx="25" cy="39" rx="1.6" ry="2.2" />
            <ellipse cx="35" cy="39" rx="1.6" ry="2.2" />
            <ellipse cx="30" cy="48" rx="1.5" ry="2.1" />
          </g>
        </svg>
      );

    case 'daisy':
      return (
        <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="5.5" strokeLinejoin="round">
            <ellipse cx="32" cy="14" rx="7.5" ry="11" />
            <ellipse cx="32" cy="50" rx="7.5" ry="11" />
            <ellipse cx="14" cy="32" rx="11" ry="7.5" />
            <ellipse cx="50" cy="32" rx="11" ry="7.5" />
            <ellipse cx="19" cy="19" rx="7.5" ry="11" transform="rotate(-45 19 19)" />
            <ellipse cx="45" cy="45" rx="7.5" ry="11" transform="rotate(-45 45 45)" />
            <ellipse cx="45" cy="19" rx="7.5" ry="11" transform="rotate(45 45 19)" />
            <ellipse cx="19" cy="45" rx="7.5" ry="11" transform="rotate(45 19 45)" />
          </g>
          <g fill="#fffdf8" stroke="#c8b99e" strokeWidth="1.6">
            <ellipse cx="32" cy="14.5" rx="7" ry="10.5" />
            <ellipse cx="32" cy="49.5" rx="7" ry="10.5" />
            <ellipse cx="14.5" cy="32" rx="10.5" ry="7" />
            <ellipse cx="49.5" cy="32" rx="10.5" ry="7" />
            <ellipse cx="19.5" cy="19.5" rx="7" ry="10.5" transform="rotate(-45 19.5 19.5)" />
            <ellipse cx="44.5" cy="44.5" rx="7" ry="10.5" transform="rotate(-45 44.5 44.5)" />
            <ellipse cx="44.5" cy="19.5" rx="7" ry="10.5" transform="rotate(45 44.5 19.5)" />
            <ellipse cx="19.5" cy="44.5" rx="7" ry="10.5" transform="rotate(45 19.5 44.5)" />
          </g>
          <circle cx="32" cy="32" r="9" fill="#f5cc5b" stroke="#b58d2d" strokeWidth="1.8" />
          <circle cx="29" cy="29.5" r="2" fill="#ffe9a6" />
        </svg>
      );

    case 'floral-sprig':
      return (
        <svg viewBox="0 0 60 66" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 58 C24 41 31 28 38 14" />
            <ellipse cx="22" cy="38" rx="9" ry="5" transform="rotate(-35 22 38)" />
            <ellipse cx="39" cy="33" rx="9" ry="5" transform="rotate(28 39 33)" />
            <circle cx="39" cy="14" r="9" />
            <circle cx="26" cy="21" r="6" />
          </g>
          <path d="M22 58 C24 41 31 28 38 14" fill="none" stroke="#648356" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="21" cy="39" rx="9" ry="4.8" transform="rotate(-35 21 39)" fill="#89a874" stroke="#4f6942" strokeWidth="1.6" />
          <ellipse cx="39" cy="34" rx="9" ry="4.8" transform="rotate(28 39 34)" fill="#89a874" stroke="#4f6942" strokeWidth="1.6" />
          <circle cx="39" cy="14" r="7.5" fill="#f1bcc4" stroke="#a66470" strokeWidth="1.6" />
          <circle cx="39" cy="14" r="3" fill="#f4cf69" />
          <circle cx="25.5" cy="22" r="5" fill="#f6dde1" stroke="#a66470" strokeWidth="1.4" />
          <circle cx="25.5" cy="22" r="1.9" fill="#f4cf69" />
        </svg>
      );

    case 'clover':
      return (
        <svg viewBox="0 0 64 66" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
            <path d="M32 32 C32 45 36 53 42 58" />
            <circle cx="24" cy="22" r="10.5" />
            <circle cx="40" cy="22" r="10.5" />
            <circle cx="22" cy="37" r="10.5" />
            <circle cx="42" cy="37" r="10.5" />
          </g>
          <path d="M32 32 C32 45 36 53 42 58" fill="none" stroke="#4e7a46" strokeWidth="3" strokeLinecap="round" />
          <g fill="#8ab875" stroke="#44693d" strokeWidth="1.9">
            <circle cx="24" cy="22" r="10" />
            <circle cx="40" cy="22" r="10" />
            <circle cx="22" cy="37" r="10" />
            <circle cx="42" cy="37" r="10" />
          </g>
          <circle cx="32" cy="30" r="3.4" fill="#c7e6a8" />
        </svg>
      );

    case 'butterfly':
      return (
        <svg viewBox="0 0 72 60" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="5.5" strokeLinejoin="round">
            <path d="M36 28 C25 10 6 10 8 24 C10 34 22 35 34 32 Z" />
            <path d="M36 28 C47 10 66 10 64 24 C62 34 50 35 38 32 Z" />
            <path d="M35 33 C22 34 14 44 20 51 C26 56 34 48 36 36 Z" />
            <path d="M37 33 C50 34 58 44 52 51 C46 56 38 48 36 36 Z" />
          </g>
          <path d="M36 28 C25 10 6 10 8 24 C10 34 22 35 34 32 Z" fill="#b9cef0" stroke="#4a6591" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M36 28 C47 10 66 10 64 24 C62 34 50 35 38 32 Z" fill="#c9d9f5" stroke="#4a6591" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M35 33 C22 34 14 44 20 51 C26 56 34 48 36 36 Z" fill="#d9c6eb" stroke="#4a6591" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M37 33 C50 34 58 44 52 51 C46 56 38 48 36 36 Z" fill="#e1d0f0" stroke="#4a6591" strokeWidth="1.8" strokeLinejoin="round" />
          <ellipse cx="36" cy="31" rx="2.4" ry="12" fill="#465773" />
          <path d="M35 19 C32 13 29 11 27 10" fill="none" stroke="#465773" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M37 19 C40 13 43 11 45 10" fill="none" stroke="#465773" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="19" cy="22" r="2.2" fill="#ffffff" opacity="0.85" />
          <circle cx="53" cy="22" r="2.2" fill="#ffffff" opacity="0.85" />
        </svg>
      );

    case 'cloud':
      return (
        <svg viewBox="0 0 76 48" width="100%" height="100%" aria-hidden="true">
          <path
            d="M22 39 H54 C62 39 67 34 67 27 C67 21 62 16 56 16 C54 9 47 5 39 5 C31 5 24 10 22 17 C14 17 9 22 9 28 C9 34 14 39 22 39 Z"
            fill="#fff"
            stroke="#fff"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M22 39 H54 C62 39 67 34 67 27 C67 21 62 16 56 16 C54 9 47 5 39 5 C31 5 24 10 22 17 C14 17 9 22 9 28 C9 34 14 39 22 39 Z"
            fill="#e3f1fc"
            stroke="#7ea5c7"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M23 26 C26 22 31 21 35 24" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="31" cy="29" r="1.4" fill="#526f8a" />
          <circle cx="43" cy="29" r="1.4" fill="#526f8a" />
          <path d="M34 31.5 Q37 34 40 31.5" fill="none" stroke="#526f8a" strokeWidth="1.4" strokeLinecap="round" />
          <ellipse cx="26.5" cy="31.5" rx="2.6" ry="1.5" fill="#f5c2c9" opacity="0.8" />
          <ellipse cx="47.5" cy="31.5" rx="2.6" ry="1.5" fill="#f5c2c9" opacity="0.8" />
        </svg>
      );

    case 'moon':
      return (
        <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
          <path
            d="M42 8 A24 24 0 1 0 54 46 A19 19 0 1 1 42 8 Z"
            fill="#fff"
            stroke="#fff"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M42 8 A24 24 0 1 0 54 46 A19 19 0 1 1 42 8 Z"
            fill="#f7df8f"
            stroke="#b58d35"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M46 18 L47.5 22 L51.5 23.5 L47.5 25 L46 29 L44.5 25 L40.5 23.5 L44.5 22 Z" fill="#f7df8f" stroke="#b58d35" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );

    case 'sparkles-gold':
      return (
        <svg viewBox="0 0 68 64" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="5.5" strokeLinejoin="round">
            <path d="M26 8 C28 22 32 26 46 28 C32 30 28 34 26 48 C24 34 20 30 6 28 C20 26 24 22 26 8 Z" />
            <path d="M51 32 C52 40 54 42 62 43 C54 44 52 46 51 54 C50 46 48 44 40 43 C48 42 50 40 51 32 Z" />
          </g>
          <path d="M26 8 C28 22 32 26 46 28 C32 30 28 34 26 48 C24 34 20 30 6 28 C20 26 24 22 26 8 Z" fill="#f5d173" stroke="#a67f28" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M51 32 C52 40 54 42 62 43 C54 44 52 46 51 54 C50 46 48 44 40 43 C48 42 50 40 51 32 Z" fill="#f8df96" stroke="#a67f28" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );

    case 'postage-love':
      return (
        <svg viewBox="0 0 74 58" width="100%" height="100%" aria-hidden="true">
          <rect x="4" y="4" width="66" height="50" rx="3" fill="#fff" stroke="#9e8772" strokeWidth="2" strokeDasharray="3 2.5" />
          <rect x="9" y="9" width="56" height="40" rx="1.5" fill="#f6efe6" stroke="#bfa893" strokeWidth="1.3" />
          <path d="M37 36 C28 30 25 25 25 20.5 C25 16.5 28.2 14 31.8 14 C34.2 14 36 15.2 37 17 C38 15.2 39.8 14 42.2 14 C45.8 14 49 16.5 49 20.5 C49 25 46 30 37 36 Z" fill="#d97b86" />
          <text x="37" y="44.5" textAnchor="middle" fontSize="8" fill="#6b5645" fontFamily="DM Sans, sans-serif" fontWeight="600" letterSpacing="1.6">2027</text>
        </svg>
      );

    case 'matcha-cup':
      return (
        <svg viewBox="0 0 58 68" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
            <path d="M34 6 L30 22" />
            <path d="M14 23 H44 L40 58 C39.5 60 38 61 36 61 H22 C20 61 18.5 60 18 58 Z" />
            <rect x="11" y="19" width="36" height="6" rx="3" />
          </g>
          <path d="M35 6 L30 22" stroke="#c9868e" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M14 23 H44 L40 58 C39.5 60 38 61 36 61 H22 C20 61 18.5 60 18 58 Z" fill="#f9f6f0" stroke="#627358" strokeWidth="2" strokeLinejoin="round" />
          <path d="M16 33 H42 L39.5 57.5 C39.2 58.6 38.4 59.3 37.2 59.3 H20.8 C19.6 59.3 18.8 58.6 18.5 57.5 Z" fill="#a2be8a" />
          <path d="M15.4 30 H42.6 L42 36 H16 Z" fill="#eef4e6" opacity="0.85" />
          <rect x="11" y="19" width="36" height="5.8" rx="2.9" fill="#fdfaf5" stroke="#627358" strokeWidth="1.9" />
          <rect x="21" y="39" width="6.5" height="6.5" rx="1.6" transform="rotate(-10 24 42)" fill="#e8f3dc" opacity="0.7" />
        </svg>
      );

    case 'ribbon-lace':
      return (
        <svg viewBox="0 0 76 58" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
            <path d="M38 22 C23 6 5 11 9 24 C12 34 26 30 38 25 Z" />
            <path d="M38 22 C53 6 71 11 67 24 C64 34 50 30 38 25 Z" />
            <path d="M35 25 C28 36 22 47 16 53 C21 51 25 49 29 52 C32 42 35 33 38 26 Z" />
            <path d="M41 25 C48 36 54 47 60 53 C55 51 51 49 47 52 C44 42 41 33 38 26 Z" />
          </g>
          <path d="M35 25 C28 36 22 47 16 53 C21 51 25 49 29 52 C32 42 35 33 38 26 Z" fill="#f7dde2" stroke="#c07b8a" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M41 25 C48 36 54 47 60 53 C55 51 51 49 47 52 C44 42 41 33 38 26 Z" fill="#fbe5e9" stroke="#c07b8a" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M38 22 C23 6 5 11 9 24 C12 34 26 30 38 25 Z" fill="#fdecef" stroke="#c07b8a" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M38 22 C53 6 71 11 67 24 C64 34 50 30 38 25 Z" fill="#fdecef" stroke="#c07b8a" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M13 21 C18 16 26 17 33 22" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="2.2 2" strokeLinecap="round" />
          <path d="M63 21 C58 16 50 17 43 22" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="2.2 2" strokeLinecap="round" />
          <circle cx="38" cy="23" r="5" fill="#f3c5cf" stroke="#c07b8a" strokeWidth="1.6" />
          <circle cx="38" cy="23" r="2" fill="#fff8f9" />
        </svg>
      );

    case 'tulip':
      return (
        <svg viewBox="0 0 56 68" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
            <path d="M28 32 V60" />
            <path d="M28 58 C18 52 14 42 18 33 C23 41 26 48 28 58 Z" />
            <path d="M28 56 C38 50 42 41 38 33 C33 41 30 47 28 56 Z" />
            <path d="M17 19 C17 12 22 8 28 8 C34 8 39 12 39 19 C39 29 34 34 28 34 C22 34 17 29 17 19 Z" />
          </g>
          <path d="M28 31 V60" stroke="#5f824e" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M28 58 C18 52 14 42 18 33 C23 41 26 48 28 58 Z" fill="#8fb376" stroke="#4f6d40" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M28 56 C38 50 42 41 38 33 C33 41 30 47 28 56 Z" fill="#7fa567" stroke="#4f6d40" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M17 20 C17 12 20 9 23 11 L28 19 L33 11 C36 9 39 12 39 20 C39 29 34 34 28 34 C22 34 17 29 17 20 Z" fill="#f3b2be" stroke="#a65f6e" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M21 18 C21 10 24 7 28 7 C32 7 35 10 35 18 C35 28 32 33 28 33 C24 33 21 28 21 18 Z" fill="#f8c8d2" stroke="#a65f6e" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );

    case 'tulip-duo':
      return (
        <svg viewBox="0 0 68 68" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round">
            <path d="M24 27 L34 60" />
            <path d="M44 27 L34 60" />
            <ellipse cx="21" cy="20" rx="9" ry="12" transform="rotate(-14 21 20)" />
            <ellipse cx="47" cy="20" rx="9" ry="12" transform="rotate(14 47 20)" />
            <circle cx="34" cy="46" r="5" />
          </g>
          <path d="M24 28 L34 60" stroke="#5f824e" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M44 28 L34 60" stroke="#5f824e" strokeWidth="2.4" strokeLinecap="round" />
          <g transform="rotate(-14 22 20)">
            <path d="M13 21 C13 13 16 10 19 12 L22 18 L25 12 C28 10 31 13 31 21 C31 28 27 32 22 32 C17 32 13 28 13 21 Z" fill="#f8dc8c" stroke="#ad8a34" strokeWidth="1.6" strokeLinejoin="round" />
          </g>
          <g transform="rotate(14 46 20)">
            <path d="M37 21 C37 13 40 10 43 12 L46 18 L49 12 C52 10 55 13 55 21 C55 28 51 32 46 32 C41 32 37 28 37 21 Z" fill="#f5b8a8" stroke="#a66152" strokeWidth="1.6" strokeLinejoin="round" />
          </g>
          <path d="M34 45 C29 41 25 43 27 46 C28 48 31 47 34 46 Z" fill="#f1bcc4" stroke="#a66470" strokeWidth="1.3" />
          <path d="M34 45 C39 41 43 43 41 46 C40 48 37 47 34 46 Z" fill="#f1bcc4" stroke="#a66470" strokeWidth="1.3" />
          <circle cx="34" cy="46" r="2.2" fill="#e692a2" />
        </svg>
      );

    case 'croissant':
      return (
        <svg viewBox="0 0 76 52" width="100%" height="100%" aria-hidden="true">
          <path
            d="M11 35 C7 24 19 11 38 11 C57 11 69 24 65 35 C63 40 55 41 51 35 C47 29 42 26 38 26 C34 26 29 29 25 35 C21 41 13 40 11 35 Z"
            fill="#fff"
            stroke="#fff"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M11 35 C7 24 19 11 38 11 C57 11 69 24 65 35 C63 40 55 41 51 35 C47 29 42 26 38 26 C34 26 29 29 25 35 C21 41 13 40 11 35 Z"
            fill="#e5b06b"
            stroke="#8e5d28"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M29 12 C26 19 25 26 26 33" fill="none" stroke="#8e5d28" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M47 12 C50 19 51 26 50 33" fill="none" stroke="#8e5d28" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M19 19 C18 24 18 29 20 35" fill="none" stroke="#8e5d28" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M57 19 C58 24 58 29 56 35" fill="none" stroke="#8e5d28" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M33 17 Q38 14 43 17" fill="none" stroke="#f7d9a8" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'letter-wax':
      return (
        <svg viewBox="0 0 74 56" width="100%" height="100%" aria-hidden="true">
          <rect x="6" y="8" width="62" height="40" rx="4" fill="#fff" stroke="#fff" strokeWidth="6" />
          <rect x="7" y="9" width="60" height="38" rx="3" fill="#fdf6ea" stroke="#b59d82" strokeWidth="2" />
          <path d="M8 10 L37 31 L66 10" fill="#f5e9d6" stroke="#b59d82" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="37" cy="29" r="7.5" fill="#d16672" stroke="#8c323d" strokeWidth="1.5" />
          <path d="M37 32.8 C34 30.8 33 29.2 33 27.6 C33 26.3 34.1 25.5 35.3 25.5 C36.1 25.5 36.7 26 37 26.6 C37.3 26 37.9 25.5 38.7 25.5 C39.9 25.5 41 26.3 41 27.6 C41 29.2 40 30.8 37 32.8 Z" fill="#fae5e7" />
        </svg>
      );

    case 'camera-mini':
      return (
        <svg viewBox="0 0 70 58" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round">
            <rect x="24" y="8" width="22" height="10" rx="3" />
            <rect x="8" y="15" width="54" height="35" rx="7" />
          </g>
          <rect x="24" y="9" width="22" height="8" rx="2.5" fill="#e9d2d6" stroke="#7d6469" strokeWidth="1.8" />
          <rect x="9" y="15" width="52" height="34" rx="6.5" fill="#f8e6e9" stroke="#7d6469" strokeWidth="2" />
          <rect x="9" y="25" width="52" height="14" fill="#ecd0d6" />
          <circle cx="35" cy="32" r="11" fill="#fdfaf7" stroke="#7d6469" strokeWidth="2" />
          <circle cx="35" cy="32" r="6.8" fill="#7089a8" stroke="#455870" strokeWidth="1.5" />
          <circle cx="32.5" cy="29.5" r="2.2" fill="#e3f1fc" />
          <rect x="14" y="20" width="7" height="4" rx="1.2" fill="#fff8f0" stroke="#7d6469" strokeWidth="1.2" />
          <circle cx="52" cy="21" r="2.3" fill="#e08998" />
        </svg>
      );

    case 'cat-sleep':
      return (
        <svg viewBox="0 0 72 52" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round">
            <ellipse cx="36" cy="30" rx="24" ry="15" />
            <circle cx="22" cy="26" r="11" />
            <path d="M13 20 L11 10 L21 17 Z" />
            <path d="M25 16 L32 10 L32 22 Z" />
          </g>
          <ellipse cx="39" cy="31" rx="22" ry="13.5" fill="#f6efe2" stroke="#856f5c" strokeWidth="1.9" />
          <path d="M47 21 C54 21 59 25 58 31 C57 37 49 41 42 40" fill="none" stroke="#c99c72" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M43 19 C49 20 51 24 47 27" fill="#d9ad82" opacity="0.65" />
          <circle cx="22" cy="26" r="10.5" fill="#f6efe2" stroke="#856f5c" strokeWidth="1.9" />
          <path d="M13.5 21 L12 11 L20.5 17.5 Z" fill="#f6efe2" stroke="#856f5c" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M25.5 16.5 L31.5 11 L31.5 21.5 Z" fill="#e6b88e" stroke="#856f5c" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M16.5 26.5 Q18.5 28.5 20.5 26.5" fill="none" stroke="#5b493b" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M23.5 26.5 Q25.5 28.5 27.5 26.5" fill="none" stroke="#5b493b" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="22" cy="29.5" r="1.2" fill="#d98c94" />
        </svg>
      );

    case 'shell-pearl':
      return (
        <svg viewBox="0 0 68 60" width="100%" height="100%" aria-hidden="true">
          <path
            d="M34 50 L10 30 C10 15 21 8 34 8 C47 8 58 15 58 30 Z"
            fill="#fff"
            stroke="#fff"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M34 50 L10 30 C10 15 21 8 34 8 C47 8 58 15 58 30 Z"
            fill="#f7e4ea"
            stroke="#9f7a87"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M34 48 L19 14" stroke="#c8a0af" strokeWidth="1.3" />
          <path d="M34 48 L27 10" stroke="#c8a0af" strokeWidth="1.3" />
          <path d="M34 48 L34 9" stroke="#c8a0af" strokeWidth="1.3" />
          <path d="M34 48 L41 10" stroke="#c8a0af" strokeWidth="1.3" />
          <path d="M34 48 L49 14" stroke="#c8a0af" strokeWidth="1.3" />
          <circle cx="34" cy="34" r="6.8" fill="#fffdf9" stroke="#b5a39e" strokeWidth="1.4" />
          <circle cx="31.8" cy="31.8" r="2" fill="#e9f2fb" />
        </svg>
      );

    case 'swirl-heart':
      return (
        <svg viewBox="0 0 64 60" width="100%" height="100%" aria-hidden="true">
          <path
            d="M32 49 C14 38 9 27 12 18 C15 10 25 10 32 19 C39 10 49 10 52 18 C55 27 50 38 32 49 Z"
            fill="#fff"
            stroke="#fff"
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <path
            d="M32 49 C14 38 9 27 12 18 C15 10 25 10 32 19 C39 10 49 10 52 18 C55 27 50 38 32 49 Z"
            fill="none"
            stroke="#cf4d62"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M32 41 C20 33 17 25 19 20 C21 16 27 16 32 23 C37 16 43 16 45 20 C47 25 44 33 32 41 Z"
            fill="#f7c8d1"
            opacity="0.7"
          />
        </svg>
      );

    case 'music-note':
      return (
        <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M24 44 V18 L50 12 V38" />
            <ellipse cx="18" cy="45" rx="8" ry="6" transform="rotate(-18 18 45)" />
            <ellipse cx="44" cy="39" rx="8" ry="6" transform="rotate(-18 44 39)" />
          </g>
          <path d="M24 43 V18 L50 12 V37" fill="none" stroke="#4f6c96" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 25 L50 19" fill="none" stroke="#4f6c96" strokeWidth="2.8" />
          <ellipse cx="18" cy="45" rx="7.6" ry="5.6" transform="rotate(-18 18 45)" fill="#9fc2e6" stroke="#4f6c96" strokeWidth="2" />
          <ellipse cx="44" cy="39" rx="7.6" ry="5.6" transform="rotate(-18 44 39)" fill="#f2b8c6" stroke="#4f6c96" strokeWidth="2" />
        </svg>
      );

    case 'coffee-latte':
      return (
        <svg viewBox="0 0 68 58" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
            <ellipse cx="32" cy="46" rx="22" ry="6" />
            <path d="M14 22 H50 L45 43 C44 46 40 47 32 47 C24 47 20 46 19 43 Z" />
            <path d="M48 25 C57 25 58 37 47 38" />
          </g>
          <ellipse cx="32" cy="46" rx="22" ry="5.5" fill="#e9ded0" stroke="#7d6653" strokeWidth="1.8" />
          <path d="M48 26 C56 26 57 36 47 37" fill="none" stroke="#7d6653" strokeWidth="3" strokeLinecap="round" />
          <path d="M14 22 H50 L45 43 C44 45.5 40 46.5 32 46.5 C24 46.5 20 45.5 19 43 Z" fill="#fdfaf5" stroke="#7d6653" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="32" cy="22" rx="18" ry="4.6" fill="#c3956f" stroke="#7d6653" strokeWidth="1.6" />
          <path d="M32 24.4 C29 22.8 27.8 21.6 28.8 20.6 C29.8 19.7 31.2 20.2 32 21.2 C32.8 20.2 34.2 19.7 35.2 20.6 C36.2 21.6 35 22.8 32 24.4 Z" fill="#fff7ec" />
          <path d="M26 14 Q28 10 26 7" fill="none" stroke="#cbb9a8" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M35 13 Q37 9 35 6" fill="none" stroke="#cbb9a8" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'star-clip':
      return (
        <svg viewBox="0 0 70 58" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
            <rect x="26" y="25" width="36" height="8" rx="4" />
            <path d="M24 10 L29 22 L42 23 L32 31 L35 44 L24 37 L13 44 L16 31 L6 23 L19 22 Z" />
          </g>
          <rect x="26" y="25.5" width="35" height="7" rx="3.5" fill="#d8e0ea" stroke="#6f7c8c" strokeWidth="1.8" />
          <path d="M24 10 L29 22 L42 23 L32 31 L35 44 L24 37 L13 44 L16 31 L6 23 L19 22 Z" fill="#f7bdd0" stroke="#9e5970" strokeWidth="2" strokeLinejoin="round" />
          <path d="M18 23 Q21 19 25 20" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'ladybug':
      return (
        <svg viewBox="0 0 56 62" width="100%" height="100%" aria-hidden="true">
          <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round">
            <circle cx="28" cy="18" r="10" />
            <ellipse cx="28" cy="36" rx="18" ry="19" />
          </g>
          <g stroke="#2c2623" strokeWidth="2" strokeLinecap="round">
            <line x1="12" y1="28" x2="6" y2="25" />
            <line x1="10" y1="37" x2="4" y2="38" />
            <line x1="13" y1="46" x2="7" y2="50" />
            <line x1="44" y1="28" x2="50" y2="25" />
            <line x1="46" y1="37" x2="52" y2="38" />
            <line x1="43" y1="46" x2="49" y2="50" />
          </g>
          <circle cx="28" cy="19" r="9.5" fill="#2f2a27" />
          <circle cx="24.5" cy="17" r="1.8" fill="#ffffff" />
          <circle cx="31.5" cy="17" r="1.8" fill="#ffffff" />
          <ellipse cx="28" cy="36.5" rx="17" ry="18" fill="#d94848" stroke="#6e2121" strokeWidth="1.9" />
          <line x1="28" y1="19" x2="28" y2="54.5" stroke="#2f2a27" strokeWidth="2" />
          <circle cx="20" cy="30" r="3" fill="#2f2a27" />
          <circle cx="36" cy="30" r="3" fill="#2f2a27" />
          <circle cx="19" cy="42" r="2.7" fill="#2f2a27" />
          <circle cx="37" cy="42" r="2.7" fill="#2f2a27" />
        </svg>
      );

    case 'tape-heart':
      return (
        <svg viewBox="0 0 84 32" width="100%" height="100%" aria-hidden="true">
          <path
            d="M6 5 L78 5 L75 16 L78 27 L6 27 L9 16 Z"
            fill="#f7dfe2"
            fillOpacity="0.92"
            stroke="#c99ca2"
            strokeWidth="1.3"
            strokeDasharray="3 2"
          />
          <g fill="#d17582">
            <path d="M22 20 C17.5 17 16.5 14.5 16.5 12.8 C16.5 11.1 17.8 10 19.3 10 C20.4 10 21.4 10.6 22 11.5 C22.6 10.6 23.6 10 24.7 10 C26.2 10 27.5 11.1 27.5 12.8 C27.5 14.5 26.5 17 22 20 Z" />
            <path d="M42 20 C37.5 17 36.5 14.5 36.5 12.8 C36.5 11.1 37.8 10 39.3 10 C40.4 10 41.4 10.6 42 11.5 C42.6 10.6 43.6 10 44.7 10 C46.2 10 47.5 11.1 47.5 12.8 C47.5 14.5 46.5 17 42 20 Z" />
            <path d="M62 20 C57.5 17 56.5 14.5 56.5 12.8 C56.5 11.1 57.8 10 59.3 10 C60.4 10 61.4 10.6 62 11.5 C62.6 10.6 63.6 10 64.7 10 C66.2 10 67.5 11.1 67.5 12.8 C67.5 14.5 66.5 17 62 20 Z" />
          </g>
        </svg>
      );
  }
}

/* Dreamy meadow sky placeholder graphic inspired by the user's example card */
export function MeadowSkyPlaceholder({ uid }: { uid: string }) {
  const skyId = `sky-${uid}`;
  return (
    <svg
      viewBox="0 0 200 150"
      preserveAspectRatio="xMidYMid slice"
      width="100%"
      height="100%"
      aria-hidden="true"
      className="cw-meadow-svg"
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bfe4fb" />
          <stop offset="55%" stopColor="#dcf1fc" />
          <stop offset="100%" stopColor="#eef8fe" />
        </linearGradient>
      </defs>
      <rect width="200" height="150" fill={`url(#${skyId})`} />
      {/* Fluffy clouds */}
      <g fill="#ffffff" opacity="0.96">
        <path d="M138 30 H176 C183 30 187 26 187 20 C187 15 182 11 177 11 C174 4 166 1 159 3 C152 1 146 6 144 12 C137 12 132 16 132 22 C132 27 134 30 138 30 Z" />
        <path d="M24 62 H74 C82 62 87 57 87 50 C87 43 81 38 74 39 C70 30 59 26 50 30 C41 27 32 33 30 41 C22 41 16 46 16 52 C16 58 19 62 24 62 Z" />
        <path d="M126 88 H168 C174 88 179 84 179 79 C179 74 175 70 169 70 C166 64 159 61 152 63 C146 60 139 64 137 70 C130 70 124 74 124 80 C124 85 125 88 126 88 Z" opacity="0.88" />
      </g>
      {/* Rolling soft hills */}
      <path d="M0 116 C36 96 76 118 118 106 C154 96 178 106 200 98 L200 150 L0 150 Z" fill="#bcd974" />
      <path d="M0 126 C44 114 96 134 146 118 C174 109 190 112 200 114 L200 150 L0 150 Z" fill="#779a12" />
    </svg>
  );
}
