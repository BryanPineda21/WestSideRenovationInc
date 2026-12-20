import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { cn } from '@/lib/utils';

export interface FAQItem {
  question: string;
  answer: string;
}

interface FAQProps {
  items: FAQItem[];
  /** Emit FAQPage structured data (F9.3). Turn off if the same FAQs appear twice on a page. */
  withSchema?: boolean;
  className?: string;
}

/** Accessible FAQ accordion with optional FAQPage structured data (F2.14). */
export function FAQ({ items, withSchema = true, className }: FAQProps) {
  if (items.length === 0) return null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };

  return (
    <div className={cn('mx-auto max-w-3xl', className)}>
      <Accordion type="single" collapsible className="rounded-xl border border-ink-200 bg-card px-6 shadow-card">
        {items.map((item, index) => (
          <AccordionItem key={item.question} value={`faq-${index}`} className="border-ink-200">
            <AccordionTrigger className="py-5 text-base font-semibold text-palace hover:no-underline hover:text-azure">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-base leading-relaxed text-ink-600">{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      {withSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
    </div>
  );
}
