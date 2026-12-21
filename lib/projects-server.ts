import 'server-only';

import { normalizePhotos, type ProjectPhoto } from './project-model';

// Server-side, read-only access to PUBLISHED portfolio projects (ROADMAP B2.1, B5.2).
//
// Uses the Firestore REST API with the public web API key, so no admin
// credentials are needed. Every query filters on published == true: the
// Firestore rules only let the public read published projects, so drafts never
// leave the database. Results are cached for 5 minutes and refreshed instantly
// when the admin saves (refreshPublicProjects in app/admin/actions.ts).

export interface PublicProject {
  id: string;
  slug: string;
  title: string;
  description: string;
  location: string;
  category: string;
  /** Photo URLs, kept for components that only need the URLs. */
  images: string[];
  photos: ProjectPhoto[];
  featured: boolean;
  featuredRank: number | null;
  completedDate: string | null; // ISO string, serializable for client components
}

const REVALIDATE_SECONDS = 300;
// A slow or unreachable Firestore must never hang a build or a page render.
const TIMEOUT_MS = 8000;

type FirestoreValue =
  | { stringValue: string }
  | { booleanValue: boolean }
  | { timestampValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { nullValue: null }
  | { arrayValue: { values?: FirestoreValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreValue> } };

interface FirestoreDocument {
  name: string;
  fields?: Record<string, FirestoreValue>;
}

function firestoreUrl(path: string) {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!projectId || !apiKey) throw new Error('Firebase project ID or API key is not configured');
  // FIRESTORE_EMULATOR_HOST (standard Firebase variable) points reads at a local
  // emulator for tests; production always uses Google's endpoint.
  const emulator = process.env.FIRESTORE_EMULATOR_HOST;
  const base = emulator ? `http://${emulator}` : 'https://firestore.googleapis.com';
  return `${base}/v1/projects/${projectId}/databases/(default)/documents${path}?key=${apiKey}`;
}

/** Converts a Firestore REST value into plain JSON. */
function plain(value?: FirestoreValue): unknown {
  if (!value) return undefined;
  if ('stringValue' in value) return value.stringValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return value.doubleValue;
  if ('nullValue' in value) return null;
  if ('arrayValue' in value) return (value.arrayValue.values ?? []).map(plain);
  if ('mapValue' in value)
    return Object.fromEntries(Object.entries(value.mapValue.fields ?? {}).map(([k, v]) => [k, plain(v)]));
  return undefined;
}

function toProject(doc: FirestoreDocument): PublicProject {
  const f = Object.fromEntries(Object.entries(doc.fields ?? {}).map(([k, v]) => [k, plain(v)])) as Record<string, unknown>;
  const id = doc.name.split('/').pop() ?? '';
  const title = typeof f.title === 'string' ? f.title : '';
  const photos = normalizePhotos(
    Array.isArray(f.photos) ? (f.photos as Partial<ProjectPhoto>[]) : undefined,
    Array.isArray(f.images) ? (f.images as string[]) : undefined,
    title
  );
  return {
    id,
    slug: typeof f.slug === 'string' && f.slug ? f.slug : id,
    title,
    description: typeof f.description === 'string' ? f.description : '',
    location: typeof f.location === 'string' ? f.location : '',
    category: typeof f.category === 'string' ? f.category : '',
    images: photos.map((p) => p.url),
    photos,
    featured: f.featured === true,
    featuredRank: typeof f.featuredRank === 'number' ? f.featuredRank : null,
    completedDate: typeof f.completedDate === 'string' ? f.completedDate : null,
  };
}

const newestFirst = (a: PublicProject, b: PublicProject) => (b.completedDate ?? '').localeCompare(a.completedDate ?? '');

type FieldFilter = { field: string; value: FirestoreValue };

/** Published projects matching all the given equality filters (no orderBy, so no composite indexes). */
async function runQuery(filters: FieldFilter[], tags: string[]): Promise<PublicProject[]> {
  const all = [{ field: 'published', value: { booleanValue: true } }, ...filters].map((f) => ({
    fieldFilter: { field: { fieldPath: f.field }, op: 'EQUAL', value: f.value },
  }));
  const res = await fetch(firestoreUrl(':runQuery'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'projects' }],
        where: all.length === 1 ? all[0] : { compositeFilter: { op: 'AND', filters: all } },
      },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE_SECONDS, tags },
  });
  if (!res.ok) throw new Error(`Firestore query failed: ${res.status}`);
  const rows = (await res.json()) as { document?: FirestoreDocument }[];
  return rows.filter((row) => row.document).map((row) => toProject(row.document!));
}

async function safely<T>(label: string, fallback: T, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    console.error(`${label}:`, error);
    return fallback;
  }
}

/** Featured projects in the admin's chosen order, then newest first. */
export function getFeaturedProjects(limit = 6): Promise<PublicProject[]> {
  return safely('getFeaturedProjects', [], async () => {
    const projects = await runQuery([{ field: 'featured', value: { booleanValue: true } }], ['projects']);
    return projects
      .sort((a, b) => (a.featuredRank ?? 999) - (b.featuredRank ?? 999) || newestFirst(a, b))
      .slice(0, limit);
  });
}

/** Projects in one category (a service's short name), newest first. */
export function getProjectsByCategory(category: string, limit = 3): Promise<PublicProject[]> {
  return safely('getProjectsByCategory', [], async () =>
    (await runQuery([{ field: 'category', value: { stringValue: category } }], ['projects']))
      .sort(newestFirst)
      .slice(0, limit)
  );
}

/** Every published project, newest first. */
export function getAllProjects(): Promise<PublicProject[]> {
  return safely('getAllProjects', [], async () => (await runQuery([], ['projects'])).sort(newestFirst));
}

/** A published project by its URL slug. */
export function getProjectBySlug(slug: string): Promise<PublicProject | null> {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return Promise.resolve(null);
  return safely('getProjectBySlug', null, async () => {
    const [project] = await runQuery([{ field: 'slug', value: { stringValue: slug } }], ['projects', `project:${slug}`]);
    return project ?? null;
  });
}

/**
 * A published project by its Firestore ID: old /projects/{id} links redirect to
 * the slug URL (ROADMAP B5.6). Drafts and missing projects return null (the
 * rules refuse to return drafts to the public).
 */
export function getProjectById(id: string): Promise<PublicProject | null> {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) return Promise.resolve(null);
  return safely('getProjectById', null, async () => {
    const res = await fetch(firestoreUrl(`/projects/${id}`), {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: REVALIDATE_SECONDS, tags: ['projects', `project-id:${id}`] },
    });
    if (res.status === 404 || res.status === 403) return null;
    if (!res.ok) throw new Error(`Firestore get failed: ${res.status}`);
    const doc = (await res.json()) as FirestoreDocument;
    return doc.fields?.published && 'booleanValue' in doc.fields.published && doc.fields.published.booleanValue
      ? toProject(doc)
      : null;
  });
}

/** Up to `limit` other published projects in the same category. */
export async function getRelatedProjects(project: PublicProject, limit = 3): Promise<PublicProject[]> {
  const sameCategory = await getProjectsByCategory(project.category, limit + 1);
  return sameCategory.filter((other) => other.id !== project.id).slice(0, limit);
}
