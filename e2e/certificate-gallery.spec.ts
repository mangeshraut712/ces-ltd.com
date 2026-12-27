import { expect, test } from '@playwright/test';

test.use({ locale: 'en-US', timezoneId: 'America/Los_Angeles' });

for (const width of [390, 1440]) {
  test(`sample certificates support keyboard selection at ${width}px`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort();
      return route.continue();
    });
    await page.setViewportSize({ width, height: 780 });
    await page.goto('/innovation');
    await page.getByTestId('launch-module-web3-nfts').click();
    const panel = page.getByTestId('active-module');
    const wallet = panel.getByRole('button', { name: 'Connect Wallet', exact: true });
    const solar = panel.getByRole('button', { name: 'Sahara Solar Complex' });
    const building = panel.getByRole('button', { name: 'Green Building Standard' });
    await wallet.press('Tab');
    await expect(solar).toBeFocused();
    await expect(solar).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Enter');
    await expect(solar).toHaveAttribute('aria-pressed', 'true');
    await expect(panel.getByRole('region', { name: 'Sahara Solar Complex' })).toBeVisible();
    await expect(panel.getByRole('region', { name: 'Sahara Solar Complex' })).toContainText('6/30/2024');
    await expect(panel.getByRole('region', { name: 'Sahara Solar Complex' })).toContainText('6/30/2029');
    await page.keyboard.press('Tab');
    await expect(building).toBeFocused();
    await page.keyboard.press('Space');
    await expect(building).toHaveAttribute('aria-pressed', 'true');
    await expect(solar).toHaveAttribute('aria-pressed', 'false');
    await expect(panel.getByRole('region', { name: 'Green Building Standard' })).toBeVisible();
    await expect(panel.getByRole('region', { name: 'Green Building Standard' })).toContainText('8/15/2024');
    await expect(panel.getByRole('region', { name: 'Green Building Standard' })).toContainText('8/15/2034');
    await expect(wallet).toBeVisible();
  });
}
