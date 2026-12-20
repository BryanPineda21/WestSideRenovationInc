'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Phone, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/lib/site-config';

/** Shown when a page crashes; the header and footer stay visible (ROADMAP F3.12). */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="section-y">
      <div className="container-site max-w-2xl text-center">
        <p className="eyebrow text-matisse">Something went wrong</p>
        <h1 className="mt-4 text-h1">Sorry, this page didn’t load</h1>
        <p className="mx-auto mt-5 max-w-xl text-lead text-ink-600">
          Please try again. If it keeps happening, give us a call and we’ll help you directly.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button size="lg" onClick={reset}>
            <RotateCcw /> Try again
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={siteConfig.phone.href}>
              <Phone /> {siteConfig.phone.display}
            </a>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
