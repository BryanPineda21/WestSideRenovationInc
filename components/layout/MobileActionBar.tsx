'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ClipboardList, Phone } from 'lucide-react';
import { siteConfig } from '@/lib/site-config';

/**
 * Sticky bottom bar on small screens with the two actions customers need most
 * (ROADMAP F3.7). Hidden on large screens, on the contact page and in admin.
 */
export function MobileActionBar() {
  const pathname = usePathname() ?? '';
  if (pathname.startsWith('/admin') || pathname === '/contact') return null;

  return (
    <>
      {/* Spacer so the bar never covers the end of the page. */}
      <div aria-hidden className="h-[4.5rem] lg:hidden" />
      <nav
        aria-label="Quick contact"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-300 bg-cream px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-2 gap-2">
          <a
            href={siteConfig.phone.href}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-palace/25 bg-background text-[0.9375rem] font-semibold text-palace"
          >
            <Phone className="size-4" aria-hidden />
            Call us
          </a>
          <Link
            href="/contact"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-azure text-[0.9375rem] font-semibold text-cream"
          >
            <ClipboardList className="size-4" aria-hidden />
            Free Estimate
          </Link>
        </div>
      </nav>
    </>
  );
}
