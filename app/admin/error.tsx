'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-site max-w-xl py-20 text-center">
      <h1 className="text-h2">Something went wrong</h1>
      <p className="mt-3 text-ink-600">{error.message || 'Please try again.'}</p>
      <div className="mt-8 flex justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button asChild variant="outline">
          <Link href="/admin/dashboard">Back to projects</Link>
        </Button>
      </div>
    </div>
  );
}
