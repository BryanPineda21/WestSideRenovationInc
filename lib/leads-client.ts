// Admin-side access to estimate requests (ROADMAP F10.5, B5.5).
// Reads and status changes go through the Firebase client SDK and are allowed
// for the admin account only (see firestore.rules → /leads).

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';

export const leadStatuses = ['new', 'contacted', 'won', 'closed'] as const;
export type LeadStatus = (typeof leadStatuses)[number];

export const leadStatusLabels: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  won: 'Won',
  closed: 'Closed',
};

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  borough: string;
  service: string;
  serviceLabel: string;
  message: string;
  timeline: string;
  contactMethod: 'phone' | 'text' | 'email';
  status: LeadStatus;
  /** Private notes for the owner (never shown to customers). */
  notes: string;
  createdAt: Date | null;
  emailError?: string;
}

export async function getLeads(max = 200): Promise<Lead[]> {
  const snapshot = await getDocs(query(collection(db, 'leads'), orderBy('createdAt', 'desc'), limit(max)));
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      name: data.name ?? '',
      phone: data.phone ?? '',
      email: data.email ?? '',
      borough: data.borough ?? '',
      service: data.service ?? '',
      serviceLabel: data.serviceLabel ?? data.service ?? '',
      message: data.message ?? '',
      timeline: data.timeline ?? '',
      contactMethod: data.contactMethod ?? 'phone',
      status: leadStatuses.includes(data.status) ? data.status : 'new',
      notes: typeof data.notes === 'string' ? data.notes : '',
      createdAt: data.createdAt?.toDate?.() ?? null,
      emailError: data.emailError,
    };
  });
}

export async function setLeadStatus(id: string, status: LeadStatus) {
  await updateDoc(doc(db, 'leads', id), { status, updatedAt: serverTimestamp() });
}

export async function setLeadNotes(id: string, notes: string) {
  await updateDoc(doc(db, 'leads', id), { notes: notes.slice(0, 2000), updatedAt: serverTimestamp() });
}

export async function deleteLead(id: string) {
  await deleteDoc(doc(db, 'leads', id));
}
