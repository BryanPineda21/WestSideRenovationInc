'use server';

import { headers } from 'next/headers';
import { estimateSchema, type EstimateField } from '@/lib/estimate-schema';
import { getAdminDb } from '@/lib/server/firebase-admin';
import {
  emailConfigured,
  hashIp,
  isRateLimited,
  markEmailResult,
  saveLead,
  sendCustomerConfirmation,
  sendLeadNotification,
  spamReason,
  toStoredLead,
} from '@/lib/server/leads';

export type SubmitEstimateResult =
  | { status: 'success' }
  | { status: 'invalid'; errors: Partial<Record<EstimateField, string>> }
  | { status: 'rate-limited' }
  /** Neither storage nor email is configured yet: the form falls back to an email draft. */
  | { status: 'unconfigured' }
  | { status: 'error' };

/**
 * Receives an estimate request from the contact form (ROADMAP B1.1).
 * Validates with the same schema as the browser, filters obvious spam,
 * rate-limits per IP, stores the lead, then emails it to the business.
 */
export async function submitEstimate(
  values: Record<string, unknown>,
  guard: { honeypot?: string; startedAt?: number }
): Promise<SubmitEstimateResult> {
  const parsed = estimateSchema.safeParse(values);
  if (!parsed.success) {
    const errors: Partial<Record<EstimateField, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as EstimateField;
      errors[key] ??= issue.message;
    }
    return { status: 'invalid', errors };
  }

  const db = getAdminDb();
  const canEmail = emailConfigured();
  if (!db && !canEmail) return { status: 'unconfigured' };

  // Bots get a normal-looking success so they don't learn what tripped them.
  const spam = spamReason({ ...guard, message: parsed.data.message });
  if (spam) {
    console.warn('Estimate request dropped as spam:', spam);
    return { status: 'success' };
  }

  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip');
  const meta = {
    ipHash: hashIp(ip ?? null),
    userAgent: h.get('user-agent')?.slice(0, 300) ?? null,
    page: h.get('referer')?.slice(0, 300) ?? null,
  };
  const lead = toStoredLead(parsed.data);

  let id: string | null = null;
  if (db) {
    if (await isRateLimited(db, meta.ipHash)) return { status: 'rate-limited' };
    try {
      id = await saveLead(db, lead, meta);
    } catch (error) {
      console.error('Saving lead failed:', error);
      if (!canEmail) return { status: 'error' };
    }
  }

  if (canEmail) {
    try {
      await sendLeadNotification(lead, id);
      if (db && id) await markEmailResult(db, id, { ok: true });
    } catch (error) {
      console.error('Lead notification email failed:', error);
      if (db && id) await markEmailResult(db, id, { ok: false, error: String(error) }).catch(() => undefined);
      // The lead is safely stored, so the customer still gets a success message.
      if (!id) return { status: 'error' };
    }
    await sendCustomerConfirmation(lead).catch((error) => console.error('Customer confirmation failed:', error));
  } else if (!id) {
    return { status: 'error' };
  }

  return { status: 'success' };
}
