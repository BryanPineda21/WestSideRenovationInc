'use server';

import { revalidateTag } from 'next/cache';
import { getAdminSession } from '@/lib/server/session';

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
