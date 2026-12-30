import type { CalendarProject } from './calendarTypes';

const DB_NAME = 'atelier-craft-workshop-db';
const DB_VERSION = 1;
const STORE_NAME = 'projects';
const ACTIVE_KEY = 'calendar-2027-mini-cards';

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

export async function loadCalendarProject(): Promise<CalendarProject | null> {
  try {
    const db = await openCraftDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(ACTIVE_KEY);
      req.onsuccess = () => resolve((req.result?.data as CalendarProject) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function saveCalendarProject(project: CalendarProject): Promise<void> {
  try {
    const db = await openCraftDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({
        id: ACTIVE_KEY,
        data: project,
        updatedAt: Date.now(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Gracefully ignore storage quota issues in restricted browsing modes
  }
}

export function downloadCalendarJson(project: CalendarProject): void {
  const blob = new Blob([JSON.stringify(project, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mini-calendar-${project.year}-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function readCalendarJsonFile(file: File): Promise<CalendarProject> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as CalendarProject;
        if (!parsed || !Array.isArray(parsed.months) || parsed.months.length !== 12) {
          reject(new Error('This file does not look like a 12-month calendar backup.'));
          return;
        }
        resolve(parsed);
      } catch {
        reject(new Error('Invalid JSON backup file.'));
      }
    };
    reader.readAsText(file);
  });
}
