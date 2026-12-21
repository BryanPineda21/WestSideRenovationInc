// lib/projects.ts: Firestore and Storage access for portfolio projects (Firebase client SDK).
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  orderBy,
  query,
  where,
  limit,
  Timestamp,
  type DocumentData,
  type UpdateData,
} from 'firebase/firestore';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  listAll,
} from 'firebase/storage';
import { db, storage } from './firebase';
import { v4 as uuidv4 } from 'uuid';
import imageCompression from 'browser-image-compression';

export interface Project {
  id?: string;
  title: string;
  description: string;
  location: string;
  category: string;
  images: string[];
  featured: boolean;
  completedDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Helper function to handle errors safely
function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'An unknown error occurred';
}

export class ProjectService {
  private collection = 'projects';

  async getAllProjects(): Promise<Project[]> {
    try {
      const q = query(
        collection(db, this.collection),
        orderBy('completedDate', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          completedDate: data.completedDate.toDate(),
          createdAt: data.createdAt.toDate(),
          updatedAt: data.updatedAt.toDate(),
        } as Project;
      });
    } catch (error) {
      console.error('Error fetching projects:', error);
      throw new Error(`Failed to load projects: ${getErrorMessage(error)}`);
    }
  }

  async getFeaturedProjects(): Promise<Project[]> {
    try {
      const q = query(
        collection(db, this.collection),
        where('featured', '==', true),
        orderBy('completedDate', 'desc'),
        limit(6)
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          completedDate: data.completedDate.toDate(),
          createdAt: data.createdAt.toDate(),
          updatedAt: data.updatedAt.toDate(),
        } as Project;
      });
    } catch (error) {
      console.error('Error fetching featured projects:', error);
      throw new Error(`Failed to load featured projects: ${getErrorMessage(error)}`);
    }
  }

  async getProjectById(id: string): Promise<Project | null> {
    try {
      const docRef = doc(db, this.collection, id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          completedDate: data.completedDate.toDate(),
          createdAt: data.createdAt.toDate(),
          updatedAt: data.updatedAt.toDate(),
        } as Project;
      }
      return null;
    } catch (error) {
      console.error('Error fetching project:', error);
      throw new Error(`Failed to load project: ${getErrorMessage(error)}`);
    }
  }

  /**
   * Shrinks a photo in the browser (max 2400 px, ~1.5 MB JPEG) and uploads it
   * to Storage, reporting progress from 0 to 100 (ROADMAP B4.1, F10.3).
   */
  async uploadImage(file: File, projectId?: string, onProgress?: (percent: number) => void): Promise<string> {
    try {
      if (!file.type.startsWith('image/')) {
        throw new Error('Please upload only image files.');
      }
      if (file.size > 40 * 1024 * 1024) {
        throw new Error('Image is larger than 40 MB.');
      }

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
      } catch (compressionError) {
        // Unusual formats (e.g. some HEIC files) may not compress; upload the original.
        console.warn('Compression skipped:', getErrorMessage(compressionError));
      }

      const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 60) || 'photo';
      const extension = upload.type === 'image/jpeg' ? 'jpg' : file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const folderPath = projectId ? `projects/${projectId}` : 'projects/temp';
      const storageRef = ref(storage, `${folderPath}/${uuidv4()}-${baseName}.${extension}`);

      const task = uploadBytesResumable(storageRef, upload, { contentType: upload.type || file.type });
      await new Promise<void>((resolve, reject) => {
        task.on(
          'state_changed',
          (snap) => onProgress?.(30 + Math.round((snap.bytesTransferred / snap.totalBytes) * 70)),
          reject,
          () => resolve()
        );
      });
      onProgress?.(100);
      return await getDownloadURL(task.snapshot.ref);
    } catch (error) {
      console.error('Error uploading image:', error);
      throw new Error(`Failed to upload ${file.name}: ${getErrorMessage(error)}`);
    }
  }

  async deleteImage(imageUrl: string): Promise<void> {
    try {
      const imageRef = ref(storage, imageUrl);
      await deleteObject(imageRef);
    } catch (error) {
      console.error('Error deleting image:', error);
      throw new Error(`Failed to delete image: ${getErrorMessage(error)}`);
    }
  }

  // Simplified version without the problematic moveImages function
  async createProject(projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const now = Timestamp.now();
      const docData = {
        ...projectData,
        completedDate: Timestamp.fromDate(projectData.completedDate),
        createdAt: now,
        updatedAt: now,
      };

      console.log('Creating project with data:', docData);
      
      const docRef = await addDoc(collection(db, this.collection), docData);
      console.log('Project created with ID:', docRef.id);
      
      return docRef.id;
    } catch (error) {
      console.error('Error creating project:', error);
      throw new Error(`Failed to create project: ${getErrorMessage(error)}`);
    }
  }

  async updateProject(id: string, projectData: Partial<Project>): Promise<void> {
    try {
      const docRef = doc(db, this.collection, id);
      const updateData: UpdateData<DocumentData> = {
        ...projectData,
        updatedAt: Timestamp.now(),
      };
      
      if (projectData.completedDate) {
        updateData.completedDate = Timestamp.fromDate(projectData.completedDate);
      }
      
      await updateDoc(docRef, updateData);
    } catch (error) {
      console.error('Error updating project:', error);
      throw new Error(`Failed to update project: ${getErrorMessage(error)}`);
    }
  }

  async deleteProject(id: string): Promise<void> {
    try {
      // First get the project to delete associated images
      const project = await this.getProjectById(id);
      if (project && project.images) {
        // Delete all associated images
        for (const imageUrl of project.images) {
          try {
            await this.deleteImage(imageUrl);
          } catch (imageError) {
            console.warn('Error deleting image:', getErrorMessage(imageError));
          }
        }
      }
      
      // Delete the project document
      const docRef = doc(db, this.collection, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting project:', error);
      throw new Error(`Failed to delete project: ${getErrorMessage(error)}`);
    }
  }

  // Simplified cleanup function without metadata check for now
  async cleanupTempImages(): Promise<void> {
    try {
      const tempRef = ref(storage, 'projects/temp');
      const tempFiles = await listAll(tempRef);
      
      console.log(`Found ${tempFiles.items.length} temp files`);
      
      // For now, just log the files - we can implement cleanup logic later
      for (const fileRef of tempFiles.items) {
        try {
          console.log('Temp file found:', fileRef.name);
          // Uncomment the line below if you want to delete all temp files
          // await deleteObject(fileRef);
        } catch (error) {
          console.warn('Could not process temp file:', fileRef.name, getErrorMessage(error));
        }
      }
    } catch (error) {
      console.warn('Error during temp cleanup:', getErrorMessage(error));
    }
  }

  // Helper method to get projects by category
  async getProjectsByCategory(category: string): Promise<Project[]> {
    try {
      const q = query(
        collection(db, this.collection),
        where('category', '==', category),
        orderBy('completedDate', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          completedDate: data.completedDate.toDate(),
          createdAt: data.createdAt.toDate(),
          updatedAt: data.updatedAt.toDate(),
        } as Project;
      });
    } catch (error) {
      console.error('Error fetching projects by category:', error);
      throw new Error(`Failed to load projects by category: ${getErrorMessage(error)}`);
    }
  }

  // Helper method to search projects
  async searchProjects(searchTerm: string): Promise<Project[]> {
    try {
      // Note: Firestore doesn't have full-text search built-in
      // This is a simple implementation - for production, consider using Algolia or similar
      const allProjects = await this.getAllProjects();
      
      const searchLower = searchTerm.toLowerCase();
      return allProjects.filter(project => 
        project.title.toLowerCase().includes(searchLower) ||
        project.description.toLowerCase().includes(searchLower) ||
        project.location.toLowerCase().includes(searchLower) ||
        project.category.toLowerCase().includes(searchLower)
      );
    } catch (error) {
      console.error('Error searching projects:', error);
      throw new Error(`Failed to search projects: ${getErrorMessage(error)}`);
    }
  }
}

export const projectService = new ProjectService();
