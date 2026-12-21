import Link from 'next/link';
import { ArrowRight, Clock, Instagram, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { footerCompanyLinks, mailtoHref, siteConfig } from '@/lib/site-config';
import { servicePath, services } from '@/lib/services';
import { Logo } from './Logo';

const linkClass = 'text-cream/75 transition-colors hover:text-cream';

/** Site footer (ROADMAP F3.9): Palace Blue, all services, contact details, Instagram. */
export default function Footer() {
  return (
    <footer className="bg-palace text-cream">
      <div className="container-site py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:gap-10">
          <div className="max-w-sm">
            <Logo onDark />
            <p className="mt-5 leading-relaxed text-cream/75">
              Renovation, remodeling and repairs for homes and businesses across New York City since{' '}
              {siteConfig.foundingYear}.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cream/90">
              <ShieldCheck className="size-4" aria-hidden /> Licensed &amp; insured
            </p>
            <div className="mt-6">
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-cream/25 px-4 py-2.5 text-sm font-semibold text-cream/90 transition-colors hover:border-cream/60 hover:text-cream"
              >
                <Instagram className="size-4" aria-hidden />
                Follow our work on Instagram
              </a>
            </div>
          </div>

          <div>
            <h2 className="eyebrow font-sans text-cream/60">Services</h2>
            <ul className="mt-5 space-y-3">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link href={servicePath(service)} className={linkClass}>
                    {service.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="eyebrow font-sans text-cream/60">Company</h2>
            <ul className="mt-5 space-y-3">
              {footerCompanyLinks.map((item) => (
                <li key={item.path}>
                  <Link href={item.path} className={linkClass}>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="eyebrow font-sans text-cream/60">Get in touch</h2>
            <ul className="mt-5 space-y-4">
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-cream/60" aria-hidden />
                <a href={siteConfig.phone.href} className="font-semibold text-cream hover:underline">
                  {siteConfig.phone.display}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-cream/60" aria-hidden />
                <a href={mailtoHref} className={`${linkClass} break-all`}>
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex gap-3 text-cream/75">
                <Clock className="mt-0.5 size-4 shrink-0 text-cream/60" aria-hidden />
                <span>
                  {siteConfig.hours.display}
                  <br />
                  <span className="text-sm text-cream/60">Closed weekends</span>
                </span>
              </li>
              <li className="flex gap-3 text-cream/75">
                <MapPin className="mt-0.5 size-4 shrink-0 text-cream/60" aria-hidden />
                <span>{siteConfig.serviceArea.long}</span>
              </li>
            </ul>
            <Button asChild variant="onDark" size="lg" className="mt-7 w-full sm:w-auto">
              <Link href="/contact">
                Get a Free Estimate <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/*
        Oversized outlined wordmark (decorative). Drawn as SVG with textLength so
        it always spans exactly the content width at any screen size, instead of
        overflowing and getting cut off.
      */}
      <div aria-hidden className="container-site pb-6 text-cream/35 md:pb-10">
        <svg viewBox="0 0 1000 116" className="block h-auto w-full select-none" focusable="false">
          <text
            x="0"
            y="110"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
            fontSize="146"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            className="font-display font-black uppercase [font-stretch:125%]"
          >
            Westside
          </text>
        </svg>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-site flex flex-col gap-2 py-6 text-sm text-cream/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            <span>Serving {siteConfig.serviceArea.boroughs.join(', ')}</span>
            <Link href="/privacy" className="underline-offset-4 hover:text-cream hover:underline">
              Privacy policy
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
