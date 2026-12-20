import { Reveal } from '@/components/motion/Reveal';
import { cn } from '@/lib/utils';

type Tone = 'default' | 'muted' | 'dark' | 'azure';

const toneClasses: Record<Tone, string> = {
  default: 'bg-background text-foreground',
  muted: 'bg-ink-100 text-foreground',
  dark: 'bg-palace text-cream',
  azure: 'bg-azure text-cream',
};

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  /** Flat background block. Alternate tones to separate sections. */
  tone?: Tone;
  /** Vertical padding. */
  size?: 'default' | 'sm';
  /** Classes for the inner width-limited container. */
  containerClassName?: string;
}

/** A full-width page section with the standard container and vertical rhythm. */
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
      className={cn(toneClasses[tone], size === 'sm' ? 'section-y-sm' : 'section-y', className)}
      {...props}
    >
      <div className={cn('container-site', containerClassName)}>{children}</div>
    </section>
  );
}

interface SectionHeaderProps {
  eyebrow?: string;
  /** Optional section number shown before the eyebrow, e.g. "01". */
  index?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: 'center' | 'left';
  /** Heading level. Use h1 only for the page's main heading. */
  as?: 'h1' | 'h2' | 'h3';
  /** Set when the header sits on a dark (palace/azure) section. */
  onDark?: boolean;
  className?: string;
  /** Optional element (e.g. a link or button) shown beside the header. */
  action?: React.ReactNode;
}

/** Eyebrow, big title and supporting text for the top of a section. */
export function SectionHeader({
  eyebrow,
  index,
  title,
  description,
  align = 'left',
  as: Heading = 'h2',
  onDark = false,
  className,
  action,
}: SectionHeaderProps) {
  const centered = align === 'center';
  return (
    <Reveal
      className={cn(
        'mb-12 flex flex-col gap-8 md:mb-16',
        centered ? 'items-center text-center' : 'lg:flex-row lg:items-end lg:justify-between',
        className
      )}
    >
      <div className={cn('max-w-4xl', centered && 'mx-auto')}>
        {(eyebrow || index) && (
          <p
            className={cn(
              'eyebrow mb-5 flex items-center gap-3',
              centered && 'justify-center',
              onDark ? 'text-cream/70' : 'text-matisse'
            )}
          >
            {index && <span className={onDark ? 'text-cream' : 'text-palace'}>{index}</span>}
            {index && <span aria-hidden className={cn('h-px w-8', onDark ? 'bg-cream/40' : 'bg-matisse/50')} />}
            {eyebrow}
          </p>
        )}
        <Heading className={Heading === 'h1' ? 'text-h1' : 'text-h2'}>{title}</Heading>
        {description && (
          <p className={cn('mt-6 max-w-2xl text-lead', centered && 'mx-auto', onDark ? 'text-cream/80' : 'text-ink-600')}>
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
}
