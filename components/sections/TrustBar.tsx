import type { LucideIcon } from 'lucide-react';
import { CalendarCheck, ClipboardCheck, MapPin, ShieldCheck } from 'lucide-react';
import { siteConfig } from '@/lib/site-config';
import { cn } from '@/lib/utils';

export interface TrustItem {
  icon: LucideIcon;
  title: string;
  detail: string;
}

// Confirmed facts only (ROADMAP D7): no customer counts or ratings.
export const defaultTrustItems: TrustItem[] = [
  { icon: CalendarCheck, title: `Since ${siteConfig.foundingYear}`, detail: 'Serving New York City' },
  { icon: ShieldCheck, title: 'Licensed & insured', detail: 'For your peace of mind' },
  { icon: MapPin, title: 'All 5 boroughs', detail: 'Homes and businesses' },
  { icon: ClipboardCheck, title: 'Free estimates', detail: 'Clear, written pricing' },
];

interface TrustBarProps {
  items?: TrustItem[];
  onDark?: boolean;
  className?: string;
}

/** Row of short trust signals separated by hairlines. */
export function TrustBar({ items = defaultTrustItems, onDark = false, className }: TrustBarProps) {
  return (
    <ul
      className={cn(
        'grid grid-cols-2 lg:grid-cols-4',
        onDark ? 'divide-cream/15' : 'divide-ink-300',
        'divide-x [&>li:nth-child(3)]:border-l-0 lg:[&>li:nth-child(3)]:border-l',
        className
      )}
    >
      {items.map(({ icon: Icon, title, detail }) => (
        <li key={title} className={cn('px-5 py-6 first:pl-0 md:px-8', onDark ? 'border-cream/15' : 'border-ink-300')}>
          <Icon className={cn('size-6', onDark ? 'text-cream/70' : 'text-matisse')} strokeWidth={1.5} aria-hidden />
          <p className={cn('mt-4 font-display text-base font-bold uppercase [font-stretch:112%] md:text-lg', onDark ? 'text-cream' : 'text-palace')}>
            {title}
          </p>
          <p className={cn('mt-1 text-sm', onDark ? 'text-cream/70' : 'text-ink-600')}>{detail}</p>
        </li>
      ))}
    </ul>
  );
}
