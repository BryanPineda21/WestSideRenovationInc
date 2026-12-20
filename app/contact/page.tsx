import type { Metadata } from 'next';
import { Clock, Instagram, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import { EstimateForm } from '@/components/contact/EstimateForm';
import { Reveal, RevealGroup, RevealItem } from '@/components/motion/Reveal';
import { EntranceFade } from '@/components/motion/Entrance';
import { PageHero, Section } from '@/components/sections';
import { mailtoHref, siteConfig } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Contact Us & Free Estimates',
  description: `Get a free estimate from ${siteConfig.name}. Call ${siteConfig.phone.display}, email us, or send your project details. Serving all 5 boroughs, ${siteConfig.hours.display}.`,
  alternates: { canonical: '/contact' },
};

const smsHref = `sms:${siteConfig.phone.href.replace('tel:', '')}`;

const nextSteps = [
  { title: 'We get in touch', description: 'We reply during business hours by your preferred method.' },
  { title: 'We see the space', description: 'We talk through the details and visit if the job needs it.' },
  { title: 'You get an estimate', description: 'A free written estimate with scope, timeline and price.' },
];

function QuickActions() {
  const actions = [
    { icon: Phone, label: 'Call', value: siteConfig.phone.display, href: siteConfig.phone.href, primary: true },
    { icon: MessageSquare, label: 'Text', value: siteConfig.phone.display, href: smsHref },
    { icon: Mail, label: 'Email', value: siteConfig.email, href: mailtoHref, small: true },
  ];
  return (
    <ul className="grid gap-3">
      {actions.map(({ icon: Icon, label, value, href, primary, small }) => (
        <li key={label}>
          <a
            href={href}
            className={
              primary
                ? 'group flex items-center gap-4 bg-azure p-5 text-cream transition-colors hover:bg-palace'
                : 'group flex items-center gap-4 border border-ink-300 bg-card p-5 transition-colors hover:border-palace'
            }
          >
            <Icon className={primary ? 'size-6' : 'size-6 text-matisse'} aria-hidden />
            <span className="min-w-0">
              <span className={primary ? 'eyebrow block text-cream/70' : 'eyebrow block text-ink-600'}>{label}</span>
              <span
                className={
                  small
                    ? 'mt-1 block font-display text-[0.95rem] leading-tight font-bold [overflow-wrap:anywhere] sm:text-lg'
                    : 'mt-1 block font-display text-lg leading-tight font-bold [font-stretch:110%] md:text-xl'
                }
              >
                {value}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={['Let’s talk', 'about your', 'project.']}
        description="Call, text or email us, or send your project details below. Estimates are always free."
        breadcrumbs={[{ name: 'Contact' }]}
      />

      <Section>
        {/*
          Phones: quick actions, then the form, then details.
          Desktop: form on the left; quick actions and details stacked on the right.
        */}
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-14 lg:gap-y-10">
          <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
            <EntranceFade delay={0.35}>
              <p className="eyebrow mb-4 text-matisse">Fastest: call or text</p>
              <QuickActions />
            </EntranceFade>
          </div>

          <EntranceFade className="lg:col-span-7 lg:col-start-1 lg:row-span-2 lg:row-start-1" delay={0.4}>
            <EstimateForm />
          </EntranceFade>

          <div className="space-y-10 lg:col-span-5 lg:col-start-8 lg:row-start-2">

            <Reveal delay={0.1}>
              <dl className="border-t border-palace">
                <div className="grid grid-cols-[1.25rem_1fr] gap-x-4 border-b border-ink-300 py-5">
                  <dt className="contents">
                    <Clock className="mt-0.5 size-5 text-matisse" aria-hidden />
                    <span className="eyebrow text-ink-600">Hours</span>
                  </dt>
                  {siteConfig.hours.lines.map((line) => (
                    <dd key={line} className="col-start-2 mt-1">
                      {line}
                    </dd>
                  ))}
                  <dd className="col-start-2 mt-1 text-sm text-ink-600">No after-hours or emergency service.</dd>
                </div>
                <div className="grid grid-cols-[1.25rem_1fr] gap-x-4 border-b border-ink-300 py-5">
                  <dt className="contents">
                    <MapPin className="mt-0.5 size-5 text-matisse" aria-hidden />
                    <span className="eyebrow text-ink-600">Service area</span>
                  </dt>
                  <dd className="col-start-2 mt-1">{siteConfig.serviceArea.long}</dd>
                  <dd className="col-start-2 mt-1 text-sm text-ink-600">{siteConfig.serviceArea.boroughs.join(' · ')}</dd>
                </div>
                <div className="grid grid-cols-[1.25rem_1fr] gap-x-4 border-b border-ink-300 py-5">
                  <dt className="contents">
                    <Instagram className="mt-0.5 size-5 text-matisse" aria-hidden />
                    <span className="eyebrow text-ink-600">See our work</span>
                  </dt>
                  <dd className="col-start-2 mt-1">
                    <a
                      href={siteConfig.social.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-azure underline underline-offset-4"
                    >
                      @westsiderenovation on Instagram
                    </a>
                  </dd>
                </div>
              </dl>
            </Reveal>

            <div>
              <p className="eyebrow mb-2 text-matisse">What happens next</p>
              <RevealGroup>
                {nextSteps.map((step, index) => (
                  <RevealItem key={step.title} className="flex gap-5 border-b border-ink-300 py-5">
                    <span className="type-outline font-display text-4xl leading-none font-black text-azure [font-stretch:125%]">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-display font-bold uppercase [font-stretch:110%]">{step.title}</p>
                      <p className="mt-1 text-sm text-ink-600">{step.description}</p>
                    </div>
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
