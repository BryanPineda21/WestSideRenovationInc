# Westside Renovation Inc: website

Marketing site and project portfolio for [Westside Renovation Inc](https://www.westsiderenovationinc.com), a renovation contractor serving all 5 boroughs of New York City.

**[ROADMAP.md](ROADMAP.md)** is the plan and checklist for the redesign.
**[docs/SETUP-GUIDE.md](docs/SETUP-GUIDE.md)** turns on the features that need the owner's keys and settings (lead emails, admin role, rules deploys, analytics, backups); follow it once, in order.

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

| `npm run test:e2e` | Browser smoke tests (Playwright) against a production build; run `npm run build` first |
| `npm run test:rules` | Firestore and Storage security-rules tests in the Firebase emulators (needs Java 21+ and `firebase-tools`) |
| `npm test` | Both test suites |

Run `npm run lint` and `npm run typecheck` before opening a PR. CI runs everything anyway.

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
tests/e2e/              Playwright smoke tests
tests/rules/            Security-rules tests (Firebase emulators)
instrumentation.ts      Structured server error logging
.github/                CI, rules deploy and Dependabot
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

## Projects: drafts, web addresses and photos

Each project in Firestore (`projects/{id}`) has, besides its text fields:

- `published`: `false` = draft. Drafts are hidden by the Firestore rules themselves, so only the admin
  can read them; public queries always filter on `published == true`.
- `slug`: the readable web address (`/projects/<slug>`), generated from the title and location and
  unique. Old `/projects/<id>` links redirect permanently.
- `photos`: each with `url`, `path`, `alt` (description for Google and screen readers), `width`,
  `height`, `stage` (`after`, `before` or `progress`) and a tiny `blur` preview. A project with
  at least one *before* and one *after* photo shows a before/after slider.
- `featured` and `featuredRank`: homepage order, set with the arrows on the dashboard.
- `images`: the plain list of photo URLs, kept in sync for compatibility.

Projects saved before these fields existed show **Needs upgrade** on the dashboard; **Upgrade now**
adds them in one click. Until a project is upgraded it isn't shown on the public site.

New projects upload photos straight into `projects/{id}/`. **Unused photos** on the dashboard finds
files no project references (older than a day) and deletes them after you confirm.

To try changes against test data instead of the live database, run the Firestore emulator
(`firebase emulators:start --only firestore`) and start the site with
`FIRESTORE_EMULATOR_HOST=localhost:8080`: public pages then read from the emulator.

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

## CI, monitoring and operations

**Every pull request** runs `.github/workflows/ci.yml`: lint, typecheck, production build, Playwright
smoke tests (desktop and mobile), the security-rules tests in the Firebase emulators, and an
`npm audit` that fails on critical advisories. It needs no secrets. Merge only when it's green;
Vercel's preview deployment is the visual check.

**Firebase rules deploy themselves** from `main` (`.github/workflows/deploy-firebase-rules.yml`)
whenever `firestore.rules`, `storage.rules` or `firestore.indexes.json` change, after their tests
pass. One-time setup: in Google Cloud Console → IAM → Service accounts, create a `github-deploy`
account with the roles **Firebase Rules Admin** and **Cloud Datastore Index Admin**, create a JSON
key, and save the whole JSON as the GitHub repository secret `FIREBASE_SERVICE_ACCOUNT` (Settings →
Secrets and variables → Actions). Without the secret the workflow skips and you deploy by hand.

**Errors:** server errors are logged as one JSON line with `"event":"server_error"` (see
`instrumentation.ts`). Find them in Vercel → Project → Logs. Lead email failures are also marked on
the lead in the admin inbox.

**Analytics:** Vercel Web Analytics (cookieless). Turn it on in Vercel → Project → Analytics. Page
views work on every plan; the `estimate_request` and `contact_click` events need the Pro plan.

**Uptime:** point a free monitor (e.g. UptimeRobot or Better Stack) at
`https://www.westsiderenovationinc.com/api/health` every 5 minutes, alerting
westsiderenovationinc@gmail.com. It returns `{"status":"ok"}` and whether lead storage/email are
configured.

**Backups:** in Firebase Console → Firestore → Disaster recovery, create a **daily backup schedule**
(keep 7 days, plus a weekly one kept 8 weeks). This needs the Blaze (pay-as-you-go) plan; for a
database this size the cost is cents per month. Project photos live in Cloud Storage; enable
**soft delete** on the bucket (Cloud Console → Storage → bucket → Protection) so deleted photos can
be recovered for 7 days.

**Environments:** production uses the real Firebase project. For risky changes, create a second
Firebase project (e.g. `westside-staging`), put its keys in Vercel's **Preview** environment
variables, and previews will no longer touch real data.

## Workflow

- Branch from `main` and name the branch with the roadmap item ID, e.g. `feat/F3-header` or `fix/F0-critical-fixes`.
- Put the item ID in commit messages and PR titles, and tick the item in `ROADMAP.md` in the same PR.
- Vercel builds a preview deployment for every PR; check it before merging.
