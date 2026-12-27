import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`language changes retain focus during a slow translation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    let release!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/api/translate', async route => {
      await pending;
      await route.fulfill({ json: { translations: {} } });
    });
    await page.goto('/');
    if (width === 390) await page.locator('[aria-controls="mobile-navigation"]').click();
    const select = page.locator('header').getByRole('combobox');
    await select.focus();
    const request = page.waitForRequest('**/api/translate');
    await select.selectOption('fr');
    const translation = await request;
    try {
      await expect(select).toBeFocused();
      await expect(select).toBeEnabled();
      await expect(select).toHaveValue('fr');
      await select.selectOption('en');
      await expect(select).toHaveAttribute('aria-busy', 'false');
    } finally {
      release();
    }
    await translation.response();
    await expect(select).toHaveValue('en');
    await expect(select).toBeFocused();
  });
}
