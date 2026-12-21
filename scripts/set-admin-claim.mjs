#!/usr/bin/env node
// Grants or removes the "admin" role (a Firebase custom claim) on an account.
// The site, Firestore rules and Storage rules all check this role (ROADMAP B3.1).
//
// Needs FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY in .env.local (see README).
//
//   node scripts/set-admin-claim.mjs owner@example.com            grant admin
//   node scripts/set-admin-claim.mjs owner@example.com --remove   remove admin (and sign out everywhere)
//   node scripts/set-admin-claim.mjs --list                       list admin accounts
//
// After granting, sign out of /admin and sign in again to pick up the role.

import { readFileSync, existsSync } from 'node:fs';
import { cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

function loadEnv(file) {
  if (!existsSync(file)) return {};
  return Object.fromEntries(
    readFileSync(file, 'utf8')
      .split('\n')
      .filter((line) => line.includes('=') && !line.trim().startsWith('#'))
      .map((line) => {
        const i = line.indexOf('=');
        return [line.slice(0, i).trim(), line.slice(i + 1).trim().replace(/^["']|["']$/g, '')];
      })
  );
}

const env = { ...loadEnv('.env.local'), ...process.env };
const projectId = env.FIREBASE_PROJECT_ID || env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const clientEmail = env.FIREBASE_CLIENT_EMAIL;
const privateKey = env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

if (!projectId || !clientEmail || !privateKey) {
  console.error('Missing FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY (and project ID) in .env.local. See README.');
  process.exit(1);
}

const auth = getAuth(initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) }));
const [target, flag] = process.argv.slice(2);

if (target === '--list') {
  let pageToken;
  const admins = [];
  do {
    const page = await auth.listUsers(1000, pageToken);
    admins.push(...page.users.filter((u) => u.customClaims?.admin === true).map((u) => u.email ?? u.uid));
    pageToken = page.pageToken;
  } while (pageToken);
  console.log(admins.length ? `Admin accounts:\n  ${admins.join('\n  ')}` : 'No admin accounts yet.');
  process.exit(0);
}

if (!target || target.startsWith('--')) {
  console.error('Usage: node scripts/set-admin-claim.mjs <email> [--remove] | --list');
  process.exit(1);
}

const user = await auth.getUserByEmail(target).catch(() => null);
if (!user) {
  console.error(`No Firebase account found for ${target}.`);
  process.exit(1);
}

const claims = { ...(user.customClaims ?? {}) };
if (flag === '--remove') {
  delete claims.admin;
  await auth.setCustomUserClaims(user.uid, claims);
  await auth.revokeRefreshTokens(user.uid); // ends existing sessions
  console.log(`Removed admin from ${target} and signed it out everywhere.`);
} else {
  await auth.setCustomUserClaims(user.uid, { ...claims, admin: true });
  console.log(`${target} is now an admin. Sign out of /admin and sign in again to use it.`);
}
