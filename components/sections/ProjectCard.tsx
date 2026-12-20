import Image from 'next/image';
import Link from 'next/link';
import { ImageOff, MapPin } from 'lucide-react';
import type { Project } from '@/lib/projects';
import { cn } from '@/lib/utils';

interface ProjectCardProps {
  project: Pick<Project, 'id' | 'title' | 'location' | 'category' | 'images'>;
  /** Set for the first visible cards so the browser loads them early. */
  priority?: boolean;
  className?: string;
}

/** Image-first card for a portfolio project (F2.10). */
export function ProjectCard({ project, priority = false, className }: ProjectCardProps) {
  const cover = project.images?.[0];

  return (
    <Link
      href={`/projects/${project.id}`}
      className={cn(
        'group block overflow-hidden rounded-xl border border-ink-200 bg-card shadow-card transition-shadow duration-200 hover:shadow-card-hover',
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-100">
        {cover ? (
          <Image
            src={cover}
            alt={project.title}
            fill
            priority={priority}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-ink-500">
            <ImageOff className="size-8" aria-hidden />
            <span className="sr-only">No photo yet</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-3 py-1 text-xs font-semibold text-palace shadow-sm">
          {project.category}
        </span>
      </div>
      <div className="p-5">
        <h3 className="text-h3 group-hover:text-azure">{project.title}</h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink-600">
          <MapPin className="size-4" aria-hidden />
          {project.location}
        </p>
      </div>
    </Link>
  );
}
