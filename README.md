# Westside Renovation Inc: website

Marketing site and project portfolio for [Westside Renovation Inc](https://www.westsiderenovationinc.com), a renovation contractor serving all 5 boroughs of New York City.

The site is in the middle of a full redesign. **[ROADMAP.md](ROADMAP.md) is the plan and checklist**; check it before starting work.

## Tech stack

- [Next.js 15](https://nextjs.org) (App Router) with React 19 and TypeScript
- [Tailwind CSS 4](https://tailwindcss.com) with [shadcn/ui](https://ui.shadcn.com) components (`components/ui/`)
- [Firebase](https://firebase.google.com): Firestore (projects), Storage (project photos), Auth (admin sign-in)
- Hosted on [Vercel](https://vercel.com)

## Getting started

Requirements: Node.js 20 or newer, and access to the Firebase project.

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev                  # http://localhost:3000
```

### Environment variables

All variables are listed in [`.env.example`](.env.example). The `NEXT_PUBLIC_FIREBASE_*` values come from the Firebase Console under **Project settings → Your apps**. Server-only keys (Firebase service account, Resend) are explained in the sections below.

`.env.local` is git-ignored; never commit it.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build; fails on type or lint errors |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no output files |

Run `npm run lint` and `npm run typecheck` before opening a PR.

## Project structure

```
app/                    Routes (App Router)
  (site)/               Public pages (the folder name doesn't appear in URLs); layout.tsx adds header and footer
    page.tsx            Homepage
    about/ contact/     About and Contact
    services/           Services index and [slug]/ (one template for every service in lib/services.ts)
    projects/           Portfolio list and project detail ([id])
  admin/                Admin login, plus (protected)/ pages: leads, projects dashboard, editor
  api/auth/session/     Creates/clears the admin session cookie
  sitemap.ts robots.ts  Search engine files
components/
  layout/               Header (desktop + mobile menu), Footer, Logo, MobileActionBar
  admin/                Admin shell and projects dashboard
  sections/             Page building blocks: Section, PageHero, CTABanner, ServiceCard, ProjectCard,
                        TrustBar, ProcessSteps, FAQ, Testimonials, BeforeAfter (see /styleguide)
  ui/                   shadcn/ui primitives (don't put page sections here)
  ProjectForm.tsx …     Shared feature components
lib/
  site-config.ts        Business details: phone, email, hours, service area, social links
  services.ts           The services offered (names, descriptions, icons, photos) and project categories
  testimonials.ts       Confirmed client testimonials only
  projects.ts           Firestore/Storage access for portfolio projects
  firebase.ts           Firebase client initialization
  auth-context.tsx      Admin auth state (loaded only inside /admin)
  admin-flag.ts         Device hint that shows the Admin shortcut without loading Firebase
  projects-server.ts    Server-side, cached reads of public projects (Firestore REST)
  estimate-schema.ts    Validation rules for the estimate form (browser and server)
  server/               Server-only code: Firebase Admin, admin sessions, leads pipeline
  leads-client.ts       Admin-side reads and status changes for leads
public/
  brand/                Logo files (logo-mark.svg is recolored with a CSS mask)
  images/work/          Job photos (max 2400 px JPEG; keep new photos this size)
  images/team/          Team photos
scripts/brand/          Sources for the link-preview image and app icons
scripts/set-admin-claim.mjs  Grants/revokes the admin role
firestore.rules         Firestore security rules
storage.rules           Storage security rules
firestore.indexes.json  Firestore composite indexes
```

## Design system

Colors, fonts, spacing and motion rules live in `app/globals.css` (Cosmic Horizon palette, light theme only). Visit **`/styleguide`** on any running copy of the site to see every color, type size, button and section component. It's hidden from search engines.

- Colors: `palace`, `azure`, `matisse`, `jagger`, `cream`, plus neutrals `ink-50` to `ink-700` (e.g. `bg-palace`, `text-ink-600`).
- Type: `text-display`, `text-h1`, `text-h2`, `text-h3`, `text-lead`. Headings use Fraunces; body uses Manrope.
- Layout: `container-site` for page width, `section-y` / `section-y-sm` for section spacing.
- Buttons: `default`, `outline`, `secondary`, `onDark`, `outlineOnDark`, `ghost`, `link`; sizes `sm` to `xl`.
- Build new pages from `components/sections` instead of one-off styles.

### Where to change things

- **Phone, email, hours, Instagram:** `lib/site-config.ts`. Every page reads from it.
- **Add, rename or describe a service:** `lib/services.ts`. The navigation, footer, contact form and project categories update automatically.
- **Portfolio projects:** sign in at `/admin/login` and use the dashboard. No code changes needed.

## Contact form: estimate requests

The form on `/contact` sends requests through a server action (`app/(site)/contact/actions.ts`):
it validates them with `lib/estimate-schema.ts`, drops obvious spam (a hidden honeypot field, forms
sent in under 3 seconds, link-stuffed messages), limits each visitor to 5 requests an hour, saves
the request to the Firestore `leads` collection, and emails it to the business with the customer as
Reply-To. Requests appear in the admin under **Leads**.

Until the keys below are set, the form falls back to opening the visitor's email app, so it never
breaks. One-time setup:

1. **Firebase service account** (stores requests): Firebase Console → Project settings → Service
   accounts → *Generate new private key*. Copy `client_email` into `FIREBASE_CLIENT_EMAIL` and
   `private_key` into `FIREBASE_PRIVATE_KEY` (one line, keep the `\n`s). Treat this file like a
   password: don't commit it or email it.
2. **Resend** (sends emails): create a free account at resend.com **with
   westsiderenovationinc@gmail.com**, create an API key, and set `RESEND_API_KEY`. That's enough
   for notifications to reach that inbox.
3. **Your own sender address** (optional, recommended): in Resend, add the domain
   `westsiderenovationinc.com` and add the DNS records it shows at your domain registrar. Then set
   `LEADS_FROM_EMAIL=Westside Renovation <estimates@westsiderenovationinc.com>` and
   `SEND_CUSTOMER_CONFIRMATION=true` to also send customers a confirmation.
4. Add the same variables in **Vercel → Project → Settings → Environment Variables** and redeploy.
5. Deploy the Firebase rules and indexes (next section), so the admin can read leads and the rate
   limit works.

## Firebase rules and indexes

Rules and indexes live in this repo and must be deployed when they change:

```bash
npm install -g firebase-tools   # once
firebase login                  # once
firebase deploy --only firestore:rules,firestore:indexes,storage
```

Rules give write access to accounts with the `admin` role (see *Admin access* below); everything
else is read-only or denied.

## Admin access and security

- **Who is an admin:** any Firebase account with the `admin` custom claim. Grant it once (needs the
  service account in `.env.local`):

  ```bash
  node scripts/set-admin-claim.mjs owner@example.com          # grant
  node scripts/set-admin-claim.mjs owner@example.com --remove # revoke and sign out everywhere
  node scripts/set-admin-claim.mjs --list                     # who has it
  ```

  Then sign out of `/admin` and sign in again.
- **Order matters when first enabling this:** set the service account env vars → run the script for
  your account → deploy the rules (`firebase deploy --only firestore:rules,storage`) → deploy the
  site → sign in again. If the rules go out before the script runs, the admin can't save until it does.
- **Server-side protection:** signing in creates a 5-day, httpOnly session cookie. Every admin page
  (everything under `app/admin/(protected)`) verifies it on the server before rendering; admin
  server actions check it too. Without the service account, admin pages fall back to a browser-only
  check and log a warning.
- **Security headers** (CSP, HSTS, frame blocking, permissions policy) are set in `next.config.ts`.
  If you add a third-party script, font or API, add its domain to the CSP there.
- **Dependencies:** Dependabot (`.github/dependabot.yml`) opens a weekly PR with minor/patch updates
  and immediate PRs for security fixes. Major upgrades are done by hand.
- **Recommended in the Firebase Console:** turn on multi-factor authentication for the admin account
  (Authentication → Sign-in method → Advanced), and disable self sign-up if it's enabled.

## Workflow

- Branch from `main` and name the branch with the roadmap item ID, e.g. `feat/F3-header` or `fix/F0-critical-fixes`.
- Put the item ID in commit messages and PR titles, and tick the item in `ROADMAP.md` in the same PR.
- Vercel builds a preview deployment for every PR; check it before merging.
