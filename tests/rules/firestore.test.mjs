// Firestore security rules tests (ROADMAP B3.3, B6.3).
// Run with: npm run test:rules   (starts the Firebase emulators automatically)

import { after, before, beforeEach, describe, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';

let env;
const adminDb = () => env.authenticatedContext('owner', { admin: true, email: 'owner@example.com' }).firestore();
const userDb = () => env.authenticatedContext('stranger', { email: 'stranger@example.com' }).firestore();
const guestDb = () => env.unauthenticatedContext().firestore();

const validProject = (overrides = {}) => ({
  title: 'Kitchen remodel',
  description: 'New cabinets and counters.',
  location: 'Astoria, Queens',
  category: 'Interior Remodeling',
  featured: false,
  featuredRank: null,
  published: true,
  slug: 'kitchen-remodel-astoria',
  images: ['https://firebasestorage.googleapis.com/v0/b/x/o/projects%2Fp%2Fa.jpg'],
  photos: [{ url: 'https://firebasestorage.googleapis.com/v0/b/x/o/projects%2Fp%2Fa.jpg', path: 'projects/p/a.jpg', alt: 'New kitchen', width: 1200, height: 900, stage: 'after' }],
  completedDate: new Date('2025-06-01'),
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

const lead = {
  name: 'Jane Smith',
  phone: '(212) 555-0123',
  email: 'jane@example.com',
  borough: 'Queens',
  service: 'painting',
  message: 'Repaint two rooms.',
  status: 'new',
  createdAt: new Date(),
};

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-westside',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
after(async () => env?.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await db.collection('projects').doc('p1').set(validProject());
    await db.collection('projects').doc('draft').set(validProject({ published: false, slug: 'secret-draft' }));
    // A project saved before ROADMAP B5 (no published/slug/photos fields).
    const legacy = validProject();
    delete legacy.published;
    delete legacy.slug;
    delete legacy.photos;
    await db.collection('projects').doc('legacy').set(legacy);
    await db.collection('leads').doc('l1').set(lead);
  });
});

describe('projects', () => {
  test('anyone can read published projects', async () => {
    await assertSucceeds(guestDb().collection('projects').doc('p1').get());
    await assertSucceeds(guestDb().collection('projects').where('published', '==', true).get());
    await assertSucceeds(
      guestDb().collection('projects').where('published', '==', true).where('slug', '==', 'kitchen-remodel-astoria').get()
    );
  });

  test('drafts and not-yet-upgraded projects are hidden from the public', async () => {
    await assertFails(guestDb().collection('projects').doc('draft').get());
    await assertFails(guestDb().collection('projects').doc('legacy').get());
    await assertFails(userDb().collection('projects').doc('draft').get());
    // Queries must ask for published projects only; an unfiltered list is refused.
    await assertFails(guestDb().collection('projects').get());
  });

  test('the admin can see drafts and list everything', async () => {
    await assertSucceeds(adminDb().collection('projects').doc('draft').get());
    await assertSucceeds(adminDb().collection('projects').orderBy('completedDate', 'desc').get());
  });

  test('the admin can upgrade an older project and reorder featured ones', async () => {
    await assertSucceeds(
      adminDb().collection('projects').doc('legacy').update({ published: true, slug: 'legacy-project', photos: [], updatedAt: new Date() })
    );
    await assertSucceeds(adminDb().collection('projects').doc('p1').update({ featuredRank: 2, updatedAt: new Date() }));
  });

  test('visitors and non-admin accounts cannot write', async () => {
    await assertFails(guestDb().collection('projects').doc('p2').set(validProject()));
    await assertFails(userDb().collection('projects').doc('p2').set(validProject()));
    await assertFails(userDb().collection('projects').doc('p1').update({ featured: true }));
    await assertFails(userDb().collection('projects').doc('p1').delete());
  });

  test('an email that used to be hard-coded no longer grants access', async () => {
    const legacy = env.authenticatedContext('legacy', { email: 'marcospineda27@westsideren.com' }).firestore();
    await assertFails(legacy.collection('projects').doc('p2').set(validProject()));
  });

  test('the admin can create, update and delete valid projects', async () => {
    await assertSucceeds(adminDb().collection('projects').doc('p2').set(validProject()));
    await assertSucceeds(adminDb().collection('projects').doc('p1').update({ featured: true, updatedAt: new Date() }));
    await assertSucceeds(adminDb().collection('projects').doc('p1').delete());
  });

  test('invalid project data is rejected even for the admin', async () => {
    const db = adminDb();
    await assertFails(db.collection('projects').doc('x1').set(validProject({ title: '' })));
    await assertFails(db.collection('projects').doc('x2').set(validProject({ title: 'x'.repeat(101) })));
    await assertFails(db.collection('projects').doc('x3').set(validProject({ description: 'x'.repeat(2001) })));
    await assertFails(db.collection('projects').doc('x4').set(validProject({ featured: 'yes' })));
    await assertFails(db.collection('projects').doc('x5').set(validProject({ images: Array(21).fill('u') })));
    await assertFails(db.collection('projects').doc('x7').set(validProject({ slug: 'Not A Slug!' })));
    await assertFails(db.collection('projects').doc('x8').set(validProject({ published: 'yes' })));
    await assertFails(db.collection('projects').doc('x9').set(validProject({ photos: Array(21).fill({}) })));
    await assertFails(db.collection('projects').doc('x10').set(validProject({ featuredRank: 'first' })));
    const missingLocation = validProject();
    delete missingLocation.location;
    await assertFails(db.collection('projects').doc('x6').set(missingLocation));
  });
});

describe('leads (estimate requests)', () => {
  test('visitors and non-admin accounts cannot read or create leads', async () => {
    await assertFails(guestDb().collection('leads').doc('l1').get());
    await assertFails(guestDb().collection('leads').get());
    await assertFails(userDb().collection('leads').doc('l1').get());
    await assertFails(guestDb().collection('leads').add(lead));
    await assertFails(userDb().collection('leads').add(lead));
  });

  test('only the server creates leads, not even the admin client', async () => {
    await assertFails(adminDb().collection('leads').add(lead));
  });

  test('the admin can read leads and change their status', async () => {
    await assertSucceeds(adminDb().collection('leads').doc('l1').get());
    await assertSucceeds(adminDb().collection('leads').orderBy('createdAt', 'desc').get());
    await assertSucceeds(adminDb().collection('leads').doc('l1').update({ status: 'contacted', updatedAt: new Date() }));
  });

  test('the admin cannot rewrite a customer’s details or use an unknown status', async () => {
    await assertFails(adminDb().collection('leads').doc('l1').update({ email: 'other@example.com' }));
    await assertFails(adminDb().collection('leads').doc('l1').update({ status: 'deleted' }));
  });

  test('only the admin can delete a lead', async () => {
    await assertFails(userDb().collection('leads').doc('l1').delete());
    await assertSucceeds(adminDb().collection('leads').doc('l1').delete());
  });
});

describe('everything else', () => {
  test('unknown collections are denied', async () => {
    await assertFails(adminDb().collection('admins').doc('owner').set({ role: 'admin' }));
    await assertFails(userDb().collection('admins').doc('stranger').set({ role: 'admin' }));
    await assertFails(guestDb().collection('anything').doc('x').get());
  });
});
