import { expect, test, type Page } from '@playwright/test';

// Fast checks that the important pages work. They don't need real Firebase or
// email keys, so they run the same locally and in CI.
// Navigations wait for the HTML, not every image: on a cold server the first
// resize of each large photo is slow and would make the tests flaky.

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    const text = message.text();
    // Firestore is unreachable with CI's placeholder keys; that's expected.
    if (message.type() === 'error' && !/firestore|googleapis|Failed to load resource/i.test(text)) errors.push(text);
  });
  return errors;
}

test('homepage shows the headline, services and call to action', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/renovation/i);
  await expect(page.getByRole('link', { name: /free estimate/i }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: /interior remodeling/i }).first()).toBeAttached();
  expect(errors).toEqual([]);
});

test('every service page renders, and the old drywall URL redirects', async ({ page }) => {
  await page.goto('/services', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  for (const slug of ['interior-remodeling', 'painting', 'drywall-repair', 'flooring']) {
    const response = await page.goto(`/services/${slug}`, { waitUntil: 'domcontentloaded' });
    expect(response?.status(), slug).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
  await page.goto('/services/repairs', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/\/services\/drywall-repair$/);
});

test('projects, about and privacy pages load', async ({ page }) => {
  for (const path of ['/projects', '/about', '/privacy']) {
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
    expect(response?.status(), path).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

test('contact form validates and pre-selects the service', async ({ page }) => {
  await page.goto('/contact?service=painting', { waitUntil: 'domcontentloaded' });
  const form = page.locator('form');
  await expect(form.locator('select[name="service"]')).toHaveValue('painting');
  await form.getByRole('button', { name: /send request/i }).click();
  await expect(form.getByText('Please enter your name.')).toBeVisible();
  await expect(form.getByText('Please enter a 10-digit phone number.')).toBeVisible();
  await expect(form.locator('input[name="name"]')).toBeFocused();
});

test('unknown pages return a friendly 404', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist', { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/couldn’t find/i);
  await expect(page.getByRole('link', { name: /back to home/i })).toBeVisible();
});

test('admin pages are not shown to visitors', async ({ page }) => {
  await page.goto('/admin/dashboard', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/sign in/i);
});

test('security headers are sent', async ({ request }) => {
  const response = await request.get('/');
  const headers = response.headers();
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['x-content-type-options']).toBe('nosniff');
});

test('sitemap and robots.txt are published', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(await robots.text()).toContain('Disallow: /admin');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain('/services/drywall-repair');
});

test('mobile menu opens with services and call buttons', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /open menu/i }).click();
  const menu = page.getByRole('dialog');
  await expect(menu.getByRole('button', { name: /services/i })).toBeVisible();
  await expect(menu.getByRole('link', { name: /call/i })).toBeVisible();
});

test('health check responds', async ({ request }) => {
  const response = await request.get('/api/health');
  expect(response.status()).toBe(200);
  expect((await response.json()).status).toBe('ok');
});
