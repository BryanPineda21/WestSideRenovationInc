import type { MetadataRoute } from 'next';
import { getAllProjects } from '@/lib/projects-server';
import { servicePath, services } from '@/lib/services';
import { siteConfig } from '@/lib/site-config';

// Regenerated with the project data (ROADMAP F9.2).
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => `${siteConfig.url}${path}`;
  const projects = await getAllProjects();

  return [
    { url: url('/'), changeFrequency: 'weekly', priority: 1 },
    { url: url('/services'), changeFrequency: 'monthly', priority: 0.9 },
    ...services.map((service) => ({
      url: url(servicePath(service)),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    { url: url('/projects'), changeFrequency: 'weekly', priority: 0.8 },
    ...projects.map((project) => ({
      url: url(`/projects/${project.slug}`),
      lastModified: project.completedDate ? new Date(project.completedDate) : undefined,
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    })),
    { url: url('/about'), changeFrequency: 'yearly', priority: 0.6 },
    { url: url('/contact'), changeFrequency: 'yearly', priority: 0.7 },
    { url: url('/privacy'), changeFrequency: 'yearly', priority: 0.2 },
  ];
}
