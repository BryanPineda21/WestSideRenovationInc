// Client testimonials (ROADMAP D4).
//
// Only testimonials the business has confirmed as REAL go in this list.
// The 23 testimonials on the old pages are not all real; see the D4 table in
// ROADMAP.md. Add an entry here only once its row there is ticked.
// Components hide the testimonials section when there aren't enough entries.

export interface Testimonial {
  quote: string;
  /** As the client agreed to be named, e.g. "Sarah M." */
  name: string;
  /** Neighborhood or borough. */
  location?: string;
  /** Service slug from lib/services.ts, so service pages can show a relevant one. */
  service?: string;
}

export const testimonials: Testimonial[] = [];

export const testimonialsForService = (slug: string) => testimonials.filter((t) => t.service === slug);
