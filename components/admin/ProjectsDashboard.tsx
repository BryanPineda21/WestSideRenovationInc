'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink, ImageOff, Loader2, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { projectService, type Project } from '@/lib/projects';
import { refreshPublicProjects } from '@/app/admin/actions';
import { projectCategories } from '@/lib/services';
import { cn } from '@/lib/utils';

const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Accessible on/off switch for the "featured on homepage" flag. */
function FeaturedSwitch({
  checked,
  busy,
  onChange,
  label,
}: {
  checked: boolean;
  busy: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={busy}
      onClick={onChange}
      className={cn(
        'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors disabled:opacity-60',
        checked ? 'border-azure bg-azure' : 'border-ink-500 bg-ink-200'
      )}
    >
      <span
        className={cn(
          'inline-flex size-5 items-center justify-center rounded-full bg-cream shadow transition-transform',
          checked ? 'translate-x-6' : 'translate-x-1'
        )}
      >
        {busy ? <Loader2 className="size-3 animate-spin text-azure" /> : checked ? <Star className="size-3 fill-azure text-azure" /> : null}
      </span>
    </button>
  );
}

/** Projects list for the admin (ROADMAP F10.2, F10.4, F10.6). */
export function ProjectsDashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setProjects(await projectService.getAllProjects());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not load projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter(
      (p) =>
        (category === 'All' || p.category === category) &&
        (!q || [p.title, p.location, p.description, p.category].some((v) => v.toLowerCase().includes(q)))
    );
  }, [projects, query, category]);

  const stats = [
    { label: 'Projects', value: projects.length },
    { label: 'Featured on homepage', value: projects.filter((p) => p.featured).length },
    { label: 'Photos', value: projects.reduce((sum, p) => sum + (p.images?.length ?? 0), 0) },
  ];

  const toggleFeatured = async (project: Project) => {
    if (!project.id) return;
    setBusyId(project.id);
    const next = !project.featured;
    try {
      await projectService.updateProject(project.id, { featured: next });
      setProjects((prev) => prev.map((p) => (p.id === project.id ? { ...p, featured: next } : p)));
      const { refreshed } = await refreshPublicProjects().catch(() => ({ refreshed: false }));
      toast.success(next ? `“${project.title}” is now featured` : `“${project.title}” is no longer featured`, {
        description: refreshed ? 'The homepage is updated.' : 'The homepage updates within about 5 minutes.',
      });
    } catch (error) {
      toast.error('Could not update the project', { description: error instanceof Error ? error.message : undefined });
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete?.id) return;
    setDeleting(true);
    try {
      await projectService.deleteProject(toDelete.id);
      setProjects((prev) => prev.filter((p) => p.id !== toDelete.id));
      await refreshPublicProjects().catch(() => undefined);
      toast.success(`Deleted “${toDelete.title}”`);
      setToDelete(null);
    } catch (error) {
      toast.error('Could not delete the project', { description: error instanceof Error ? error.message : undefined });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="container-site py-10 md:py-14">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-matisse">Admin</p>
          <h1 className="mt-2 text-h2">Projects</h1>
          <p className="mt-2 text-ink-600">Add, edit and feature the projects shown on the website.</p>
        </div>
        <Button asChild size="lg">
          <Link href="/admin/projects/new">
            <Plus /> Add project
          </Link>
        </Button>
      </div>

      <dl className="mt-8 grid grid-cols-3 border border-ink-300 bg-card">
        {stats.map((stat) => (
          <div key={stat.label} className="border-l border-ink-300 p-4 first:border-l-0 md:p-6">
            <dt className="text-xs text-ink-600 md:text-sm">{stat.label}</dt>
            <dd className="mt-1 font-display text-3xl font-black [font-stretch:120%] md:text-4xl">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search projects</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-600" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, location or description"
            className="h-11 w-full border border-ink-500 bg-card pr-3 pl-9 text-base focus:border-azure focus:outline-none focus:ring-2 focus:ring-azure/25"
          />
        </label>
        <label>
          <span className="sr-only">Filter by category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-11 w-full border border-ink-500 bg-card px-3 text-base sm:w-56 focus:border-azure focus:outline-none focus:ring-2 focus:ring-azure/25"
          >
            <option value="All">All categories</option>
            {projectCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-6 border border-ink-300 bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-3 p-16 text-ink-600" role="status">
            <Loader2 className="size-5 animate-spin" aria-hidden /> Loading projects…
          </div>
        ) : loadError ? (
          <div className="p-10 text-center">
            <p className="font-semibold text-danger">{loadError}</p>
            <Button variant="outline" className="mt-4" onClick={load}>
              Try again
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-xl font-black uppercase [font-stretch:115%]">
              {projects.length === 0 ? 'No projects yet' : 'No matches'}
            </p>
            <p className="mt-2 text-ink-600">
              {projects.length === 0 ? 'Add your first project to show it on the website.' : 'Try a different search or category.'}
            </p>
            {projects.length === 0 && (
              <Button asChild className="mt-6">
                <Link href="/admin/projects/new">
                  <Plus /> Add project
                </Link>
              </Button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-ink-300">
            {filtered.map((project) => {
              const cover = project.images?.[0];
              return (
                <li key={project.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center md:p-5">
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <div className="relative size-16 shrink-0 overflow-hidden bg-ink-100 md:size-20">
                      {cover ? (
                        <Image src={cover} alt="" fill className="object-cover" sizes="80px" />
                      ) : (
                        <ImageOff className="absolute inset-0 m-auto size-5 text-ink-600" aria-hidden />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg font-bold [font-stretch:110%]">{project.title}</p>
                      <p className="truncate text-sm text-ink-600">
                        {project.category} · {project.location} · {formatDate(project.completedDate)} ·{' '}
                        {project.images?.length ?? 0} photo{project.images?.length === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center gap-2">
                      <FeaturedSwitch
                        checked={project.featured}
                        busy={busyId === project.id}
                        onChange={() => toggleFeatured(project)}
                        label={`Feature “${project.title}” on the homepage`}
                      />
                      <span className="text-sm text-ink-600">Featured</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button asChild variant="ghost" size="icon" aria-label={`View “${project.title}” on the site`}>
                        <a href={`/projects/${project.id}`} target="_blank" rel="noopener noreferrer">
                          <ExternalLink />
                        </a>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/projects/edit/${project.id}`}>
                          <Pencil /> Edit
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setToDelete(project)}
                        aria-label={`Delete “${project.title}”`}
                        className="text-danger hover:bg-danger/10 hover:text-danger"
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <AlertDialog open={Boolean(toDelete)} onOpenChange={(open) => !open && !deleting && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{toDelete?.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the project from the website and permanently deletes its{' '}
              {toDelete?.images?.length ?? 0} photo{toDelete?.images?.length === 1 ? '' : 's'}. This can’t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Keep project</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                confirmDelete();
              }}
              disabled={deleting}
              className="bg-danger text-cream hover:bg-danger/90"
            >
              {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />} Delete project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

