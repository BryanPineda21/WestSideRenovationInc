'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ExternalLink, Inbox, LayoutGrid, LogOut, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/layout/Logo';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';

const nav = [
  { name: 'Leads', href: '/admin/leads', icon: Inbox },
  { name: 'Projects', href: '/admin/dashboard', icon: LayoutGrid },
  { name: 'Add project', href: '/admin/projects/new', icon: Plus },
];

/** Admin frame (ROADMAP F10.1): its own top bar instead of the public header and footer. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAdmin, logout } = useAuth();
  const signedIn = Boolean(user && isAdmin);

  const signOut = async () => {
    await logout();
    router.push('/admin/login');
  };

  return (
    <div className="flex min-h-screen flex-col bg-ink-50">
      <header className="sticky top-0 z-40 bg-palace text-cream">
        <div className="container-site flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Logo onDark />
            <span className="hidden border-l border-cream/20 pl-4 eyebrow text-cream/60 sm:inline">Admin</span>
          </div>

          {signedIn ? (
            <nav aria-label="Admin" className="flex items-center gap-1">
              {nav.map(({ name, href, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold transition-colors',
                      active ? 'bg-cream/15 text-cream' : 'text-cream/75 hover:bg-cream/10 hover:text-cream'
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                    <span className="hidden md:inline">{name}</span>
                  </Link>
                );
              })}
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold text-cream/75 hover:bg-cream/10 hover:text-cream"
              >
                <ExternalLink className="size-4" aria-hidden />
                <span className="hidden md:inline">View site</span>
              </a>
              <Button variant="outlineOnDark" size="sm" onClick={signOut} className="ml-2">
                <LogOut aria-hidden />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </nav>
          ) : (
            <Link href="/" className="text-sm font-semibold text-cream/75 hover:text-cream">
              ← Back to site
            </Link>
          )}
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>
    </div>
  );
}
