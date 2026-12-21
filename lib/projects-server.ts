import 'server-only';

// Server-side, read-only access to portfolio projects (ROADMAP B2.1).
//
// Uses the Firestore REST API with the public web API key. Projects are
// world-readable under firestore.rules, so no admin credentials are needed.
// Results are cached and refreshed every few minutes (ISR), so pages render
// with real HTML for visitors and search engines instead of a spinner.
//
// Writes (admin) still go through the Firebase client SDK in lib/projects.ts.

export interface PublicProject {
  id: string;
  title: string;
  description: string;
  location: string;
  category: string;
  images: string[];
  featured: boolean;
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
  | { arrayValue: { values?: FirestoreValue[] } }
  | { nullValue: null };

interface FirestoreDocument {
  name: string;
  fields?: Record<string, FirestoreValue>;
}

function firestoreUrl(path: string) {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!projectId || !apiKey) throw new Error('Firebase project ID or API key is not configured');
  return `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents${path}?key=${apiKey}`;
}

const str = (v?: FirestoreValue) => (v && 'stringValue' in v ? v.stringValue : '');
const bool = (v?: FirestoreValue) => (v && 'booleanValue' in v ? v.booleanValue : false);
const time = (v?: FirestoreValue) => (v && 'timestampValue' in v ? v.timestampValue : null);
const strArray = (v?: FirestoreValue) =>
  v && 'arrayValue' in v ? (v.arrayValue.values ?? []).map((item) => str(item)).filter(Boolean) : [];

function toProject(doc: FirestoreDocument): PublicProject {
  const f = doc.fields ?? {};
  return {
    id: doc.name.split('/').pop() ?? '',
    title: str(f.title),
    description: str(f.description),
    location: str(f.location),
    category: str(f.category),
    images: strArray(f.images),
    featured: bool(f.featured),
    completedDate: time(f.completedDate),
  };
}

async function runQuery(structuredQuery: object, tags: string[]): Promise<PublicProject[]> {
  const res = await fetch(firestoreUrl(':runQuery'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ structuredQuery }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE_SECONDS, tags },
  });
  if (!res.ok) throw new Error(`Firestore query failed: ${res.status}`);
  const rows = (await res.json()) as { document?: FirestoreDocument }[];
  return rows.filter((row) => row.document).map((row) => toProject(row.document!));
}

/**
 * Featured projects for the homepage, newest first.
 * Returns an empty list instead of throwing, so the page still renders if Firestore is unreachable.
 */
export async function getFeaturedProjects(limit = 6): Promise<PublicProject[]> {
  try {
    return await runQuery(
      {
        from: [{ collectionId: 'projects' }],
        where: { fieldFilter: { field: { fieldPath: 'featured' }, op: 'EQUAL', value: { booleanValue: true } } },
        orderBy: [{ field: { fieldPath: 'completedDate' }, direction: 'DESCENDING' }],
        limit,
      },
      ['projects']
    );
  } catch (error) {
    console.error('getFeaturedProjects:', error);
    return [];
  }
}

/** Projects in one category (a service's short name), newest first. Empty list on failure. */
export async function getProjectsByCategory(category: string, limit = 3): Promise<PublicProject[]> {
  try {
    return await runQuery(
      {
        from: [{ collectionId: 'projects' }],
        where: { fieldFilter: { field: { fieldPath: 'category' }, op: 'EQUAL', value: { stringValue: category } } },
        orderBy: [{ field: { fieldPath: 'completedDate' }, direction: 'DESCENDING' }],
        limit,
      },
      ['projects']
    );
  } catch (error) {
    console.error('getProjectsByCategory:', error);
    return [];
  }
}

/** Every project, newest first. Empty list on failure. */
export async function getAllProjects(): Promise<PublicProject[]> {
  try {
    return await runQuery(
      {
        from: [{ collectionId: 'projects' }],
        orderBy: [{ field: { fieldPath: 'completedDate' }, direction: 'DESCENDING' }],
      },
      ['projects']
    );
  } catch (error) {
    console.error('getAllProjects:', error);
    return [];
  }
}

/** One project by its Firestore ID, or null if it doesn't exist (or can't be loaded). */
export async function getProjectById(id: string): Promise<PublicProject | null> {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) return null;
  try {
    const res = await fetch(firestoreUrl(`/projects/${id}`), {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: REVALIDATE_SECONDS, tags: ['projects', `project:${id}`] },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Firestore get failed: ${res.status}`);
    return toProject((await res.json()) as FirestoreDocument);
  } catch (error) {
    console.error('getProjectById:', error);
    return null;
  }
}

/** Up to `limit` other projects in the same category (ROADMAP F6.8). */
export async function getRelatedProjects(project: PublicProject, limit = 3): Promise<PublicProject[]> {
  const sameCategory = await getProjectsByCategory(project.category, limit + 1);
  return sameCategory.filter((other) => other.id !== project.id).slice(0, limit);
}
