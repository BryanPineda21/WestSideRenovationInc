import { z } from 'zod';
import { services } from '@/lib/services';
import { siteConfig } from '@/lib/site-config';

// Estimate request form: one schema for the browser now and the server
// endpoint later (ROADMAP F8.3 and B1.1), so validation can't drift.

export const boroughOptions = [...siteConfig.serviceArea.boroughs, 'Not sure / other'] as const;

export const serviceOptions = [
  { value: 'general', label: 'Not sure yet / general question' },
  ...services.map((service) => ({ value: service.slug, label: service.name })),
];

export const timelineOptions = ['As soon as possible', 'Within a month', 'In 1–3 months', 'Just planning'] as const;

export const contactMethodOptions = [
  { value: 'phone', label: 'Phone call' },
  { value: 'text', label: 'Text message' },
  { value: 'email', label: 'Email' },
] as const;

const phoneDigits = (value: string) => value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');

export const estimateSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(100, 'That name is too long.'),
  phone: z
    .string()
    .trim()
    .refine((value) => phoneDigits(value).length === 10, 'Please enter a 10-digit phone number.'),
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  borough: z.enum(boroughOptions, { error: 'Please choose your borough.' }),
  service: z
    .string()
    .refine((value) => serviceOptions.some((option) => option.value === value), 'Please choose a service.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please tell us a little about your project (at least 10 characters).')
    .max(2000, 'Please keep it under 2,000 characters.'),
  timeline: z.union([z.enum(timelineOptions), z.literal('')]).optional(),
  contactMethod: z.enum(['phone', 'text', 'email']),
});

export type EstimateRequest = z.infer<typeof estimateSchema>;
export type EstimateField = keyof EstimateRequest;

/** Formats a valid phone number as (646) 239-1844. */
export const formatPhone = (value: string) => {
  const d = phoneDigits(value);
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : value.trim();
};
