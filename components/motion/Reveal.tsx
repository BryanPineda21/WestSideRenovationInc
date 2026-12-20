'use client';

import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

const ease = [0.16, 1, 0.3, 1] as const;

interface RevealProps extends HTMLMotionProps<'div'> {
  /** Seconds to wait before starting. */
  delay?: number;
  /** Distance to travel upward, in px. */
  y?: number;
}

/** Fades and lifts its content into place the first time it scrolls into view. */
export function Reveal({ delay = 0, y = 28, className, children, ...props }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, ease, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface RevealGroupProps extends HTMLMotionProps<'div'> {
  stagger?: number;
}

/** Container whose RevealItem children animate in one after another. */
export function RevealGroup({ stagger = 0.08, className, children, ...props }: RevealGroupProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: stagger } } }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({ className, children, ...props }: HTMLMotionProps<'div'>) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 24 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface LineRevealProps {
  /** Each entry is one line of the headline. */
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  /** Animate on mount (hero) instead of when scrolled into view. */
  onMount?: boolean;
}

/**
 * Headline whose lines slide up from behind a mask, one after another.
 * Wrap it in the heading element; it renders spans only.
 */
export function LineReveal({ lines, className, lineClassName, delay = 0, onMount = false }: LineRevealProps) {
  const trigger = onMount
    ? { animate: 'visible' as const }
    : { whileInView: 'visible' as const, viewport: { once: true, margin: '0px 0px -10% 0px' } };

  return (
    <motion.span
      className={cn('block', className)}
      initial="hidden"
      {...trigger}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12, delayChildren: delay } } }}
    >
      {lines.map((line, index) => (
        <span key={index} className="block overflow-hidden pb-[0.06em]">
          <motion.span
            className={cn('block', lineClassName)}
            variants={{
              hidden: { y: '105%' },
              visible: { y: '0%', transition: { duration: 1, ease } },
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

interface WipeProps {
  className?: string;
  children: React.ReactNode;
  delay?: number;
  onMount?: boolean;
}

/** Reveals a photo with a bottom-to-top wipe and a slight settle-in zoom. */
export function ImageWipe({ className, children, delay = 0, onMount = false }: WipeProps) {
  const trigger = onMount
    ? { animate: { clipPath: 'inset(0% 0% 0% 0%)' } }
    : { whileInView: { clipPath: 'inset(0% 0% 0% 0%)' }, viewport: { once: true, margin: '0px 0px -10% 0px' } };

  return (
    <motion.div
      className={cn('relative overflow-hidden', className)}
      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      {...trigger}
      transition={{ duration: 1.2, ease, delay }}
    >
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.15 }}
        {...(onMount ? { animate: { scale: 1 } } : { whileInView: { scale: 1 }, viewport: { once: true } })}
        transition={{ duration: 1.6, ease, delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
