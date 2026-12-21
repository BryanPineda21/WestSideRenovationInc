import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Clock, Instagram, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ImageWipe, Reveal } from '@/components/motion/Reveal';
import { EntranceFade, EntranceLines, EntranceWipe } from '@/components/motion/Entrance';
import { Marquee } from '@/components/motion/Marquee';
import {
  CTABanner,
  ProcessSteps,
  ProjectCard,
  Section,
  SectionHeader,
  ServiceCard,
  TestimonialGrid,
  TrustBar,
} from '@/components/sections';
import { getFeaturedProjects, type PublicProject } from '@/lib/projects-server';
import { services } from '@/lib/services';
import { siteConfig } from '@/lib/site-config';
import { testimonials } from '@/lib/testimonials';

// Refresh featured projects from Firestore at most every 5 minutes (ISR).
export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

/** Real job photos (ROADMAP D6: no AI images in the hero). */
const heroPhotos = {
  main: { src: '/images/work/studio-renovation.jpg', alt: 'Westside Renovation crew painting a large studio space', caption: 'Studio renovation' },
  side: { src: '/images/work/cabinet-installation.jpg', alt: 'Glass-front cabinets being installed by our crew', caption: 'Cabinet installation' },
};

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute bottom-4 left-4 bg-cream px-3 py-1.5 font-display text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-palace [font-stretch:112%]">
      {children}
    </span>
  );
}

function Hero() {
  return (
    <section className="overflow-hidden bg-background">
      <div className="container-site pt-10 pb-16 md:pt-14 md:pb-24">
        <EntranceFade className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-300 pb-5">
          <p className="eyebrow text-matisse">
            {siteConfig.name} — New York City since {siteConfig.foundingYear}
          </p>
          <p className="eyebrow hidden text-ink-600 sm:block">Licensed &amp; insured · All 5 boroughs</p>
        </EntranceFade>

        <h1 className="mt-8 text-mega md:mt-12">
          <EntranceLines
            delay={0.05}
            lines={[
              'Renovation',
              <span key="2" className="text-azure">
                done right.
              </span>,
            ]}
          />
        </h1>

        <div className="mt-12 grid gap-6 md:mt-16 lg:grid-cols-12 lg:gap-8">
          <EntranceWipe delay={0.2} className="aspect-[4/3] lg:col-span-7 lg:aspect-auto lg:min-h-[34rem]">
            <Image
              src={heroPhotos.main.src}
              alt={heroPhotos.main.alt}
              fill
              priority
              className="object-cover"
              sizes="(min-width: 1024px) 55vw, 100vw"
            />
            <Caption>{heroPhotos.main.caption}</Caption>
          </EntranceWipe>

          <div className="flex flex-col gap-8 lg:col-span-5">
            <EntranceFade delay={0.35}>
              <p className="text-lead text-ink-600">
                Kitchens and bathrooms, painting, floors, electrical, plumbing and more, handled by one licensed, insured
                local team for homes and businesses across all 5 boroughs.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="xl">
                  <Link href="/contact">
                    Get a Free Estimate <ArrowRight />
                  </Link>
                </Button>
                <Button asChild size="xl" variant="outline">
                  <a href={siteConfig.phone.href}>
                    <Phone /> {siteConfig.phone.display}
                  </a>
                </Button>
              </div>
              <p className="mt-5 inline-flex items-center gap-2 text-sm text-ink-600">
                <Clock className="size-4" aria-hidden /> {siteConfig.hours.display}
              </p>
            </EntranceFade>

            <EntranceWipe delay={0.45} className="hidden aspect-[4/3] flex-1 sm:block">
              <Image
                src={heroPhotos.side.src}
                alt={heroPhotos.side.alt}
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 38vw, 100vw"
              />
              <Caption>{heroPhotos.side.caption}</Caption>
            </EntranceWipe>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturedWork({ projects }: { projects: PublicProject[] }) {
  const instagramButton = (
    <Button asChild variant="outline" size="lg">
      <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer">
        <Instagram /> More on Instagram
      </a>
    </Button>
  );

  return (
    <Section>
      <SectionHeader
        index="02"
        eyebrow="Our work"
        title={
          <>
            Recent
            <br />
            projects
          </>
        }
        description="A look at jobs we’ve completed for clients around the city."
        action={
          projects.length > 0 ? (
            <Button asChild variant="outline" size="lg">
              <Link href="/projects">
                All projects <ArrowRight />
              </Link>
            </Button>
          ) : undefined
        }
      />

      {projects.length === 0 && (
        <Reveal className="border border-dashed border-ink-500 p-10 text-center">
          <p className="text-lead text-ink-600">Our latest photos are on Instagram while we update the gallery.</p>
          <div className="mt-6 flex justify-center">{instagramButton}</div>
        </Reveal>
      )}

      {projects.length === 1 && (
        <Link href={`/projects/${projects[0].slug}`} className="group grid gap-8 lg:grid-cols-12 lg:gap-12">
          <ImageWipe className="aspect-[4/3] bg-ink-100 lg:col-span-8">
            {projects[0].photos[0] && (
              <Image
                src={projects[0].photos[0].url}
                alt={projects[0].photos[0].alt}
                fill
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                sizes="(min-width: 1024px) 62vw, 100vw"
              />
            )}
          </ImageWipe>
          <Reveal delay={0.2} className="flex flex-col justify-end lg:col-span-4">
            <p className="eyebrow text-matisse">{projects[0].category}</p>
            <h3 className="mt-4 text-h2 uppercase group-hover:text-azure">{projects[0].title}</h3>
            <p className="mt-4 inline-flex items-center gap-1.5 text-ink-600">
              <MapPin className="size-4" aria-hidden /> {projects[0].location}
            </p>
            {projects[0].description && <p className="mt-5 line-clamp-4 text-ink-600">{projects[0].description}</p>}
            <span className="mt-8 inline-flex items-center gap-3 font-display text-sm font-bold uppercase tracking-[0.08em] [font-stretch:112%]">
              <span className="inline-flex size-12 items-center justify-center rounded-full bg-palace text-cream transition-colors group-hover:bg-azure">
                <ArrowUpRight className="size-5 transition-transform group-hover:rotate-45" aria-hidden />
              </span>
              See the project
              {projects[0].photos.length > 1 ? ` · ${projects[0].photos.length} photos` : ''}
            </span>
          </Reveal>
        </Link>
      )}

      {projects.length > 1 && (
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <Reveal key={project.id} delay={(index % 3) * 0.1}>
              <ProjectCard project={project} priority={index < 3} />
            </Reveal>
          ))}
        </div>
      )}

      {projects.length > 0 && <div className="mt-12">{instagramButton}</div>}
    </Section>
  );
}

function ServiceArea() {
  return (
    <Section>
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <SectionHeader
            index="04"
            eyebrow="Service area"
            title={
              <>
                All five
                <br />
                boroughs
              </>
            }
            description={`We’ve worked in apartments, houses, offices and storefronts across New York City since ${siteConfig.foundingYear}. Wherever you are in the five boroughs, we come to you.`}
            className="mb-10 md:mb-10"
          />
          <Reveal className="border border-ink-300 bg-card p-7 md:p-8">
            <p className="font-display text-lg font-bold uppercase [font-stretch:112%]">Talk to us about your project</p>
            <a
              href={siteConfig.phone.href}
              className="mt-5 flex items-center gap-3 font-display text-2xl font-black [font-stretch:115%] hover:text-azure md:text-3xl"
            >
              <Phone className="size-6 text-matisse" aria-hidden /> {siteConfig.phone.display}
            </a>
            <p className="mt-3 text-ink-600">{siteConfig.hours.display} · Closed weekends</p>
            <p className="mt-1 inline-flex items-center gap-2 text-ink-600">
              <ShieldCheck className="size-4" aria-hidden /> Licensed &amp; insured
            </p>
            <Button asChild size="lg" className="mt-7 w-full">
              <Link href="/contact">
                Request a free estimate <ArrowRight />
              </Link>
            </Button>
          </Reveal>
        </div>

        {/* Oversized borough list: fills from outline to solid on hover. */}
        <ul className="self-center lg:col-span-7" aria-label="Boroughs we serve">
          {siteConfig.serviceArea.boroughs.map((borough, index) => (
            <li key={borough} className="border-b border-ink-300 first:border-t">
              <Reveal delay={index * 0.06} className="group flex items-center justify-between py-4 md:py-5">
                <span className="font-display text-[clamp(2.25rem,1rem+4.5vw,5rem)] leading-none font-black uppercase type-outline text-palace transition-colors duration-300 [font-stretch:125%] group-hover:type-solid">
                  {borough}
                </span>
                <MapPin className="size-6 shrink-0 text-matisse opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export default async function HomePage() {
  const featuredProjects = await getFeaturedProjects(6);

  return (
    <>
      <Hero />

      {/* Band of service names in big type. */}
      <section aria-label="Our services at a glance" className="bg-palace py-8 text-cream md:py-10">
        <Marquee
          items={services.map((service) => service.shortName)}
          className="font-display text-[clamp(2.25rem,1.2rem+4vw,5rem)] leading-none font-black uppercase [font-stretch:125%]"
        />
      </section>

      <section aria-label="Why choose us" className="border-b border-ink-300 bg-background">
        <div className="container-site py-4">
          <TrustBar />
        </div>
      </section>

      <Section tone="muted">
        <SectionHeader
          index="01"
          eyebrow="What we do"
          title={
            <>
              Everything
              <br />
              your space needs
            </>
          }
          description="One local team for remodeling, installation, finishes and repairs."
          action={
            <Button asChild variant="outline" size="lg">
              <Link href="/services">
                All services <ArrowRight />
              </Link>
            </Button>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal key={service.slug} delay={(index % 3) * 0.08}>
              <ServiceCard service={service} index={String(index + 1).padStart(2, '0')} />
            </Reveal>
          ))}
        </div>
      </Section>

      <FeaturedWork projects={featuredProjects} />

      <Section tone="dark">
        <SectionHeader
          onDark
          index="03"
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

      {testimonials.length >= 2 && (
        <Section tone="muted">
          <SectionHeader eyebrow="Testimonials" title="What our clients say" />
          <TestimonialGrid testimonials={testimonials} />
        </Section>
      )}

      <ServiceArea />

      <CTABanner />
    </>
  );
}
