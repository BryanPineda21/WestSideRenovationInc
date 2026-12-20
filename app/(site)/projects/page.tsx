import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Instagram } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/motion/Reveal';
import { EntranceFade } from '@/components/motion/Entrance';
import { CTABanner, PageHero, ProjectCard, Section } from '@/components/sections';
import { getAllProjects } from '@/lib/projects-server';
import { projectCategories } from '@/lib/services';
import { siteConfig } from '@/lib/site-config';
import { cn } from '@/lib/utils';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Our Projects',
  description: `Recent renovation, remodeling, painting, flooring and repair projects by ${siteConfig.name} in New York City.`,
  alternates: { canonical: '/projects' },
};

type SearchParams = Promise<{ category?: string | string[] }>;

export default async function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const [projects, params] = await Promise.all([getAllProjects(), searchParams]);
  const requested = typeof params.category === 'string' ? params.category : undefined;

  // Only offer filters for categories that actually have projects.
  const counts = new Map<string, number>();
  for (const project of projects) counts.set(project.category, (counts.get(project.category) ?? 0) + 1);
  const categories = projectCategories.filter((category) => counts.has(category));
  const active = requested && counts.has(requested) ? requested : undefined;
  const shown = active ? projects.filter((project) => project.category === active) : projects;

  const chip = (label: string, href: string, isActive: boolean, count: number) => (
    <Link
      key={label}
      href={href}
      scroll={false}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'inline-flex h-11 items-center gap-2 border px-4 font-display text-[0.8125rem] font-bold uppercase tracking-[0.06em] [font-stretch:110%] transition-colors',
        isActive ? 'border-palace bg-palace text-cream' : 'border-ink-300 bg-card text-palace hover:border-palace'
      )}
    >
      {label}
      <span className={cn('text-xs', isActive ? 'text-cream/70' : 'text-ink-600')}>{count}</span>
    </Link>
  );

  return (
    <>
      <PageHero
        eyebrow="Projects"
        title={['Our work,', 'up close.']}
        description="Real jobs completed by our crew for homes and businesses around New York City."
        breadcrumbs={[{ name: 'Projects' }]}
      />

      <Section>
        <h2 className="sr-only">{active ? `${active} projects` : 'All projects'}</h2>
        {projects.length > 0 && categories.length > 1 && (
          <nav aria-label="Filter projects by service" className="mb-12 flex flex-wrap gap-2">
            {chip('All', '/projects', !active, projects.length)}
            {categories.map((category) =>
              chip(category, `/projects?category=${encodeURIComponent(category)}`, active === category, counts.get(category) ?? 0)
            )}
          </nav>
        )}

        {shown.length > 0 ? (
          <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((project, index) =>
              // The first row is visible on load: animate it in CSS so it paints immediately.
              index < 3 ? (
                <EntranceFade key={project.id} delay={index * 0.08}>
                  <ProjectCard project={project} priority />
                </EntranceFade>
              ) : (
                <Reveal key={project.id} delay={(index % 3) * 0.08}>
                  <ProjectCard project={project} />
                </Reveal>
              )
            )}
            {/* With only a few projects, a prompt card keeps the grid from looking empty. */}
            {shown.length < 3 && (
              <Reveal delay={0.16}>
                <div className="flex aspect-[4/5] flex-col justify-between bg-palace p-8 text-cream">
                  <p className="font-display text-3xl leading-none font-black uppercase [font-stretch:125%] md:text-4xl">
                    Your project could be next.
                  </p>
                  <div className="space-y-3">
                    <Button asChild variant="onDark" size="lg" className="w-full">
                      <Link href="/contact">
                        Get a Free Estimate <ArrowRight />
                      </Link>
                    </Button>
                    <Button asChild variant="outlineOnDark" size="lg" className="w-full">
                      <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer">
                        <Instagram /> More on Instagram
                      </a>
                    </Button>
                  </div>
                </div>
              </Reveal>
            )}
          </div>
        ) : (
          <div className="border border-dashed border-ink-500 p-10 text-center md:p-16">
            <p className="font-display text-2xl font-black uppercase [font-stretch:120%]">
              {projects.length === 0 ? 'Gallery coming soon' : 'No projects in this category yet'}
            </p>
            <p className="mx-auto mt-3 max-w-lg text-ink-600">
              {projects.length === 0
                ? 'We’re updating our project gallery. In the meantime, see our latest work on Instagram.'
                : 'Try another category, or see our latest work on Instagram.'}
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              {projects.length > 0 && (
                <Button asChild size="lg">
                  <Link href="/projects">Show all projects</Link>
                </Button>
              )}
              <Button asChild variant="outline" size="lg">
                <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer">
                  <Instagram /> Instagram
                </a>
              </Button>
            </div>
          </div>
        )}
      </Section>

      <CTABanner />
    </>
  );
}
