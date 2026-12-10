// Offline-first storage on the device (IndexedDB). Every change saves immediately.
// Syncing to Supabase / Cloudflare R2 is added later in Phase 1.
import { openDB, type DBSchema } from 'idb';
import type { Area, Building, Finding, ID, Media, Project } from './types';

interface ToDoozDB extends DBSchema {
  projects: { key: ID; value: Project };
  buildings: { key: ID; value: Building; indexes: { byProject: ID } };
  areas: { key: ID; value: Area; indexes: { byBuilding: ID } };
  findings: { key: ID; value: Finding; indexes: { byArea: ID; byBuilding: ID } };
  media: { key: ID; value: Media; indexes: { byFinding: ID; byBuilding: ID } };
}

const dbPromise = openDB<ToDoozDB>('todooz', 1, {
  upgrade(db) {
    db.createObjectStore('projects', { keyPath: 'id' });
    db.createObjectStore('buildings', { keyPath: 'id' }).createIndex('byProject', 'projectId');
    db.createObjectStore('areas', { keyPath: 'id' }).createIndex('byBuilding', 'buildingId');
    const f = db.createObjectStore('findings', { keyPath: 'id' });
    f.createIndex('byArea', 'areaId');
    f.createIndex('byBuilding', 'buildingId');
    const m = db.createObjectStore('media', { keyPath: 'id' });
    m.createIndex('byFinding', 'findingId');
    m.createIndex('byBuilding', 'buildingId');
  },
});

export const newId = () => crypto.randomUUID();

export const db = {
  async projects() {
    return (await (await dbPromise).getAll('projects')).sort((a, b) => b.updatedAt - a.updatedAt);
  },
  async project(id: ID) {
    return (await dbPromise).get('projects', id);
  },
  async saveProject(p: Project) {
    await (await dbPromise).put('projects', { ...p, updatedAt: Date.now() });
  },

  async buildings(projectId: ID) {
    return (await dbPromise).getAllFromIndex('buildings', 'byProject', projectId);
  },
  async building(id: ID) {
    return (await dbPromise).get('buildings', id);
  },
  async saveBuilding(b: Building) {
    await (await dbPromise).put('buildings', { ...b, updatedAt: Date.now() });
  },

  async areas(buildingId: ID) {
    return (await dbPromise).getAllFromIndex('areas', 'byBuilding', buildingId);
  },
  async saveArea(a: Area) {
    await (await dbPromise).put('areas', a);
  },

  async findingsForBuilding(buildingId: ID) {
    return (await dbPromise).getAllFromIndex('findings', 'byBuilding', buildingId);
  },
  async finding(id: ID) {
    return (await dbPromise).get('findings', id);
  },
  async saveFinding(f: Finding) {
    await (await dbPromise).put('findings', { ...f, updatedAt: Date.now() });
  },
  async deleteFinding(id: ID) {
    const d = await dbPromise;
    const tx = d.transaction(['findings', 'media'], 'readwrite');
    await tx.objectStore('findings').delete(id);
    for (const m of await tx.objectStore('media').index('byFinding').getAll(id)) {
      await tx.objectStore('media').put({ ...m, findingId: null, verified: false });
    }
    await tx.done;
  },

  async mediaForBuilding(buildingId: ID) {
    return (await dbPromise).getAllFromIndex('media', 'byBuilding', buildingId);
  },
  async mediaForFinding(findingId: ID) {
    return (await dbPromise).getAllFromIndex('media', 'byFinding', findingId);
  },
  async saveMedia(m: Media) {
    await (await dbPromise).put('media', m);
  },
  async deleteMedia(id: ID) {
    await (await dbPromise).delete('media', id);
  },
};

/** Shrink a photo on the device before storing/uploading (fast uploads on job-site connections). */
export async function compressImage(file: Blob, maxSide = 2000, quality = 0.82): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise((res) => canvas.toBlob((b) => res(b ?? file), 'image/jpeg', quality));
  } catch {
    return file;
  }
}
