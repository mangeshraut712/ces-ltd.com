import { expect, test } from '@playwright/test';

const moduleIds = [
  'ai-dashboard',
  'iot-dashboard',
  'project-map',
  'project-showcase',
  'sustainability',
  'market-intelligence',
  'web3-nfts',
  'ai-personalization',
  'vr-preview',
] as const;

const errorPagePattern =
  /This page couldn.?t load|Application error: a client-side exception|useDashboardSettings must be used within DashboardSettingsProvider/i;

test.describe('Innovation Launch Module', () => {
  test('clicking Launch Module on each card opens the module without a client error page', async ({
    page,
  }) => {
    const providerErrors: string[] = [];
    page.on('pageerror', (error) => {
      if (errorPagePattern.test(error.message)) {
        providerErrors.push(error.message);
      }
    });

    for (const moduleId of moduleIds) {
      await page.goto('/innovation');
      await page.getByRole('heading', { name: 'Innovation Showcase' }).waitFor();
      await page.getByTestId(`launch-module-${moduleId}`).click();

      await expect(page.getByTestId('active-module')).toBeVisible();
      await expect(page.getByTestId('close-module')).toBeVisible();
      await expect(page.getByText(errorPagePattern)).toHaveCount(0);
      expect(providerErrors, `client exception launching ${moduleId}`).toEqual([]);

      if (moduleId === 'ai-dashboard') {
        await expect(page.getByTestId('ai-dashboard')).toBeVisible({ timeout: 15_000 });
        await expect(page.getByText('AI-Powered Predictive Dashboard')).toBeVisible();
      }

      if (moduleId === 'iot-dashboard') {
        await expect(page.getByTestId('iot-dashboard')).toBeVisible({ timeout: 15_000 });
      }
    }
  });
});

for (const width of [390, 1366]) {
  test(`keyboard launch and close keep the module in reach at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 768 });
    await page.route('**/api/**', route => route.fulfill({ json: {} }));
    await page.goto('/innovation');
    const card = page.getByTestId('launch-module-ai-dashboard');
    const title = page.getByTestId('active-module').getByRole('heading', { level: 3 }).first();
    const close = page.getByTestId('close-module');
    await card.press('Enter');
    await expect(title).toBeInViewport();
    await expect(title).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
    // Observe the exit transition before the animation can unmount the controls.
    const exit = await close.evaluateHandle(button => {
      const result = { inert: false };
      const observer = new MutationObserver(() => {
        if (!button.isConnected || !button.closest('[inert]')) return;
        result.inert = true;
        observer.disconnect();
      });
      observer.observe(document.body, { attributes: true, attributeFilter: ['inert'], subtree: true });
      return result;
    });
    await page.keyboard.press('Enter');
    await expect(card).toBeFocused();
    expect(await exit.evaluate(result => result.inert)).toBe(true);
    await exit.dispose();
    await expect(card).toBeInViewport();

    await card.press('Space');
    await expect(title).toBeFocused();
    await card.click();
    await expect(title).toBeFocused();
    const filter = page.getByRole('button', { name: 'IoT & Monitoring', exact: true });
    await filter.click();
    await close.click();
    await expect(filter).toBeFocused();
    await page.getByRole('button', { name: 'All', exact: true }).click();
    await card.click();
    // Launch is a command. A second activation focuses the same panel.
    await expect(card).not.toHaveAttribute('aria-expanded');
    await filter.click();
    await page.getByRole('button', { name: 'All', exact: true }).click();
    await close.click();
    await expect(card).toBeFocused();
  });
}
