import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/server/session';

// Every admin page except /admin/login lives in this group. The session cookie
// is verified on the server before anything renders (ROADMAP B3.2); the data
// itself is also protected by the Firestore and Storage rules.
export const dynamic = 'force-dynamic';

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();

  if (session.status === 'invalid') redirect('/admin/login');

  if (session.status === 'unconfigured') {
    // Service account not set up yet: fall back to the browser-side check in
    // <ProtectedRoute>. Set FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY to enforce.
    console.warn('Admin pages are not server-protected: Firebase service account not configured.');
  }

  return children;
}
