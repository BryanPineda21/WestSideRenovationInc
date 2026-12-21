import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ImageOff } from 'lucide-react';
import type { PublicProject } from '@/lib/projects-server';
import { cn } from '@/lib/utils';

interface ProjectCardProps {
  project: Pick<PublicProject, 'slug' | 'title' | 'location' | 'category'> & {
    photos: Pick<PublicProject['photos'][number], 'url' | 'alt' | 'blur'>[];
  };
  /** Set for the first visible cards so the browser loads them early. */
  priority?: boolean;
  className?: string;
}

/** Image-first card for a portfolio project: big photo, then a clean caption row. */
export function ProjectCard({ project, priority = false, className }: ProjectCardProps) {
  const cover = project.photos[0];

  return (
    <Link href={`/projects/${project.slug}`} className={cn('group block', className)}>
      <div className="relative aspect-[4/5] overflow-hidden bg-ink-100">
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.alt}
            {...(cover.blur ? { placeholder: 'blur' as const, blurDataURL: cover.blur } : {})}
            fill
            priority={priority}
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-ink-500">
            <ImageOff className="size-8" aria-hidden />
            <span className="sr-only">No photo yet</span>
          </div>
        )}
        <span className="absolute left-4 top-4 bg-cream px-3 py-1.5 font-display text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-palace [font-stretch:112%]">
          {project.category}
        </span>
        <span className="absolute right-4 bottom-4 inline-flex size-12 translate-y-3 items-center justify-center rounded-full bg-cream text-palace opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="size-5" aria-hidden />
        </span>
      </div>
      <div className="flex items-baseline justify-between gap-4 border-b border-ink-300 py-4">
        <h3 className="text-h3 uppercase transition-colors group-hover:text-azure">{project.title}</h3>
        <p className="shrink-0 text-sm text-ink-600">{project.location}</p>
      </div>
    </Link>
  );
}
