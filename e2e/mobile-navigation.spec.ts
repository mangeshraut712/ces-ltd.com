import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 740 } });

test('Escape closes the menu and Tab can leave it for the page', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Toggle main menu' });
  const panel = page.locator('#mobile-navigation');
  await toggle.click();
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.press('Enter');
  await panel.locator('a').last().press('Tab');
  await expect(panel).toBeHidden();
  await expect(page.locator('main a').first()).toBeFocused();
});

test('Back and a switch to desktop release the open mobile panel', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Toggle main menu' });
  const panel = page.locator('#mobile-navigation');
  await page.evaluate(() => history.pushState({}, '', '#about'));
  await toggle.press('Enter');
  await panel.locator('summary').focus();
  await page.goBack();
  await expect(panel).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.press('Enter');
  await panel.locator('summary').focus();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('header nav a').first()).toBeFocused();
  await page.setViewportSize({ width: 390, height: 740 });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toBeHidden();
});
