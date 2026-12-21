// Storage security rules tests (ROADMAP B3.3, B6.3).
// Run with: npm run test:rules

import { after, before, describe, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';

let env;
const admin = () => env.authenticatedContext('owner', { admin: true }).storage();
const user = () => env.authenticatedContext('stranger').storage();
const guest = () => env.unauthenticatedContext().storage();
const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);
const image = { contentType: 'image/jpeg' };

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-westside',
    storage: { rules: readFileSync('storage.rules', 'utf8') },
  });
  await env.withSecurityRulesDisabled(async (ctx) => {
    await ctx.storage().ref('projects/p1/existing.jpg').put(jpeg, image);
  });
});
after(async () => env?.cleanup());

describe('project photos', () => {
  test('anyone can view project photos', async () => {
    await assertSucceeds(guest().ref('projects/p1/existing.jpg').getMetadata());
  });

  test('only the admin can upload photos', async () => {
    await assertFails(guest().ref('projects/p1/a.jpg').put(jpeg, image));
    await assertFails(user().ref('projects/p1/a.jpg').put(jpeg, image));
    await assertSucceeds(admin().ref('projects/p1/a.jpg').put(jpeg, image));
    await assertSucceeds(admin().ref('projects/temp/b.jpg').put(jpeg, image));
  });

  test('uploads must be images under 10 MB', async () => {
    await assertFails(admin().ref('projects/p1/doc.pdf').put(jpeg, { contentType: 'application/pdf' }));
    await assertFails(admin().ref('projects/p1/huge.jpg').put(new Uint8Array(10 * 1024 * 1024 + 1), image));
  });

  test('the admin can delete photos (this used to be refused)', async () => {
    await env.withSecurityRulesDisabled((ctx) => ctx.storage().ref('projects/p1/del.jpg').put(jpeg, image));
    await assertFails(user().ref('projects/p1/del.jpg').delete());
    await assertSucceeds(admin().ref('projects/p1/del.jpg').delete());
  });

  test('nothing can be written outside projects/', async () => {
    await assertFails(admin().ref('other/a.jpg').put(jpeg, image));
    await assertFails(guest().ref('other/a.jpg').getMetadata());
  });
});
