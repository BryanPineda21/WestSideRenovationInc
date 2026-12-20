'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import ProjectForm from '@/components/ProjectForm';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Button } from '@/components/ui/button';
import { projectService, type Project } from '@/lib/projects';

function EditProject() {
  const params = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');

  useEffect(() => {
    if (!params.id) return;
    projectService
      .getProjectById(params.id)
      .then((data) => {
        setProject(data);
        setState(data ? 'ready' : 'missing');
      })
      .catch(() => setState('error'));
  }, [params.id]);

  if (state === 'loading') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-ink-600" role="status">
        <Loader2 className="size-5 animate-spin" aria-hidden /> Loading project…
      </div>
    );
  }

  if (state !== 'ready') {
    return (
      <div className="container-site max-w-xl py-20 text-center">
        <h1 className="text-h2">{state === 'missing' ? 'Project not found' : 'Couldn’t load the project'}</h1>
        <p className="mt-3 text-ink-600">
          {state === 'missing' ? 'It may have been deleted.' : 'Check your connection and try again.'}
        </p>
        <Button asChild className="mt-8">
          <Link href="/admin/dashboard">Back to projects</Link>
        </Button>
      </div>
    );
  }

  return <ProjectForm project={project} />;
}

export default function EditProjectPage() {
  return (
    <ProtectedRoute>
      <EditProject />
    </ProtectedRoute>
  );
}
