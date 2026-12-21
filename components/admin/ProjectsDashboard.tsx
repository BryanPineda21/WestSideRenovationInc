'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  HardDrive,
  ImageOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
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
import { projectCategories } from '@/lib/services';
import { checkUnusedPhotos, refreshPublicProjects, removeUnusedPhotos } from '@/app/admin/actions';
import { cn } from '@/lib/utils';

const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const formatBytes = (bytes: number) =>
  bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** Accessible on/off switch. */
function Switch({
  checked,
  busy,
  onChange,
  label,
  icon,
}: {
  checked: boolean;
  busy: boolean;
  onChange: () => void;
  label: string;
  icon?: React.ReactNode;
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
        {busy ? <Loader2 className="size-3 animate-spin text-azure" /> : checked ? icon : null}
      </span>
    </button>
  );
}

/** Refreshes the public site after a change; returns whether it was instant. */
async function refreshSite() {
  const { refreshed } = await refreshPublicProjects().catch(() => ({ refreshed: false }));
  return refreshed;
}

/** Projects list for the admin (ROADMAP F10.2, F10.4, F10.6, B5.2, B5.3, B4.3). */
export function ProjectsDashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [busy, setBusy] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [cleanup, setCleanup] = useState<{ state: 'idle' | 'checking' | 'deleting' } & Partial<{ count: number; bytes: number; note: string }>>({
    state: 'idle',
  });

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

  const featured = useMemo(
    () =>
      projects
        .filter((p) => p.featured)
        .sort(
          (a, b) =>
            (a.featuredRank ?? 999) - (b.featuredRank ?? 999) || b.completedDate.getTime() - a.completedDate.getTime()
        ),
    [projects]
  );
  const legacy = projects.filter((p) => p.legacy);

  const stats = [
    { label: 'Projects', value: projects.length },
    { label: 'Live on site', value: projects.filter((p) => p.published && !p.legacy).length },
    { label: 'Featured', value: featured.length },
    { label: 'Photos', value: projects.reduce((sum, p) => sum + p.photos.length, 0) },
  ];

  const patch = (id: string, change: Partial<Project>) =>
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...change } : p)));

  const toggleFeatured = async (project: Project) => {
    setBusy(`featured:${project.id}`);
    const next = !project.featured;
    try {
      await projectService.setFeatured(project.id, next);
      patch(project.id, { featured: next, featuredRank: next ? project.featuredRank : null });
      const instant = await refreshSite();
      toast.success(next ? `“${project.title}” is now featured` : `“${project.title}” is no longer featured`, {
        description: instant ? 'The homepage is updated.' : 'The homepage updates within about 5 minutes.',
      });
    } catch (error) {
      toast.error('Could not update the project', { description: error instanceof Error ? error.message : undefined });
    } finally {
      setBusy(null);
    }
  };

  const togglePublished = async (project: Project) => {
    setBusy(`published:${project.id}`);
    const next = !project.published;
    try {
      await projectService.setPublished(project.id, next);
      patch(project.id, { published: next });
      await refreshSite();
      toast.success(next ? `“${project.title}” is live on the site` : `“${project.title}” is now a draft`, {
        description: next ? undefined : 'Visitors can no longer see it.',
      });
    } catch (error) {
      toast.error('Could not update the project', { description: error instanceof Error ? error.message : undefined });
    } finally {
      setBusy(null);
    }
  };

  const moveFeatured = async (index: number, delta: number) => {
    const order = featured.map((p) => p.id);
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    [order[index], order[target]] = [order[target], order[index]];
    setBusy('order');
    try {
      await projectService.setFeaturedOrder(order);
      setProjects((prev) => prev.map((p) => (order.includes(p.id) ? { ...p, featuredRank: order.indexOf(p.id) } : p)));
      await refreshSite();
    } catch (error) {
      toast.error('Could not save the order', { description: error instanceof Error ? error.message : undefined });
    } finally {
      setBusy(null);
    }
  };

  const upgradeAll = async () => {
    setUpgrading(true);
    try {
      for (const project of legacy) await projectService.upgradeProject(project);
      await load();
      await refreshSite();
      toast.success(`Upgraded ${legacy.length} project${legacy.length === 1 ? '' : 's'}`, {
        description: 'They now have readable web addresses and support photo descriptions and drafts.',
      });
    } catch (error) {
      toast.error('Upgrade failed', { description: error instanceof Error ? error.message : undefined });
    } finally {
      setUpgrading(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await projectService.deleteProject(toDelete);
      setProjects((prev) => prev.filter((p) => p.id !== toDelete.id));
      await refreshSite();
      toast.success(`Deleted “${toDelete.title}”`);
      setToDelete(null);
    } catch (error) {
      toast.error('Could not delete the project', { description: error instanceof Error ? error.message : undefined });
    } finally {
      setDeleting(false);
    }
  };

  const checkStorage = async () => {
    setCleanup({ state: 'checking' });
    const result = await checkUnusedPhotos().catch(() => ({ status: 'unavailable' as const, reason: 'Could not check storage.' }));
    if (result.status === 'ok') setCleanup({ state: 'idle', count: result.count, bytes: result.bytes });
    else setCleanup({ state: 'idle', note: result.status === 'unavailable' ? result.reason : undefined });
  };

  const deleteUnused = async () => {
    setCleanup((prev) => ({ ...prev, state: 'deleting' }));
    const result = await removeUnusedPhotos().catch(() => ({ status: 'unavailable' as const, reason: 'Could not delete photos.' }));
    if (result.status === 'deleted') {
      toast.success(`Deleted ${result.deleted} unused photo${result.deleted === 1 ? '' : 's'}`);
      setCleanup({ state: 'idle', count: 0, bytes: 0 });
    } else {
      setCleanup({ state: 'idle', note: result.status === 'unavailable' ? result.reason : undefined });
    }
  };

  return (
    <div className="container-site py-10 md:py-14">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-matisse">Admin</p>
          <h1 className="mt-2 text-h2">Projects</h1>
          <p className="mt-2 text-ink-600">Add, edit, feature and publish the projects shown on the website.</p>
        </div>
        <Button asChild size="lg">
          <Link href="/admin/projects/new">
            <Plus /> Add project
          </Link>
        </Button>
      </div>

      {legacy.length > 0 && (
        <div className="mt-8 flex flex-col gap-4 border border-azure bg-azure/5 p-5 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-3">
            <Sparkles className="mt-0.5 size-5 shrink-0 text-azure" aria-hidden />
            <div>
              <p className="font-semibold">
                {legacy.length} project{legacy.length === 1 ? ' needs' : 's need'} a one-time upgrade
              </p>
              <p className="text-sm text-ink-600">
                Adds a readable web address, photo descriptions and draft support. Until upgraded,{' '}
                {legacy.length === 1 ? 'it' : 'they'} may not appear on the public site.
              </p>
            </div>
          </div>
          <Button onClick={upgradeAll} disabled={upgrading} className="shrink-0">
            {upgrading ? <Loader2 className="animate-spin" /> : <Sparkles />} Upgrade now
          </Button>
        </div>
      )}

      <dl className="mt-8 grid grid-cols-2 border border-ink-300 bg-card md:grid-cols-4">
        {stats.map((stat, i) => (
          <div key={stat.label} className={cn('border-ink-300 p-4 md:p-6', i % 2 === 1 && 'border-l', i >= 2 && 'border-t md:border-t-0', i >= 1 && 'md:border-l')}>
            <dt className="text-xs text-ink-600 md:text-sm">{stat.label}</dt>
            <dd className="mt-1 font-display text-3xl font-black [font-stretch:120%] md:text-4xl">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {featured.length > 1 && (
        <section aria-labelledby="featured-order" className="mt-8 border border-ink-300 bg-card p-5 md:p-6">
          <h2 id="featured-order" className="font-display text-lg font-black uppercase [font-stretch:115%]">
            Homepage order
          </h2>
          <p className="mt-1 text-sm text-ink-600">Featured projects appear on the homepage in this order.</p>
          <ol className="mt-4 divide-y divide-ink-300 border-y border-ink-300">
            {featured.map((project, index) => (
              <li key={project.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="flex min-w-0 items-center gap-3">
                  <span className="w-6 text-center font-display font-black text-ink-600">{index + 1}</span>
                  <span className="truncate font-semibold">{project.title}</span>
                  {!project.published && <span className="text-xs font-semibold text-warning">Draft</span>}
                </span>
                <span className="flex shrink-0 gap-1">
                  <Button variant="ghost" size="icon" className="size-9" disabled={index === 0 || busy === 'order'} onClick={() => moveFeatured(index, -1)} aria-label={`Move “${project.title}” up`}>
                    <ArrowUp />
                  </Button>
                  <Button variant="ghost" size="icon" className="size-9" disabled={index === featured.length - 1 || busy === 'order'} onClick={() => moveFeatured(index, 1)} aria-label={`Move “${project.title}” down`}>
                    <ArrowDown />
                  </Button>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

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
          </div>
        ) : (
          <ul className="divide-y divide-ink-300">
            {filtered.map((project) => {
              const cover = project.photos[0];
              const live = project.published && !project.legacy;
              const missingAlt = project.photos.filter((p) => /, photo \d+ of \d+$/.test(p.alt)).length;
              return (
                <li key={project.id} className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center md:p-5">
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <div className="relative size-16 shrink-0 overflow-hidden bg-ink-100 md:size-20">
                      {cover ? (
                        <Image src={cover.url} alt="" fill className="object-cover" sizes="80px" />
                      ) : (
                        <ImageOff className="absolute inset-0 m-auto size-5 text-ink-600" aria-hidden />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="truncate font-display text-lg font-bold [font-stretch:110%]">{project.title}</span>
                        {!project.published && (
                          <span className="bg-warning/15 px-2 py-0.5 text-xs font-bold uppercase text-warning">Draft</span>
                        )}
                        {project.legacy && (
                          <span className="bg-azure/10 px-2 py-0.5 text-xs font-bold uppercase text-azure">Needs upgrade</span>
                        )}
                      </p>
                      <p className="truncate text-sm text-ink-600">
                        {project.category} · {project.location} · {formatDate(project.completedDate)} · {project.photos.length}{' '}
                        photo{project.photos.length === 1 ? '' : 's'}
                        {missingAlt > 0 && !project.legacy ? ` · ${missingAlt} without a description` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 lg:justify-end">
                    {project.legacy ? (
                      <span className="text-sm text-ink-600">Upgrade to show on site</span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={project.published}
                          busy={busy === `published:${project.id}`}
                          onChange={() => togglePublished(project)}
                          label={`Show “${project.title}” on the website`}
                        />
                        <span className="text-sm text-ink-600">{project.published ? 'Live' : 'Draft'}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={project.featured}
                        busy={busy === `featured:${project.id}`}
                        onChange={() => toggleFeatured(project)}
                        label={`Feature “${project.title}” on the homepage`}
                        icon={<Star className="size-3 fill-azure text-azure" />}
                      />
                      <span className="text-sm text-ink-600">Featured</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {live ? (
                        <Button asChild variant="ghost" size="icon" aria-label={`View “${project.title}” on the site`}>
                          <a href={`/projects/${project.slug}`} target="_blank" rel="noopener noreferrer">
                            <ExternalLink />
                          </a>
                        </Button>
                      ) : null}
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

      <section aria-labelledby="storage-heading" className="mt-8 border border-ink-300 bg-card p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-3">
            <HardDrive className="mt-0.5 size-5 shrink-0 text-matisse" aria-hidden />
            <div>
              <h2 id="storage-heading" className="font-semibold">
                Unused photos
              </h2>
              <p className="text-sm text-ink-600" aria-live="polite">
                {cleanup.note ??
                  (cleanup.count === undefined
                    ? 'Find photos that no project uses any more (older than a day) and free up space.'
                    : cleanup.count === 0
                      ? 'No unused photos. Storage is tidy.'
                      : `${cleanup.count} unused photo${cleanup.count === 1 ? '' : 's'} (${formatBytes(cleanup.bytes ?? 0)}).`)}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" onClick={checkStorage} disabled={cleanup.state !== 'idle'}>
              {cleanup.state === 'checking' && <Loader2 className="animate-spin" />} Check
            </Button>
            {Boolean(cleanup.count) && (
              <Button
                onClick={deleteUnused}
                disabled={cleanup.state !== 'idle'}
                className="bg-danger text-cream hover:bg-danger/90"
              >
                {cleanup.state === 'deleting' ? <Loader2 className="animate-spin" /> : <Trash2 />} Delete unused
              </Button>
            )}
          </div>
        </div>
      </section>

      <AlertDialog open={Boolean(toDelete)} onOpenChange={(open) => !open && !deleting && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{toDelete?.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the project from the website and permanently deletes its {toDelete?.photos.length ?? 0} photo
              {toDelete?.photos.length === 1 ? '' : 's'}. To hide it without deleting, switch it to Draft instead.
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
