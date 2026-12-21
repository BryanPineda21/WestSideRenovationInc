import 'server-only';

import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

// Firebase Admin SDK, server only (ROADMAP B1.2). It bypasses security rules,
// so it must never be imported by client components.
//
// Needs a service account (Firebase Console > Project settings > Service accounts
// > Generate new private key). Set FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY
// in .env.local and in Vercel. Until then this returns null and callers fall back.

let app: App | null | undefined;

function getAdminApp(): App | null {
  if (app !== undefined) return app;

  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  // Vercel and .env files store the key with literal "\n"; turn them into newlines.
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    app = null;
    return app;
  }

  app =
    getApps()[0] ??
    initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET || process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
  return app;
}

/** Firestore with admin rights, or null when the service account isn't configured. */
export function getAdminDb(): Firestore | null {
  const adminApp = getAdminApp();
  return adminApp ? getFirestore(adminApp) : null;
}

/** Firebase Auth with admin rights, or null when the service account isn't configured. */
export function getAdminAuth(): Auth | null {
  const adminApp = getAdminApp();
  return adminApp ? getAuth(adminApp) : null;
}

/** True once the service account env vars are set. */
export const adminSdkConfigured = () => getAdminApp() !== null;

/** The project's default Storage bucket with admin rights, or null when not configured. */
export function getAdminBucket() {
  const adminApp = getAdminApp();
  return adminApp ? getStorage(adminApp).bucket() : null;
}
