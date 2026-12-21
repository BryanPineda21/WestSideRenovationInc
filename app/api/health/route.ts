import { NextResponse } from 'next/server';
import { adminSdkConfigured } from '@/lib/server/firebase-admin';
import { emailConfigured } from '@/lib/server/leads';

// Health check for an uptime monitor (ROADMAP B6.7): GET /api/health.
// Fast and side-effect free; reports whether the lead pipeline is configured
// (booleans only, never values).
export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      time: new Date().toISOString(),
      leads: { storage: adminSdkConfigured(), email: emailConfigured() },
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
