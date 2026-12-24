# Setup guide: turning everything on

The site is built. A few features need keys and settings that only the owner can create: the contact
form that saves and emails leads, the admin role, server-side admin protection, automatic rule
deploys, analytics, monitoring and backups. This guide does all of it in one sitting.

**Time:** about 1 to 1.5 hours. **Do the parts in order:** later parts depend on earlier ones.

Every part ends with a **✅ Check** so you know it worked before moving on.

---

## Before you start

You'll need:

- [ ] Owner access to the **Firebase project** (console.firebase.google.com)
- [ ] Access to the **Vercel project** that hosts the site
- [ ] Admin access to the **GitHub repo** (BryanPineda21/WestSideRenovationInc)
- [ ] The **email and password of the admin account** you sign in to `/admin` with. The old Firebase
      rules allowed `marcospineda27@westsideren.com`, so it's probably that one.
- [ ] A computer with this repo cloned, **Node.js 22**, and the **Firebase CLI**
      (`npm install -g firebase-tools`, then `firebase login`)
- [ ] Optional: access to the domain's DNS settings (wherever westsiderenovationinc.com was bought)

Run all terminal commands from the repo folder on an up-to-date `main` branch:

```bash
git switch main && git pull && npm ci
```

> **Keys are passwords.** Never commit them, paste them in chat or email them. `.env.local` is
> ignored by Git, so it's safe to keep them there.

---

## Part 1: Firebase service account (≈10 min)

This lets the server save leads, verify admin sessions and clean up unused photos.

1. Firebase Console → ⚙️ **Project settings** → **Service accounts** tab.
2. Click **Generate new private key** → **Generate key**. A `.json` file downloads.
3. Open it in a text editor and copy two values into `.env.local` (create the file from
   `.env.example` if it doesn't exist):

   ```bash
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...lots of text...\n-----END PRIVATE KEY-----\n"
   ```

   Copy `private_key` **exactly as it appears in the JSON file**, on one line with the `\n`s, inside
   double quotes.
4. Keep the `.json` file somewhere safe outside the repo (a password manager is ideal), or delete it
   after Part 5. You can always generate a new one.

✅ **Check:** `npm run build && npm start`, then open http://localhost:3000/api/health. It should
show `"storage": true`.

---

## Part 2: Resend for lead emails (≈10 min)

1. Go to **resend.com** and sign up **using westsiderenovationinc@gmail.com**. This matters: until
   your domain is verified, Resend only delivers to the email you signed up with.
2. **API Keys** → **Create API key** → name it `westside-website`, permission **Sending access** →
   copy the key (starts with `re_`).
3. Add it to `.env.local`:

   ```bash
   RESEND_API_KEY=re_xxxxxxxxxxxxxxxx
   ```

✅ **Check:** restart the local site. http://localhost:3000/api/health now shows `"email": true`.
Then send a test request from http://localhost:3000/contact. Wait at least 3 seconds before
pressing Send, or the spam filter drops it. Check that it arrives in Gmail.

---

## Part 3: Give your account the admin role (≈5 min)

The site no longer checks for a hard-coded email; it checks for an **admin role** on the account.

**1. Make sure the account exists.** Firebase console → **Authentication → Users**. If the email you
want to sign in with isn't listed, click **Add user** and enter that email and a strong password.
(The site has no sign-up page, so this is the only way to create an admin account.)

**2. Give it the role.** In the project folder, run the command below with **your email typed in
plainly**: no `< >` around it (in the terminal, `<` and `>` mean something else and cause
`zsh: parse error`).

```bash
node scripts/set-admin-claim.mjs westsiderenovationinc@gmail.com
node scripts/set-admin-claim.mjs --list
```

✅ **Check:** the first command prints `… is now an admin`, and `--list` prints your email.
Then go to `/admin/login` and sign in. If you were already signed in, sign out and back in first.

If it says `No Firebase account found`, the email doesn't match a user in step 1 exactly
(check for typos like an extra `.com`).

> If you ever need to remove access (e.g. a lost laptop), run the same command with `--remove`
> at the end. That revokes the role and signs that account out everywhere.

---

## Part 4: Deploy the Firebase rules (≈5 min)

**Only after Part 3.** The new rules check the admin role, so deploying them first would lock you out
of saving projects until the role exists.

Sign in to the Firebase command-line tool again first (its sign-in expires, which shows up as
`HTTP Error: 401 … invalid authentication credentials`). A browser window opens: pick the Google
account that owns the Firebase project.

```bash
firebase login --reauth
firebase deploy --only firestore:rules,firestore:indexes,storage
```

Run these one line at a time.

Optional, if you have Java 21+ installed: `npm run test:rules` runs the security tests on your
computer before deploying. CI runs them on every PR anyway.

This fixes photo deletion (currently refused for everyone), hides drafts from the public, lets the
admin read leads, and turns on the rate limit index.

✅ **Check:** Firebase Console → **Firestore Database** → **Rules**. The top of the rules mentions
`published == true`, and the "last published" time is now.

---

## Part 5: Add the keys to Vercel and redeploy (≈10 min)

1. Vercel → your project → **Settings** → **Environment Variables**.
2. Add each variable below with the **Production** environment ticked. Leave **Preview** unticked for
   now: otherwise test deployments would save leads to the real database and email you.

   | Name | Value |
   |---|---|
   | `FIREBASE_CLIENT_EMAIL` | from Part 1 |
   | `FIREBASE_PRIVATE_KEY` | from Part 1. Paste it **without** the surrounding quotes, keeping the `\n`s |
   | `RESEND_API_KEY` | from Part 2 |
   | `LEADS_HASH_SALT` | any long random text, e.g. from a password generator |
   | `LEADS_TO_EMAIL` | the inbox that gets new leads. Until your domain is verified in Resend (optional part), this **must be the email your Resend account was created with**, or Resend refuses with a 403 |

3. Delete `NEXT_PUBLIC_ADMIN_EMAIL` if it's still listed; nothing uses it now.
4. **Deployments** → the latest production deployment → **⋯** → **Redeploy**.

✅ **Check:** https://www.westsiderenovationinc.com/api/health shows `"storage": true` and
`"email": true`.

---

## Part 6: Sign in and upgrade your project (≈10 min)

1. Open https://www.westsiderenovationinc.com/admin/login and sign in. If it says "For security,
   please sign in again", just do it; your account just got its new role.
2. On the dashboard, click **Upgrade now**. Your existing project gets a readable web address and
   is visible on the site again. **It's hidden from the public until you do this.**
3. Click **Edit** on the project and improve it while you're there:
   - Replace the description "renovation" with a few real sentences about the job.
   - Add a description to each photo, and mark any *Before* photos to get a before/after slider.
   - If the job really was in New Jersey, that's fine. Just tell your developer whether the site's
     "5 boroughs" wording should change.

✅ **Check:** the homepage's "Recent projects" and https://www.westsiderenovationinc.com/projects
show the project, and its page has a readable address.

---

## Part 7: Test the contact form for real (≈5 min)

1. On your **phone**, open https://www.westsiderenovationinc.com/contact and send a test request.
2. Check Gmail for "New estimate request". Press **Reply** and it should address the customer.
3. In the admin, open **Leads**: the request is there. Set its status and add a note, then
   delete it as spam.

✅ **Check:** all three worked.

---

## Part 8: Lock down the admin login (≈10 min)

In Firebase Console → **Authentication**:

1. **Settings** → **User actions**: untick **Enable create (sign-up)**, so no one can make new
   accounts. You add users yourself under **Users**.
2. **Sign-in method** → **Advanced** → **Multi-factor authentication**: turn on SMS
   (Firebase may ask you to upgrade to *Identity Platform*; the free tier covers one admin). Then
   enroll your phone the next time you sign in.
3. **Settings** → **Password policy**: require at least 12 characters.

If any of these options don't appear in your console, skip them. Everything else still works.

✅ **Check:** the **Users** tab only lists accounts you recognize.

---

## Part 9: Let GitHub deploy rules and protect `main` (≈15 min)

**A. Automatic rules deploys**

1. Google Cloud Console (console.cloud.google.com, same project) → **IAM & Admin** →
   **Service accounts** → **Create service account**, named `github-deploy`.
2. Grant it the roles **Firebase Rules Admin** and **Cloud Datastore Index Admin**. Nothing else.
3. Open the account → **Keys** → **Add key** → **JSON**. A file downloads.
4. GitHub repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:
   name `FIREBASE_SERVICE_ACCOUNT`, value = the **entire contents** of that JSON file.
5. Delete the downloaded file.

**B. Require the checks before merging**

GitHub repo → **Settings** → **Branches** → **Add branch ruleset** (or *branch protection rule*)
for `main`:

- Require a pull request before merging
- Require status checks to pass: **Lint, typecheck, build, smoke tests**, **Security rules tests**,
  **Dependency audit**

✅ **Check:** GitHub → **Actions** → **Deploy Firebase rules** → **Run workflow**. It goes green and
its log ends with "Deploy complete".

---

## Part 10: Analytics, uptime and backups (≈15 min)

1. **Analytics:** Vercel → project → **Analytics** → **Enable**. Visits appear within a day.
   (Counting estimate requests and phone taps needs Vercel Pro; page visits work on any plan.)
2. **Uptime monitor:** create a free account at uptimerobot.com (or betterstack.com) → new
   **HTTP(s)** monitor for `https://www.westsiderenovationinc.com/api/health`, every 5 minutes,
   alerts to westsiderenovationinc@gmail.com.
3. **Backups** (needs the Firebase **Blaze** pay-as-you-go plan; at this size it costs cents a
   month):
   - Firestore → **Disaster recovery** → **Create schedule**: daily, keep 7 days.
   - Google Cloud Console → **Cloud Storage** → your bucket → **Protection** → **Soft delete**: 7 days.

✅ **Check:** the uptime monitor shows "Up", and Firestore lists a backup schedule.

---

## Part 11: Google (≈20 min, can be another day)

1. **Search Console:** search.google.com/search-console → add property
   `https://www.westsiderenovationinc.com` → verify (the DNS option is easiest) → **Sitemaps** →
   submit `sitemap.xml`.
2. **Google Business Profile:** business.google.com → create or claim *Westside Renovation Inc* as a
   **service-area business** with the address hidden, serving the 5 boroughs. Use exactly the same
   name, phone `(646) 239-1844`, hours (Mon–Fri 8 AM–5 PM) and website as the site.

✅ **Check:** Search Console shows the sitemap as *Success* (it can take a few days).

---

## Optional: send from your own domain

So emails come from `estimates@westsiderenovationinc.com` and customers get a confirmation:

1. Resend → **Domains** → **Add domain** → `westsiderenovationinc.com` → add the DNS records it shows
   at your domain registrar → wait for **Verified**.
2. Add to Vercel (Production) and `.env.local`:

   ```bash
   LEADS_FROM_EMAIL=Westside Renovation <estimates@westsiderenovationinc.com>
   SEND_CUSTOMER_CONFIRMATION=true
   ```

3. Redeploy, then send yourself a test request: you get the notification, and the "customer" (you)
   gets a confirmation.

---

## Done: final checklist

| | Part | Status |
|---|---|---|
| 1 | Firebase service account in `.env.local` | ☐ |
| 2 | Resend API key | ☐ |
| 3 | Admin role on your account | ☐ |
| 4 | Firebase rules deployed | ☐ |
| 5 | Keys in Vercel, redeployed, `/api/health` all `true` | ☐ |
| 6 | Project upgraded and improved | ☐ |
| 7 | Contact form tested from a phone | ☐ |
| 8 | Sign-up off, MFA on, password policy | ☐ |
| 9 | GitHub rules deploy secret, `main` protected | ☐ |
| 10 | Analytics, uptime monitor, backups | ☐ |
| 11 | Search Console, Google Business Profile | ☐ |

**If something goes wrong:**

- **Can't save in the admin after Part 4:** rerun Part 3 for your email, then sign out and in again.
- **`/api/health` shows `false`:** check the variable names in Vercel for typos, and that you
  redeployed after adding them.
- **Lead emails don't arrive:** check Gmail's spam folder; in the admin the lead shows
  "Email notification failed"; Vercel → **Logs** → search `Lead notification email failed`.
- **Anything else:** Vercel → **Logs** → search `server_error`.
