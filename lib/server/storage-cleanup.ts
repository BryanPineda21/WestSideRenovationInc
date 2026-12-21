import 'server-only';

import { storagePathFromUrl } from '@/lib/project-model';
import { getAdminBucket, getAdminDb } from './firebase-admin';

// Finds photos in Storage that no project uses any more (ROADMAP B4.3):
// leftovers from cancelled uploads, the old projects/temp/ folder, and photos
// of deleted projects whose deletion failed under the old Storage rules.
// Deliberately conservative: only files older than MIN_AGE_HOURS that are
// referenced by NO project document are reported, and nothing is deleted
// unless the admin confirms.

const MIN_AGE_HOURS = 24;
const MAX_DELETE_PER_RUN = 500;

export interface UnusedPhotos {
  count: number;
  bytes: number;
  paths: string[];
}

export async function findUnusedPhotos(): Promise<UnusedPhotos | null> {
  const db = getAdminDb();
  const bucket = getAdminBucket();
  if (!db || !bucket) return null;

  // Every storage path any project points to (new photos list and legacy URLs).
  const snapshot = await db.collection('projects').get();
  const used = new Set<string>();
  for (const doc of snapshot.docs) {
    const data = doc.data();
    for (const photo of Array.isArray(data.photos) ? data.photos : []) {
      if (photo?.path) used.add(photo.path);
      if (photo?.url) used.add(storagePathFromUrl(photo.url));
    }
    for (const url of Array.isArray(data.images) ? data.images : []) used.add(storagePathFromUrl(url));
  }

  const [files] = await bucket.getFiles({ prefix: 'projects/' });
  // Safety: if photos exist but no project references could be read, stop
  // rather than treat everything as unused.
  if (files.length > 0 && used.size === 0 && snapshot.size > 0) {
    throw new Error('Could not read photo references from projects; cleanup aborted.');
  }

  const cutoff = Date.now() - MIN_AGE_HOURS * 60 * 60 * 1000;
  const unused = files.filter((file) => {
    if (file.name.endsWith('/')) return false;
    const created = Date.parse(String(file.metadata.timeCreated ?? ''));
    return !used.has(file.name) && Number.isFinite(created) && created < cutoff;
  });

  return {
    count: unused.length,
    bytes: unused.reduce((sum, file) => sum + Number(file.metadata.size ?? 0), 0),
    paths: unused.map((file) => file.name),
  };
}

/** Deletes the given unused photos after re-checking that each is still unused. */
export async function deleteUnusedPhotos(): Promise<number> {
  const bucket = getAdminBucket();
  const unused = await findUnusedPhotos();
  if (!bucket || !unused) return 0;
  const targets = unused.paths.slice(0, MAX_DELETE_PER_RUN);
  await Promise.all(targets.map((path) => bucket.file(path).delete({ ignoreNotFound: true })));
  return targets.length;
}
