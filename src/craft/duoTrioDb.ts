import type { DuoTrioProject } from './duoTrioTypes';

const DB_NAME = 'atelier-craft-workshop-db';
const DB_VERSION = 1;
const STORE_NAME = 'projects';
const FRAME_KEY = 'duo-trio-photo-frame';

function openCraftDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadDuoTrioProject(): Promise<DuoTrioProject | null> {
  try {
    const db = await openCraftDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(FRAME_KEY);
      req.onsuccess = () => resolve((req.result?.data as DuoTrioProject) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function saveDuoTrioProject(project: DuoTrioProject): Promise<void> {
  try {
    const db = await openCraftDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({
        id: FRAME_KEY,
        data: project,
        updatedAt: Date.now(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore storage quota errors gracefully
  }
}
