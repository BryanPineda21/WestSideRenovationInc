'use server';

import { revalidateTag } from 'next/cache';
import { getAdminSession } from '@/lib/server/session';
import { deleteUnusedPhotos, findUnusedPhotos } from '@/lib/server/storage-cleanup';

/**
 * Refreshes every public page that shows projects (homepage, service pages,
 * projects gallery and project pages, sitemap) right after the admin changes a
 * project, instead of waiting for the 5-minute cache (ROADMAP B2.2).
 * Only works with a valid admin session.
 */
export async function refreshPublicProjects(): Promise<{ refreshed: boolean }> {
  const session = await getAdminSession();
  if (session.status !== 'valid') return { refreshed: false };
  revalidateTag('projects');
  return { refreshed: true };
}

export type CleanupResult =
  | { status: 'ok'; count: number; bytes: number }
  | { status: 'deleted'; deleted: number }
  | { status: 'unavailable'; reason: string };

/** Reports photos no project uses (older than a day). ROADMAP B4.3. */
export async function checkUnusedPhotos(): Promise<CleanupResult> {
  const session = await getAdminSession();
  if (session.status === 'unconfigured')
    return { status: 'unavailable', reason: 'Needs the Firebase service account (see README).' };
  if (session.status !== 'valid') return { status: 'unavailable', reason: 'Please sign in again.' };
  try {
    const result = await findUnusedPhotos();
    if (!result) return { status: 'unavailable', reason: 'Needs the Firebase service account (see README).' };
    return { status: 'ok', count: result.count, bytes: result.bytes };
  } catch (error) {
    console.error('checkUnusedPhotos:', error);
    return { status: 'unavailable', reason: 'Could not check storage. Try again later.' };
  }
}

/** Deletes photos no project uses (re-checked at deletion time). ROADMAP B4.3. */
export async function removeUnusedPhotos(): Promise<CleanupResult> {
  const session = await getAdminSession();
  if (session.status !== 'valid') return { status: 'unavailable', reason: 'Please sign in again.' };
  try {
    return { status: 'deleted', deleted: await deleteUnusedPhotos() };
  } catch (error) {
    console.error('removeUnusedPhotos:', error);
    return { status: 'unavailable', reason: 'Could not delete photos. Try again later.' };
  }
}
