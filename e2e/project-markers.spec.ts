import { expect, test } from '@playwright/test';

test.use({ locale: 'en-US', timezoneId: 'America/Los_Angeles' });

test.beforeEach(async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === origin && !url.pathname.startsWith('/api/')
      ? route.continue() : route.abort();
  });
  await page.goto('/innovation');
  await page.getByTestId('launch-module-project-map').click();
  await expect(page.locator('.leaflet-marker-icon')).toHaveCount(10);
});

test('each pin has a project name and renders without external images', async ({ page }) => {
  const pins = page.locator('.leaflet-marker-icon');
  const names = await pins.evaluateAll(nodes => nodes.map(node => node.getAttribute('alt')));
  expect.soft(new Set(names.filter(Boolean)).size).toBe(10);
  await expect.poll(() => pins.evaluateAll(nodes =>
    nodes.every(node => node instanceof HTMLImageElement && node.naturalWidth > 0)
  )).toBe(true);
  await expect(page.getByRole('button', { name: 'ERCOT Storage Optimization' })).toBeVisible();
});

test('Enter updates the detail panel alongside the popup', async ({ page }) => {
  const panel = page.getByTestId('active-module');
  const project = 'ERCOT Storage Optimization';
  await panel.getByRole('button', { name: project }).press('Enter');
  await expect(panel.locator('.leaflet-popup')).toContainText(project);
  await expect(panel.getByRole('heading', { level: 5, name: project })).toBeVisible();
  await expect(panel.getByText('11/15/2022', { exact: true })).toBeVisible();
  const next = 'Ontario Market Operations Desk';
  await panel.getByRole('button', { name: next }).press('Space');
  await expect(panel.locator('.leaflet-popup').filter({ hasText: next })).toBeVisible();
  await expect(panel.getByRole('heading', { level: 5, name: next })).toBeVisible();
  await expect(panel.getByText('6/1/2021', { exact: true })).toBeVisible();
  await expect(panel.getByText('9/30/2023', { exact: true })).toBeVisible();
});
