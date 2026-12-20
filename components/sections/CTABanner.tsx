import Link from 'next/link';
import { ArrowRight, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/lib/site-config';
import { cn } from '@/lib/utils';

interface CTABannerProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
}

/**
 * The one "get a free estimate" band used at the bottom of pages (F2.8).
 * Replaces the many copy-pasted CTA sections.
 */
export function CTABanner({
  title = 'Ready to start your project?',
  description = 'Tell us what you have in mind and we’ll set up a free estimate. We serve all 5 boroughs.',
  className,
}: CTABannerProps) {
  return (
    <section className={cn('section-y-sm bg-background', className)}>
      <div className="container-site">
        <div className="relative overflow-hidden rounded-2xl bg-palace px-6 py-12 text-cream sm:px-12 md:py-16">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-jagger/60 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-azure/70 blur-3xl" />

          <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-h2 text-cream">{title}</h2>
              <p className="mt-4 text-lead text-cream/85">{description}</p>
              <p className="mt-3 text-sm text-cream/70">{siteConfig.hours.display}</p>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
              <Button asChild variant="onDark" size="xl">
                <Link href="/contact">
                  Get a Free Estimate
                  <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outlineOnDark" size="xl">
                <a href={siteConfig.phone.href}>
                  <Phone />
                  {siteConfig.phone.display}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
