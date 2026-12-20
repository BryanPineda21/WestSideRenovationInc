import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { servicePath, type Service } from '@/lib/services';
import { cn } from '@/lib/utils';

interface ServiceCardProps {
  service: Service;
  /** Show the service photo when one exists (falls back to the icon). */
  withImage?: boolean;
  className?: string;
}

/** Linked card for one service (F2.9). The whole card is the link. */
export function ServiceCard({ service, withImage = false, className }: ServiceCardProps) {
  const Icon = service.icon;
  const showImage = withImage && service.image;

  return (
    <Link
      href={servicePath(service)}
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-xl border border-ink-200 bg-card shadow-card transition-all duration-200',
        'hover:-translate-y-0.5 hover:border-matisse/40 hover:shadow-card-hover',
        className
      )}
    >
      {showImage && (
        <div className="relative aspect-[16/10] overflow-hidden bg-ink-100">
          <Image
            src={service.image!.src}
            alt=""
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        {!showImage && (
          <span className="mb-5 inline-flex size-12 items-center justify-center rounded-lg bg-azure/8 text-azure ring-1 ring-azure/10">
            <Icon className="size-6" aria-hidden />
          </span>
        )}
        <h3 className="text-h3">{service.shortName}</h3>
        <p className="mt-2 flex-1 text-ink-600">{service.tagline}</p>
        <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-azure">
          Learn more
          <ArrowUpRight
            className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden
          />
        </span>
      </div>
    </Link>
  );
}
