'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, KeyRound, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';

const inputClass =
  'block w-full border border-ink-500 bg-card px-4 py-3 text-base text-palace focus:border-azure focus:outline-none focus:ring-2 focus:ring-azure/25';
const labelClass = 'mb-2 block font-display text-xs font-bold uppercase tracking-[0.1em] [font-stretch:110%]';

/** Only return to admin pages after sign-in (no open redirects). */
function nextPath() {
  const next = new URLSearchParams(window.location.search).get('next');
  return next && /^\/admin\/(?!login)[\w\-/]*$/.test(next) ? next : '/admin/dashboard';
}

export default function AdminLogin() {
  const router = useRouter();
  const { signIn, startSession, logout, resetPassword, user, isAdmin, loading } = useAuth();
  const [mode, setMode] = useState<'signin' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const resumed = useRef(false);

  // Already signed in on this device: open a server session, or ask to sign in again.
  useEffect(() => {
    if (loading || !user || !isAdmin || submitting || resumed.current) return;
    resumed.current = true;
    startSession().then(async (result) => {
      if (result === 'rejected') {
        await logout();
        setNotice('For security, please sign in again.');
      } else {
        router.replace(nextPath());
      }
    });
  }, [loading, user, isAdmin, submitting, startSession, logout, router]);

  const handleSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setSubmitting(true);
    resumed.current = true;
    try {
      const result = await signIn(email.trim(), password);
      if (!result.admin) {
        await logout();
        setError('That account doesn’t have admin access.');
        return;
      }
      if (result.session === 'rejected') {
        await logout();
        setError('Couldn’t start a secure session. Please try again.');
        return;
      }
      router.replace(nextPath());
    } catch {
      setError('Incorrect email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Enter the email you sign in with.');
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(email.trim());
    } catch {
      // Same message either way, so this page can't be used to check which emails have accounts.
    } finally {
      setSubmitting(false);
      setNotice('If that email has an account, a password reset link is on its way.');
    }
  };

  const reset = mode === 'reset';
  const switchMode = (next: 'signin' | 'reset') => {
    setMode(next);
    setError('');
    setNotice('');
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="border border-ink-300 bg-card p-8 md:p-10">
          <span className="inline-flex size-12 items-center justify-center bg-palace text-cream">
            {reset ? <KeyRound className="size-5" aria-hidden /> : <Lock className="size-5" aria-hidden />}
          </span>
          <h1 className="mt-6 text-h2">{reset ? 'Reset password' : 'Admin sign in'}</h1>
          <p className="mt-2 text-ink-600">
            {reset ? 'We’ll email you a link to choose a new password.' : 'Manage projects and estimate requests.'}
          </p>

          <form onSubmit={reset ? handleReset : handleSignIn} noValidate className="mt-8 space-y-5">
            {error && (
              <p role="alert" className="flex items-center gap-2 border border-danger/40 bg-danger/5 px-4 py-3 text-sm font-medium text-danger">
                <AlertCircle className="size-4 shrink-0" aria-hidden /> {error}
              </p>
            )}
            {notice && (
              <p role="status" className="flex items-center gap-2 border border-success/40 bg-success/5 px-4 py-3 text-sm font-medium text-palace">
                <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden /> {notice}
              </p>
            )}
            <div>
              <label htmlFor="email" className={labelClass}>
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
            {!reset && (
              <div>
                <div className="flex items-baseline justify-between">
                  <label htmlFor="password" className={labelClass}>
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="mb-2 text-sm font-semibold text-azure underline-offset-2 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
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
            )}
            <Button type="submit" size="xl" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="animate-spin" />}
              {reset ? 'Email me a reset link' : submitting ? 'Signing in…' : 'Sign in'}
            </Button>
            {reset && (
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="w-full text-center text-sm font-semibold text-azure underline-offset-2 hover:underline"
              >
                Back to sign in
              </button>
            )}
          </form>
        </div>
        <p className="mt-4 text-center text-sm text-ink-600">Only the site owner can sign in here.</p>
      </div>
    </div>
  );
}
