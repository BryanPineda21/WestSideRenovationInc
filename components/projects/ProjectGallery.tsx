'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { ProjectPhoto } from '@/lib/project-model';
import { cn } from '@/lib/utils';

interface ProjectGalleryProps {
  title: string;
  photos: ProjectPhoto[];
}

/**
 * Photo grid plus a full-screen lightbox (ROADMAP F6.10).
 * Radix Dialog provides focus trapping, Escape to close and focus return;
 * arrow keys and swipe move between photos.
 */
export function ProjectGallery({ title, photos }: ProjectGalleryProps) {
  const images = photos.map((p) => p.url);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const touchStart = useRef<number | null>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const total = images.length;

  const go = useCallback((delta: number) => setIndex((i) => (i + delta + total) % total), [total]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') go(1);
      if (event.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, go]);

  // Keep the current photo's thumbnail visible in the strip.
  useEffect(() => {
    if (!open) return;
    const thumb = thumbsRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`);
    thumb?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [open, index]);

  if (total === 0) return null;

  const openAt = (i: number) => {
    setIndex(i);
    setOpen(true);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {images.map((src, i) => (
          <li key={src} className={cn(i === 0 && 'col-span-2 row-span-2')}>
            <button
              type="button"
              onClick={() => openAt(i)}
              className="group relative block aspect-square w-full overflow-hidden bg-ink-100"
              aria-label={`Open photo ${i + 1} of ${total}: ${photos[i].alt}`}
            >
              <Image
                src={src}
                alt={photos[i].alt}
                fill
                {...(photos[i].blur ? { placeholder: 'blur' as const, blurDataURL: photos[i].blur } : {})}
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                sizes={i === 0 ? '(min-width: 768px) 66vw, 100vw' : '(min-width: 768px) 33vw, 50vw'}
              />
              <span className="absolute right-3 bottom-3 inline-flex size-10 items-center justify-center rounded-full bg-cream text-palace opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <Expand className="size-4" aria-hidden />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-palace/95 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className="fixed inset-0 z-[71] flex flex-col text-cream outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0"
          onTouchStart={(event) => {
            touchStart.current = event.touches[0].clientX;
          }}
          onTouchEnd={(event) => {
            if (touchStart.current === null) return;
            const delta = event.changedTouches[0].clientX - touchStart.current;
            if (Math.abs(delta) > 50) go(delta < 0 ? 1 : -1);
            touchStart.current = null;
          }}
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6">
            <Dialog.Title className="truncate font-display text-sm font-bold uppercase tracking-[0.08em] [font-stretch:112%]">
              {title}
            </Dialog.Title>
            <div className="flex items-center gap-4">
              <span className="text-sm text-cream/70" aria-live="polite">
                {index + 1} / {total}
              </span>
              <Dialog.Close className="inline-flex size-11 items-center justify-center rounded-full border border-cream/30 hover:bg-cream hover:text-palace">
                <X className="size-5" aria-hidden />
                <span className="sr-only">Close</span>
              </Dialog.Close>
            </div>
          </div>
          <Dialog.Description className="sr-only">
            Use the left and right arrow keys or swipe to move between photos.
          </Dialog.Description>

          <div className="relative flex-1">
            <Image
              key={images[index]}
              src={images[index]}
              alt={photos[index].alt}
              fill
              priority
              className="object-contain p-2 md:p-6 animate-in fade-in-0 duration-300"
              sizes="100vw"
            />
            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="absolute top-1/2 left-3 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-palace shadow-lg hover:bg-white md:left-6"
                >
                  <ChevronLeft className="size-6" aria-hidden />
                  <span className="sr-only">Previous photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="absolute top-1/2 right-3 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-palace shadow-lg hover:bg-white md:right-6"
                >
                  <ChevronRight className="size-6" aria-hidden />
                  <span className="sr-only">Next photo</span>
                </button>
              </>
            )}
          </div>

          {total > 1 && (
            <div ref={thumbsRef} className="flex gap-2 overflow-x-auto px-4 py-4 md:justify-center">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  data-index={i}
                  onClick={() => setIndex(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={i === index ? 'true' : undefined}
                  className={cn(
                    'relative size-14 shrink-0 overflow-hidden ring-2 transition md:size-16',
                    i === index ? 'ring-cream' : 'opacity-50 ring-transparent hover:opacity-100'
                  )}
                >
                  <Image src={src} alt="" fill className="object-cover" sizes="64px" />
                </button>
              ))}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
