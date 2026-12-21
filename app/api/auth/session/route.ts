import { NextResponse, type NextRequest } from 'next/server';
import { createAdminSession, SESSION_COOKIE, sessionCookieOptions } from '@/lib/server/session';
import { adminSdkConfigured } from '@/lib/server/firebase-admin';

// Exchanges a fresh Firebase ID token for an httpOnly admin session cookie
// (POST) and clears it (DELETE). ROADMAP B3.2.

function sameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  return !origin || origin === request.nextUrl.origin;
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  if (!adminSdkConfigured()) return NextResponse.json({ status: 'unconfigured' });

  let idToken: unknown;
  try {
    ({ idToken } = await request.json());
  } catch {
    return NextResponse.json({ error: 'bad request' }, { status: 400 });
  }
  if (typeof idToken !== 'string' || idToken.length > 5000) {
    return NextResponse.json({ error: 'bad request' }, { status: 400 });
  }

  try {
    const session = await createAdminSession(idToken);
    if (!session) return NextResponse.json({ error: 'not an admin, or sign-in too old' }, { status: 401 });
    const response = NextResponse.json({ status: 'ok' });
    response.cookies.set(SESSION_COOKIE, session.cookie, sessionCookieOptions(session.maxAge));
    return response;
  } catch (error) {
    console.error('Creating admin session failed:', error);
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const response = NextResponse.json({ status: 'ok' });
  response.cookies.set(SESSION_COOKIE, '', sessionCookieOptions(0));
  return response;
}
