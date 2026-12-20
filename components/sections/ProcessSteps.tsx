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

/** Numbered "how we work" steps (F2.13). */
export function ProcessSteps({ steps = defaultProcessSteps, onDark = false, className }: ProcessStepsProps) {
  return (
    <ol className={cn('grid gap-8 sm:grid-cols-2 lg:grid-cols-4', className)}>
      {steps.map((step, index) => (
        <li key={step.title} className="relative">
          <div className="flex items-center gap-4">
            <span
              className={cn(
                'inline-flex size-11 shrink-0 items-center justify-center rounded-full font-display text-lg font-semibold',
                onDark ? 'bg-cream text-palace' : 'bg-azure text-cream'
              )}
              aria-hidden
            >
              {index + 1}
            </span>
            <span aria-hidden className={cn('hidden h-px flex-1 lg:block', onDark ? 'bg-cream/20' : 'bg-ink-300')} />
          </div>
          <h3 className={cn('mt-5 text-h3', onDark && 'text-cream')}>
            <span className="sr-only">Step {index + 1}: </span>
            {step.title}
          </h3>
          <p className={cn('mt-2', onDark ? 'text-cream/80' : 'text-ink-600')}>{step.description}</p>
        </li>
      ))}
    </ol>
  );
}
