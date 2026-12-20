'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Mail } from 'lucide-react';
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
 * Temporary delivery until the backend lead pipeline exists (ROADMAP B1):
 * opens the visitor's email app with everything filled in. Swap this for a
 * server action in B1; the schema and UI stay the same.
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
  const [sent, setSent] = useState(false);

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

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { data, errors: found } = validate(values);
    setErrors(found);
    setTouched(Object.fromEntries(fieldOrder.map((field) => [field, true])));
    if (!data) {
      const first = fieldOrder.find((field) => found[field]);
      if (first) formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(first))}`)?.focus();
      return;
    }
    openEmailDraft(data);
    setSent(true);
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="border border-ink-300 bg-card p-6 md:p-10">
      <div className="mb-8">
        <h2 className="font-display text-2xl leading-none font-black uppercase [font-stretch:120%] md:text-3xl">
          Request a free estimate
        </h2>
        <p className="mt-3 text-ink-600">
          Tell us about your project. When you press the button, your email app opens with your request ready to send.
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
          We reply {siteConfig.hours.display}. Fields marked <span className="text-danger">*</span> are required.
        </p>
        <Button type="submit" size="xl" className="shrink-0">
          <Mail /> Email my request <ArrowRight />
        </Button>
      </div>

      <div aria-live="polite">
        {sent && (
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
      </div>
    </form>
  );
}
