import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight, Calendar, Camera, MapPin, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/motion/Reveal';
import { ProjectGallery } from '@/components/projects/ProjectGallery';
import { ShareButton } from '@/components/projects/ShareButton';
import { CTABanner, PageHero, ProjectCard, Section, SectionHeader } from '@/components/sections';
import { getAllProjects, getProjectById, getRelatedProjects, type PublicProject } from '@/lib/projects-server';
import { servicePath, services } from '@/lib/services';
import { siteConfig } from '@/lib/site-config';

// Project pages are pre-built and refreshed from Firestore every 5 minutes.
// New projects added in the admin get their page on first visit.
export const revalidate = 300;

type Params = { id: string };

export async function generateStaticParams(): Promise<Params[]> {
  const projects = await getAllProjects();
  return projects.map((project) => ({ id: project.id }));
}

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : null;

const summary = (project: PublicProject) =>
  project.description.trim().length > 40
    ? project.description.trim().slice(0, 155)
    : `${project.category} project by ${siteConfig.name} in ${project.location}.`;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) return { title: 'Project not found', robots: { index: false } };
  const description = summary(project);
  return {
    title: `${project.title} · ${project.category}`,
    description,
    alternates: { canonical: `/projects/${project.id}` },
    openGraph: {
      title: `${project.title} | ${siteConfig.shortName}`,
      description,
      url: `/projects/${project.id}`,
      type: 'article',
      ...(project.images[0] ? { images: [{ url: project.images[0], alt: project.title }] } : {}),
    },
  };
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) notFound();

  const related = await getRelatedProjects(project, 3);
  const service = services.find((s) => s.shortName === project.category);
  const completed = formatDate(project.completedDate);

  const facts = [
    { icon: Tag, label: 'Service', value: project.category, href: service ? servicePath(service) : undefined },
    { icon: MapPin, label: 'Location', value: project.location },
    ...(completed ? [{ icon: Calendar, label: 'Completed', value: completed }] : []),
    { icon: Camera, label: 'Photos', value: String(project.images.length) },
  ];

  return (
    <>
      <PageHero
        size="h1"
        eyebrow={project.category}
        title={project.title}
        breadcrumbs={[{ name: 'Projects', path: '/projects' }, { name: project.title }]}
        image={project.images[0] ? { src: project.images[0], alt: `${project.title}, main photo` } : undefined}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow text-matisse">About this project</p>
            <div className="mt-5 space-y-4 text-lead text-ink-600 whitespace-pre-line">
              {project.description || `A ${project.category.toLowerCase()} project in ${project.location}.`}
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <ShareButton title={project.title} />
              <Button asChild variant="ghost" size="lg">
                <Link href="/projects">
                  All projects <ArrowRight />
                </Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.15} className="lg:col-span-5">
            <dl className="border-t border-palace">
              {facts.map(({ icon: Icon, label, value, href }) => (
                <div key={label} className="flex items-center justify-between gap-6 border-b border-ink-300 py-5">
                  <dt className="inline-flex items-center gap-3 text-ink-600">
                    <Icon className="size-4 text-matisse" aria-hidden /> {label}
                  </dt>
                  <dd className="text-right font-display font-bold uppercase [font-stretch:110%]">
                    {href ? (
                      <Link href={href} className="inline-flex items-center gap-1 text-azure hover:underline">
                        {value} <ArrowUpRight className="size-4" aria-hidden />
                      </Link>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 bg-palace p-7 text-cream">
              <p className="font-display text-xl font-black uppercase [font-stretch:120%]">Want something similar?</p>
              <p className="mt-2 text-cream/75">We’ll take a look at your space and give you a free written estimate.</p>
              <Button asChild variant="onDark" size="lg" className="mt-6 w-full">
                <Link href={service ? `/contact?service=${service.slug}` : '/contact'}>
                  Get a Free Estimate <ArrowRight />
                </Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </Section>

      {project.images.length > 1 && (
        <Section tone="muted">
          <SectionHeader eyebrow="Gallery" title="Every angle" description="Tap any photo to view it full screen." />
          <ProjectGallery title={project.title} images={project.images} />
        </Section>
      )}

      {related.length > 0 && (
        <Section>
          <SectionHeader
            eyebrow="More work"
            title={`More ${project.category.toLowerCase()}`}
            action={
              <Button asChild variant="outline" size="lg">
                <Link href={`/projects?category=${encodeURIComponent(project.category)}`}>
                  See all <ArrowRight />
                </Link>
              </Button>
            }
          />
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((other) => (
              <ProjectCard key={other.id} project={other} />
            ))}
          </div>
        </Section>
      )}

      <CTABanner />
    </>
  );
}
