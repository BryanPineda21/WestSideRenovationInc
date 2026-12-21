// Shared shape of a portfolio project (ROADMAP B4.4, B5.1).
//
// Stored in Firestore `projects/{id}`. Older projects only have `images`
// (an array of URLs); readers turn those into `photos` with generated alt text,
// and the admin dashboard offers a one-click upgrade that writes the new fields.

export type PhotoStage = 'after' | 'before' | 'progress';

export const photoStageLabels: Record<PhotoStage, string> = {
  after: 'Finished',
  before: 'Before',
  progress: 'In progress',
};

export interface ProjectPhoto {
  url: string;
  /** Storage path, e.g. projects/{id}/abc.jpg (used for cleanup). */
  path: string;
  /** Describes the photo for screen readers and search engines. */
  alt: string;
  width: number;
  height: number;
  stage: PhotoStage;
  /** Tiny blurred preview (data URL) shown while the photo loads. */
  blur?: string;
}

export const LIMITS = { title: 100, location: 100, description: 2000, photos: 20, alt: 200, slug: 120 };

/** "Apartment Renovation" + "Palisades, NJ" → "apartment-renovation-palisades-nj". */
export function slugify(...parts: string[]) {
  return parts
    .join(' ')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, LIMITS.slug)
    .replace(/-+$/g, '');
}

/** Storage path from a Firebase download URL (…/o/projects%2Fid%2Ffile.jpg?alt=media…). */
export function storagePathFromUrl(url: string) {
  const match = url.match(/\/o\/([^?]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

/** Photos for display: the stored list, or one built from the legacy `images` URLs. */
export function normalizePhotos(photos: Partial<ProjectPhoto>[] | undefined, images: string[] | undefined, title: string) {
  if (photos && photos.length > 0) {
    return photos
      .filter((p): p is Partial<ProjectPhoto> & { url: string } => typeof p.url === 'string' && p.url.length > 0)
      .map((p, index, all) => ({
        url: p.url,
        path: p.path || storagePathFromUrl(p.url),
        alt: p.alt?.trim() || `${title}, photo ${index + 1} of ${all.length}`,
        width: p.width || 0,
        height: p.height || 0,
        stage: p.stage === 'before' || p.stage === 'progress' ? p.stage : 'after',
        blur: p.blur,
      })) as ProjectPhoto[];
  }
  return (images ?? []).map((url, index, all) => ({
    url,
    path: storagePathFromUrl(url),
    alt: `${title}, photo ${index + 1} of ${all.length}`,
    width: 0,
    height: 0,
    stage: 'after' as const,
  }));
}

/** First before photo and first finished photo, when a project has both. */
export function beforeAfterPair(photos: ProjectPhoto[]) {
  const before = photos.find((p) => p.stage === 'before');
  const after = photos.find((p) => p.stage === 'after');
  return before && after ? { before, after } : null;
}

/** Older documents lack the fields added in ROADMAP B5; the dashboard offers to add them. */
export const needsUpgrade = (data: { published?: unknown; slug?: unknown; photos?: unknown }) =>
  typeof data.published !== 'boolean' || typeof data.slug !== 'string' || !Array.isArray(data.photos);
