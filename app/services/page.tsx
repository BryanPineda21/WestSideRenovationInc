import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/motion/Reveal';
import { CTABanner, PageHero, ProcessSteps, Section, SectionHeader, TrustBar } from '@/components/sections';
import { servicePath, services } from '@/lib/services';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Renovation & Home Improvement Services in NYC',
  description: `Interior remodeling, installation, painting, electrical, plumbing, wallpaper, drywall repair, cleaning and flooring across all 5 boroughs. Licensed, insured, since ${siteConfig.foundingYear}.`,
  alternates: { canonical: '/services' },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title={['Everything', 'your space', 'needs.']}
        description="One licensed, insured local team for remodeling, installation, finishes and repairs, for homes and businesses across all 5 boroughs."
        breadcrumbs={[{ name: 'Services' }]}
        actions={
          <>
            <Button asChild variant="onDark" size="xl">
              <Link href="/contact">
                Get a Free Estimate <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outlineOnDark" size="xl">
              <a href={siteConfig.phone.href}>
                <Phone /> {siteConfig.phone.display}
              </a>
            </Button>
          </>
        }
      />

      <section aria-label="Why choose us" className="border-b border-ink-300 bg-background">
        <div className="container-site py-4">
          <TrustBar />
        </div>
      </section>

      {/* Big editorial list: one row per service. */}
      <Section>
        <SectionHeader index="01" eyebrow="What we do" title="Our services" />
        <ul className="border-t border-palace">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <li key={service.slug} className="border-b border-ink-300">
                <Reveal y={16}>
                  <Link
                    href={servicePath(service)}
                    className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-2 py-7 transition-colors duration-300 hover:bg-palace hover:text-cream md:grid-cols-[4rem_1fr_1.1fr_auto] md:gap-x-8 md:px-4 md:py-9"
                  >
                    <span className="font-display text-sm font-bold text-ink-500 [font-stretch:112%] group-hover:text-cream/60">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h2 className="text-[clamp(1.5rem,1rem+2.2vw,3rem)] leading-none">{service.shortName}</h2>
                    <p className="col-span-3 col-start-2 row-start-2 text-ink-600 group-hover:text-cream/75 md:col-span-1 md:col-start-3 md:row-start-1">
                      <Icon className="mr-2 inline size-4 -translate-y-px text-matisse group-hover:text-cream/80" aria-hidden />
                      {service.tagline}
                    </p>
                    <span className="col-start-3 row-start-1 inline-flex size-11 items-center justify-center rounded-full border border-current/25 transition-all duration-300 group-hover:border-cream group-hover:bg-cream group-hover:text-palace md:col-start-4">
                      <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:rotate-45" aria-hidden />
                    </span>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section tone="dark">
        <SectionHeader
          onDark
          index="02"
          eyebrow="How we work"
          title={
            <>
              Simple.
              <br />
              Clear. Done.
            </>
          }
          description="From the first call to the final walkthrough, you always know what happens next."
        />
        <ProcessSteps onDark />
      </Section>

      <CTABanner />
    </>
  );
}
