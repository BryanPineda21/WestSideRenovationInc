import { RevealGroup, RevealItem } from '@/components/motion/Reveal';
import { cn } from '@/lib/utils';

export interface ProcessStep {
  title: string;
  description: string;
}

export const defaultProcessSteps: ProcessStep[] = [
  {
    title: 'Free consultation',
    description: 'Call or send us a message. We talk through your project and visit to see the space.',
  },
  {
    title: 'Clear estimate',
    description: 'You get a written estimate with the scope, timeline and price before any work begins.',
  },
  {
    title: 'Quality work',
    description: 'Our licensed, insured crew does the work carefully, keeps the site clean and keeps you updated.',
  },
  {
    title: 'Final walkthrough',
    description: 'We walk through the finished work together and make sure everything is right.',
  },
];

interface ProcessStepsProps {
  steps?: ProcessStep[];
  onDark?: boolean;
  className?: string;
}

/** Numbered "how we work" steps with oversized outlined numbers. */
export function ProcessSteps({ steps = defaultProcessSteps, onDark = false, className }: ProcessStepsProps) {
  return (
    <RevealGroup className={cn('grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4', className)}>
      {steps.map((step, index) => (
        <RevealItem key={step.title} className={cn('border-t pt-6', onDark ? 'border-cream/20' : 'border-ink-300')}>
          <span
            aria-hidden
            className={cn('type-outline block font-display text-7xl leading-none font-black [font-stretch:125%] md:text-8xl', onDark ? 'text-cream/60' : 'text-azure/60')}
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className="mt-8 text-h3 uppercase">
            <span className="sr-only">Step {index + 1}: </span>
            {step.title}
          </h3>
          <p className={cn('mt-3', onDark ? 'text-cream/75' : 'text-ink-600')}>{step.description}</p>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
