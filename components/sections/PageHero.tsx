import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Breadcrumbs, type Crumb } from './Breadcrumbs';

interface PageHeroProps {
  title: React.ReactNode;
  eyebrow?: string;
  description?: React.ReactNode;
  /** Real photo shown beside the text (ROADMAP D6: decorative AI images allowed here only). */
  image?: { src: string; alt: string };
  /** Crumbs after "Home"; the last one is the current page. */
  breadcrumbs?: Crumb[];
  /** Buttons, usually a primary estimate CTA and a phone link. */
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Top-of-page hero for every inner page (F2.7): dark Palace Blue band with the
 * page's h1, optional breadcrumbs, supporting text, actions and photo.
 */
export function PageHero({ title, eyebrow, description, image, breadcrumbs, actions, className }: PageHeroProps) {
  return (
    <section
      className={cn(
        'relative overflow-hidden bg-palace text-cream',
        'pt-[calc(var(--header-height)+2.5rem)] pb-14 md:pt-[calc(var(--header-height)+4rem)] md:pb-20',
        className
      )}
    >
      {/* Subtle brand glow, purely decorative. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] h-[28rem] w-[28rem] rounded-full bg-jagger/50 blur-3xl"
      />
      <div aria-hidden className="pointer-events-none absolute bottom-[-12rem] left-[-8%] h-[24rem] w-[24rem] rounded-full bg-azure/60 blur-3xl" />

      <div
        className={cn(
          'container-site relative grid items-center gap-10 lg:gap-16',
          image ? 'lg:grid-cols-[1.1fr_1fr]' : 'max-w-4xl'
        )}
      >
        <div>
          {breadcrumbs && <Breadcrumbs items={breadcrumbs} onDark className="mb-6" />}
          {eyebrow && <p className="eyebrow mb-4 text-cream/80">{eyebrow}</p>}
          <h1 className="text-h1 text-cream">{title}</h1>
          {description && <p className="mt-5 max-w-2xl text-lead text-cream/85">{description}</p>}
          {actions && <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{actions}</div>}
        </div>

        {image && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl ring-1 ring-cream/15 shadow-2xl">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority
              className="object-cover"
              sizes="(min-width: 1024px) 45vw, 100vw"
            />
          </div>
        )}
      </div>
    </section>
  );
}
