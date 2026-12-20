'use client';

import { siteConfig } from '@/lib/site-config';

// Last-resort error screen for crashes in the root layout itself (ROADMAP F3.12).
// It replaces the whole document, so it can't rely on the layout, fonts or CSS.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#fdfded',
          color: '#0d0c3b',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
          padding: '1.5rem',
        }}
      >
        <div style={{ maxWidth: '32rem' }}>
          <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '2rem', margin: 0 }}>Sorry, something went wrong</h1>
          <p style={{ color: '#616079', lineHeight: 1.6 }}>
            Please try again. You can also reach Westside Renovation directly at{' '}
            <a href={siteConfig.phone.href} style={{ color: '#093a77', fontWeight: 600 }}>
              {siteConfig.phone.display}
            </a>
            .
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: '1rem',
              background: '#093a77',
              color: '#fdfded',
              border: 0,
              borderRadius: '0.6rem',
              padding: '0.75rem 1.25rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
