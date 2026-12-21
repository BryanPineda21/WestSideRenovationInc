// lib/projects.ts: admin-side Firestore and Storage access for portfolio
// projects (Firebase client SDK; writes are allowed for the admin only).
// Public pages read through lib/projects-server.ts instead.

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type DocumentSnapshot,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import imageCompression from 'browser-image-compression';
import { v4 as uuidv4 } from 'uuid';
import { db, storage } from './firebase';
import { needsUpgrade, normalizePhotos, slugify, type ProjectPhoto } from './project-model';

export interface Project {
  id: string;
  title: string;
  description: string;
  location: string;
  category: string;
  featured: boolean;
  /** Position among featured projects on the homepage (lower first). */
  featuredRank: number | null;
  /** False = draft, hidden from the public site (and the public Firestore API). */
  published: boolean;
  slug: string;
  photos: ProjectPhoto[];
  completedDate: Date;
  createdAt: Date;
  updatedAt: Date;
  /** Stored in the pre-B5 format; the dashboard offers an upgrade. */
  legacy: boolean;
}

export type ProjectInput = Pick<
  Project,
  'title' | 'description' | 'location' | 'category' | 'featured' | 'published' | 'slug' | 'photos' | 'completedDate'
>;

const COLLECTION = 'projects';

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));
const toDate = (value: unknown) =>
  value instanceof Timestamp ? value.toDate() : value instanceof Date ? value : new Date(0);

function toProject(snapshot: DocumentSnapshot<DocumentData>): Project {
  const data = snapshot.data() ?? {};
  const title = typeof data.title === 'string' ? data.title : '';
  return {
    id: snapshot.id,
    title,
    description: data.description ?? '',
    location: data.location ?? '',
    category: data.category ?? '',
    featured: data.featured === true,
    featuredRank: typeof data.featuredRank === 'number' ? data.featuredRank : null,
    published: data.published !== false,
    slug: typeof data.slug === 'string' && data.slug ? data.slug : slugify(title, data.location ?? ''),
    photos: normalizePhotos(data.photos, data.images, title),
    completedDate: toDate(data.completedDate),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
    legacy: needsUpgrade(data),
  };
}

/** Firestore fields for a project (photos plus the legacy `images` list, kept for compatibility). */
function toFirestore(input: ProjectInput) {
  const photos = input.photos.map((p) => ({
    url: p.url,
    path: p.path,
    alt: p.alt.trim(),
    width: p.width,
    height: p.height,
    stage: p.stage,
    ...(p.blur ? { blur: p.blur } : {}),
  }));
  return {
    title: input.title.trim(),
    description: input.description.trim(),
    location: input.location.trim(),
    category: input.category,
    featured: input.featured,
    published: input.published,
    slug: input.slug,
    photos,
    images: photos.map((p) => p.url),
    completedDate: Timestamp.fromDate(input.completedDate),
  };
}

/** Reads a photo's size and makes a tiny blurred preview for it (ROADMAP B4.5). */
async function describeImage(blob: Blob) {
  try {
    const bitmap = await createImageBitmap(blob);
    const width = 24;
    const height = Math.max(1, Math.round((bitmap.height / bitmap.width) * width));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, width, height);
    const result = { width: bitmap.width, height: bitmap.height, blur: canvas.toDataURL('image/jpeg', 0.5) };
    bitmap.close();
    return result;
  } catch {
    return { width: 0, height: 0, blur: undefined };
  }
}

export const projectService = {
  /** A new document ID, so photos for a new project go straight into its own folder. */
  newProjectId() {
    return doc(collection(db, COLLECTION)).id;
  },

  async getAllProjects(): Promise<Project[]> {
    try {
      const snapshot = await getDocs(query(collection(db, COLLECTION), orderBy('completedDate', 'desc')));
      return snapshot.docs.map(toProject);
    } catch (error) {
      throw new Error(`Failed to load projects: ${message(error)}`);
    }
  },

  async getProjectById(id: string): Promise<Project | null> {
    try {
      const snapshot = await getDoc(doc(db, COLLECTION, id));
      return snapshot.exists() ? toProject(snapshot) : null;
    } catch (error) {
      throw new Error(`Failed to load project: ${message(error)}`);
    }
  },

  /** True when another project already uses this URL slug. */
  async isSlugTaken(slug: string, exceptId?: string) {
    const snapshot = await getDocs(query(collection(db, COLLECTION), where('slug', '==', slug), limit(2)));
    return snapshot.docs.some((d) => d.id !== exceptId);
  },

  /** First free slug: base, base-2, base-3 … */
  async uniqueSlug(base: string, exceptId?: string) {
    const root = base || 'project';
    for (let n = 1; n < 50; n++) {
      const candidate = n === 1 ? root : `${root}-${n}`;
      if (!(await this.isSlugTaken(candidate, exceptId))) return candidate;
    }
    return `${root}-${Date.now()}`;
  },

  /**
   * Shrinks a photo in the browser (max 2400 px JPEG), uploads it to
   * projects/{projectId}/, and returns its URL, path, size and blur preview.
   * Progress is reported from 0 to 100 (ROADMAP B4.1, B4.4).
   */
  async uploadImage(
    file: File,
    projectId: string,
    onProgress?: (percent: number) => void
  ): Promise<Omit<ProjectPhoto, 'alt' | 'stage'>> {
    if (!file.type.startsWith('image/')) throw new Error(`${file.name} isn’t an image.`);
    if (file.size > 40 * 1024 * 1024) throw new Error(`${file.name} is larger than 40 MB.`);

    onProgress?.(2);
    let upload: Blob = file;
    try {
      upload = await imageCompression(file, {
        maxWidthOrHeight: 2400,
        maxSizeMB: 1.5,
        fileType: 'image/jpeg',
        initialQuality: 0.82,
        // The worker option loads the library from a third-party CDN, which the
        // Content-Security-Policy blocks; compress on the page instead.
        useWebWorker: false,
        onProgress: (p) => onProgress?.(Math.round(p * 0.3)),
      });
    } catch (error) {
      // Unusual formats (e.g. some HEIC files) may not compress; upload the original.
      console.warn('Compression skipped:', message(error));
    }
    const info = await describeImage(upload);

    const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 60) || 'photo';
    const extension = upload.type === 'image/jpeg' ? 'jpg' : file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `projects/${projectId}/${uuidv4()}-${baseName}.${extension}`;

    try {
      const task = uploadBytesResumable(ref(storage, path), upload, { contentType: upload.type || file.type });
      await new Promise<void>((resolve, reject) => {
        task.on(
          'state_changed',
          (snap) => onProgress?.(30 + Math.round((snap.bytesTransferred / snap.totalBytes) * 70)),
          reject,
          () => resolve()
        );
      });
      onProgress?.(100);
      return { url: await getDownloadURL(task.snapshot.ref), path, ...info };
    } catch (error) {
      throw new Error(`Failed to upload ${file.name}: ${message(error)}`);
    }
  },

  /** Deletes a photo by storage path or download URL. Missing files are ignored. */
  async deleteImage(pathOrUrl: string) {
    try {
      await deleteObject(ref(storage, pathOrUrl));
    } catch (error) {
      if (!/object-not-found/.test(message(error))) throw new Error(`Failed to delete photo: ${message(error)}`);
    }
  },

  async createProject(id: string, input: ProjectInput) {
    const now = Timestamp.now();
    await setDoc(doc(db, COLLECTION, id), { ...toFirestore(input), featuredRank: null, createdAt: now, updatedAt: now });
  },

  async updateProject(id: string, input: ProjectInput) {
    await updateDoc(doc(db, COLLECTION, id), { ...toFirestore(input), updatedAt: Timestamp.now() });
  },

  async setFeatured(id: string, featured: boolean) {
    await updateDoc(doc(db, COLLECTION, id), {
      featured,
      ...(featured ? {} : { featuredRank: null }),
      updatedAt: Timestamp.now(),
    });
  },

  async setPublished(id: string, published: boolean) {
    await updateDoc(doc(db, COLLECTION, id), { published, updatedAt: Timestamp.now() });
  },

  /** Saves the homepage order of featured projects (ROADMAP B5.3). */
  async setFeaturedOrder(idsInOrder: string[]) {
    const batch = writeBatch(db);
    const now = Timestamp.now();
    idsInOrder.forEach((id, index) => batch.update(doc(db, COLLECTION, id), { featuredRank: index, updatedAt: now }));
    await batch.commit();
  },

  /** Adds the B5 fields (published, slug, photos) to a project saved in the old format. */
  async upgradeProject(project: Project) {
    const slug = await this.uniqueSlug(slugify(project.title, project.location), project.id);
    await updateDoc(doc(db, COLLECTION, project.id), {
      ...toFirestore({ ...project, slug, published: project.published }),
      featuredRank: project.featuredRank,
      updatedAt: Timestamp.now(),
    });
  },

  /** Deletes a project and its photos. */
  async deleteProject(project: Project) {
    for (const photo of project.photos) {
      await this.deleteImage(photo.path || photo.url).catch((error) => console.warn(message(error)));
    }
    await deleteDoc(doc(db, COLLECTION, project.id));
  },
};
