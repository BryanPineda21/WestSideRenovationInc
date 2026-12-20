import { cn } from '@/lib/utils';

// CSS-only entrance animations for content visible on load (heroes).
// They need no JavaScript, so they start at first paint and don't delay
// Largest Contentful Paint. Use the framer-motion versions in Reveal.tsx for
// content further down the page.

const delayStyle = (delay: number) => ({ animationDelay: `${delay}s` });

/** Headline lines that slide up from behind a mask, one after another. */
export function EntranceLines({
  lines,
  delay = 0,
  stagger = 0.12,
  className,
}: {
  lines: React.ReactNode[];
  delay?: number;
  stagger?: number;
  className?: string;
}) {
  return (
    <span className={cn('block', className)}>
      {lines.map((line, index) => (
        <span key={index} className="block overflow-hidden pb-[0.06em]">
          <span className="block animate-line-up" style={delayStyle(delay + index * stagger)}>
            {line}
          </span>
        </span>
      ))}
    </span>
  );
}

/** Fades and lifts its content in. */
export function EntranceFade({
  delay = 0,
  className,
  children,
}: {
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('animate-fade-up', className)} style={delayStyle(delay)}>
      {children}
    </div>
  );
}

/** Reveals a photo with a bottom-to-top wipe and a slight settle-in zoom. */
export function EntranceWipe({
  delay = 0,
  className,
  children,
}: {
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('relative overflow-hidden animate-wipe-up', className)} style={delayStyle(delay)}>
      <div className="absolute inset-0 animate-settle" style={delayStyle(delay)}>
        {children}
      </div>
    </div>
  );
}
