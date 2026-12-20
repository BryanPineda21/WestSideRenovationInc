'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';

const inputClass =
  'block w-full border border-ink-500 bg-card px-4 py-3 text-base text-palace focus:border-azure focus:outline-none focus:ring-2 focus:ring-azure/25';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { signIn, logout, user, isAdmin } = useAuth();
  const router = useRouter();

  // Already signed in as the admin: go straight to the dashboard.
  useEffect(() => {
    if (user && isAdmin) router.replace('/admin/dashboard');
  }, [user, isAdmin, router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      if (email.trim().toLowerCase() !== process.env.NEXT_PUBLIC_ADMIN_EMAIL?.toLowerCase()) {
        await logout();
        setError('That account doesn’t have admin access.');
        return;
      }
      router.replace('/admin/dashboard');
    } catch {
      setError('Incorrect email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="border border-ink-300 bg-card p-8 md:p-10">
          <span className="inline-flex size-12 items-center justify-center bg-palace text-cream">
            <Lock className="size-5" aria-hidden />
          </span>
          <h1 className="mt-6 text-h2">Admin sign in</h1>
          <p className="mt-2 text-ink-600">Manage the projects shown on the website.</p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {error && (
              <p role="alert" className="flex items-center gap-2 border border-danger/40 bg-danger/5 px-4 py-3 text-sm font-medium text-danger">
                <AlertCircle className="size-4 shrink-0" aria-hidden /> {error}
              </p>
            )}
            <div>
              <label htmlFor="email" className="mb-2 block font-display text-xs font-bold uppercase tracking-[0.1em] [font-stretch:110%]">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                disabled={submitting}
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block font-display text-xs font-bold uppercase tracking-[0.1em] [font-stretch:110%]">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                disabled={submitting}
              />
            </div>
            <Button type="submit" size="xl" className="w-full" disabled={submitting}>
              {submitting ? <Loader2 className="animate-spin" /> : null}
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </div>
        <p className="mt-4 text-center text-sm text-ink-600">Only the site owner can sign in here.</p>
      </div>
    </div>
  );
}
