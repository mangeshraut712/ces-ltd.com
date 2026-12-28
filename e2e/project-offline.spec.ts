import { expect, test } from '@playwright/test';

test('project preview renders local labels and usable cards without external assets', async ({ page, baseURL }) => {
  const origin = new URL(baseURL ?? 'http://127.0.0.1:3000').origin;
  const assets: string[] = [];
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin && !url.pathname.startsWith('/api/')) return route.continue();
    // The site layout loads Vercel Analytics in development, independently of the preview.
    if (url.origin === 'https://va.vercel-scripts.com' && url.pathname === '/v1/script.debug.js') {
      return route.abort();
    }
    if (url.origin !== origin) assets.push(url.origin + url.pathname);
    return route.fulfill({ status: 503, body: '' });
  });
  await page.goto('/innovation');
  await page.getByTestId('launch-module-project-showcase').click();
  const panel = page.getByTestId('active-module');
  await expect(panel.getByRole('heading', { name: 'Global Project Showcase' })).toBeVisible();
  const canvas = panel.locator('canvas');
  await expect(canvas).toBeVisible();
  // A label rendered outside the preview could cover the controls below it.
  await expect.poll(() => canvas.evaluate(node => {
    let clip = node.parentElement;
    while (clip && getComputedStyle(clip).overflow !== 'hidden') clip = clip.parentElement;
    const labels = document.querySelectorAll('[data-project-label]');
    return labels.length > 0 && Array.from(labels).every(label => clip?.contains(label));
  })).toBe(true);
  await panel.getByRole('button', { name: 'India', exact: true }).click();
  await panel.getByRole('button', { name: /India Energy Storage Innovation Lab/ }).press('Enter');
  await panel.getByRole('button', { name: 'All', exact: true }).click();
  await expect(panel.getByRole('button', { name: /CAISO Solar/ })).toBeVisible();
  expect(assets).toEqual([]);
});
