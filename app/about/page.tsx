import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ImageWipe, LineReveal, Reveal, RevealGroup, RevealItem } from '@/components/motion/Reveal';
import { CTABanner, PageHero, Section, SectionHeader } from '@/components/sections';
import { servicePath, services } from '@/lib/services';
import { siteConfig } from '@/lib/site-config';
import { team } from '@/lib/team';

export const metadata: Metadata = {
  title: 'About Us',
  description: `${siteConfig.name} has renovated homes, apartments and businesses across New York City since ${siteConfig.foundingYear}. Meet the team behind the work.`,
  alternates: { canonical: '/about' },
};

const yearsInBusiness = new Date().getFullYear() - siteConfig.foundingYear;

// Only confirmed facts (ROADMAP D7).
const facts = [
  { value: String(siteConfig.foundingYear), label: 'Founded in New York City' },
  { value: '5', label: 'Boroughs served' },
  { value: String(services.length), label: 'Services under one roof' },
  { value: 'Free', label: 'Written estimates' },
];

const values = [
  {
    title: 'Quality craftsmanship',
    description: 'Care in every detail, from preparing the space to the finishing touches.',
  },
  {
    title: 'Personal attention',
    description: 'We’re a small team, so you deal with the people doing the work, not a call center.',
  },
  {
    title: 'Reliable service',
    description: 'We show up when we say we will, keep the site clean and keep you updated.',
  },
  {
    title: 'Licensed & insured',
    description: 'Fully licensed and insured, for your peace of mind on every job.',
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title={['Built on', 'craft.']}
        description={`A New York renovation team that has been transforming homes, apartments and storefronts across all 5 boroughs since ${siteConfig.foundingYear}.`}
        breadcrumbs={[{ name: 'About' }]}
        image={{ src: '/images/work/studio-renovation.jpg', alt: 'The Westside Renovation crew at work on a studio renovation' }}
      />

      {/* Story */}
      <Section>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-6 flex items-center gap-3 text-matisse">
              <span className="text-palace">01</span>
              <span aria-hidden className="h-px w-8 bg-matisse/50" />
              Our story
            </p>
            <h2 className="text-h2">
              <LineReveal lines={['We don’t just', 'renovate spaces.', 'We make them', 'work for you.']} />
            </h2>
            <Reveal delay={0.2} className="mt-10 max-w-2xl space-y-5 text-lead text-ink-600">
              <p>
                {siteConfig.name} was founded in {siteConfig.foundingYear} with a simple idea: do careful, honest work
                and treat every home like our own. For {yearsInBusiness}+ years we’ve done exactly that for homeowners,
                landlords and businesses across New York City.
              </p>
              <p>
                We’re a small, hands-on team. The people you meet at the estimate are the people who do the work, from
                kitchens and bathrooms to paint, floors, electrical and plumbing.
              </p>
            </Reveal>
          </div>

          <RevealGroup className="self-end border-t border-palace lg:col-span-5">
            {facts.map((fact) => (
              <RevealItem key={fact.label} className="flex items-baseline justify-between gap-6 border-b border-ink-300 py-6">
                <span className="font-display text-5xl leading-none font-black [font-stretch:125%] md:text-6xl">{fact.value}</span>
                <span className="text-right text-ink-600">{fact.label}</span>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </Section>

      {/* Team */}
      <Section tone="muted">
        <SectionHeader
          index="02"
          eyebrow="The team"
          title={
            <>
              The people
              <br />
              behind the work
            </>
          }
          description="When you hire Westside, you work directly with us."
        />
        <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
          {team.map((member, index) => (
            <article key={member.name}>
              <ImageWipe delay={index * 0.15} className="aspect-[4/5] bg-ink-200">
                <Image
                  src={member.photo.src}
                  alt={member.photo.alt}
                  fill
                  className="object-cover object-top"
                  sizes="(min-width: 768px) 45vw, 100vw"
                />
              </ImageWipe>
              <Reveal delay={0.1 + index * 0.15} className="flex flex-col gap-4 border-b border-ink-300 py-6">
                <div>
                  <h3 className="font-display text-3xl leading-none font-black uppercase [font-stretch:125%] md:text-4xl">
                    {member.name}
                  </h3>
                  <p className="mt-3 text-ink-600">{member.role}</p>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {member.skills.map((skill) => (
                    <li
                      key={skill}
                      className="border border-ink-300 bg-card px-3 py-1.5 font-display text-[0.6875rem] font-bold uppercase tracking-[0.1em] [font-stretch:110%]"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </article>
          ))}
        </div>
      </Section>

      {/* Values */}
      <Section tone="dark">
        <SectionHeader
          onDark
          index="03"
          eyebrow="Why choose us"
          title={
            <>
              How we
              <br />
              do business
            </>
          }
        />
        <RevealGroup className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value, index) => (
            <RevealItem key={value.title} className="border-t border-cream/20 pt-6">
              <span aria-hidden className="type-outline block font-display text-7xl leading-none font-black text-cream/60 [font-stretch:125%]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-8 text-h3 uppercase">{value.title}</h3>
              <p className="mt-3 text-cream/75">{value.description}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </Section>

      {/* Motto */}
      <section className="bg-background">
        <div className="container-site section-y">
          <figure>
            <blockquote className="font-display text-[clamp(1.9rem,0.9rem+3.4vw,4rem)] leading-[0.98] font-black uppercase [font-stretch:120%]">
              <LineReveal
                lines={[
                  '“We don’t just build',
                  'structures.',
                  <span key="3" className="text-azure">
                    We craft homes
                  </span>,
                  <span key="4" className="text-azure">
                    that tell your story.”
                  </span>,
                ]}
              />
            </blockquote>
            <Reveal delay={0.4}>
              <figcaption className="mt-8 eyebrow text-ink-600">— {team[0].name}, founder</figcaption>
            </Reveal>
          </figure>
        </div>
      </section>

      {/* What we do */}
      <Section tone="muted" size="sm">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <Reveal>
            <p className="eyebrow text-matisse">What we do</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={servicePath(service)}
                    className="inline-flex items-center gap-1.5 border border-ink-300 bg-card px-4 py-2.5 font-display text-[0.8125rem] font-bold uppercase tracking-[0.06em] [font-stretch:110%] transition-colors hover:border-palace hover:bg-palace hover:text-cream"
                  >
                    {service.shortName}
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/projects">
                See our work <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={siteConfig.phone.href}>
                <Phone /> {siteConfig.phone.display}
              </a>
            </Button>
          </Reveal>
        </div>
      </Section>

      <CTABanner />
    </>
  );
}
