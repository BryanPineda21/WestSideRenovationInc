import type { Metadata, Viewport } from 'next';
import { Archivo, Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import { MotionProvider } from '@/components/motion-provider';
import { siteConfig } from '@/lib/site-config';
import './globals.css';

// Bold, industrial headlines (Archivo at expanded width) and clean body text (Inter).
const archivo = Archivo({
  subsets: ['latin'],
  variable: '--font-archivo',
  axes: ['wdth'],
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: 'Westside Renovation Inc | Renovation & Remodeling in New York City',
    template: '%s | Westside Renovation',
  },
  description: 'Professional renovation, construction, and home improvement services in New York City. Specializing in interior remodeling, electrical, plumbing, painting, flooring, and more. Licensed, insured, and trusted since 2012.',
  keywords: [
    'renovation NYC',
    'construction New York',
    'interior remodeling',
    'home improvement NYC',
    'electrical services NYC',
    'plumbing NYC',
    'painting contractors',
    'flooring installation',
    'kitchen renovation',
    'bathroom remodeling',
    'drywall repair',
    'wallpaper installation',
    'cleaning services',
    'licensed contractors NYC',
    'residential renovation',
    'commercial renovation'
  ].join(', '),
  authors: [{ name: 'Westside Renovation Inc', url: 'https://www.westsiderenovationinc.com' }],
  creator: 'Westside Renovation Inc',
  publisher: 'Westside Renovation Inc',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  // Shared defaults only: each page's own title and description are used for
  // link previews; the image comes from app/opengraph-image.png (ROADMAP F9.4).
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Westside Renovation Inc',
  },
  twitter: {
    card: 'summary_large_image',
  },
  // No site-wide canonical here: it would tell Google every page is a copy of
  // the homepage. Each page sets its own (ROADMAP F9.5).
  category: 'construction',
  classification: 'Business',
};

export const viewport: Viewport = {
  themeColor: '#0d0c3b',
  colorScheme: 'light',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col antialiased">
        <MotionProvider>
          {children}
          <Toaster position="top-right" richColors expand visibleToasts={4} closeButton />
        </MotionProvider>
      </body>
    </html>
  );
}
