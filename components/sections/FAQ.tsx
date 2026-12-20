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
    <div className={cn('max-w-3xl', className)}>
      <Accordion type="single" collapsible className="border-t border-ink-300">
        {items.map((item, index) => (
          <AccordionItem key={item.question} value={`faq-${index}`} className="border-ink-300">
            <AccordionTrigger className="py-6 text-lg font-bold text-palace [font-stretch:108%] hover:no-underline hover:text-azure md:text-xl">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="max-w-2xl pb-6 text-base leading-relaxed text-ink-600">{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      {withSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
    </div>
  );
}
