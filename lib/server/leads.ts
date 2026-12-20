import 'server-only';

import { createHash } from 'node:crypto';
import { FieldValue, Timestamp, type Firestore } from 'firebase-admin/firestore';
import {
  contactMethodOptions,
  formatPhone,
  serviceOptions,
  type EstimateRequest,
} from '@/lib/estimate-schema';
import { siteConfig } from '@/lib/site-config';

// Estimate requests ("leads"): stored in Firestore through the Admin SDK and
// emailed to the business (ROADMAP B1.2–B1.5).

export const LEADS_COLLECTION = 'leads';
const RATE_LIMIT = { max: 5, windowMs: 60 * 60 * 1000 }; // 5 requests per IP per hour
const MIN_FILL_MS = 3000; // humans take longer than 3 seconds to fill the form

export interface LeadMeta {
  ipHash: string | null;
  userAgent: string | null;
  page: string | null;
}

export interface StoredLead extends EstimateRequest {
  serviceLabel: string;
  status: 'new';
  source: 'website';
}

/** One-way hash so we can rate-limit by IP without storing the IP itself. */
export function hashIp(ip: string | null): string | null {
  if (!ip) return null;
  const salt = process.env.LEADS_HASH_SALT || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'westside';
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 32);
}

/**
 * Cheap spam signals checked before anything is stored (B1.5).
 * Returns a reason when the submission looks automated.
 */
export function spamReason(input: { honeypot?: string; startedAt?: number; message: string }): string | null {
  if (input.honeypot) return 'honeypot';
  if (input.startedAt && Date.now() - input.startedAt < MIN_FILL_MS) return 'too-fast';
  if ((input.message.match(/https?:\/\//gi) ?? []).length > 3) return 'links';
  return null;
}

/** True when this IP has already sent RATE_LIMIT.max requests within the window. */
export async function isRateLimited(db: Firestore, ipHash: string | null): Promise<boolean> {
  if (!ipHash) return false;
  try {
    const since = Timestamp.fromMillis(Date.now() - RATE_LIMIT.windowMs);
    const snapshot = await db
      .collection(LEADS_COLLECTION)
      .where('ipHash', '==', ipHash)
      .where('createdAt', '>=', since)
      .count()
      .get();
    return snapshot.data().count >= RATE_LIMIT.max;
  } catch (error) {
    // e.g. the composite index hasn't been deployed yet: don't block real customers.
    console.error('Rate limit check failed:', error);
    return false;
  }
}

export function toStoredLead(data: EstimateRequest): StoredLead {
  return {
    ...data,
    phone: formatPhone(data.phone),
    email: data.email.toLowerCase(),
    timeline: data.timeline ?? '',
    serviceLabel: serviceOptions.find((option) => option.value === data.service)?.label ?? data.service,
    status: 'new',
    source: 'website',
  };
}

export async function saveLead(db: Firestore, lead: StoredLead, meta: LeadMeta): Promise<string> {
  const ref = await db.collection(LEADS_COLLECTION).add({
    ...lead,
    ...meta,
    createdAt: FieldValue.serverTimestamp(),
  });
  return ref.id;
}

export async function markEmailResult(db: Firestore, id: string, result: { ok: boolean; error?: string }) {
  await db
    .collection(LEADS_COLLECTION)
    .doc(id)
    .update(result.ok ? { emailedAt: FieldValue.serverTimestamp() } : { emailError: result.error ?? 'unknown' });
}

// ---------------------------------------------------------------- email (Resend)

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY);

async function sendEmail(payload: { to: string; subject: string; text: string; html: string; replyTo?: string }) {
  // RESEND_API_URL is only for local testing against a mock server.
  const res = await fetch(process.env.RESEND_API_URL || 'https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      // Until the domain is verified in Resend, onboarding@resend.dev can only
      // deliver to the Resend account's own address.
      from: process.env.LEADS_FROM_EMAIL || `${siteConfig.shortName} <onboarding@resend.dev>`,
      to: [payload.to],
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
      ...(payload.replyTo ? { reply_to: payload.replyTo } : {}),
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

/** Notifies the business about a new lead (B1.3). Reply-To is the customer. */
export async function sendLeadNotification(lead: StoredLead, id: string | null) {
  const method = contactMethodOptions.find((option) => option.value === lead.contactMethod)?.label ?? lead.contactMethod;
  const rows: [string, string][] = [
    ['Name', lead.name],
    ['Phone', lead.phone],
    ['Email', lead.email],
    ['Borough', lead.borough],
    ['Service', lead.serviceLabel],
    ['Timeline', lead.timeline || 'Not specified'],
    ['Best way to reach', method],
  ];
  const text = [...rows.map(([k, v]) => `${k}: ${v}`), '', lead.message, '', id ? `Lead ID: ${id}` : ''].join('\n');
  const html = `
    <div style="font-family:Arial,sans-serif;color:#0d0c3b;max-width:560px">
      <h2 style="margin:0 0 16px">New estimate request</h2>
      <table style="border-collapse:collapse;width:100%">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:6px 12px 6px 0;color:#616079;white-space:nowrap">${k}</td><td style="padding:6px 0;font-weight:600">${escapeHtml(v)}</td></tr>`
          )
          .join('')}
      </table>
      <p style="margin:20px 0 6px;color:#616079">Project details</p>
      <p style="margin:0;white-space:pre-wrap;line-height:1.5">${escapeHtml(lead.message)}</p>
      <p style="margin:24px 0 0;font-size:12px;color:#616079">Reply to this email to answer ${escapeHtml(lead.name)} directly.${id ? ` Lead ID: ${id}` : ''}</p>
    </div>`;

  await sendEmail({
    to: process.env.LEADS_TO_EMAIL || siteConfig.email,
    subject: `New estimate request: ${lead.serviceLabel} (${lead.name}, ${lead.borough})`,
    text,
    html,
    replyTo: lead.email,
  });
}

/**
 * Confirmation to the customer (B1.4). Only sent once the sending domain is
 * verified in Resend (SEND_CUSTOMER_CONFIRMATION=true), since the test sender
 * can't deliver to outside addresses.
 */
export async function sendCustomerConfirmation(lead: StoredLead) {
  if (process.env.SEND_CUSTOMER_CONFIRMATION !== 'true') return;
  const first = lead.name.split(' ')[0];
  const text = `Hi ${first},

Thanks for contacting ${siteConfig.name}. We received your request for ${lead.serviceLabel.toLowerCase()} and will get back to you during business hours (${siteConfig.hours.display}).

If it's urgent, call us at ${siteConfig.phone.display}.

${siteConfig.name}
${siteConfig.url}`;
  const html = `
    <div style="font-family:Arial,sans-serif;color:#0d0c3b;max-width:560px;line-height:1.55">
      <p>Hi ${escapeHtml(first)},</p>
      <p>Thanks for contacting ${siteConfig.name}. We received your request for <strong>${escapeHtml(lead.serviceLabel.toLowerCase())}</strong> and will get back to you during business hours (${siteConfig.hours.display}).</p>
      <p>If it’s urgent, call us at <a href="${siteConfig.phone.href}" style="color:#093a77;font-weight:600">${siteConfig.phone.display}</a>.</p>
      <p style="margin-top:24px">${siteConfig.name}<br><a href="${siteConfig.url}" style="color:#093a77">${siteConfig.url.replace('https://', '')}</a></p>
    </div>`;
  await sendEmail({
    to: lead.email,
    subject: `We got your request: ${siteConfig.name}`,
    text,
    html,
    replyTo: process.env.LEADS_TO_EMAIL || siteConfig.email,
  });
}
