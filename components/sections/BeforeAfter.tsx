'use client';

import { useId, useState } from 'react';
import Image from 'next/image';
import { MoveHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BeforeAfterProps {
  before: { src: string; alt: string };
  after: { src: string; alt: string };
  className?: string;
}

/**
 * Drag (or use arrow keys) to compare before and after photos (F2.15).
 * Real project photos only: never AI images (ROADMAP D6).
 * Built on a native range input, so it works with keyboard and screen readers.
 */
export function BeforeAfter({ before, after, className }: BeforeAfterProps) {
  const [position, setPosition] = useState(50);
  const id = useId();

  return (
    <div className={cn('relative aspect-[4/3] select-none overflow-hidden rounded-xl bg-ink-100 shadow-card', className)}>
      <Image src={after.src} alt={after.alt} fill className="object-cover" sizes="(min-width: 1024px) 50vw, 100vw" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <Image src={before.src} alt={before.alt} fill className="object-cover" sizes="(min-width: 1024px) 50vw, 100vw" />
      </div>

      <span className="absolute left-3 top-3 rounded-full bg-palace/85 px-3 py-1 text-xs font-semibold text-cream">
        Before
      </span>
      <span className="absolute right-3 top-3 rounded-full bg-cream/95 px-3 py-1 text-xs font-semibold text-palace">
        After
      </span>

      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 bg-cream shadow" style={{ left: `${position}%` }}>
        <span className="absolute top-1/2 left-1/2 inline-flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-palace shadow-lg">
          <MoveHorizontal className="size-5" />
        </span>
      </div>

      <label htmlFor={id} className="sr-only">
        Slide to compare before and after
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
