import { Analytics } from '@vercel/analytics/next';
import Header from '@/components/layout/Header';
import { ContactClickTracker } from '@/components/analytics/ContactClickTracker';
import { MobileActionBar } from '@/components/layout/MobileActionBar';
import Footer from '@/components/layout/Footer';
import { siteConfig } from '@/lib/site-config';
import { services } from '@/lib/services';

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

const onVercel = process.env.VERCEL === '1';

/** Layout for every public page: header, footer, mobile action bar, business data for search engines. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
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
      {/* Cookieless, privacy-friendly analytics; public pages only (ROADMAP B6.6).
          The script only exists on Vercel, so it's left out of local and CI builds. */}
      {onVercel && (
        <>
          <Analytics />
          <ContactClickTracker />
        </>
      )}
    </>
  );
}
