import { expect, test } from '@playwright/test';

for (const route of ['news', 'experts']) {
  test(`${route} handles pasted spacing and announces filtered results`, async ({ page }) => {
    await page.goto('/' + route);
    const news = route === 'news';
    const input = page.getByRole('textbox', { name: news ? 'Search news' : 'Search by name or role' });
    const choice = page.getByRole('button', { name: news ? 'CES White Papers' : 'Sort by position' });
    await choice.click();
    await expect(choice).toHaveAttribute('aria-pressed', 'true');
    if (!news) await page.getByRole('combobox', { name: 'Filter by position' }).selectOption('analyst');
    const articles = page.locator('article');
    const total = await articles.count();
    expect(total).toBeGreaterThan(0);
    const sample = await articles.first().locator(news ? 'h3' : 'p').first().innerText();
    await input.fill(sample);
    const exact = await articles.count();
    expect(exact).toBeGreaterThan(0);
    await input.fill('  ' + sample.replace(/\s+/g, '  ') + '  ');
    await expect(articles).toHaveCount(exact);
    const count = news ? page.getByRole('status') : page.locator('h3[aria-live="polite"]');
    await expect(count).toHaveText(new RegExp('^' + exact + ' '));
    await input.fill('   ');
    await expect(articles).toHaveCount(total);
    await expect(choice).toHaveAttribute('aria-pressed', 'true');
    await expect(input).toHaveValue('   ');
  });
}
