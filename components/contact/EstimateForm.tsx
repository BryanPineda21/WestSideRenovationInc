'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Phone, Send } from 'lucide-react';
import { track } from '@vercel/analytics';
import { submitEstimate } from '@/app/(site)/contact/actions';
import { Button } from '@/components/ui/button';
import {
  boroughOptions,
  contactMethodOptions,
  estimateSchema,
  formatPhone,
  serviceOptions,
  timelineOptions,
  type EstimateField,
  type EstimateRequest,
} from '@/lib/estimate-schema';
import { siteConfig } from '@/lib/site-config';
import { cn } from '@/lib/utils';

type FormValues = Record<EstimateField, string>;
type Errors = Partial<Record<EstimateField, string>>;

const initialValues: FormValues = {
  name: '',
  phone: '',
  email: '',
  borough: '',
  service: 'general',
  message: '',
  timeline: '',
  contactMethod: 'phone',
};

const fieldOrder: EstimateField[] = ['name', 'phone', 'email', 'borough', 'service', 'message', 'timeline', 'contactMethod'];

function validate(values: FormValues): { data?: EstimateRequest; errors: Errors } {
  const result = estimateSchema.safeParse(values);
  if (result.success) return { data: result.data, errors: {} };
  const errors: Errors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as EstimateField;
    if (!errors[key]) errors[key] = issue.message;
  }
  return { errors };
}

/**
 * Fallback used only when the server can't store or email leads yet
 * (no Firebase service account and no Resend key configured): opens the
 * visitor's email app with everything filled in.
 */
function openEmailDraft(data: EstimateRequest) {
  const serviceLabel = serviceOptions.find((option) => option.value === data.service)?.label ?? data.service;
  const method = contactMethodOptions.find((option) => option.value === data.contactMethod)?.label;
  const subject = `Estimate request: ${serviceLabel} (${data.name})`;
  const body = [
    `Name: ${data.name}`,
    `Phone: ${formatPhone(data.phone)}`,
    `Email: ${data.email}`,
    `Borough: ${data.borough}`,
    `Service: ${serviceLabel}`,
    `Timeline: ${data.timeline || 'Not specified'}`,
    `Best way to reach me: ${method}`,
    '',
    data.message,
  ].join('\n');
  window.location.href = `mailto:${siteConfig.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const contactMethodLabel = (value: string) =>
  contactMethodOptions.find((option) => option.value === value)?.label ?? 'Phone call';

const inputClass = (invalid: boolean) =>
  cn(
    'block w-full border bg-card px-4 py-3 text-base text-palace placeholder:text-ink-500 transition-colors',
    'focus:border-azure focus:outline-none focus:ring-2 focus:ring-azure/25',
    invalid ? 'border-danger' : 'border-ink-500'
  );

function Field({
  id,
  label,
  required,
  hint,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block font-display text-xs font-bold uppercase tracking-[0.1em] [font-stretch:110%]">
        {label}
        {required ? <span className="text-danger"> *</span> : <span className="ml-1 font-sans normal-case tracking-normal text-ink-600">(optional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

export function EstimateForm() {
  const uid = useId();
  const id = (field: EstimateField) => `${uid}-${field}`;
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<EstimateField, boolean>>>({});
  type Status = 'idle' | 'submitting' | 'sent' | 'drafted' | 'rate-limited' | 'error';
  const [status, setStatus] = useState<Status>('idle');
  // Spam guards (ROADMAP B1.5): a field only bots fill in, and the time the form was opened.
  const [honeypot, setHoneypot] = useState('');
  const startedAt = useRef<number>(0);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Pre-select the service when arriving from a service page (/contact?service=painting).
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('service');
    if (requested && serviceOptions.some((option) => option.value === requested)) {
      setValues((prev) => ({ ...prev, service: requested }));
    }
  }, []);

  const update = (field: EstimateField, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (touched[field]) setErrors((prev) => ({ ...prev, [field]: validate(next).errors[field] }));
  };

  const blur = (field: EstimateField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validate(values).errors[field] }));
  };

  const a11y = (field: EstimateField, hasHint = false) => ({
    id: id(field),
    name: field,
    'aria-invalid': Boolean(errors[field]) || undefined,
    'aria-describedby': errors[field] ? `${id(field)}-error` : hasHint ? `${id(field)}-hint` : undefined,
  });

  const focusFirstError = (found: Errors) => {
    const first = fieldOrder.find((field) => found[field]);
    if (first) formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(first))}`)?.focus();
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'submitting') return;
    const { data, errors: found } = validate(values);
    setErrors(found);
    setTouched(Object.fromEntries(fieldOrder.map((field) => [field, true])));
    if (!data) {
      focusFirstError(found);
      return;
    }

    setStatus('submitting');
    try {
      const result = await submitEstimate(values, { honeypot, startedAt: startedAt.current });
      switch (result.status) {
        case 'success':
          setStatus('sent');
          track('estimate_request', { service: values.service, borough: values.borough });
          break;
        case 'invalid':
          setErrors(result.errors);
          setStatus('idle');
          focusFirstError(result.errors);
          return;
        case 'unconfigured':
          openEmailDraft(data);
          setStatus('drafted');
          break;
        case 'rate-limited':
          setStatus('rate-limited');
          break;
        default:
          setStatus('error');
      }
    } catch {
      setStatus('error');
    }
    requestAnimationFrame(() => panelRef.current?.focus());
  };

  if (status === 'sent') {
    return (
      <div
        ref={panelRef}
        tabIndex={-1}
        role="status"
        className="border border-ink-300 bg-card p-8 outline-none md:p-12"
      >
        <CheckCircle2 className="size-10 text-success" aria-hidden />
        <h2 className="mt-6 font-display text-3xl leading-none font-black uppercase [font-stretch:120%] md:text-4xl">
          Request received
        </h2>
        <p className="mt-4 max-w-lg text-lead text-ink-600">
          Thanks, {values.name.trim().split(' ')[0]}. We’ll reach out by{' '}
          {contactMethodLabel(values.contactMethod).toLowerCase()} during business hours ({siteConfig.hours.display}).
        </p>
        <p className="mt-3 text-ink-600">
          In a hurry? Call{' '}
          <a href={siteConfig.phone.href} className="font-semibold text-azure underline">
            {siteConfig.phone.display}
          </a>
          .
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/projects">
              See our recent work <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="relative border border-ink-300 bg-card p-6 md:p-10">
      <div className="mb-8">
        <h2 className="font-display text-2xl leading-none font-black uppercase [font-stretch:120%] md:text-3xl">
          Request a free estimate
        </h2>
        <p className="mt-3 text-ink-600">
          Tell us about your project and we’ll get back to you with a free, no-pressure estimate.
        </p>
      </div>

      {errorCount > 1 && (
        <p role="alert" className="mb-6 flex items-center gap-2 border border-danger/40 bg-danger/5 px-4 py-3 text-sm font-medium text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          Please fix the {errorCount} highlighted fields.
        </p>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id={id('name')} label="Full name" required error={errors.name} className="sm:col-span-2">
          <input
            {...a11y('name')}
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={(e) => update('name', e.target.value)}
            onBlur={() => blur('name')}
            className={inputClass(Boolean(errors.name))}
            placeholder="Jane Smith"
          />
        </Field>

        <Field id={id('phone')} label="Phone" required error={errors.phone}>
          <input
            {...a11y('phone')}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={values.phone}
            onChange={(e) => update('phone', e.target.value)}
            onBlur={() => {
              if (!validate(values).errors.phone) setValues((prev) => ({ ...prev, phone: formatPhone(prev.phone) }));
              blur('phone');
            }}
            className={inputClass(Boolean(errors.phone))}
            placeholder="(212) 555-0123"
          />
        </Field>

        <Field id={id('email')} label="Email" required error={errors.email}>
          <input
            {...a11y('email')}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
            onBlur={() => blur('email')}
            className={inputClass(Boolean(errors.email))}
            placeholder="jane@example.com"
          />
        </Field>

        <Field id={id('borough')} label="Borough" required error={errors.borough}>
          <select
            {...a11y('borough')}
            value={values.borough}
            onChange={(e) => update('borough', e.target.value)}
            onBlur={() => blur('borough')}
            className={inputClass(Boolean(errors.borough))}
          >
            <option value="" disabled>
              Choose your borough
            </option>
            {boroughOptions.map((borough) => (
              <option key={borough} value={borough}>
                {borough}
              </option>
            ))}
          </select>
        </Field>

        <Field id={id('service')} label="Service" required error={errors.service}>
          <select
            {...a11y('service')}
            value={values.service}
            onChange={(e) => update('service', e.target.value)}
            onBlur={() => blur('service')}
            className={inputClass(Boolean(errors.service))}
          >
            {serviceOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <Field
          id={id('message')}
          label="About your project"
          required
          hint="What needs doing, rough size of the space, anything we should know."
          error={errors.message}
          className="sm:col-span-2"
        >
          <textarea
            {...a11y('message', true)}
            rows={6}
            value={values.message}
            onChange={(e) => update('message', e.target.value)}
            onBlur={() => blur('message')}
            className={cn(inputClass(Boolean(errors.message)), 'resize-y')}
            placeholder="e.g. Repaint a 2-bedroom apartment, ceilings and trim included."
          />
        </Field>

        <Field id={id('timeline')} label="Timeline" error={errors.timeline}>
          <select
            {...a11y('timeline')}
            value={values.timeline}
            onChange={(e) => update('timeline', e.target.value)}
            className={inputClass(false)}
          >
            <option value="">No preference</option>
            {timelineOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </Field>

        <fieldset>
          <legend className="mb-2 block font-display text-xs font-bold uppercase tracking-[0.1em] [font-stretch:110%]">
            Best way to reach you
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {contactMethodOptions.map((option) => (
              <label
                key={option.value}
                className={cn(
                  'flex cursor-pointer items-center justify-center border px-2 py-3 text-center text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-azure/40',
                  values.contactMethod === option.value
                    ? 'border-palace bg-palace text-cream'
                    : 'border-ink-500 bg-card text-palace hover:border-palace'
                )}
              >
                <input
                  type="radio"
                  name="contactMethod"
                  value={option.value}
                  checked={values.contactMethod === option.value}
                  onChange={() => update('contactMethod', option.value)}
                  className="sr-only"
                />
                {option.label.split(' ')[0]}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-8 flex flex-col gap-4 border-t border-ink-300 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-600">
          Fields marked <span className="text-danger">*</span> are required. See our{' '}
          <Link href="/privacy" className="underline underline-offset-2">
            privacy policy
          </Link>
          .
        </p>
        <Button type="submit" size="xl" className="shrink-0" disabled={status === 'submitting'}>
          {status === 'submitting' ? <Loader2 className="animate-spin" /> : <Send />}
          {status === 'submitting' ? 'Sending…' : 'Send request'}
          {status !== 'submitting' && <ArrowRight />}
        </Button>
      </div>

      {/* Honeypot: hidden from people and screen readers; bots tend to fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${uid}-company`}>Company</label>
        <input
          id={`${uid}-company`}
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div ref={panelRef} tabIndex={-1} aria-live="polite" className="outline-none">
        {status === 'drafted' && (
          <div className="mt-6 flex gap-3 border border-success/40 bg-success/5 p-5 text-palace">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
            <div className="space-y-1">
              <p className="font-semibold">Almost done: press Send in your email app.</p>
              <p className="text-sm text-ink-600">
                Your request is filled in and addressed to us. If your email app didn’t open, email{' '}
                <a href={`mailto:${siteConfig.email}`} className="break-all font-semibold text-azure underline">
                  {siteConfig.email}
                </a>{' '}
                or call{' '}
                <a href={siteConfig.phone.href} className="font-semibold text-azure underline">
                  {siteConfig.phone.display}
                </a>
                .
              </p>
            </div>
          </div>
        )}
        {(status === 'error' || status === 'rate-limited') && (
          <div role="alert" className="mt-6 flex gap-3 border border-danger/40 bg-danger/5 p-5 text-palace">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden />
            <div className="space-y-1">
              <p className="font-semibold">
                {status === 'rate-limited'
                  ? 'We’ve received several requests from you already.'
                  : 'Sorry, your request didn’t go through.'}
              </p>
              <p className="text-sm text-ink-600">
                Please call us at{' '}
                <a href={siteConfig.phone.href} className="inline-flex items-center gap-1 font-semibold text-azure underline">
                  <Phone className="size-3.5" aria-hidden /> {siteConfig.phone.display}
                </a>{' '}
                or email{' '}
                <a href={`mailto:${siteConfig.email}`} className="break-all font-semibold text-azure underline">
                  {siteConfig.email}
                </a>
                {status === 'error' ? ', or try again in a moment.' : '.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
