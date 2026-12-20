import { cn } from '@/lib/utils';

type Tone = 'default' | 'muted' | 'dark';

const toneClasses: Record<Tone, string> = {
  default: 'bg-background text-foreground',
  muted: 'bg-ink-50 text-foreground',
  dark: 'bg-palace text-cream',
};

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  /** Background treatment. Alternate default and muted to separate sections. */
  tone?: Tone;
  /** Vertical padding. */
  size?: 'default' | 'sm';
  /** Classes for the inner width-limited container. */
  containerClassName?: string;
}

/** A full-width page section with the standard container and vertical rhythm (F2.6). */
export function Section({
  tone = 'default',
  size = 'default',
  className,
  containerClassName,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      data-tone={tone}
      className={cn(toneClasses[tone], size === 'sm' ? 'section-y-sm' : 'section-y', 'group/section', className)}
      {...props}
    >
      <div className={cn('container-site', containerClassName)}>{children}</div>
    </section>
  );
}

interface SectionHeaderProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: 'center' | 'left';
  /** Heading level. Use h1 only for the page's main heading. */
  as?: 'h1' | 'h2' | 'h3';
  /** Set when the header sits on a dark section. */
  onDark?: boolean;
  className?: string;
  /** Optional element (e.g. a link or button) shown beside or under the header. */
  action?: React.ReactNode;
}

/** Eyebrow, title and supporting text for the top of a section (F2.6). */
export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'center',
  as: Heading = 'h2',
  onDark = false,
  className,
  action,
}: SectionHeaderProps) {
  const centered = align === 'center';
  return (
    <div
      className={cn(
        'mb-10 md:mb-14 flex flex-col gap-6',
        centered ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between',
        className
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        {eyebrow && <p className={cn('eyebrow mb-3', onDark ? 'text-cream/80' : 'text-matisse')}>{eyebrow}</p>}
        <Heading className={cn(Heading === 'h1' ? 'text-h1' : 'text-h2', onDark && 'text-cream')}>{title}</Heading>
        {description && (
          <p className={cn('mt-4 text-lead', onDark ? 'text-cream/85' : 'text-ink-600')}>{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
