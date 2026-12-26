import { expect, test } from '@playwright/test';

test('project cards stay usable when the remote lighting preset is unavailable', async ({ page, baseURL }) => {
  const origin = new URL(baseURL ?? 'http://127.0.0.1:3000').origin;
  const assets: string[] = [];
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin && !url.pathname.startsWith('/api/')) return route.continue();
    if (/\.hdr$|unicode-font-resolver/.test(url.pathname)) assets.push(url.pathname);
    return route.fulfill({ status: 503, body: '' });
  });
  await page.goto('/innovation');
  await page.getByTestId('launch-module-project-showcase').click();
  const panel = page.getByTestId('active-module');
  await expect(panel.getByRole('heading', { name: 'Global Project Showcase' })).toBeVisible();
  await panel.getByRole('button', { name: 'India', exact: true }).click();
  await panel.getByRole('button', { name: /India Energy Storage Innovation Lab/ }).press('Enter');
  await panel.getByRole('button', { name: 'All', exact: true }).click();
  await expect(panel.getByRole('button', { name: /CAISO Solar/ })).toBeVisible();
  expect(assets).toEqual([]);
});
