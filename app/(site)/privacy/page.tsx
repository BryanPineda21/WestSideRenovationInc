import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero, Section } from '@/components/sections';
import { mailtoHref, siteConfig } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `How ${siteConfig.name} collects and uses the information you send through this website.`,
  alternates: { canonical: '/privacy' },
};

// Plain-language policy describing what this site actually does (ROADMAP F3.10).
// Review with the business owner (and a lawyer if needed) whenever data handling changes.
const LAST_UPDATED = 'December 21, 2026';

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy policy" breadcrumbs={[{ name: 'Privacy' }]} size="h1" />
      <Section>
        <div className="max-w-3xl space-y-10 text-lg leading-relaxed text-ink-700 [&_h2]:text-h3 [&_h2]:normal-case [&_h2]:text-palace [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
          <p className="text-base text-ink-600">Last updated: {LAST_UPDATED}</p>

          <div className="space-y-4">
            <h2>Who we are</h2>
            <p>
              {siteConfig.name} (“we”) is a renovation contractor serving {siteConfig.serviceArea.long}. This policy
              explains what information we collect through {siteConfig.url.replace('https://', '')} and what we do with it.
            </p>
          </div>

          <div className="space-y-4">
            <h2>What we collect</h2>
            <p>When you send an estimate request, we receive what you type into the form:</p>
            <ul>
              <li>Your name, phone number and email address</li>
              <li>Your borough, the service you’re interested in, your timeline and how you’d like to be contacted</li>
              <li>The project details you write</li>
            </ul>
            <p>
              To protect the form from spam, we also record your browser type, the page you sent it from and a one-way
              coded version of your internet (IP) address. We can’t turn that code back into your IP address.
            </p>
            <p>If you call, text or email us directly, we receive whatever you choose to share.</p>
          </div>

          <div className="space-y-4">
            <h2>How we use it</h2>
            <ul>
              <li>To contact you about your request and prepare your estimate</li>
              <li>To do the work you hire us for and keep records of it</li>
              <li>To block spam and abuse of our website</li>
            </ul>
            <p>
              We don’t sell your information, and we don’t add you to marketing lists. We only contact you about your
              request or project.
            </p>
          </div>

          <div className="space-y-4">
            <h2>Who else handles it</h2>
            <p>We use a few trusted services to run this website. They process information only on our behalf:</p>
            <ul>
              <li>Google Firebase stores estimate requests and our project photos</li>
              <li>Resend delivers the email notifications about your request</li>
              <li>Vercel hosts the website and provides our visit counts</li>
            </ul>
            <p>We may also share information if the law requires it.</p>
          </div>

          <div className="space-y-4">
            <h2>Cookies and analytics</h2>
            <p>
              This website doesn’t use advertising or tracking cookies. We use Vercel Web Analytics to count page
              visits and taps on our phone, text and email links. It doesn’t use cookies, doesn’t identify you, and
              only gives us totals, such as how many people visited a page.
            </p>
          </div>

          <div className="space-y-4">
            <h2>How long we keep it</h2>
            <p>
              We keep estimate requests for as long as we need them to respond to you and for our business records. You
              can ask us to delete your request at any time.
            </p>
          </div>

          <div className="space-y-4">
            <h2>Your choices</h2>
            <p>
              To see, correct or delete the information you’ve sent us, email{' '}
              <a href={mailtoHref} className="font-semibold text-azure underline">
                {siteConfig.email}
              </a>{' '}
              or call{' '}
              <a href={siteConfig.phone.href} className="font-semibold text-azure underline">
                {siteConfig.phone.display}
              </a>
              .
            </p>
            <p>This website isn’t meant for children under 13, and we don’t knowingly collect their information.</p>
          </div>

          <div className="space-y-4">
            <h2>Changes</h2>
            <p>
              If we change how we handle information, we’ll update this page and the date at the top. Questions?{' '}
              <Link href="/contact" className="font-semibold text-azure underline">
                Contact us
              </Link>
              .
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
