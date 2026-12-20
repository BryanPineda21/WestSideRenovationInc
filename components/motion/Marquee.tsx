import { cn } from '@/lib/utils';

interface MarqueeProps {
  items: string[];
  className?: string;
  /** Seconds for one full loop. */
  duration?: number;
  /** Alternate filled and outlined words. */
  outlined?: boolean;
}

/**
 * Endless horizontal strip of big words (pure CSS). The list is rendered twice
 * so the loop is seamless; the copy is hidden from screen readers. Pauses on
 * hover and stops for visitors who prefer reduced motion.
 */
export function Marquee({ items, className, duration = 40, outlined = true }: MarqueeProps) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="flex items-center">
          <span className={cn('px-6 md:px-10', outlined && index % 2 === 1 && 'type-outline')}>{item}</span>
          <span aria-hidden className="text-matisse">
            ✶
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={cn('group overflow-hidden', className)}>
      <div
        className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none"
        style={{ '--marquee-duration': `${duration}s` } as React.CSSProperties}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
