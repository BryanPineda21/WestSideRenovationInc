import Image from 'next/image';
import { EntranceFade, EntranceLines, EntranceWipe } from '@/components/motion/Entrance';
import { cn } from '@/lib/utils';
import { Breadcrumbs, type Crumb } from './Breadcrumbs';

interface PageHeroProps {
  /** Big page title. Pass an array to control line breaks (each entry animates in as a line). */
  title: string | string[];
  eyebrow?: string;
  description?: React.ReactNode;
  /** Real photo shown full-width under the title (ROADMAP D6). */
  image?: { src: string; alt: string };
  /** Crumbs after "Home"; the last one is the current page. */
  breadcrumbs?: Crumb[];
  /** Buttons, usually a primary estimate CTA and a phone link. */
  actions?: React.ReactNode;
  /** Headline size: "display" for short marketing titles, "h1" for longer content titles. */
  size?: 'display' | 'h1';
  className?: string;
}

/**
 * Top-of-page hero for inner pages: flat Palace Blue block, oversized title
 * that slides up line by line, then an optional wide photo that wipes in.
 */
export function PageHero({
  title,
  eyebrow,
  description,
  image,
  breadcrumbs,
  actions,
  size = 'display',
  className,
}: PageHeroProps) {
  const lines = Array.isArray(title) ? title : [title];

  return (
    <section className={cn('bg-palace text-cream', className)}>
      <div className="container-site pt-10 pb-14 md:pt-14 md:pb-20">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} onDark className="mb-10 md:mb-14" />}

        {eyebrow && <p className="eyebrow mb-6 text-cream/70">{eyebrow}</p>}
        <h1 className={size === 'h1' ? 'text-h1' : 'text-display'}>
          <EntranceLines lines={lines} />
        </h1>

        {(description || actions) && (
          <EntranceFade
            delay={0.3}
            className="mt-10 grid gap-8 border-t border-cream/15 pt-8 md:mt-14 lg:grid-cols-[1.3fr_1fr] lg:items-start"
          >
            {description && <p className="max-w-2xl text-lead text-cream/80">{description}</p>}
            {actions && <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:justify-end">{actions}</div>}
          </EntranceFade>
        )}
      </div>

      {image && (
        <div className="relative">
          {/* Lower half sits on the page color so the photo straddles the two blocks. */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-background" />
          <div className="container-site relative">
          <EntranceWipe delay={0.2} className="aspect-[16/10] w-full md:aspect-[21/9]">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority
              className="object-cover"
              sizes="(min-width: 1408px) 1312px, 100vw"
            />
          </EntranceWipe>
          </div>
        </div>
      )}
    </section>
  );
}
