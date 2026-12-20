import type { Metadata } from 'next';
import { AdminShell } from '@/components/admin/AdminShell';
import { AuthProvider } from '@/lib/auth-context';

// Keep every admin screen out of search engines (ROADMAP F9.2).
// Firebase Auth is loaded only here, never on public pages (ROADMAP F9.10).
// The admin has its own frame instead of the public header and footer (F10.1).
export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminShell>{children}</AdminShell>
    </AuthProvider>
  );
}
