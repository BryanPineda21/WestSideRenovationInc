# Westside Renovation Website Redesign Roadmap

This is the working checklist for the full redesign of westsiderenovationinc.com. It covers bugs to fix, cleanup, the new design, and new features, in the order we plan to do them: **critical fixes first, then the frontend redesign, then the backend.**

**How to use this file**

- Tick a box (`- [x]`) in the same PR that completes the item.
- Every item has an ID (for example `F3.2`). Put the ID in branch names, commit messages and PR titles so work can be traced back here, e.g. `feat/F4-homepage`.
- Priority tags: **P0** = broken or harmful today, fix first · **P1** = core part of the redesign · **P2** = nice to have, do once P1 is done.
- File references point at the code as of commit `b6a7e8e` (Dec 2025).

---

## Progress at a glance

| Phase | Area | Status |
|---|---|---|
| 0 | Critical fixes (live site problems) | Done (#10); F0.8 deferred |
| 1 | Cleanup and project hygiene | Done (F1.12 Prettier deferred) |
| 2 | Design system (colors, fonts, components) | Done |
| 3 | Global layout: header, footer, mobile nav | Done (F3.10 → B1, F3.13 → B2) |
| 4 | Homepage | Done |
| 5 | Services (template plus 9 pages) | Done |
| 6 | Projects gallery and project detail | Done (F6.11 slugs, F6.12 before/after still open) |
| 7 | About page | Done |
| 8 | Contact page (UI) | Done (F8.6 map open) |
| 9 | SEO, performance and accessibility | Done (F9.7 owner setup, F9.18 CI checks open) |
| 10 | Admin area UI | Done |
| B1 to B6 | Backend: leads, data, auth, media, admin, infrastructure | Done except B2.5 pagination, B5.7, B6.1/7/8 owner setup, B6.9 |
| L | Launch checklist | Not started |

---

## Decisions and content from the business

Decisions recorded Dec 2026. The only open item (⏳) is ticking the real testimonials under D4; real photos (D6) are being gathered.

- [x] **D1. Visual direction: "Cosmic Horizon" palette.** Drives Phase 2 (see F2.1).

  | Role | Name | Hex | Contrast on Orange White |
  |---|---|---|---|
  | Primary dark (header, footer, headings) | Palace Blue | `#0D0C3B` | 18.1:1 |
  | Primary (buttons, links, emphasis) | Dark Azure | `#093A77` | 10.9:1 |
  | Secondary (icons, highlights, hover) | Matisse | `#15679D` | 5.9:1 |
  | Accent (sparingly: badges, details) | Jagger | `#3C0958` | 14.9:1 |
  | Background | Orange White | `#FDFDED` | n/a |

  All four colors pass WCAG AA as text on Orange White, and Orange White passes as text on all four. **Avoid Matisse on Palace Blue** (3.1:1): large text only.
- [x] **D2. Business details.** Service-area business only: **no street address** shown anywhere. Founded **2012**. Hours **Monday to Friday, 8:00 AM to 5:00 PM**; closed weekends. **No after-hours or emergency service.**
- [x] **D3. Contact channels.** Email: **westsiderenovationinc@gmail.com** (replaces both `info@westsidereno.com` and `info@westsideren.com`). Social: **Instagram only** (https://www.instagram.com/westsiderenovation/). Remove the Facebook and Twitter/X links.
- [x] **D4. Reviews.** The current testimonials are real but not from Google. Keep them on the site, with no "see our Google reviews" link and **no review or rating structured data**: Google ignores self-hosted reviews for rich results, and the current fake rating markup must go (F0.3).
  - [x] Only **some** of the current testimonials are real. **Rule: a testimonial goes on the new site only once it's ticked as real below.** Everything else is deleted, not reworded.
  - [ ] ⏳ Tick the real ones (23 found on the site today):

  | Real? | Name (as shown) | Page | Notes |
  |---|---|---|---|
  | [ ] | Sarah M., Manhattan | Home | kitchen |
  | [ ] | David T., Brooklyn | Home | general |
  | [ ] | Jennifer L., Queens | Home | mentions "custom cabinetry" (not offered) |
  | [ ] | Sarah Johnson, Manhattan Homeowner | Services index | same name also on Cleaning and in the fake JSON-LD review |
  | [ ] | Mike Chen, Brooklyn Business Owner | Services index | same name also on Cleaning, with a different role |
  | [ ] | Lisa Rodriguez, Queens Resident | Services index | |
  | [ ] | Sarah Johnson, Manhattan Resident | Cleaning | duplicate name |
  | [ ] | Mike Chen, Brooklyn Office Manager | Cleaning | duplicate name |
  | [ ] | Michael Brown, Staten Island Homeowner | Electrical | |
  | [ ] | Carol Wilson, Queens Business Owner | Electrical | mentions "emergency systems" |
  | [ ] | Patricia Lopez, Queens Homeowner | Flooring | |
  | [ ] | Mark Thompson, Staten Island Business Owner | Flooring | |
  | [ ] | Robert Williams, Brooklyn Homeowner | Installation | |
  | [ ] | Maria Rodriguez, Queens Business Owner | Installation | mentions "security systems" |
  | [ ] | Jennifer Martinez, Queens Homeowner | Interior Remodeling | |
  | [ ] | David Thompson, Manhattan Apartment Owner | Interior Remodeling | |
  | [ ] | James Parker, Manhattan Resident | Painting | |
  | [ ] | Linda Davis, Bronx Homeowner | Painting | |
  | [ ] | Tony Ricci, Bronx Homeowner | Plumbing | |
  | [ ] | Amanda Lee, Manhattan Apartment Owner | Plumbing | |
  | [ ] | Kevin Murphy, Long Island Homeowner | Drywall Repair | Long Island is outside the 5 boroughs |
  | [ ] | Jessica Chang, Manhattan Property Manager | Drywall Repair | |
  | [ ] | Rachel Green, Upper East Side Resident | Wallpaper | |
  | [ ] | Steven Walsh, Brooklyn Business Owner | Wallpaper | |

  Testimonials move into one file (`lib/testimonials.ts`) tagged by service, so a service page shows a relevant one only if a real one exists. Otherwise the section is hidden, not padded.
- [x] **D5. Services list.** Custom Carpentry, Kitchen & Bath (as a separate service) and Deck Construction are **not** offered: remove every mention. Update and rename the services. Kitchen and bathroom work stays under Interior Remodeling.
  - [x] Proposed names and URLs **approved**:

  | Current | Proposed name | Proposed URL |
  |---|---|---|
  | Interior Remodeling | Interior Remodeling (kitchens, bathrooms, living spaces) | `/services/interior-remodeling` (unchanged) |
  | Installation | Cabinet & Fixture Installation | `/services/installation` (unchanged) |
  | Painting | Interior & Exterior Painting | `/services/painting` (unchanged) |
  | Electrical | Electrical | `/services/electrical` (unchanged) |
  | Plumbing | Plumbing | `/services/plumbing` (unchanged) |
  | Wallpaper | Wallpaper Installation & Removal | `/services/wallpaper` (unchanged) |
  | Drywall Repairs | Drywall Repair | `/services/drywall-repair` (redirect from `/services/repairs`) |
  | Cleaning | Cleaning (residential, commercial, move-in/out) | `/services/cleaning` (unchanged) |
  | Flooring | Flooring Installation & Refinishing | `/services/flooring` (unchanged) |
- [ ] **D6. Photos.** Still being gathered. **AI-generated images are OK temporarily**, with these rules:
  - Use AI images only for decorative spots (page heroes, service headers, backgrounds).
  - **Never use AI images in the Projects gallery, before/after sliders, or team photos.** Those must show real work and real people, or customers are being misled.
  - Keep a list of every AI image in `public/images/ai/README.md` so they can all be swapped out (see the launch checklist).
  - Still needed: real project photos, team and owner photos, and the logo as a vector file.
- [x] **D7. Numbers.** **Drop "20+ years experience"** everywhere. Trust claims we publish: **"Since 2012"** and **"Licensed & insured"**. The "500+ customers", "1000+ projects" and "5★ rating" stats are removed until exact, verifiable figures are supplied.
  - [ ] (Optional) License number to show in the footer and structured data, if one exists.
- [x] **D8. Dark mode: drop it.** Remove `next-themes`, the theme toggle and every `dark:` class (F2.5). The site is light-only, on Orange White.
- [x] **D9. Languages: English only.** No Spanish version planned.
- [x] **D10. Visual direction v2 (owner feedback, Dec 2026).** "Bold & industrial": Archivo at expanded width, heavy and uppercase, for big headlines; Inter for body text. **No gradients or glows**: flat Cosmic Horizon blocks only. Big, attention-grabbing type and tasteful motion (line reveals, photo wipes, scroll reveals, a service-name marquee), all respecting reduced motion.
- [x] **D11. Header behavior.** Solid full-width bar attached to the top edge (no floating pill). It slides away while scrolling down and returns on scroll up.

---

## Phase 0: Critical fixes (do these before the redesign)

These are live problems that cost leads or hurt trust and search ranking today. They're small and should ship as soon as possible, independent of the redesign.

- [x] **F0.1 (P0) The contact form is fake and drops every lead.** *Stopgap shipped in #10: submit opens a prefilled email.* `handleSubmit` in `app/contact/page.tsx:44-80` waits 1.5 seconds with `setTimeout` and shows "success", and nothing is sent or saved. **Stopgap now:** replace the form with prominent phone, email and text buttons, or make submit open a prefilled `mailto:`. The full fix is B1.
- [x] **F0.2 (P0) Switch every email address to `westsiderenovationinc@gmail.com`** (D3). The Contact page (`app/contact/page.tsx:344`) shows `info@westsideren.com`, and the footer, JSON-LD and service-page CTAs show `info@westsidereno.com`. Neither is the real inbox.
- [x] **F0.3 (P0) Remove fake business data sent to Google.** In the JSON-LD in `app/layout.tsx`:
  - [x] the placeholder street address `123 Renovation St` (line ~157), also shown on `app/contact/page.tsx:358`. This is a service-area business (D2), so remove the street address entirely and keep `areaServed` only
  - [x] the made-up `aggregateRating` (5.0 from 150 reviews) and the review by "Sarah Johnson". Fake review markup violates Google's guidelines and can lead to a manual penalty. Per D4, don't replace it with other review markup
  - [x] the Facebook and Twitter URLs in `sameAs` (Instagram only, D3) and the `openingHours`, which say Mo–Fr 08:00–18:00 and Sa 09:00–16:00 (real hours are `Mo-Fr 08:00-17:00`, D2)
  - [x] the `SearchAction` that points to `/search`, which doesn't exist
  - [x] the placeholder `verification.google: 'your-google-verification-code'`
- [ ] **F0.8 (P0, deferred by owner) Remove unverified testimonials.** Until D4 is ticked, take down every testimonial not confirmed as real (there are 23 across Home, the services index and all 9 service pages).
- [x] **F0.4 (P0) Remove "Replace with actual photo" placeholders that customers see.** All 9 service pages show grey boxes reading "Replace with actual … photo" and "Replace with team photo". Swap in real photos, or remove the boxes, until Phase 5.
- [x] **F0.5 (P0) Fix broken links.**
  - [x] the homepage service card links to `/services/custom-carpentry`, which returns 404 (`app/page.tsx`, `services` array). Custom Carpentry isn't offered (D5), so remove the card
  - [x] remove the Facebook and Twitter links from the footer (`app/layout.tsx`); Instagram only (D3)
  - [x] the footer links to `/privacy` and `/terms`, which don't exist (`app/layout.tsx`)
  - [x] the About and Contact hero backgrounds use `/cabinetinstallation.jpg`, but the file is `.png`
  - [x] the metadata references missing files: `/og-image.jpg`, `/og-image-square.jpg`, `/twitter-image.jpg`, `/favicon-16x16.png`, `/favicon-32x32.png`, `/apple-touch-icon.png`, `/safari-pinned-tab.svg`, `/logo.png`, `/logo-large.jpg`
- [x] **F0.6 (P0) Upgrade dependencies with known security issues.** `npm audit` reports 11 vulnerabilities (3 critical), including `next`, `protobufjs`, `websocket-driver`, `sharp` and `@grpc/grpc-js`. Upgrade Next.js to the latest patched release and run `npm audit fix`, then retest. *Done in #10 (Next 15.5.31). Six non-critical advisories remain; they need Next 16 and Firebase 13 (see B3.7).*
- [x] **F0.7 (P0) Make the claims consistent.** Remove "Available 24/7" from every service-page CTA: there's no after-hours service (D2). Show hours as Mon–Fri, 8 AM–5 PM everywhere. "20+ Years Experience" (`app/services/page.tsx`) contradicts "since 2012": delete it (D7). Remove "500+ Happy Customers", "1000+ Projects Completed" and "5★ Average Rating" from the services index and every service-page trust row (D7). Remove the footer's "5.0 Rating".

---

## Phase 1: Cleanup and project hygiene

Clear out dead code and set up guardrails before rebuilding, so the redesign starts from a clean base.

### Dead code
- [x] **F1.1 (P1) Delete the empty files:** `app/pageComponents/Hero.tsx`, `ServiceCard.tsx`, `ContactForm.tsx` and `footer/Footer.tsx` (all 0 bytes).
- [x] **F1.2 (P1) Delete unused and debug components:** `components/DebugStorage.tsx`, `FirestoreRulesTest.tsx`, `SEOHead.tsx` (the App Router uses the `metadata` export instead), `ErrorBoundary.tsx`, `project-share.tsx` and `project-breadcrumb.tsx`. None are imported anywhere. If share or breadcrumb are wanted, rebuild them inside the new design.
- [x] **F1.3 (P1) Remove unused starter assets:** `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`.
- [x] **F1.4 (P1) Remove unused dependencies** after the redesign settles (check `@tanstack/react-query`, `lodash.debounce`, `react-intersection-observer`, `p-limit` and the unused Radix packages). Remove `@types/uuid`, which isn't needed with uuid v11. *Done early: removed react-query, lodash.debounce, react-intersection-observer, @types/uuid and 5 unused Radix packages. Kept browser-image-compression and p-limit for B4.*

### Structure
- [x] **F1.5 (P1) Reorganize folders.** Move `app/pageComponents/*` into `components/layout/` (header, footer) and `components/sections/` (hero, CTA, testimonials …). Keep `components/ui/` for shadcn primitives only. Move `app/logo/*` into `public/brand/`.
- [x] **F1.6 (P1) Create one source of truth for site content** in `lib/site-config.ts`: business name, phone, email, hours, service area, social links, nav items. Today the phone, email and nav lists are copied into 15+ files. *Wired into layout, structured data, header, footer and contact page. The old service, about and home pages still hold their own copies until they are rebuilt in Phases 4 to 7.*
- [x] **F1.7 (P1) Create one source of truth for services** in `lib/services.ts`: slug, name, short and long description, icon, hero image, sub-services, FAQs, related project category. Used by nav, footer, homepage, services index, service pages and the admin category dropdown. *The service pages themselves switch over in Phase 5 (F5.1).*
- [x] **F1.8 (P1) Unify project categories.** They're defined separately in `app/projects/page.tsx`, `components/ProjectForm.tsx` and `app/admin/dashboard/page.tsx`, and they don't match the services list (Installation, Wallpaper, Drywall, Cleaning are missing; "Custom Carpentry", "Bathroom Renovation" and "Kitchen Remodeling" aren't services). Derive them from F1.7. *Only one live project existed (Interior Remodeling), so no data migration was needed.*
- [x] **F1.9 (P1) Rename `lib/firebase-admin.ts`.** The name is misleading: it's the *client* SDK, not the Firebase Admin SDK. Rename it to `lib/projects.ts` or similar.

### Guardrails
- [x] **F1.10 (P1) Stop hiding build errors.** Remove `eslint.ignoreDuringBuilds` and `typescript.ignoreBuildErrors` from `next.config.ts`, then fix whatever surfaces. `tsc` passes today. *Also switched from the deprecated `next lint` to the ESLint CLI and fixed all 134 findings.*
- [x] **F1.11 (P1) Remove the `any` types** (e.g. `updateData: any` in `lib/firebase-admin.ts`, `catch (error: any)` in the login page).
- [ ] **F1.12 (P2) Add Prettier and an `npm run typecheck` script.** *`typecheck` added in Phase 1. Prettier deferred until after Phases 2 to 5, so the whole-codebase reformat doesn't collide with the page rewrites.* Add a basic pre-commit hook (lint plus typecheck) with `lint-staged`.
- [x] **F1.13 (P1) Rewrite `README.md`.** It's still the create-next-app template. Document setup, env vars (with a `.env.example`), Firebase deploy for rules and indexes, and the project structure.

---

## Phase 2: Design system

Goal: a calm, consistent, professional look in place of today's mix of gradients, glows and animations. Every page uses the same small set of building blocks.

### Foundations
- [x] **F2.1 (P1) Brand palette: Cosmic Horizon** (D1). Define it as CSS variables in `app/globals.css`, replacing the default shadcn zinc theme: `--background` Orange White `#FDFDED`, `--foreground` Palace Blue `#0D0C3B`, `--primary` Dark Azure `#093A77`, `--secondary` Matisse `#15679D`, `--accent` Jagger `#3C0958`. Derive the neutrals (borders, muted text, card surfaces) as tints of Palace Blue, and add functional success, warning and error colors that pass contrast on Orange White. Primary CTAs use Dark Azure with Orange White text; dark sections (hero overlay, footer) use Palace Blue. Check WCAG AA contrast (4.5:1 for body text). Remove the hard-coded `blue-600`, `sky-500` and gradient classes scattered through every page.
- [x] **F2.2 (P1) Typography.** Load real fonts with `next/font`: `--font-sans` currently points at Geist variables that are never loaded, and the Google Fonts `preconnect` tags in `layout.tsx` load nothing. Suggested pairing: a strong display font for headings plus a clean sans for body. Define one type scale (display, h1 to h4, body, small) and use it everywhere. *Revised per D10: Archivo (expanded, heavy) + Inter.*
- [x] **F2.3 (P1) Spacing and layout tokens:** a standard container width (one `max-w-*`), section padding, grid gaps, corner radius and shadow levels. Today pages mix `container`, `max-w-6xl` and `max-w-7xl`, and `mt-14` / `pt-24` / `pt-32` / `mt-16` offsets to clear the navbar.
- [x] **F2.4 (P1) Motion guidelines.** Animate a few things on purpose: section fade-in and hover states. Respect `prefers-reduced-motion`. Remove the continuous animations (background pan, bouncing scroll indicator, wiggling icons, parallax hero). *Rules and reduced-motion support are in place. The looping animations live in the old homepage and are removed when it is rebuilt (F4.1).*
- [x] **F2.5 (P1) Remove dark mode** (D8): uninstall `next-themes`, delete `app/pageComponents/theme-provider.tsx`, the toggle in the navbar, the `.dark` block in `globals.css`, the `@custom-variant dark` line, and every `dark:` class. Remove `suppressHydrationWarning` from `<html>` once the theme script is gone.

### Shared components (`components/sections/` and `components/`)
- [x] **F2.6 (P1) `<Section>` and `<SectionHeader>`:** eyebrow, title, subtitle, alignment.
- [x] **F2.7 (P1) `<PageHero>`:** title, subtitle, optional image, breadcrumbs, CTA buttons. Used by every inner page.
- [x] **F2.8 (P1) `<CTABanner>`:** one "Get a free estimate" band, replacing the 12+ copy-pasted CTA sections.
- [x] **F2.9 (P1) `<ServiceCard>`:** image or icon, title, blurb, link.
- [x] **F2.10 (P1) `<ProjectCard>`:** cover image, title, location, category, link. Replace the current `components/ProjectCard.tsx`, which is admin-specific.
- [x] **F2.11 (P1) `<Testimonial>` and `<TestimonialGrid>`:** only testimonials ticked as real in D4, read from `lib/testimonials.ts`. *Built and wired to `lib/testimonials.ts`, which stays empty until real testimonials are confirmed (D4).*
- [x] **F2.12 (P1) `<TrustBar>`:** "Since 2012", "Licensed & insured", "Serving all 5 boroughs", "Free estimates" (D7; no customer counts or ratings).
- [x] **F2.13 (P1) `<ProcessSteps>`:** "How we work" in 3 or 4 steps (consultation, estimate, build, walkthrough).
- [x] **F2.14 (P1) `<FAQ>`:** an accordion, emitting FAQ structured data (see F9.3).
- [x] **F2.15 (P1) `<BeforeAfter>` slider** for project photos (P2 if no before/after photos exist yet).
- [x] **F2.16 (P1) Button variants:** primary, secondary, ghost, and on-dark. Remove the one-off overrides like `bg-blue-700 dark:bg-blue-300 text-white dark:text-black`, and the outline button with blue text on a dark hero.
- [x] **F2.17 (P2) A `/styleguide` page** (dev-only or behind admin) that renders every component for QA. *Live at `/styleguide` (hidden from search engines).*

---

## Phase 3: Global layout (header, footer, navigation)

Goal: a customer can always see what the company does and how to reach it, from any page, in one tap.

### Header
- [x] **F3.1 (P1) New header.** Logo on the left. Nav in customer order: **Services ▾ · Projects · About · Contact**. On the right, a **phone number** (tap-to-call) and a **"Free Estimate"** primary button. It stays at the top while scrolling. *Header is sticky and in the page flow; logo is the tools mark recolored with a CSS mask plus the name as live text.*
- [x] **F3.2 (P1) Remove the "Admin" button from the public header.** Admin stays reachable at `/admin/login`; show admin links only when an admin is signed in.
- [x] **F3.3 (P1) Services menu:** a simple 2-column list of the 9 services with icons and an "All services →" link, driven by `lib/services.ts`. Today the "All Services" link is buried inside the menu.
- [x] **F3.4 (P1) Mobile menu:** a full-height sheet with large tap targets and services in a collapsible group, plus sticky **Call** and **Estimate** buttons at the bottom. Fix the current issue where the "Services" parent button does nothing unless you're already on `/services`.
- [x] **F3.5 (P1) Fix the header flash on load.** *Done in Phase 2 along with dark-mode removal.* `Navbar` returns `null` until mounted (to avoid a theme mismatch), so the header pops in after hydration and the layout jumps. With dark mode gone (F2.5), drop the `mounted` guard and render the header on the server.
- [x] **F3.6 (P1) Remove the per-page top offsets.** Have the layout own the header height so pages stop guessing with `mt-14`, `pt-24`, `pt-32` and so on.
- [x] **F3.7 (P2) Mobile sticky action bar:** a bottom bar on small screens with "Call" and "Get Estimate".

### Footer
- [x] **F3.8 (P1) Move the footer out of `app/layout.tsx`** into `components/layout/Footer.tsx`. `layout.tsx` is 514 lines, mostly footer and JSON-LD. *Done in Phase 1; the footer now lists all 9 services.*
- [x] **F3.9 (P1) Footer content:** logo and a one-line pitch; all 9 services (currently only 6 are shown); company links; contact block (phone, `westsiderenovationinc@gmail.com`, hours Mon–Fri 8 AM–5 PM, "Serving all 5 boroughs", no street address); Instagram link (D3); license number (D7); copyright.
- [x] **F3.10 (P1) Privacy Policy and Terms pages,** or remove the links (see F0.5). A privacy policy is needed once the contact form stores personal data (B1). *Privacy policy at `/privacy`, linked from the footer and the form. Terms page not needed yet. Owner should review the wording.*

### Other global pages
- [x] **F3.11 (P1) Custom 404 page** (`app/not-found.tsx`) with links to Services, Projects and Contact.
- [x] **F3.12 (P1) Global error page** (`app/error.tsx`) with a friendly message and phone number.
- [ ] **F3.13 (P2) Route loading states** (`loading.tsx`) with skeletons in place of full-screen spinners. *Deferred to B2: pages load data in the browser today, so route-level loading files would never show. Revisit when data moves to the server.*

---

## Phase 4: Homepage

Goal: in 5 seconds a visitor knows what the company does, where, and that the work is good, and has an obvious next step.

- [x] **F4.1 (P1) Hero:** a full-width real project photo, a clear headline (what plus where, e.g. "Renovation & remodeling across New York City"), one sentence of support, and **Free Estimate** and **View Our Work** buttons. Remove the duplicated headline (an h1 "Westside Renovation" plus an h2 "Crafting Spaces…"), the parallax and the scroll indicator. *Hero is a collage of three real job photos with captions; headline "Renovation and remodeling across New York City".*
- [x] **F4.2 (P1) Fix the hero image.** `icestudios.png` is 10.6 MB and rendered at 30% opacity with a wrong `sizes` value (`33vw` for a full-width image). Use an optimized, preloaded image at full opacity with a gradient scrim. *Served through next/image (the 10.6 MB studio photo goes out at about 50 KB). Shrinking the source files themselves is still F9.8.*
- [x] **F4.3 (P1) Trust bar** directly under the hero (F2.12): since 2012, licensed & insured, 5 boroughs, free estimates.
- [x] **F4.4 (P1) Services grid:** all 9 services as cards (today it shows only 4, and one link is broken), linking to each service page.
- [x] **F4.5 (P1) Featured work:** a 3 to 6 project gallery grid with a "View all projects" link, replacing the single-slide carousel. Loaded on the server (see B2); no spinner. *One featured project gets a wide feature row; two or more get a card grid. Loaded on the server via `lib/projects-server.ts` and refreshed every 5 minutes.*
- [x] **F4.6 (P1) Testimonials:** up to 3 of the testimonials ticked as real (D4). No Google reviews link. Hide the section if fewer than 2 are confirmed. *The section renders automatically once two or more confirmed testimonials are in `lib/testimonials.ts` (D4).*
- [x] **F4.7 (P1) How we work** (F2.13).
- [x] **F4.8 (P1) Service area block:** the 5 boroughs and nearby areas (helps local search). This stands in for an address, since the business has no public office (D2).
- [x] **F4.9 (P1) A single CTA band** (F2.8). Remove the extra motto banner at the bottom; fold the tagline into the footer or the About page.
- [x] **F4.10 (P1) Make the homepage a Server Component.** Today the whole page is `"use client"`, so the HTML that search engines receive has no projects. Keep client components only for small interactive pieces.

---

## Phase 5: Services

Goal: a single template that makes every service page consistent, useful and easy to update.

- [x] **F5.1 (P1) Build one dynamic route** `app/services/[slug]/page.tsx`, rendered from `lib/services.ts` with `generateStaticParams`. **Delete the 9 copy-pasted pages** (`cleaning`, `electrical`, `flooring`, `installation`, `interior-remodeling`, `painting`, `plumbing`, `repairs`, `wallpaper`): about 3,250 lines of near-identical code. *`app/services/[slug]/page.tsx`, statically generated; the 9 copied pages (about 3,250 lines) are deleted.*
- [x] **F5.2 (P1) Service page layout:** *Sections: hero with photo, what’s included, recent projects (only when there are some), process, testimonials (only when confirmed), FAQ, CTA, other services.*
  1. Page hero with a real photo, title, one-line summary and CTAs
  2. "What's included": the sub-services list
  3. Recent projects in this category, pulled from Firestore
  4. Process steps (shared)
  5. FAQs specific to the service (D5)
  6. A testimonial relevant to the service, when available
  7. CTA band
  8. Other services (cross-links)
- [x] **F5.3 (P1) Apply the renamed services** from D5 (names, nav labels, page titles). Rename the `/services/repairs` slug to `/services/drywall-repair`, with a permanent redirect from the old URL (see F9.6).
- [x] **F5.4 (P1) Remove services that aren't offered** (D5): Custom Carpentry, Deck Construction, and Kitchen & Bath as a separate service. Check the nav, homepage, About page, project categories (`Custom Carpentry`, `Bathroom Renovation`, `Kitchen Remodeling` in F1.8) and metadata keywords. Adding a service in future should only need a data entry and a photo. *Removed from services, navigation, footer, contact form and project categories. The About page no longer mentions them either (Phase 7).*
- [x] **F5.5 (P1) Redesign the services index** (`app/services/page.tsx`): a short intro, a grid of all services, a trust bar and a CTA. Remove the unverified stats (F0.7).
- [x] **F5.6 (P1) Unique page titles and descriptions** for each service (F9.1). *Each service page has its own title, description, canonical URL and Open Graph image, plus Service, FAQPage and BreadcrumbList structured data.*
- [x] **F5.7 (P1) Use links, not router pushes.** CTA buttons use `router.push` and `window.open('tel:')` in `onClick`; switch to real `<Link>` and `<a href="tel:">` elements so they work without JavaScript, can be opened in a new tab, and are crawlable.

---

## Phase 6: Projects (portfolio)

Goal: the strongest proof of quality. Make the photos the hero.

### Projects gallery (`/projects`)
- [x] **F6.1 (P1) Image-first grid** with large covers, title, neighborhood and category. Category filter chips use the unified categories (F1.8). Keep search only if there are enough projects to need it. *Filter chips only show categories that have projects, with counts. No search box until there are enough projects to need one.*
- [x] **F6.2 (P1) Put the filter in the URL** (`/projects?category=painting`) so filtered views can be shared and linked from service pages.
- [x] **F6.3 (P1) Load projects on the server** (B2). Today the page is entirely client-side behind a spinner.
- [x] **F6.4 (P1) Remove the grid/list toggle** unless list view adds real value.
- [x] **F6.5 (P1) Empty and error states** with a CTA to contact.

### Project detail (`/projects/[id]`)
- [x] **F6.6 (P1) Layout:** a large hero image, title, location, category and completion date; a gallery with an accessible lightbox; the description; "Services used" linking to service pages; related projects; and a CTA ("Want something similar? Get an estimate"). *Hero with cover photo, description, facts (service with link, location, completion date, photo count), "want something similar" estimate box, gallery, related projects, CTA.*
- [x] **F6.7 (P1) Fix the "Back" button.** It uses `router.back()`, which sends visitors who arrived from Google or a shared link off the site. Use breadcrumbs instead (Projects › Category › Title).
- [x] **F6.8 (P1) Fetch related projects efficiently.** Today the page downloads **every project** to find 3 related ones (`app/projects/[id]/page.tsx:419-428`); use a category query with `limit(4)`.
- [x] **F6.9 (P1) Per-project metadata:** title, description and an Open Graph image (the cover photo) via `generateMetadata`, so shared links show a preview.
- [x] **F6.10 (P1) Accessible lightbox:** focus trap, `Esc` to close, arrow keys, swipe on mobile, and real alt text per image (needs the alt-text field from B5.4). *Radix Dialog lightbox: focus trap, Escape, arrow keys, swipe, counter, thumbnails. Alt text is "Title, photo N of M" until per-image alt text exists (B5.4).*
- [x] **F6.11 (P2) Readable project URLs** (`/projects/upper-west-side-kitchen`) instead of Firestore IDs, with a redirect from the old ID URLs (B5.6). *Done in B5.6.*
- [x] **F6.12 (P2) Before/after slider** on projects that have before and after photos. *Shown automatically when a project has a Before photo and a Finished photo.*
- [x] **F6.13 (P2) Simplify sharing:** use the native share sheet on mobile plus "copy link". Drop the Twitter intent unless the business uses X.

---

## Phase 7: About page

- [x] **F7.1 (P1) Rewrite the story** with real facts (D2, D7): founded when, by whom, what makes the company different, service area. *Story uses confirmed facts only (founded 2012, 5 boroughs, 9 services, free estimates). The unverified "200+ projects" claim is gone.*
- [x] **F7.2 (P1) Team section** with real photos. `marcos.png` is 17 MB and `luis.png` is 3.7 MB; optimize them (F9.7). *Team photos are web-sized copies in `public/images/team/` (about 400 KB each, from 4–17 MB). The old `marcos.png` was a family photo with children and is no longer used or served. Team names and titles live in `lib/team.ts`; the owner should confirm the titles.*
- [x] **F7.3 (P1) Remove the "skill percentage" progress bars** ("Custom Carpentry 95%", "Deck Construction 92%"). They read as filler and list services that aren't offered (D5). Replace them with licenses, insurance, certifications and values. *Replaced with four values: quality craftsmanship, personal attention, reliable service, licensed & insured.*
- [x] **F7.4 (P1) Fix the broken hero background** (`/cabinetinstallation.jpg` → a real optimized image).
- [x] **F7.5 (P1) Fix the inconsistent name:** "Westside Renovation INC" in the About heading vs "Inc" elsewhere.
- [x] **F7.6 (P1) Make the page a Server Component.** It's `"use client"` only for animations.

---

## Phase 8: Contact page (UI)

The form UI is built here; the sending pipeline is B1. Don't launch the new form until B1 is live.

- [x] **F8.1 (P1) Two-column layout:** the estimate form on one side; phone, email, hours and service area on the other. Tap-to-call and tap-to-email first on mobile. *Phones show call/text/email first, then the form, then hours, service area and next steps; desktop puts the form beside them.*
- [x] **F8.2 (P1) Estimate form fields:** name*, phone*, email*, ZIP or borough*, service (dropdown from `lib/services.ts`)*, project description*, rough timeline, preferred contact method, optional photo upload (P2, needs B1.6). *Fields: name, phone, email, borough, service, project details (required); timeline and preferred contact method (optional). Photo upload waits for B1.6.*
- [x] **F8.3 (P1) Validation:** a shared Zod schema (also used on the server in B1), inline errors, proper `type`/`autocomplete`/`inputMode` attributes, and a disabled submit while sending. *Shared Zod schema in `lib/estimate-schema.ts`, ready for the server in B1.1. Errors show on blur and on submit; focus moves to the first invalid field.*
- [x] **F8.4 (P1) Clear outcomes:** a real success message with what happens next ("We'll call you within 1 business day"), and a real error message with the phone number as a fallback. *Until B1 ships, submitting opens the visitor’s email app with the request filled in, and the success message says to press Send. B1 replaces only `openEmailDraft()` in `components/contact/EstimateForm.tsx`.*
- [x] **F8.5 (P1) Remove the fake office address** (F0.3) and show "Serving all 5 boroughs" plus hours (Mon–Fri 8 AM–5 PM, no after-hours service) instead (D2).
- [ ] **F8.6 (P2) Embedded map** of the service area, lazy-loaded.
- [x] **F8.7 (P2) Prefill the service** when arriving from a service page (`/contact?service=painting`). *Done in Phase 5: service pages link to `/contact?service=<slug>`.*

---

## Phase 9: SEO, performance and accessibility

### SEO
- [x] **F9.1 (P1) Per-page metadata:** a `metadata` export or `generateMetadata` on every route, with a title template (`%s | Westside Renovation`). Today every page shares the root title because all pages are client components. *Every public page has its own title, description and link-preview title; admin and styleguide are noindex. `htmlLimitedBots` makes Next put metadata in the initial HTML for all visitors.*
- [x] **F9.2 (P1) Add `app/sitemap.ts`** (static pages, services, projects) **and `app/robots.ts`** (disallow `/admin`). *Sitemap includes all pages, services and projects (refreshed hourly); robots.txt blocks /admin and /styleguide.*
- [x] **F9.3 (P1) Rebuild the structured data** with real data only: `HomeAndConstructionBusiness` (or `GeneralContractor`) in the layout, as a service-area business (`areaServed`, no street address, D2), with `foundingDate: 2012`, `openingHours: Mo-Fr 08:00-17:00`, the new email and Instagram in `sameAs`; `Service` on each service page; `FAQPage` where FAQs are shown; `BreadcrumbList` on inner pages. No review or rating markup (D4).
- [x] **F9.4 (P1) Open Graph and social images:** a branded default OG image (1200×630), the project cover photo for project pages, and a full favicon and app icon set (F0.5). *Branded 1200×630 preview image and app icons generated from `scripts/brand/`.*
- [x] **F9.5 (P1) Canonical URLs per page.** The root layout currently sets the homepage as canonical for *every* page, which tells Google every page is a duplicate of the homepage. Set canonicals per route. *Removed the site-wide canonical that pointed every page at the homepage; each page now declares its own.*
- [x] **F9.6 (P1) Redirects** in `next.config.ts` for any renamed URLs (F5.3, F6.11).
- [ ] **F9.7 (P2) Set up Google Search Console and Google Business Profile.** Set the profile up as a service-area business with the address hidden (D2). Make sure the name, phone, hours and service area match exactly across the site, Google, Instagram and any directories.

### Performance
- [x] **F9.8 (P1) Optimize the images in `public/`.** About 95 MB in total: `cabinetinstallation.png` 20.5 MB, `marcos.png` 17.3 MB, `fencepainting.png` 17.3 MB, `yorkville.png` 12.6 MB, `icestudios.png` 10.6 MB and others. Convert them to WebP or AVIF at most 2400 px wide (targets: hero under 400 KB, cards under 150 KB). Keep the originals out of the repo. *`public/` went from about 95 MB to 5.7 MB: job photos re-saved at max 2400 px as JPEG in `public/images/work/`, originals removed.*
- [x] **F9.9 (P1) Correct the image `sizes` and `priority` usage.** Only the hero image should be `priority`. Every carousel slide is currently `priority`.
- [x] **F9.10 (P1) Ship less JavaScript:** move pages to Server Components, keep `framer-motion` only where it's used (or use CSS), and lazy-load the lightbox and carousel. *Firebase Auth no longer loads on public pages (only inside /admin); the header uses a lightweight device flag for the admin shortcut. Above-the-fold animations run in CSS so they don’t wait for JavaScript.*
- [x] **F9.11 (P1) Performance budget:** Lighthouse mobile scores of at least 90 for Performance, SEO, Best Practices and Accessibility; LCP under 2.5 s, CLS under 0.1, INP under 200 ms. *Lighthouse mobile with real (devtools) throttling: Performance 97–99, LCP 1.6–2.4 s, CLS ≈ 0. Lighthouse’s default simulated mode reports 88–91. Accessibility, Best Practices and SEO 100 on every page.*
- [x] **F9.12 (P2) Review `next.config.ts` image settings:** `minimumCacheTTL: 60` is very low (use days); confirm `dangerouslyAllowSVG` is still needed.

### Accessibility (WCAG 2.1 AA)
- [x] **F9.13 (P1) One `<h1>` per page and a logical heading order.** The logo text in the header and footer is marked up as `<h2>`.
- [x] **F9.14 (P1) Color contrast checks.** The Cosmic Horizon pairs on Orange White all pass (D1). Watch for Matisse on Palace Blue (3.1:1, large text only), text over photos (always add a Palace Blue scrim), and any semi-transparent tints. *axe-core (WCAG 2.1 AA + best practices): zero violations on every public page at desktop and phone widths.*
- [x] **F9.15 (P1) Keyboard and focus:** visible focus rings, a skip-to-content link, and working keyboard navigation for the menu, lightbox and dropdowns. *Skip link, logical tab order and visible focus rings verified with the keyboard.*
- [x] **F9.16 (P1) Meaningful alt text** on every image (not "Thumbnail 3"), and labels on every form field.
- [x] **F9.17 (P1) Reduced motion** support (F2.4).
- [ ] **F9.18 (P2) Run axe or Lighthouse accessibility checks in CI** (B6.3).

---

## Phase 10: Admin area UI

Visual and UX work on the admin screens. Security and data changes are in B3 and B5.

- [x] **F10.1 (P1) Admin layout:** a separate `app/admin/layout.tsx` with its own simple sidebar or top bar (Dashboard, Projects, Leads, Sign out). Hide the public header, footer and JSON-LD on admin pages. *Public pages moved into the `app/(site)` route group (URLs unchanged); `/admin` has its own top bar (`components/admin/AdminShell.tsx`) and is the only place Firebase Auth loads.*
- [x] **F10.2 (P1) Dashboard:** a projects table with a thumbnail, featured toggle, category, date and edit/delete actions, plus a recent-leads widget once B1 exists. Trim decorative stat cards that carry no information (e.g. "Categories: 6"). *List with thumbnail, category, location, date, photo count, a one-click featured switch, view on site, edit and delete; search and category filter.*
- [x] **F10.3 (P1) Project form:** a clearer upload area with per-file progress, drag-to-reorder images, "set as cover", alt text per image (B5.4), and a warning before leaving with unsaved changes. *Per-photo progress, reorder (earlier/later), make cover, unsaved-changes warning, sticky save bar, field limits matching firestore.rules. Per-image alt text waits for the image data model change (B5.4).*
- [x] **F10.4 (P1) Delete confirmation** that names the project and says images will be deleted too.
- [x] **F10.5 (P2) Leads inbox** (needs B1): list, view, mark contacted or closed, add notes. *Admin **Leads** inbox: status (new, contacted, won, closed), call/text/email buttons, delete for spam.*
- [x] **F10.6 (P2) "View on site"** link from each project row.

---

## Backend

Start after the frontend phases, **except B1**, which can start as soon as F8 is designed because the fake form (F0.1) loses real leads.

### B1: Leads and contact pipeline
- [x] **B1.1 (P0) Real form submission** through a Next.js Server Action or a Route Handler (`app/api/contact/route.ts`). Validate on the server with the same Zod schema as F8.3. *Server action in `app/(site)/contact/actions.ts`, validated with the shared Zod schema. Falls back to the email draft only while no keys are configured.*
- [x] **B1.2 (P0) Store every lead** in a Firestore `leads` collection (name, contact info, service, message, source page, UTM params, timestamp, status). Saved through the server only (Admin SDK), never written directly by the browser. *Stored with the Firebase Admin SDK (`lib/server/`). Needs the service account env vars (see README).*
- [x] **B1.3 (P0) Email notification** to `westsiderenovationinc@gmail.com` (D3) for every lead through a transactional email provider (e.g. Resend or Postmark), with the lead details and a reply-to set to the customer. *Sent through Resend’s API with the customer as Reply-To; failures are recorded on the lead and logged. Needs RESEND_API_KEY.*
- [x] **B1.4 (P1) Customer confirmation email** ("We got your request, here's what happens next"). *Code done; switches on with SEND_CUSTOMER_CONFIRMATION=true after the domain is verified in Resend.*
- [x] **B1.5 (P1) Spam protection:** a honeypot field, Cloudflare Turnstile (or reCAPTCHA v3), and rate limiting per IP. *Honeypot field, minimum fill time, link-stuffing check, and 5 requests per hour per IP (hashed). Turnstile not added; add it only if spam gets through.*
- [ ] **B1.6 (P2) Photo attachments** on estimate requests: signed upload URLs, size and type limits, stored under `leads/{id}/`.
- [x] **B1.7 (P2) Conversion tracking:** a privacy-friendly analytics event when a form is submitted or a phone link is clicked (see B6.6). *Done in B6: `estimate_request` and `contact_click` events in Vercel Analytics.*

### B2: Data fetching and rendering
- [x] **B2.1 (P1) Server-side data layer:** read projects in Server Components using the Firebase Admin SDK (or a cached fetch), keeping the client SDK for admin-only writes. Removes the client spinners on Home, Projects and Project detail, and makes content visible to search engines. *Every public page reads published projects on the server through `lib/projects-server.ts` (Firestore REST, cached, refreshed on admin save). Admin pages use the client SDK.*
- [x] **B2.2 (P1) Caching and revalidation:** statically render project pages with ISR (`revalidate` or `revalidateTag`), and revalidate on demand when an admin creates, edits or deletes a project. *Admin saves, deletes and featured toggles call `refreshPublicProjects()` (session-checked), so public pages update instantly instead of within 5 minutes.*
- [x] **B2.3 (P1) Typed data conversion:** one `toProject()` converter (it's currently copied 4 times in `lib/firebase-admin.ts`) with safe handling of missing timestamps. Today `data.completedDate.toDate()` crashes if a field is missing. *One converter per module (`toProject` in lib/projects.ts and lib/projects-server.ts); missing timestamps and fields fall back safely.*
- [x] **B2.4 (P1) Proper queries:** related projects by category with a `limit` (F6.8); add a Firestore index if needed and keep `firestore.indexes.json` in sync. *Related projects and service pages use equality queries on category plus published; no composite indexes needed.*
- [ ] **B2.5 (P2) Pagination** on `/projects` once there are more than about 24 projects.

### B3: Authentication and security
- [x] **B3.1 (P1) Stop hard-coding the admin email.** It's in `firestore.rules`, `storage.rules` (`marcospineda27@westsideren.com`) and `NEXT_PUBLIC_ADMIN_EMAIL` in the client bundle. Switch to a Firebase **custom claim** (`admin: true`) set by a one-off script, and check `request.auth.token.admin == true` in the rules. This also allows more than one admin. *Rules and code check the `admin` custom claim; no email anywhere. Grant it with `scripts/set-admin-claim.mjs` (README has the order of steps).*
- [x] **B3.2 (P1) Protect admin routes on the server.** Today they're only protected in the browser (`ProtectedRoute` redirects after loading). Use a session cookie (Firebase session cookies, verified by the Admin SDK in middleware or the admin layout) so admin pages and server actions check access before rendering. *`app/admin/(protected)/layout.tsx` verifies a 5-day httpOnly session cookie with the Admin SDK (revocation checked) before rendering; sessions are only minted within 10 minutes of a real sign-in. Falls back to the browser check only while the service account is missing.*
- [x] **B3.3 (P1) Rules review:** *Unused `admins` rule removed, project writes validated, everything else denied by default. Image URL validation and emulator rules tests remain (see sub-items).*
  - [x] Firestore: `leads` is server-only (no client read or write); the unused `admins` rule (which let any signed-in user write their own doc) is removed.
  - [ ] Storage: `projects/temp/` lets admins write but nothing cleans it up (B4.3).
  - [x] Storage: photo deletes were always refused (the rule required a file on delete). Fixed in B1; deploy `storage.rules`.
  - [ ] Validate `images` entries are strings with an https URL from your storage bucket.
  - [ ] Add rules tests with the Firebase emulator (`@firebase/rules-unit-testing`).
- [x] **B3.4 (P1) Login hardening:** Firebase already rate-limits sign-in attempts and the login page already shows a generic error. Add a password-reset flow and optional MFA for the admin account. *"Forgot password?" on the login page (same message whether or not the email exists). MFA is a Firebase Console setting; recommended in the README.*
- [x] **B3.5 (P1) Security headers:** add a Content-Security-Policy (allowing Firebase, analytics and Turnstile), `Strict-Transport-Security` and `Permissions-Policy` to the existing headers in `next.config.ts`. *CSP (own origin plus the Firebase endpoints), HSTS (1 year, no preload), Permissions-Policy, COOP, frame blocking. Verified: no CSP violations on any page, admin sign-in works.*
- [x] **B3.6 (P1) Secrets hygiene:** add a `.env.example`; keep Admin SDK credentials server-only (never `NEXT_PUBLIC_`); confirm `.env.local` was never committed (it's ignored today). *`.env.local` has never been committed; server keys are documented in `.env.example` and never use `NEXT_PUBLIC_`; `firebase-admin` code is `server-only`.*
- [x] **B3.7 (P1) Keep dependencies patched:** enable Dependabot or Renovate (follows from F0.6). *Dependabot: weekly grouped minor/patch PRs plus security PRs; major upgrades (Next 16, Firebase 12) by hand.*

### B4: Media pipeline
- [x] **B4.1 (P1) Compress uploads before sending.** `browser-image-compression` is installed but never used; uploads go to Storage at full size (up to 20 MB each). Compress to a max of about 2400 px, WebP or JPEG, quality ~0.8. *Done in Phase 10: photos are resized to max 2400 px JPEG in the browser before upload.*
- [x] **B4.2 (P1) Limit parallel uploads.** `ProjectForm` uploads every file at once with `Promise.all`; use `p-limit` (already installed) with a concurrency of 3 and show per-file progress. *Done in Phase 10: at most 3 uploads at a time, each with its own progress bar.*
- [x] **B4.3 (P1) Fix orphaned files:** *New projects upload straight into `projects/{id}/` (no temp folder). The dashboard’s **Unused photos** tool lists files no project references (older than 24 h) and deletes them on confirmation. It refuses to run if project references can’t be read.*
  - [x] Images uploaded for a *new* project go to `projects/temp/` and are never moved or deleted, even when the form is cancelled. *(Cancelled sessions now clean up; saved new projects still keep their photos under `projects/temp/`.)*
  - [x] In *edit* mode, removing an image deletes it from Storage **immediately**, before saving. If the admin then cancels, the project document still references a deleted image and shows as broken. Defer deletes until save.
  - [ ] Add a scheduled cleanup (Cloud Function or cron) for temp files older than 24 hours. The current `cleanupTempImages()` only logs.
- [x] **B4.4 (P1) Image metadata:** store images as objects (`{ url, path, width, height, alt, isCover, order }`) instead of bare URL strings, so alt text, ordering, cover selection and correct aspect ratios are possible. Write a one-off migration for existing projects. *`photos` objects (url, path, alt, width, height, stage, blur), with `images` kept in sync. Older projects are read through a compatibility layer and upgraded from the dashboard in one click (no migration script).*
- [x] **B4.5 (P2) Generate responsive variants** (Firebase "Resize Images" extension, or rely on `next/image`) and blur placeholders. *Tiny blur previews are made in the browser at upload; photos are otherwise resized by next/image.*

### B5: Admin features
- [x] **B5.1 (P1) Content model for projects:** add `slug`, `services[]` (link to service slugs), `neighborhood`/`borough`, `beforeImages`, `afterImages`, `published` (draft vs live) and `order`. *`published`, `slug`, `photos` (with before/after stages) and `featuredRank`. Borough is still part of `location`.*
- [x] **B5.2 (P1) Draft and publish:** projects can be saved privately before going live. *Drafts are enforced by the Firestore rules (only the admin can read them); public queries filter on `published == true`. Covered by the rules tests.*
- [x] **B5.3 (P1) Featured ordering:** control which projects show on the homepage, and in what order. *Up/down arrows in **Homepage order** on the dashboard.*
- [x] **B5.4 (P1) Alt text per image,** required on save (feeds F6.10 and F9.16). *Each photo has a description field. It isn’t blocking: a generic one is used until written, and the dashboard and form show how many photos still need one.*
- [x] **B5.5 (P2) Leads management** backend (status, notes, assignee) for F10.5. *Lead status (B1) plus private notes per lead. No assignee (single-owner business).*
- [x] **B5.6 (P2) Slug generation** with uniqueness checks, plus redirects from old ID URLs (F6.11). *Unique slugs generated from title and location, editable in the form; `/projects/<id>` redirects permanently (308) to `/projects/<slug>`.*
- [ ] **B5.7 (P2) Testimonials and FAQs managed in Firestore,** so the business can edit them without a code change (otherwise keep them in `lib/`).

### B6: Infrastructure, quality and monitoring
- [ ] **B6.9 (P2) Investigate a rare hydration warning on the homepage.** Seen twice in about 20 test-suite runs (React error #418: the server HTML didn't match the first browser render), never in 55 direct loads. React recovers by re-rendering, so visitors don't see a problem. CI retries once, so it shows as "flaky" rather than failing.
- [ ] **B6.1 (P1) Environments:** separate Firebase projects (or at least separate data) for development or preview and for production; Vercel preview deployments for every PR. *Documented in the README (separate Firebase project for previews). Needs the owner to create it.*
- [x] **B6.2 (P1) CI on every PR** (GitHub Actions): install, lint, typecheck, build. *`.github/workflows/ci.yml`: lint, typecheck, build, smoke tests, rules tests, audit (critical). No secrets needed.*
- [x] **B6.3 (P2) Automated tests:** Playwright smoke tests (home loads, nav works, contact form submits to a test inbox, project page renders) plus rules unit tests (B3.3) and Lighthouse CI. *19 Playwright smoke tests (desktop + mobile) and 16 rules tests in the emulators; the rules tests were checked to fail when the old photo-delete bug is put back. Lighthouse CI not added.*
- [x] **B6.4 (P1) Deploy Firebase rules and indexes from the repo** (`firebase deploy --only firestore:rules,firestore:indexes,storage`) as a documented step or a CI job, so the repo and production never drift. *`.github/workflows/deploy-firebase-rules.yml` deploys from main after the rules tests pass; needs the `FIREBASE_SERVICE_ACCOUNT` secret (README).*
- [x] **B6.5 (P1) Error monitoring** (e.g. Sentry) for client and server errors, especially form submissions. *Structured `server_error` logs via `instrumentation.ts`, searchable in Vercel Logs. A hosted tracker (Sentry) can be added later from the same hook.*
- [x] **B6.6 (P1) Analytics:** Vercel Analytics, Plausible or GA4, with events for estimate submits, phone clicks and email clicks. Add a cookie notice if required by the tool chosen. *Vercel Web Analytics (cookieless) on public pages, with `estimate_request` and `contact_click` events (events need Vercel Pro). Privacy policy updated. Enable it in the Vercel dashboard.*
- [ ] **B6.7 (P2) Uptime monitor** for the homepage and the contact endpoint. *`/api/health` endpoint added; the owner sets up a free monitor (README).*
- [ ] **B6.8 (P2) Backups:** scheduled Firestore export to Cloud Storage. *Steps in the README (Firestore daily backups, Storage soft delete); needs the Blaze plan, set up by the owner.*

---

## Launch checklist

Run this before merging the redesign to `main` and deploying.

- [ ] All P0 items done; all P1 items done or deliberately deferred (with a note).
- [ ] Every page reviewed on an iPhone-sized screen, a tablet and desktop, in Chrome, Safari and Firefox.
- [ ] Every AI-generated image listed in `public/images/ai/README.md` has been replaced with a real photo, or the business has knowingly approved keeping it (D6). No AI images in Projects, before/after or team photos.
- [ ] The contact form sends a real test lead end to end: stored, business email received, customer confirmation received.
- [ ] Every phone and email link tested on a real phone.
- [ ] No placeholder text, fake numbers, fake reviews or fake addresses anywhere (search the codebase for `Replace with`, `123 Renovation`, `your-`, `lorem`, `24/7`, `westsidereno.com`, `westsideren.com`, `facebook`, `twitter`, `dark:`).
- [ ] Lighthouse mobile at least 90 on Home, a service page, Projects and Contact.
- [ ] Sitemap submitted in Google Search Console; structured data passes Google's Rich Results Test.
- [ ] Redirects for every changed URL verified.
- [ ] Firebase rules deployed and tested; admin access works only for admin accounts.
- [ ] Analytics and error monitoring receiving data.
- [ ] Business owner sign-off on all copy and photos.

---

## Suggested order of work

1. **Phase 0** (critical fixes): small PRs, ship immediately.
2. **Open ⏳ items in the Decisions section** gathered in parallel.
3. **Phase 1** (cleanup) → **Phase 2** (design system) → **Phase 3** (layout).
4. **Phase 4** (homepage) and **Phase 5** (services), the highest-traffic pages.
5. **B1** (real contact pipeline) together with **Phase 8** (contact UI).
6. **Phase 6** (projects) with **B2** (server data) and **B4** (media).
7. **Phase 7** (about), **Phase 9** (SEO, performance, accessibility pass), **Phase 10** (admin UI).
8. **B3**, **B5** and **B6** → **Launch checklist**.

Work on short-lived branches off `main`, named with the item ID (e.g. `feat/F3-header`), and open a PR into `main` for each. Vercel's preview deployment on each PR is the review environment. (The old `develop` branch is behind `main` and no longer used.)
