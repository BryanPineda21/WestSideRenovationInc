import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { servicePath, type Service } from '@/lib/services';
import { cn } from '@/lib/utils';

interface ServiceCardProps {
  service: Service;
  /** Show the service photo when one exists (falls back to the icon). */
  withImage?: boolean;
  /** Optional number shown in the corner, e.g. "01". */
  index?: string;
  className?: string;
}

/**
 * Linked card for one service. Flat, sharp-edged; on hover the whole card
 * floods Palace Blue and the arrow slides out.
 */
export function ServiceCard({ service, withImage = false, index, className }: ServiceCardProps) {
  const Icon = service.icon;
  const showImage = withImage && service.image;

  return (
    <Link
      href={servicePath(service)}
      className={cn(
        'group relative flex h-full flex-col overflow-hidden border border-ink-300 bg-card transition-colors duration-300',
        'hover:border-palace hover:bg-palace hover:text-cream',
        className
      )}
    >
      {showImage && (
        <div className="relative aspect-[16/10] overflow-hidden bg-ink-100">
          <Image
            src={service.image!.src}
            alt=""
            fill
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <div className="mb-10 flex items-start justify-between">
          {!showImage ? (
            <Icon className="size-8 text-matisse transition-colors group-hover:text-cream" strokeWidth={1.5} aria-hidden />
          ) : (
            <span />
          )}
          {index && (
            <span className="font-display text-sm font-bold text-ink-500 [font-stretch:112%] group-hover:text-cream/60">
              {index}
            </span>
          )}
        </div>
        <h3 className="text-h3 uppercase">{service.shortName}</h3>
        <p className="mt-2 flex-1 text-ink-600 transition-colors group-hover:text-cream/75">{service.tagline}</p>
        <span className="mt-6 inline-flex size-10 items-center justify-center rounded-full border border-current/25 transition-all duration-300 group-hover:border-cream group-hover:bg-cream group-hover:text-palace">
          <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:rotate-45" aria-hidden />
          <span className="sr-only">Learn more about {service.shortName}</span>
        </span>
      </div>
    </Link>
  );
}
