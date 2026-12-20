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

/** Row of short trust signals, usually right under a hero (F2.12). */
export function TrustBar({ items = defaultTrustItems, onDark = false, className }: TrustBarProps) {
  return (
    <ul className={cn('grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4', className)}>
      {items.map(({ icon: Icon, title, detail }) => (
        <li key={title} className="flex items-start gap-3">
          <span
            className={cn(
              'inline-flex size-11 shrink-0 items-center justify-center rounded-lg',
              onDark ? 'bg-cream/10 text-cream' : 'bg-azure/8 text-azure'
            )}
          >
            <Icon className="size-5" aria-hidden />
          </span>
          <div>
            <p className={cn('font-semibold leading-tight', onDark ? 'text-cream' : 'text-palace')}>{title}</p>
            <p className={cn('mt-1 text-sm', onDark ? 'text-cream/75' : 'text-ink-600')}>{detail}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
