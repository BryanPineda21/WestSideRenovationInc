import 'server-only';

import { cookies } from 'next/headers';
import { adminSdkConfigured, getAdminAuth } from './firebase-admin';

// Server-side admin sessions (ROADMAP B3.2).
//
// After signing in, the browser exchanges its Firebase ID token for an
// httpOnly session cookie. Admin pages and admin server actions verify that
// cookie with the Admin SDK before doing anything, so access no longer
// depends on JavaScript running in the browser.

export const SESSION_COOKIE = '__session';
const SESSION_DAYS = 5;
const MAX_SIGN_IN_AGE_SECONDS = 10 * 60; // only mint sessions right after a real sign-in

export type SessionCheck =
  | { status: 'valid'; uid: string; email?: string }
  | { status: 'invalid' }
  /** No service account yet: callers fall back to browser-side checks. */
  | { status: 'unconfigured' };

/** Verifies a fresh ID token belongs to an admin and returns a session cookie value. */
export async function createAdminSession(idToken: string): Promise<{ cookie: string; maxAge: number } | null> {
  const auth = getAdminAuth();
  if (!auth) return null;
  const decoded = await auth.verifyIdToken(idToken, true);
  if (decoded.admin !== true) return null;
  if (Date.now() / 1000 - decoded.auth_time > MAX_SIGN_IN_AGE_SECONDS) return null;
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  const cookie = await auth.createSessionCookie(idToken, { expiresIn: maxAge * 1000 });
  return { cookie, maxAge };
}

/** Checks the session cookie on the current request. */
export async function getAdminSession(): Promise<SessionCheck> {
  if (!adminSdkConfigured()) return { status: 'unconfigured' };
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) return { status: 'invalid' };
  try {
    // checkRevoked: signing out everywhere (revokeRefreshTokens) ends sessions immediately.
    const decoded = await getAdminAuth()!.verifySessionCookie(cookie, true);
    if (decoded.admin !== true) return { status: 'invalid' };
    return { status: 'valid', uid: decoded.uid, email: decoded.email };
  } catch {
    return { status: 'invalid' };
  }
}

export const sessionCookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
  maxAge,
});
