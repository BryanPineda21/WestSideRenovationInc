'use client';

import { useEffect } from 'react';
import { track } from '@vercel/analytics';

// Counts taps on phone, text and email links anywhere on the site (ROADMAP
// B6.6). Records only which kind of link and which page; nothing personal.
export function ContactClickTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      const href = link?.getAttribute('href') ?? '';
      const kind = href.startsWith('tel:') ? 'phone' : href.startsWith('sms:') ? 'text' : href.startsWith('mailto:') ? 'email' : null;
      if (kind) track('contact_click', { kind, page: window.location.pathname });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);
  return null;
}
