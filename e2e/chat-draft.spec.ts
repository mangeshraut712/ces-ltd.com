import { expect, test } from '@playwright/test';

test('the full draft and send control fit on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.hostname === '127.0.0.1' && !url.pathname.startsWith('/api/')
      ? route.continue()
      : route.abort();
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open chat assistant' }).click();
  const draft = page.getByPlaceholder('Ask me anything...');
  await draft.fill('Pending question');
  await expect(draft).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: 'Send', exact: true })).toBeInViewport({ ratio: 1 });
});

test('rotating to landscape keeps the start of the conversation reachable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 667 });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.hostname === '127.0.0.1' && !url.pathname.startsWith('/api/')
      ? route.continue()
      : route.abort();
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open chat assistant' }).click();
  const draft = page.getByPlaceholder('Ask me anything...');
  await draft.fill('Keep this draft');
  await page.setViewportSize({ width: 667, height: 320 });
  const greeting = page.getByText(/^Hello! I'm your CES AI assistant/);
  await greeting.evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await expect(greeting).toBeInViewport();
  await expect(draft).toHaveValue('Keep this draft');
  await expect(draft).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: 'Send', exact: true })).toBeInViewport({ ratio: 1 });
});
