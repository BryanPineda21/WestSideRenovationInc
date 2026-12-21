'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import pLimit from 'p-limit';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Camera,
  ImagePlus,
  Loader2,
  RotateCcw,
  Save,
  Star,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { projectService, type Project } from '@/lib/projects';
import { refreshPublicProjects } from '@/app/admin/actions';
import { projectCategories } from '@/lib/services';
import { cn } from '@/lib/utils';

// Limits match firestore.rules (validateProject).
const LIMITS = { title: 100, location: 100, description: 2000, photos: 20 };

interface Photo {
  key: string;
  name: string;
  url?: string;
  status: 'uploading' | 'done' | 'error';
  progress: number;
  error?: string;
  /** Uploaded during this editing session (not yet saved to the project). */
  isNew: boolean;
}

interface FormFields {
  title: string;
  description: string;
  location: string;
  category: string;
  featured: boolean;
  completedDate: string; // yyyy-mm-dd
}

type FieldErrors = Partial<Record<keyof FormFields, string>>;

const toDateInput = (date?: Date) => (date ?? new Date()).toISOString().slice(0, 10);

const inputClass = (invalid?: boolean) =>
  cn(
    'block w-full border bg-card px-4 py-3 text-base text-palace placeholder:text-ink-500',
    'focus:border-azure focus:outline-none focus:ring-2 focus:ring-azure/25',
    invalid ? 'border-danger' : 'border-ink-500'
  );

function Label({ htmlFor, children, hint }: { htmlFor: string; children: React.ReactNode; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 flex items-baseline justify-between gap-3">
      <span className="font-display text-xs font-bold uppercase tracking-[0.1em] [font-stretch:110%]">{children}</span>
      {hint && <span className="text-xs text-ink-600">{hint}</span>}
    </label>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-danger">
      <AlertCircle className="size-4 shrink-0" aria-hidden /> {message}
    </p>
  );
}

interface ProjectFormProps {
  project?: Project | null;
}

/**
 * Create or edit a portfolio project (ROADMAP F10.3).
 * Photo deletions are deferred until save, and photos uploaded in a session
 * that is cancelled are cleaned up (ROADMAP B4.3).
 */
export default function ProjectForm({ project }: ProjectFormProps) {
  const router = useRouter();
  const isEditing = Boolean(project?.id);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const limit = useRef(pLimit(3));

  const initialFields: FormFields = useMemo(
    () => ({
      title: project?.title ?? '',
      description: project?.description ?? '',
      location: project?.location ?? '',
      category: project?.category ?? projectCategories[0],
      featured: project?.featured ?? false,
      completedDate: toDateInput(project?.completedDate),
    }),
    [project]
  );
  const initialUrls = useMemo(() => project?.images ?? [], [project]);

  const [fields, setFields] = useState<FormFields>(initialFields);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [photos, setPhotos] = useState<Photo[]>(() =>
    initialUrls.map((url) => ({ key: url, name: url, url, status: 'done', progress: 100, isNew: false }))
  );
  const [removedSaved, setRemovedSaved] = useState<string[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const uploading = photos.some((p) => p.status === 'uploading');
  const donePhotos = photos.filter((p) => p.status === 'done' && p.url);

  const dirty =
    JSON.stringify(fields) !== JSON.stringify(initialFields) ||
    JSON.stringify(donePhotos.map((p) => p.url)) !== JSON.stringify(initialUrls) ||
    uploading;

  // Warn before closing the tab or reloading with unsaved changes.
  useEffect(() => {
    if (!dirty || saving) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, saving]);

  const set = <K extends keyof FormFields>(key: K, value: FormFields[K]) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): FieldErrors => {
    const e: FieldErrors = {};
    if (!fields.title.trim()) e.title = 'Give the project a title.';
    else if (fields.title.length > LIMITS.title) e.title = `Keep the title under ${LIMITS.title} characters.`;
    if (!fields.location.trim()) e.location = 'Add the neighborhood or borough.';
    else if (fields.location.length > LIMITS.location) e.location = `Keep the location under ${LIMITS.location} characters.`;
    if (!fields.description.trim()) e.description = 'Describe the work in a sentence or two.';
    else if (fields.description.length > LIMITS.description)
      e.description = `Keep the description under ${LIMITS.description} characters.`;
    if (!fields.completedDate) e.completedDate = 'Add the completion date.';
    return e;
  };

  const updatePhoto = (key: string, patch: Partial<Photo>) =>
    setPhotos((prev) => prev.map((p) => (p.key === key ? { ...p, ...patch } : p)));

  const uploadOne = useCallback(
    (file: File, key: string) =>
      limit.current(async () => {
        try {
          const url = await projectService.uploadImage(file, project?.id, (progress) => updatePhoto(key, { progress }));
          updatePhoto(key, { url, status: 'done', progress: 100 });
        } catch (error) {
          updatePhoto(key, { status: 'error', error: error instanceof Error ? error.message : 'Upload failed' });
        }
      }),
    [project?.id]
  );

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const images = Array.from(files).filter((f) => f.type.startsWith('image/'));
    const room = LIMITS.photos - photos.length;
    if (images.length === 0) {
      toast.error('Those files aren’t images.');
      return;
    }
    if (room <= 0) {
      toast.error(`A project can have up to ${LIMITS.photos} photos.`);
      return;
    }
    const accepted = images.slice(0, room);
    if (accepted.length < images.length) toast.warning(`Only the first ${room} photos were added (limit ${LIMITS.photos}).`);

    const queued = accepted.map((file) => ({
      file,
      photo: {
        key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: file.name,
        status: 'uploading' as const,
        progress: 0,
        isNew: true,
      },
    }));
    setPhotos((prev) => [...prev, ...queued.map((q) => q.photo)]);
    queued.forEach(({ file, photo }) => uploadOne(file, photo.key));
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const removePhoto = async (photo: Photo) => {
    setPhotos((prev) => prev.filter((p) => p.key !== photo.key));
    if (!photo.url) return;
    if (photo.isNew) {
      // Never saved anywhere: safe to delete right away.
      projectService.deleteImage(photo.url).catch(() => undefined);
    } else {
      // Still referenced by the saved project: delete only after Save.
      setRemovedSaved((prev) => [...prev, photo.url!]);
    }
  };

  const move = (index: number, delta: number) =>
    setPhotos((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const makeCover = (index: number) =>
    setPhotos((prev) => {
      const next = [...prev];
      const [photo] = next.splice(index, 1);
      return [photo, ...next];
    });

  const cancel = async () => {
    if (dirty && !window.confirm('Discard your changes?')) return;
    // Clean up photos uploaded in this session that were never saved.
    const orphans = photos.filter((p) => p.isNew && p.url).map((p) => p.url!);
    await Promise.allSettled(orphans.map((url) => projectService.deleteImage(url)));
    router.push('/admin/dashboard');
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setFormError('Please fix the highlighted fields.');
      const first = (['title', 'category', 'location', 'completedDate', 'description'] as const).find((k) => found[k]);
      if (first) document.getElementById(`project-${first}`)?.focus();
      return;
    }
    if (uploading) {
      setFormError('Please wait for the photos to finish uploading.');
      return;
    }

    setSaving(true);
    try {
      const data = {
        title: fields.title.trim(),
        description: fields.description.trim(),
        location: fields.location.trim(),
        category: fields.category,
        featured: fields.featured,
        completedDate: new Date(`${fields.completedDate}T12:00:00Z`),
        images: donePhotos.map((p) => p.url!),
      };
      if (isEditing && project?.id) await projectService.updateProject(project.id, data);
      else await projectService.createProject(data);

      // The project no longer references these, so they can go now (ROADMAP B4.3).
      await Promise.allSettled(removedSaved.map((url) => projectService.deleteImage(url)));

      const { refreshed } = await refreshPublicProjects().catch(() => ({ refreshed: false }));
      toast.success(isEditing ? 'Project saved' : 'Project created', {
        description: refreshed ? 'It’s live on the website now.' : 'The public site updates within about 5 minutes.',
      });
      router.push('/admin/dashboard');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not save the project.');
      setSaving(false);
    }
  };

  const failed = photos.filter((p) => p.status === 'error');

  return (
    <form onSubmit={save} noValidate className="container-site max-w-5xl py-10 md:py-14">
      <button
        type="button"
        onClick={cancel}
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-ink-600 hover:text-palace"
      >
        <ArrowLeft className="size-4" aria-hidden /> Back to projects
      </button>

      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-matisse">{isEditing ? 'Edit project' : 'New project'}</p>
          <h1 className="mt-2 text-h2">{isEditing ? fields.title || 'Untitled project' : 'Add a project'}</h1>
        </div>
        {isEditing && project?.id && (
          <a
            href={`/projects/${project.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-azure hover:underline"
          >
            View on site <ArrowRight className="size-4" aria-hidden />
          </a>
        )}
      </div>

      {formError && (
        <p role="alert" className="mt-6 flex items-center gap-2 border border-danger/40 bg-danger/5 px-4 py-3 text-sm font-medium text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden /> {formError}
        </p>
      )}

      {/* Details */}
      <section aria-labelledby="details-heading" className="mt-8 border border-ink-300 bg-card p-6 md:p-8">
        <h2 id="details-heading" className="font-display text-xl font-black uppercase [font-stretch:115%]">
          Details
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="md:col-span-2">
            <Label htmlFor="project-title" hint={`${fields.title.length}/${LIMITS.title}`}>
              Title *
            </Label>
            <input
              id="project-title"
              value={fields.title}
              onChange={(e) => set('title', e.target.value)}
              maxLength={LIMITS.title}
              placeholder="e.g. Upper West Side kitchen remodel"
              aria-invalid={Boolean(errors.title) || undefined}
              aria-describedby={errors.title ? 'project-title-error' : undefined}
              className={inputClass(Boolean(errors.title))}
            />
            <FieldError id="project-title-error" message={errors.title} />
          </div>

          <div>
            <Label htmlFor="project-category">Service *</Label>
            <select
              id="project-category"
              value={fields.category}
              onChange={(e) => set('category', e.target.value)}
              className={inputClass()}
            >
              {projectCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="project-location">Location *</Label>
            <input
              id="project-location"
              value={fields.location}
              onChange={(e) => set('location', e.target.value)}
              maxLength={LIMITS.location}
              placeholder="e.g. Astoria, Queens"
              aria-invalid={Boolean(errors.location) || undefined}
              aria-describedby={errors.location ? 'project-location-error' : undefined}
              className={inputClass(Boolean(errors.location))}
            />
            <FieldError id="project-location-error" message={errors.location} />
          </div>

          <div>
            <Label htmlFor="project-completedDate">Completed *</Label>
            <input
              id="project-completedDate"
              type="date"
              value={fields.completedDate}
              onChange={(e) => set('completedDate', e.target.value)}
              aria-invalid={Boolean(errors.completedDate) || undefined}
              className={inputClass(Boolean(errors.completedDate))}
            />
            <FieldError id="project-completedDate-error" message={errors.completedDate} />
          </div>

          <div className="flex items-end">
            <label className="flex w-full cursor-pointer items-center justify-between gap-4 border border-ink-500 bg-card px-4 py-3">
              <span>
                <span className="block font-semibold">Feature on homepage</span>
                <span className="block text-sm text-ink-600">Shows in “Recent projects”</span>
              </span>
              <input
                type="checkbox"
                checked={fields.featured}
                onChange={(e) => set('featured', e.target.checked)}
                className="size-5 accent-azure"
              />
            </label>
          </div>

          <div className="md:col-span-2">
            <Label htmlFor="project-description" hint={`${fields.description.length}/${LIMITS.description}`}>
              Description *
            </Label>
            <textarea
              id="project-description"
              rows={6}
              value={fields.description}
              onChange={(e) => set('description', e.target.value)}
              maxLength={LIMITS.description}
              placeholder="What was the job? What did you do, and what changed for the client?"
              aria-invalid={Boolean(errors.description) || undefined}
              aria-describedby={errors.description ? 'project-description-error' : 'project-description-hint'}
              className={cn(inputClass(Boolean(errors.description)), 'resize-y')}
            />
            {!errors.description && (
              <p id="project-description-hint" className="mt-1.5 text-sm text-ink-600">
                A few sentences work best. This appears on the project page and in Google.
              </p>
            )}
            <FieldError id="project-description-error" message={errors.description} />
          </div>
        </div>
      </section>

      {/* Photos */}
      <section aria-labelledby="photos-heading" className="mt-6 border border-ink-300 bg-card p-6 md:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="photos-heading" className="font-display text-xl font-black uppercase [font-stretch:115%]">
            Photos
          </h2>
          <p className="text-sm text-ink-600">
            {photos.length}/{LIMITS.photos} · The first photo is the cover
          </p>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            addFiles(e.dataTransfer.files);
          }}
          className={cn(
            'mt-6 flex flex-col items-center justify-center gap-4 border-2 border-dashed px-6 py-10 text-center transition-colors',
            dragOver ? 'border-azure bg-azure/5' : 'border-ink-500'
          )}
        >
          <UploadCloud className="size-8 text-matisse" aria-hidden />
          <p className="text-ink-600">Drag photos here, or</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
              <ImagePlus /> Choose photos
            </Button>
            <Button type="button" variant="outline" onClick={() => cameraInputRef.current?.click()} className="sm:hidden">
              <Camera /> Take a photo
            </Button>
          </div>
          <p className="text-xs text-ink-600">Photos are resized automatically before upload.</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => addFiles(e.target.files)}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => addFiles(e.target.files)}
          />
        </div>

        {failed.length > 0 && (
          <p role="alert" className="mt-4 text-sm font-medium text-danger">
            {failed.length} photo{failed.length === 1 ? '' : 's'} failed to upload. Remove {failed.length === 1 ? 'it' : 'them'} and try again.
          </p>
        )}

        {photos.length > 0 && (
          <ol className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo, index) => (
              <li key={photo.key} className="border border-ink-300 bg-background">
                <div className="relative aspect-square bg-ink-100">
                  {photo.url ? (
                    <Image src={photo.url} alt={`Photo ${index + 1}`} fill className="object-cover" sizes="240px" />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center">
                      {photo.status === 'error' ? (
                        <>
                          <AlertCircle className="size-6 text-danger" aria-hidden />
                          <span className="line-clamp-3 text-xs text-danger">{photo.error}</span>
                        </>
                      ) : (
                        <>
                          <Loader2 className="size-6 animate-spin text-azure" aria-hidden />
                          <span className="w-full truncate text-xs text-ink-600">{photo.name}</span>
                        </>
                      )}
                    </div>
                  )}
                  {photo.status === 'uploading' && (
                    <div className="absolute inset-x-0 bottom-0 h-1.5 bg-ink-200" role="progressbar" aria-valuenow={photo.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Uploading ${photo.name}`}>
                      <div className="h-full bg-azure transition-[width]" style={{ width: `${photo.progress}%` }} />
                    </div>
                  )}
                  {index === 0 && photo.status === 'done' && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 bg-palace px-2 py-1 text-[0.6875rem] font-bold uppercase tracking-wide text-cream">
                      <Star className="size-3 fill-cream" aria-hidden /> Cover
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-1 p-1.5">
                  <div className="flex">
                    <Button type="button" variant="ghost" size="icon" className="size-9" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move photo ${index + 1} earlier`}>
                      <ArrowLeft />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="size-9" disabled={index === photos.length - 1} onClick={() => move(index, 1)} aria-label={`Move photo ${index + 1} later`}>
                      <ArrowRight />
                    </Button>
                    {index !== 0 && photo.status === 'done' && (
                      <Button type="button" variant="ghost" size="icon" className="size-9" onClick={() => makeCover(index)} aria-label={`Make photo ${index + 1} the cover`}>
                        <Star />
                      </Button>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-9 text-danger hover:bg-danger/10 hover:text-danger"
                    onClick={() => removePhoto(photo)}
                    disabled={photo.status === 'uploading'}
                    aria-label={`Remove photo ${index + 1}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        )}

        {removedSaved.length > 0 && (
          <p className="mt-4 flex items-center gap-2 text-sm text-ink-600">
            <RotateCcw className="size-4" aria-hidden />
            {removedSaved.length} photo{removedSaved.length === 1 ? '' : 's'} will be deleted when you save. Cancel to keep{' '}
            {removedSaved.length === 1 ? 'it' : 'them'}.
          </p>
        )}
      </section>

      {/* Sticky action bar */}
      <div className="sticky bottom-0 z-30 -mx-5 mt-8 border-t border-ink-300 bg-ink-50/95 px-5 py-4 backdrop-blur sm:mx-0 sm:border sm:px-6">
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-600" aria-live="polite">
            {uploading ? 'Uploading photos…' : dirty ? 'You have unsaved changes.' : 'No changes yet.'}
          </p>
          <div className="flex gap-3">
            <Button type="button" variant="outline" size="lg" onClick={cancel} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" size="lg" disabled={saving || uploading}>
              {saving ? <Loader2 className="animate-spin" /> : <Save />}
              {isEditing ? 'Save changes' : 'Create project'}
            </Button>
          </div>
        </div>
      </div>

    </form>
  );
}
