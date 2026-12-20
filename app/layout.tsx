import type { Metadata, Viewport } from 'next';
import { Archivo, Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import Header from '@/components/layout/Header';
import { MobileActionBar } from '@/components/layout/MobileActionBar';
import Footer from '@/components/layout/Footer';
import { MotionProvider } from '@/components/motion-provider';
import { AuthProvider } from '@/lib/auth-context';
import { siteConfig } from '@/lib/site-config';
import { services } from '@/lib/services';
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
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.westsiderenovationinc.com',
    siteName: 'Westside Renovation Inc',
    title: 'Westside Renovation Inc - Premier NYC Renovation & Construction Experts',
    description: 'Professional renovation, construction, and home improvement services in New York City. Licensed, insured, and trusted since 2012.',
  },
  alternates: {
    canonical: 'https://www.westsiderenovationinc.com',
  },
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

// JSON-LD structured data. Real business facts only (see ROADMAP F0.3 and D2):
// service-area business, so no street address; no review or rating markup.
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'LocalBusiness',
      '@id': `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      alternateName: siteConfig.shortName,
      description: 'Professional renovation, construction, and home improvement services in New York City.',
      url: siteConfig.url,
      logo: `${siteConfig.url}${siteConfig.logo.png}`,
      image: `${siteConfig.url}${siteConfig.logo.png}`,
      telephone: siteConfig.phone.e164,
      email: siteConfig.email,
      foundingDate: String(siteConfig.foundingYear),
      priceRange: '$$-$$$',
      areaServed: [
        {
          '@type': 'City',
          name: 'New York',
          sameAs: 'https://en.wikipedia.org/wiki/New_York_City',
        },
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Renovation Services',
        itemListElement: services.map((service) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: service.name,
            description: service.intro,
            url: `${siteConfig.url}/services/${service.slug}`,
          },
        })),
      },
      sameAs: [siteConfig.social.instagram],
      openingHours: [...siteConfig.hours.schema],
      paymentAccepted: ['Cash', 'Credit Card', 'Check', 'Bank Transfer'],
      currenciesAccepted: 'USD',
    },
    {
      '@type': 'WebSite',
      '@id': `${siteConfig.url}/#website`,
      url: siteConfig.url,
      name: siteConfig.name,
      description: 'Professional renovation and construction services in New York City',
      publisher: {
        '@id': `${siteConfig.url}/#organization`,
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${inter.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <meta name="geo.region" content="US-NY" />
        <meta name="geo.placename" content="New York" />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <MotionProvider>
          <AuthProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-palace focus:px-4 focus:py-2 focus:text-cream"
            >
              Skip to content
            </a>
            <Header />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
            <MobileActionBar />
            <Toaster position="top-right" richColors expand visibleToasts={4} closeButton />
          </AuthProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
