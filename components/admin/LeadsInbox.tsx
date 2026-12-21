'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Loader2, Mail, MessageSquare, Phone, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  deleteLead,
  getLeads,
  leadStatuses,
  leadStatusLabels,
  setLeadNotes,
  setLeadStatus,
  type Lead,
  type LeadStatus,
} from '@/lib/leads-client';
import { cn } from '@/lib/utils';

const statusStyles: Record<LeadStatus, string> = {
  new: 'bg-azure text-cream',
  contacted: 'bg-matisse/15 text-azure',
  won: 'bg-success/15 text-success',
  closed: 'bg-ink-200 text-ink-700',
};

const methodLabels = { phone: 'Call', text: 'Text', email: 'Email' } as const;

const formatWhen = (date: Date | null) =>
  date
    ? date.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : 'Just now';

const digits = (phone: string) => phone.replace(/\D/g, '');

/** Estimate requests from the website (ROADMAP F10.5). */
export function LeadsInbox() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState<LeadStatus | 'all'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Lead | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setLeads(await getLeads());
    } catch (error) {
      setLoadError(
        error instanceof Error && /permission/i.test(error.message)
          ? 'No access to leads yet. Deploy the updated firestore.rules (see README).'
          : 'Could not load leads.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: leads.length };
    for (const s of leadStatuses) c[s] = leads.filter((l) => l.status === s).length;
    return c;
  }, [leads]);

  const shown = filter === 'all' ? leads : leads.filter((l) => l.status === filter);

  const changeStatus = async (lead: Lead, status: LeadStatus) => {
    setBusyId(lead.id);
    try {
      await setLeadStatus(lead.id, status);
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, status } : l)));
    } catch {
      toast.error('Could not update the status');
    } finally {
      setBusyId(null);
    }
  };

  const saveNotes = async (lead: Lead, notes: string) => {
    if (notes === lead.notes) return;
    try {
      await setLeadNotes(lead.id, notes);
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, notes } : l)));
      toast.success('Notes saved');
    } catch {
      toast.error('Could not save the notes');
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteLead(toDelete.id);
      setLeads((prev) => prev.filter((l) => l.id !== toDelete.id));
      toast.success('Request deleted');
    } catch {
      toast.error('Could not delete the request');
    } finally {
      setToDelete(null);
    }
  };

  return (
    <div className="container-site py-10 md:py-14">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-matisse">Admin</p>
          <h1 className="mt-2 text-h2">Estimate requests</h1>
          <p className="mt-2 text-ink-600">Every request from the website’s contact form. Each one is also emailed to you.</p>
        </div>
        <Button variant="outline" onClick={load} disabled={loading}>
          <RefreshCw className={cn(loading && 'animate-spin')} /> Refresh
        </Button>
      </div>

      <div role="tablist" aria-label="Filter by status" className="mt-8 flex flex-wrap gap-2">
        {(['all', ...leadStatuses] as const).map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={filter === s}
            onClick={() => setFilter(s)}
            className={cn(
              'inline-flex h-10 items-center gap-2 border px-4 text-sm font-semibold transition-colors',
              filter === s ? 'border-palace bg-palace text-cream' : 'border-ink-300 bg-card hover:border-palace'
            )}
          >
            {s === 'all' ? 'All' : leadStatusLabels[s]}
            <span className={filter === s ? 'text-cream/70' : 'text-ink-600'}>{counts[s] ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="flex items-center justify-center gap-3 border border-ink-300 bg-card p-16 text-ink-600" role="status">
            <Loader2 className="size-5 animate-spin" aria-hidden /> Loading requests…
          </div>
        ) : loadError ? (
          <div className="flex items-start gap-3 border border-danger/40 bg-danger/5 p-6 text-danger">
            <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
            <p className="font-medium">{loadError}</p>
          </div>
        ) : shown.length === 0 ? (
          <div className="border border-ink-300 bg-card p-12 text-center">
            <p className="font-display text-xl font-black uppercase [font-stretch:115%]">
              {leads.length === 0 ? 'No requests yet' : 'Nothing here'}
            </p>
            <p className="mt-2 text-ink-600">
              {leads.length === 0 ? 'New estimate requests from the website will appear here.' : 'No requests with this status.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {shown.map((lead) => (
              <li key={lead.id} className={cn('border bg-card p-5 md:p-6', lead.status === 'new' ? 'border-azure' : 'border-ink-300')}>
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={cn('px-2 py-0.5 text-xs font-bold uppercase tracking-wide', statusStyles[lead.status])}>
                        {leadStatusLabels[lead.status]}
                      </span>
                      <span className="text-sm text-ink-600">{formatWhen(lead.createdAt)}</span>
                      {lead.emailError && (
                        <span className="text-xs font-semibold text-warning" title={lead.emailError}>
                          Email notification failed
                        </span>
                      )}
                    </div>
                    <p className="mt-2 font-display text-xl font-bold [font-stretch:110%]">{lead.name}</p>
                    <p className="text-sm text-ink-600">
                      {lead.serviceLabel} · {lead.borough}
                      {lead.timeline ? ` · ${lead.timeline}` : ''} · Prefers: {methodLabels[lead.contactMethod]}
                    </p>
                  </div>
                  <label className="shrink-0">
                    <span className="sr-only">Status for {lead.name}</span>
                    <select
                      value={lead.status}
                      disabled={busyId === lead.id}
                      onChange={(e) => changeStatus(lead, e.target.value as LeadStatus)}
                      className="h-10 border border-ink-500 bg-card px-3 text-sm font-semibold focus:border-azure focus:outline-none focus:ring-2 focus:ring-azure/25"
                    >
                      {leadStatuses.map((s) => (
                        <option key={s} value={s}>
                          {leadStatusLabels[s]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <p className="mt-4 whitespace-pre-line border-l-2 border-ink-300 pl-4 text-palace">{lead.message}</p>

                <label className="mt-4 block">
                  <span className="text-sm font-semibold text-ink-600">Private notes</span>
                  <textarea
                    defaultValue={lead.notes}
                    rows={2}
                    maxLength={2000}
                    placeholder="e.g. Called Tuesday, visiting Friday 10 AM"
                    onBlur={(e) => saveNotes(lead, e.target.value)}
                    className="mt-1 block w-full resize-y border border-ink-500 bg-background px-3 py-2 text-sm focus:border-azure focus:outline-none focus:ring-2 focus:ring-azure/25"
                  />
                </label>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <Button asChild size="sm">
                    <a href={`tel:+1${digits(lead.phone)}`}>
                      <Phone /> {lead.phone}
                    </a>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <a href={`sms:+1${digits(lead.phone)}`}>
                      <MessageSquare /> Text
                    </a>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <a href={`mailto:${lead.email}?subject=${encodeURIComponent(`Your estimate request: ${lead.serviceLabel}`)}`}>
                      <Mail /> {lead.email}
                    </a>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ml-auto text-danger hover:bg-danger/10 hover:text-danger"
                    onClick={() => setToDelete(lead)}
                    aria-label={`Delete request from ${lead.name}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <AlertDialog open={Boolean(toDelete)} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete the request from {toDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>Use this for spam or duplicates. It can’t be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-danger text-cream hover:bg-danger/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
