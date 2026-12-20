import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Check, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Reveal, RevealGroup, RevealItem } from '@/components/motion/Reveal';
import {
  CTABanner,
  FAQ,
  PageHero,
  ProcessSteps,
  ProjectCard,
  Section,
  SectionHeader,
  ServiceCard,
  TestimonialGrid,
} from '@/components/sections';
import { getProjectsByCategory } from '@/lib/projects-server';
import { getServiceBySlug, otherServices, serviceFaqs, services, type Service } from '@/lib/services';
import { siteConfig } from '@/lib/site-config';
import { testimonialsForService } from '@/lib/testimonials';

// Pages are built at deploy time; their "recent projects" refresh every 5 minutes.
export const revalidate = 300;
export const dynamicParams = false;

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return {};
  const title = `${service.name} in New York City`;
  const description = `${service.intro} Licensed and insured, serving all 5 boroughs since ${siteConfig.foundingYear}. Free estimates.`;
  return {
    title,
    description,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      title: `${title} | ${siteConfig.shortName}`,
      description,
      url: `/services/${service.slug}`,
      ...(service.image ? { images: [{ url: service.image.src, alt: service.image.alt }] } : {}),
    },
  };
}

function serviceJsonLd(service: Service) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.intro,
    serviceType: service.name,
    url: `${siteConfig.url}/services/${service.slug}`,
    provider: { '@id': `${siteConfig.url}/#organization` },
    areaServed: siteConfig.serviceArea.boroughs.map((borough) => ({ '@type': 'AdministrativeArea', name: borough })),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: service.name,
      itemListElement: service.subServices.map((sub) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: sub.title, description: sub.description },
      })),
    },
  };
}

export default async function ServicePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const [projects, testimonials] = await Promise.all([
    getProjectsByCategory(service.shortName, 3),
    Promise.resolve(testimonialsForService(service.slug)),
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd(service)) }} />

      <PageHero
        eyebrow="Services"
        title={service.heroTitle}
        description={service.intro}
        image={service.image}
        breadcrumbs={[{ name: 'Services', path: '/services' }, { name: service.shortName }]}
        actions={
          <>
            <Button asChild variant="onDark" size="xl">
              <Link href={`/contact?service=${service.slug}`}>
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

      {/* What's included */}
      <Section>
        <SectionHeader
          index="01"
          eyebrow="What’s included"
          title={`Our ${service.shortName.toLowerCase()} services`}
          description="Here’s what we take care of. Not sure your project fits? Call us and ask."
        />
        <RevealGroup className="grid border-t border-ink-300 md:grid-cols-2">
          {service.subServices.map((sub, index) => {
            const Icon = sub.icon;
            return (
              <RevealItem
                key={sub.title}
                className="border-b border-ink-300 py-10 md:px-10 md:odd:border-r md:odd:pl-0 md:even:pr-0"
              >
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <span className="font-display text-sm font-bold text-ink-500 [font-stretch:112%]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-3 text-h3 uppercase">{sub.title}</h3>
                    <p className="mt-2 text-ink-600">{sub.description}</p>
                  </div>
                  <Icon className="size-8 shrink-0 text-matisse" strokeWidth={1.5} aria-hidden />
                </div>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {sub.features.map((feature) => (
                    <li
                      key={feature}
                      className="inline-flex items-center gap-1.5 border border-ink-300 bg-card px-3 py-1.5 text-sm font-medium text-palace"
                    >
                      <Check className="size-3.5 text-matisse" aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </Section>

      {/* Recent projects in this category, when there are any */}
      {projects.length > 0 && (
        <Section tone="muted">
          <SectionHeader
            index="02"
            eyebrow="Recent work"
            title={`${service.shortName} projects`}
            action={
              <Button asChild variant="outline" size="lg">
                <Link href="/projects">
                  All projects <ArrowRight />
                </Link>
              </Button>
            }
          />
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <Reveal key={project.id} delay={index * 0.1}>
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      <Section tone="dark">
        <SectionHeader
          onDark
          index={projects.length > 0 ? '03' : '02'}
          eyebrow="How we work"
          title={
            <>
              Simple.
              <br />
              Clear. Done.
            </>
          }
        />
        <ProcessSteps onDark />
      </Section>

      {testimonials.length >= 1 && (
        <Section tone="muted">
          <SectionHeader eyebrow="Testimonials" title="What clients say" />
          <TestimonialGrid testimonials={testimonials} min={1} />
        </Section>
      )}

      <Section>
        <SectionHeader
          index={projects.length > 0 ? '04' : '03'}
          eyebrow="FAQ"
          title="Good questions"
          description={
            <>
              Something else on your mind? Call{' '}
              <a href={siteConfig.phone.href} className="font-semibold text-azure underline underline-offset-4">
                {siteConfig.phone.display}
              </a>
              .
            </>
          }
        />
        <Reveal>
          <FAQ items={serviceFaqs(service)} className="max-w-4xl" />
        </Reveal>
      </Section>

      <CTABanner
        title={['Ready when', 'you are.']}
        description={`Tell us about your ${service.shortName.toLowerCase()} project and we’ll set up a free, no-pressure estimate.`}
      />

      <Section tone="muted">
        <SectionHeader eyebrow="More services" title="You might also need" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {otherServices(service)
            .slice(0, 4)
            .map((other) => (
              <ServiceCard key={other.slug} service={other} />
            ))}
        </div>
        <div className="mt-10">
          <Button asChild variant="outline" size="lg">
            <Link href="/services">
              See all services <ArrowRight />
            </Link>
          </Button>
        </div>
      </Section>
    </>
  );
}
