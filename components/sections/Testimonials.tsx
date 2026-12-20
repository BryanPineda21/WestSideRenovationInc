import { Quote } from 'lucide-react';
import type { Testimonial } from '@/lib/testimonials';
import { cn } from '@/lib/utils';

/** A single client quote (F2.11). */
export function TestimonialCard({ testimonial, className }: { testimonial: Testimonial; className?: string }) {
  return (
    <figure
      className={cn('flex h-full flex-col rounded-xl border border-ink-200 bg-card p-7 shadow-card', className)}
    >
      <Quote className="size-7 text-matisse/70" aria-hidden />
      <blockquote className="mt-4 flex-1 font-display text-lg leading-relaxed text-palace">
        <p>{testimonial.quote}</p>
      </blockquote>
      <figcaption className="mt-6 border-t border-ink-200 pt-4">
        <span className="block font-semibold text-palace">{testimonial.name}</span>
        {testimonial.location && <span className="text-sm text-ink-600">{testimonial.location}</span>}
      </figcaption>
    </figure>
  );
}

interface TestimonialGridProps {
  testimonials: Testimonial[];
  /** Hide the grid entirely below this many confirmed testimonials. */
  min?: number;
  max?: number;
  className?: string;
}

/**
 * Grid of real testimonials only (ROADMAP D4). Renders nothing when there
 * aren't enough, so pages never pad the section with filler.
 */
export function TestimonialGrid({ testimonials, min = 2, max = 3, className }: TestimonialGridProps) {
  if (testimonials.length < min) return null;
  const shown = testimonials.slice(0, max);

  return (
    <div className={cn('grid gap-6 md:grid-cols-2 lg:grid-cols-3', className)}>
      {shown.map((testimonial) => (
        <TestimonialCard key={`${testimonial.name}-${testimonial.quote.slice(0, 24)}`} testimonial={testimonial} />
      ))}
    </div>
  );
}
