export type StripMergeMode = 'duo' | 'trio';

export type StripPaperId = 'a4-landscape' | 'letter-landscape' | 'a3-landscape';

export interface StripSourcePhoto {
  src: string;
  zoom: number; // 1.0 - 2.4
  posX: number; // 0 - 100
  posY: number; // 0 - 100
}

export interface StripMergeProject {
  version: number;
  mode: StripMergeMode;
  stripWidthMm: number; // default 10mm = 1.0 cm
  stripsPerPhoto: number; // default 9 for trio (27cm total), 12 for duo (24cm total)
  photoHeightMm: number; // default 140mm = 14 cm
  paper: StripPaperId;
  sheetBorderMm: number; // cream/white outer margin around merged strip block
  sheetBgColor: string; // e.g. #ece4d6 warm cream like reference, or #ffffff
  showFoldTicks: boolean; // tiny cut/fold tick marks in margin outside photo
  showStripLabels: boolean; // tiny A1, B1, C1... labels in top margin
  showOuterGuide: boolean; // subtle outer cut border around merged artwork
  photos: [StripSourcePhoto | null, StripSourcePhoto | null, StripSourcePhoto | null];
  updatedAt: number;
}

export const STRIP_PAPERS: Record<
  StripPaperId,
  {
    id: StripPaperId;
    label: string;
    shortLabel: string;
    widthMm: number;
    heightMm: number;
    pageSizeCss: string;
  }
> = {
  'a4-landscape': {
    id: 'a4-landscape',
    label: 'A4 Landscape (29.7 × 21 cm)',
    shortLabel: 'A4 Wide',
    widthMm: 297,
    heightMm: 210,
    pageSizeCss: 'A4 landscape',
  },
  'letter-landscape': {
    id: 'letter-landscape',
    label: 'US Letter Landscape (27.9 × 21.6 cm)',
    shortLabel: 'Letter Wide',
    widthMm: 279.4,
    heightMm: 215.9,
    pageSizeCss: 'letter landscape',
  },
  'a3-landscape': {
    id: 'a3-landscape',
    label: 'A3 Landscape (42.0 × 29.7 cm)',
    shortLabel: 'A3 Wide',
    widthMm: 420,
    heightMm: 297,
    pageSizeCss: 'A3 landscape',
  },
};

export const STRIP_PAPER_LIST = Object.values(STRIP_PAPERS);

// Distinct placeholder tint colors matching the reference video (orange / teal / blue)
export const SLOT_META = [
  { key: 'A', label: 'Photo A', short: 'Left View', accent: '#df7141', soft: '#fce9df' },
  { key: 'B', label: 'Photo B', short: 'Center View', accent: '#79c9c5', soft: '#e4f6f5' },
  { key: 'C', label: 'Photo C', short: 'Right View', accent: '#356df2', soft: '#e4ecfe' },
] as const;

export const DEFAULT_STRIP_PROJECT: StripMergeProject = {
  version: 1,
  mode: 'trio',
  stripWidthMm: 10, // exact 1 cm strips!
  stripsPerPhoto: 9, // 9 × 3 × 1 cm = 27 cm wide -> fits cleanly on 1 A4 Landscape page!
  photoHeightMm: 140, // 14 cm tall
  paper: 'a4-landscape',
  sheetBorderMm: 6, // warm cream border matching reference 2nd image
  sheetBgColor: '#eae1d3',
  showFoldTicks: true,
  showStripLabels: true,
  showOuterGuide: true,
  photos: [null, null, null],
  updatedAt: Date.now(),
};

export interface InterleavedStripItem {
  orderIndex: number; // 0 .. total-1
  photoIndex: number; // 0=A, 1=B, 2=C
  stripNumber: number; // 1 .. stripsPerPhoto
  label: string; // e.g. "A1", "B1", "C1"
}

export function buildInterleavedSequence(
  mode: StripMergeMode,
  stripsPerPhoto: number
): InterleavedStripItem[] {
  const photoCount = mode === 'duo' ? 2 : 3;
  const items: InterleavedStripItem[] = [];
  let orderIndex = 0;
  for (let s = 0; s < stripsPerPhoto; s++) {
    for (let p = 0; p < photoCount; p++) {
      items.push({
        orderIndex,
        photoIndex: p,
        stripNumber: s + 1,
        label: `${SLOT_META[p].key}${s + 1}`,
      });
      orderIndex++;
    }
  }
  return items;
}

export function getMergedMetrics(project: StripMergeProject) {
  const photoCount = project.mode === 'duo' ? 2 : 3;
  const totalStrips = photoCount * project.stripsPerPhoto;
  const sourcePhotoWidthMm = project.stripsPerPhoto * project.stripWidthMm;
  const artworkWidthMm = totalStrips * project.stripWidthMm;
  const artworkHeightMm = project.photoHeightMm;
  const frameWidthMm = artworkWidthMm + project.sheetBorderMm * 2;
  const frameHeightMm = artworkHeightMm + project.sheetBorderMm * 2;
  const paper = STRIP_PAPERS[project.paper];
  const fitsPaper =
    frameWidthMm <= paper.widthMm - 4 && frameHeightMm <= paper.heightMm - 4;
  return {
    photoCount,
    totalStrips,
    sourcePhotoWidthMm,
    artworkWidthMm,
    artworkHeightMm,
    frameWidthMm,
    frameHeightMm,
    paper,
    fitsPaper,
  };
}

/* IndexedDB persistence inside the existing Craft Workshop database */
const DB_NAME = 'atelier-craft-workshop-db';
const DB_VERSION = 1;
const STORE_NAME = 'projects';
const KEY = 'strip-merge-illusion';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadStripMergeProject(): Promise<StripMergeProject | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const r = tx.objectStore(STORE_NAME).get(KEY);
      r.onsuccess = () => resolve((r.result?.data as StripMergeProject) ?? null);
      r.onerror = () => reject(r.error);
    });
  } catch {
    return null;
  }
}

export async function saveStripMergeProject(project: StripMergeProject): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({ id: KEY, data: project, updatedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Gracefully ignore quota errors
  }
}
