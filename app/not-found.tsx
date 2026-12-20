import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { servicePath, services } from '@/lib/services';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
};

/** Friendly 404 with routes back into the site (ROADMAP F3.11). */
export default function NotFound() {
  return (
    <section className="section-y">
      <div className="container-site max-w-3xl text-center">
        <p className="eyebrow text-matisse">404 · Page not found</p>
        <h1 className="mt-4 text-h1">We couldn’t find that page</h1>
        <p className="mx-auto mt-5 max-w-xl text-lead text-ink-600">
          The link may be old or the page may have moved. Here are some good places to pick up from.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/">
              Back to home <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/projects">See our projects</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={siteConfig.phone.href}>
              <Phone /> {siteConfig.phone.display}
            </a>
          </Button>
        </div>

        <div className="mt-14 rounded-xl border border-ink-200 bg-card p-6 text-left shadow-card sm:p-8">
          <h2 className="text-h3">Our services</h2>
          <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-3">
            {services.map((service) => (
              <li key={service.slug}>
                <Link href={servicePath(service)} className="font-semibold text-azure hover:underline">
                  {service.shortName}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
