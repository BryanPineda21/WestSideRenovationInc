import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Clock, Instagram, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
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

/** Real job photos for the hero collage (ROADMAP D6: no AI images here). */
const heroPhotos = {
  main: { src: '/icestudios.png', alt: 'Westside Renovation crew painting a large studio space', caption: 'Studio renovation' },
  top: { src: '/cabinetinstallation.png', alt: 'Glass-front cabinets being installed by our crew', caption: 'Cabinet installation' },
  bottom: { src: '/floorsanding2.jpeg', alt: 'Staircase after refinishing and staining', caption: 'Stair refinishing' },
};

function PhotoCaption({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute bottom-3 left-3 rounded-full bg-palace/80 px-3 py-1 text-xs font-semibold text-cream backdrop-blur-sm">
      {children}
    </span>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-palace text-cream">
      <div aria-hidden className="pointer-events-none absolute -top-48 right-[-12%] h-[34rem] w-[34rem] rounded-full bg-jagger/55 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute bottom-[-14rem] left-[-10%] h-[30rem] w-[30rem] rounded-full bg-azure/60 blur-3xl" />

      <div className="container-site relative grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-24">
        <div>
          <p className="eyebrow text-cream/80">
            {siteConfig.name} · Since {siteConfig.foundingYear}
          </p>
          <h1 className="mt-5 text-display text-cream">Renovation and remodeling across New York City</h1>
          <p className="mt-6 max-w-xl text-lead text-cream/85">
            Kitchens and bathrooms, painting, floors, electrical, plumbing and more, done carefully by a licensed,
            insured local team. Homes and businesses in all 5 boroughs.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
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
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-cream/75">
            <li className="inline-flex items-center gap-2">
              <ShieldCheck className="size-4" aria-hidden /> Licensed &amp; insured
            </li>
            <li className="inline-flex items-center gap-2">
              <Clock className="size-4" aria-hidden /> {siteConfig.hours.display}
            </li>
          </ul>
        </div>

        {/* Collage of real job photos. On phones only the main photo shows. */}
        <div className="grid gap-3 sm:grid-cols-[1.6fr_1fr] sm:grid-rows-2 lg:gap-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl ring-1 ring-cream/10 sm:row-span-2 sm:aspect-auto sm:min-h-[26rem]">
            <Image
              src={heroPhotos.main.src}
              alt={heroPhotos.main.alt}
              fill
              priority
              className="object-cover"
              sizes="(min-width: 1024px) 32vw, (min-width: 640px) 60vw, 100vw"
            />
            <PhotoCaption>{heroPhotos.main.caption}</PhotoCaption>
          </div>
          {[heroPhotos.top, heroPhotos.bottom].map((photo) => (
            <div key={photo.src} className="relative hidden overflow-hidden rounded-xl ring-1 ring-cream/10 sm:block">
              <Image src={photo.src} alt={photo.alt} fill className="object-cover" sizes="(min-width: 1024px) 18vw, 35vw" />
              <PhotoCaption>{photo.caption}</PhotoCaption>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** One project gets a wide feature row; two or more get a grid. */
function FeaturedWork({ projects }: { projects: PublicProject[] }) {
  const instagramLink = (
    <Button asChild variant="outline">
      <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer">
        <Instagram /> More on Instagram
      </a>
    </Button>
  );

  return (
    <Section>
      <SectionHeader
        align="left"
        eyebrow="Our work"
        title="Recent projects"
        description="A look at jobs we’ve completed for clients around the city."
        action={
          projects.length > 0 ? (
            <Button asChild variant="outline">
              <Link href="/projects">
                View all projects <ArrowRight />
              </Link>
            </Button>
          ) : undefined
        }
      />

      {projects.length === 0 && (
        <div className="rounded-xl border border-dashed border-ink-300 bg-ink-50 p-10 text-center">
          <p className="text-lead text-ink-600">Our latest photos are on Instagram while we update the gallery.</p>
          <div className="mt-6 flex justify-center">{instagramLink}</div>
        </div>
      )}

      {projects.length === 1 && (
        <Link
          href={`/projects/${projects[0].id}`}
          className="group grid overflow-hidden rounded-xl border border-ink-200 bg-card shadow-card transition-shadow hover:shadow-card-hover md:grid-cols-[1.4fr_1fr]"
        >
          <div className="relative aspect-[4/3] bg-ink-100 md:aspect-auto md:min-h-[24rem]">
            {projects[0].images[0] && (
              <Image
                src={projects[0].images[0]}
                alt={projects[0].title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                sizes="(min-width: 768px) 58vw, 100vw"
              />
            )}
          </div>
          <div className="flex flex-col justify-center p-7 md:p-10">
            <span className="w-fit rounded-full bg-azure/8 px-3 py-1 text-xs font-semibold text-azure">
              {projects[0].category}
            </span>
            <h3 className="mt-4 text-h2 group-hover:text-azure">{projects[0].title}</h3>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-ink-600">
              <MapPin className="size-4" aria-hidden /> {projects[0].location}
            </p>
            {projects[0].description && <p className="mt-5 line-clamp-4 text-ink-600">{projects[0].description}</p>}
            <span className="mt-7 inline-flex items-center gap-1.5 font-semibold text-azure">
              See the project
              {projects[0].images.length > 1 ? ` (${projects[0].images.length} photos)` : ''}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </div>
        </Link>
      )}

      {projects.length > 1 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} priority={index < 3} />
          ))}
        </div>
      )}

      {projects.length > 0 && <div className="mt-8 flex justify-center sm:justify-start">{instagramLink}</div>}
    </Section>
  );
}

function ServiceArea() {
  return (
    <Section>
      <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div>
          <p className="eyebrow text-matisse">Service area</p>
          <h2 className="mt-3 text-h2">Proudly serving all 5 boroughs</h2>
          <p className="mt-5 max-w-xl text-lead text-ink-600">
            We’re a New York team that has worked in apartments, houses, offices and storefronts across the city since{' '}
            {siteConfig.foundingYear}. Wherever you are in the five boroughs, we can come to you.
          </p>
          <ul className="mt-7 flex flex-wrap gap-2">
            {siteConfig.serviceArea.boroughs.map((borough) => (
              <li
                key={borough}
                className="inline-flex items-center gap-1.5 rounded-full border border-ink-300 bg-card px-4 py-2 text-sm font-semibold text-palace"
              >
                <MapPin className="size-3.5 text-matisse" aria-hidden />
                {borough}
              </li>
            ))}
          </ul>
          <Link href="/about" className="mt-7 inline-flex items-center gap-1.5 font-semibold text-azure hover:underline">
            About our team <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <div className="rounded-xl border border-ink-200 bg-card p-7 shadow-card md:p-9">
          <h3 className="text-h3">Talk to us about your project</h3>
          <dl className="mt-6 space-y-4">
            <div className="flex gap-3">
              <dt className="sr-only">Phone</dt>
              <Phone className="mt-0.5 size-5 shrink-0 text-matisse" aria-hidden />
              <dd>
                <a href={siteConfig.phone.href} className="text-lg font-semibold text-palace hover:text-azure">
                  {siteConfig.phone.display}
                </a>
              </dd>
            </div>
            <div className="flex gap-3">
              <dt className="sr-only">Hours</dt>
              <Clock className="mt-0.5 size-5 shrink-0 text-matisse" aria-hidden />
              <dd className="text-ink-600">
                {siteConfig.hours.display}
                <br />
                Closed weekends
              </dd>
            </div>
          </dl>
          <Button asChild size="lg" className="mt-7 w-full">
            <Link href="/contact">
              Request a free estimate <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </Section>
  );
}

export default async function HomePage() {
  const featuredProjects = await getFeaturedProjects(6);

  return (
    <>
      <Hero />

      <section aria-label="Why choose us" className="border-b border-ink-200 bg-background">
        <div className="container-site py-10 md:py-12">
          <TrustBar />
        </div>
      </section>

      <Section tone="muted">
        <SectionHeader
          align="left"
          eyebrow="What we do"
          title="Services for every part of your space"
          description="One local team for remodeling, installation, finishes and repairs."
          action={
            <Button asChild variant="outline">
              <Link href="/services">
                All services <ArrowRight />
              </Link>
            </Button>
          }
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.slug} service={service} />
          ))}
        </div>
      </Section>

      <FeaturedWork projects={featuredProjects} />

      <Section tone="dark">
        <SectionHeader
          onDark
          eyebrow="How we work"
          title="A simple, clear process"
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
