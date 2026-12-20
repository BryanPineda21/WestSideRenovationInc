'use client';

import { MotionConfig } from 'framer-motion';

// Makes every framer-motion animation respect the visitor's
// "reduce motion" OS setting (ROADMAP F2.4).
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
