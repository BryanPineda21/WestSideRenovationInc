import Link from 'next/link';
import { siteConfig } from '@/lib/site-config';
import { cn } from '@/lib/utils';

interface LogoProps {
  /** Cream version for dark backgrounds. */
  onDark?: boolean;
  className?: string;
  onClick?: () => void;
}

/**
 * Tools mark plus the company name as live text.
 * The mark is drawn with a CSS mask so it takes the current text color:
 * Palace Blue on light backgrounds, Orange White on dark ones.
 */
export function Logo({ onDark = false, className, onClick }: LogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className={cn('group inline-flex items-center gap-3', onDark ? 'text-cream' : 'text-palace', className)}
    >
      <span
        aria-hidden
        className="block h-9 w-[3.4rem] shrink-0 bg-current transition-colors group-hover:text-azure"
        style={{
          WebkitMask: `url(${siteConfig.logo.mark}) center / contain no-repeat`,
          mask: `url(${siteConfig.logo.mark}) center / contain no-repeat`,
        }}
      />
      <span className="flex flex-col leading-none">
        <span className="font-display text-xl font-semibold tracking-tight">Westside</span>
        <span className={cn('mt-1 text-[0.6875rem] font-semibold tracking-[0.18em] uppercase', onDark ? 'text-cream/70' : 'text-ink-600')}>
          Renovation Inc
        </span>
      </span>
      <span className="sr-only">{siteConfig.name}, home</span>
    </Link>
  );
}
