import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  BeforeAfter,
  CTABanner,
  FAQ,
  PageHero,
  ProcessSteps,
  ProjectCard,
  Section,
  SectionHeader,
  ServiceCard,
  TestimonialGrid,
  TrustBar,
} from '@/components/sections';
import { services } from '@/lib/services';
import { siteConfig } from '@/lib/site-config';

// Internal reference page for the design system (ROADMAP F2.17). Not linked
// from the site and hidden from search engines.
export const metadata: Metadata = {
  title: 'Styleguide',
  robots: { index: false, follow: false },
};

const swatches = [
  { name: 'Palace Blue', token: 'palace', hex: '#0D0C3B', use: 'Text, headings, dark sections', className: 'bg-palace text-cream' },
  { name: 'Dark Azure', token: 'azure', hex: '#093A77', use: 'Primary buttons, links', className: 'bg-azure text-cream' },
  { name: 'Matisse', token: 'matisse', hex: '#15679D', use: 'Accents, icons, focus', className: 'bg-matisse text-cream' },
  { name: 'Jagger', token: 'jagger', hex: '#3C0958', use: 'Sparing accent', className: 'bg-jagger text-cream' },
  { name: 'Orange White', token: 'cream', hex: '#FDFDED', use: 'Page background', className: 'bg-cream text-palace ring-1 ring-ink-300' },
];

const neutrals = [
  { token: 'ink-50', className: 'bg-ink-50' },
  { token: 'ink-100', className: 'bg-ink-100' },
  { token: 'ink-200', className: 'bg-ink-200' },
  { token: 'ink-300', className: 'bg-ink-300' },
  { token: 'ink-500', className: 'bg-ink-500' },
  { token: 'ink-600', className: 'bg-ink-600' },
  { token: 'ink-700', className: 'bg-ink-700' },
];

// Example data for previews only; nothing here is shown on the live pages.
const sampleProject = {
  slug: 'example',
  title: 'Stair refinishing',
  location: 'Example location',
  category: 'Flooring',
  photos: [{ url: '/images/work/stair-refinishing.jpg', alt: 'Stairs after staining' }],
};

const sampleTestimonials = [
  { quote: 'Example testimonial text. Real testimonials only appear once confirmed (ROADMAP D4).', name: 'Client A.', location: 'Brooklyn' },
  { quote: 'Second example testimonial to show the grid layout with more than one card.', name: 'Client B.', location: 'Queens' },
  { quote: 'Third example testimonial. The grid hides itself when fewer than two exist.', name: 'Client C.', location: 'Manhattan' },
];

const sampleFaq = [
  { question: 'Do you offer free estimates?', answer: 'Yes. We visit, talk through the project and give you a written estimate before any work begins.' },
  { question: 'Which areas do you serve?', answer: `${siteConfig.serviceArea.long}.` },
  { question: 'What are your hours?', answer: `${siteConfig.hours.display}. We don’t offer after-hours service.` },
];

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-ink-200 pt-10">
      <p className="eyebrow mb-6 text-matisse">{title}</p>
      {children}
    </div>
  );
}

export default function StyleguidePage() {
  return (
    <>
      <PageHero
        eyebrow="Design system"
        title={['Styleguide']}
        description="Every shared building block in one place. Use these instead of one-off styles when building pages."
        breadcrumbs={[{ name: 'Styleguide' }]}
        actions={
          <>
            <Button asChild variant="onDark" size="xl">
              <Link href="/contact">
                Get a Free Estimate <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outlineOnDark" size="xl">
              <a href={siteConfig.phone.href}>
                <Phone /> {siteConfig.phone.display}
              </a>
            </Button>
          </>
        }
      />

      <Section containerClassName="space-y-16">
        <Block title="Colors: Cosmic Horizon">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {swatches.map((swatch) => (
              <div key={swatch.token} className="overflow-hidden rounded-xl border border-ink-200 bg-card">
                <div className={`flex h-24 items-end p-3 text-sm font-semibold ${swatch.className}`}>{swatch.hex}</div>
                <div className="p-3 text-sm">
                  <p className="font-semibold">{swatch.name}</p>
                  <p className="text-ink-600">
                    <code>{swatch.token}</code> · {swatch.use}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex overflow-hidden rounded-xl border border-ink-200">
            {neutrals.map((n) => (
              <div key={n.token} className={`flex h-16 flex-1 items-end p-2 text-xs ${n.className}`}>
                <span className="rounded bg-cream/90 px-1 text-palace">{n.token}</span>
              </div>
            ))}
          </div>
        </Block>

        <Block title="Typography">
          <div className="space-y-5">
            <p className="font-display-wide text-mega text-palace">Mega</p>
            <p className="font-display-wide text-display text-palace">Display</p>
            <p className="font-display-wide text-h1 text-palace">Heading 1</p>
            <p className="font-display-wide text-h2 text-palace">Heading 2: How we work</p>
            <p className="font-display text-h3 font-bold text-palace [font-stretch:108%]">Heading 3: Kitchen remodeling</p>
            <p className="type-outline font-display-wide text-h1 text-palace">Outlined</p>
            <p className="max-w-2xl text-lead text-ink-600">
              Lead paragraph. Archivo (wide, heavy, uppercase) for headlines, Inter for body text. Use the type scale
              tokens (text-mega, text-display, text-h1, text-h2, text-h3, text-lead) instead of ad hoc sizes. No
              gradients: flat Cosmic Horizon colors only.
            </p>
            <p className="max-w-2xl">
              Body text. Muted text uses <span className="text-ink-600">ink-600</span>, which keeps 5.9:1 contrast on
              the cream background. Links look <a href="#" className="font-semibold text-azure underline underline-offset-4">like this</a>.
            </p>
          </div>
        </Block>

        <Block title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg">Primary</Button>
            <Button size="lg" variant="outline">Outline</Button>
            <Button size="lg" variant="secondary">Secondary</Button>
            <Button size="lg" variant="ghost">Ghost</Button>
            <Button size="lg" variant="link">Link</Button>
            <Button size="lg" variant="destructive">Destructive</Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl bg-palace p-6">
            <Button size="lg" variant="onDark">On dark</Button>
            <Button size="lg" variant="outlineOnDark">Outline on dark</Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button size="sm">Small</Button>
            <Button>Default</Button>
            <Button size="lg">Large</Button>
            <Button size="xl">Extra large</Button>
          </div>
        </Block>
      </Section>

      <Section tone="muted">
        <SectionHeader
          eyebrow="Section header"
          title="Trust bar"
          description="Confirmed facts only: no customer counts or ratings (ROADMAP D7)."
        />
        <TrustBar />
      </Section>

      <Section>
        <SectionHeader
          align="left"
          eyebrow="Services"
          title="Service cards"
          description="Icon cards and photo cards, generated from lib/services.ts."
          action={
            <Button asChild variant="outline">
              <Link href="/services">All services</Link>
            </Button>
          }
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <ServiceCard service={services[0]} withImage />
          <ServiceCard service={services[1]} withImage />
          <ServiceCard service={services[3]} />
        </div>
      </Section>

      <Section tone="muted">
        <SectionHeader eyebrow="Portfolio" title="Project card and before/after" />
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_2fr]">
          <ProjectCard project={sampleProject} />
          <BeforeAfter
            before={{ src: '/images/work/stair-refinishing-progress.jpg', alt: 'Stairs partway through staining' }}
            after={{ src: '/images/work/stair-refinishing.jpg', alt: 'Stairs after staining' }}
          />
        </div>
      </Section>

      <Section tone="dark">
        <SectionHeader onDark eyebrow="Process" title="How we work" description="Process steps on a dark section." />
        <ProcessSteps onDark />
      </Section>

      <Section>
        <SectionHeader eyebrow="Testimonials" title="Testimonial grid" description="Example text only." />
        <TestimonialGrid testimonials={sampleTestimonials} />
      </Section>

      <Section tone="muted">
        <SectionHeader eyebrow="FAQ" title="Frequently asked questions" />
        <FAQ items={sampleFaq} withSchema={false} />
      </Section>

      <CTABanner />
    </>
  );
}
