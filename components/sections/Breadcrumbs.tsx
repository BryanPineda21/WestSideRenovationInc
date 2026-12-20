import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { siteConfig } from '@/lib/site-config';
import { cn } from '@/lib/utils';

export interface Crumb {
  name: string;
  /** Omit for the current page (last crumb). */
  path?: string;
}

interface BreadcrumbsProps {
  items: Crumb[];
  onDark?: boolean;
  className?: string;
}

/**
 * Breadcrumb trail plus BreadcrumbList structured data (F9.3).
 * "Home" is added automatically.
 */
export function Breadcrumbs({ items, onDark = false, className }: BreadcrumbsProps) {
  const trail: Crumb[] = [{ name: 'Home', path: '/' }, ...items];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      ...(crumb.path ? { item: `${siteConfig.url}${crumb.path}` } : {}),
    })),
  };

  return (
    <nav aria-label="Breadcrumb" className={cn('text-sm', className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {trail.map((crumb, index) => {
          const isLast = index === trail.length - 1;
          return (
            <li key={`${crumb.name}-${index}`} className="flex items-center gap-1.5">
              {crumb.path && !isLast ? (
                <Link
                  href={crumb.path}
                  className={cn(
                    'underline-offset-4 hover:underline',
                    onDark ? 'text-cream/75 hover:text-cream' : 'text-ink-600 hover:text-palace'
                  )}
                >
                  {crumb.name}
                </Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className={onDark ? 'text-cream' : 'text-palace'}>
                  {crumb.name}
                </span>
              )}
              {!isLast && (
                <ChevronRight aria-hidden className={cn('size-3.5', onDark ? 'text-cream/50' : 'text-ink-500')} />
              )}
            </li>
          );
        })}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}
