import Link from 'next/link';
import { ArrowRight, Phone } from 'lucide-react';
import { LineReveal, Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/lib/site-config';
import { cn } from '@/lib/utils';

interface CTABannerProps {
  /** Big headline; each entry is one animated line. */
  title?: string[];
  description?: React.ReactNode;
  className?: string;
}

/**
 * The one "free estimate" block used at the bottom of pages: a full-width,
 * flat Dark Azure band with an oversized headline.
 */
export function CTABanner({
  title = ['Let’s build', 'something great.'],
  description = 'Tell us about your project and we’ll set up a free, no-pressure estimate. We serve all 5 boroughs.',
  className,
}: CTABannerProps) {
  return (
    <section className={cn('bg-azure text-cream', className)}>
      <div className="container-site section-y">
        <h2 className="text-display">
          <LineReveal lines={title} />
        </h2>
        <Reveal delay={0.2} className="mt-12 grid gap-8 border-t border-cream/20 pt-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="max-w-xl text-lead text-cream/85">{description}</p>
            <p className="mt-3 text-sm text-cream/70">{siteConfig.hours.display}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Button asChild variant="onDark" size="xl">
              <Link href="/contact">
                Get a Free Estimate <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outlineOnDark" size="xl">
              <a href={siteConfig.phone.href}>
                <Phone /> {siteConfig.phone.display}
              </a>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
