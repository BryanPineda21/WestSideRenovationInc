import type { Metadata } from 'next';
import { AuthProvider } from '@/lib/auth-context';

// Keep every admin screen out of search engines (ROADMAP F9.2).
// Firebase Auth is loaded only here, never on public pages (ROADMAP F9.10).
export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
