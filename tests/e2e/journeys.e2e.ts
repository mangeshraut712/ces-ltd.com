import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

// External mutations are intercepted. Backend validation tests never persist data.
test('contact failure preserves input and retry submits exactly once', async ({ app, browser, screen }) => {
  let requests = 0;
  await browser.route('**/api/contact', async route => {
    requests++;
    await route.fulfill({ status: requests === 1 ? 503 : 200, json: requests === 1 ? { error: 'Synthetic outage' } : { success: true } });
  });
  await app.open('/#contact');
  await screen.getByLabel('Full name').fill('Synthetic QA');
  await screen.getByLabel('Work email').fill('qa@example.test');
  await screen.getByLabel('Project goals').fill('Synthetic request. Do not deliver.');
  await screen.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(browser.locator('#contact [role=alert]')).toContainText('We could not send your message');
  await expect(screen.getByLabel('Full name')).toHaveValue('Synthetic QA');
  await screen.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(screen.getByRole('button', { name: 'Submitted', exact: true })).toBeVisible();
  await expect(screen.getByLabel('Full name')).toHaveValue('');
  expect(requests).toBe(2);
});

test('news category and search recover from empty results', async ({ app, browser, screen }) => {
  await app.open('/news');
  await screen.getByRole('button', { name: 'CES White Papers', exact: true }).click();
  const count = await browser.locator('article').count();
  expect(count).toBeGreaterThan(0);
  await screen.getByPlaceholder('Search news...').fill('unmatched-synthetic-qa');
  await expect(browser.locator('article')).toHaveCount(0);
  await expect(screen.getByText('No news items found matching your criteria.')).toBeVisible();
  await screen.getByPlaceholder('Search news...').fill('');
  await expect(browser.locator('article')).toHaveCount(count);
  await expect(screen.getByRole('link', { name: 'Find source →' }).first()).toHaveAttribute('href', /https:\/\/ces-ltd.com\/\?s=/);
  await expect(screen.getByText('Newsletter signup is not available in this prototype.', { exact: false })).toBeVisible();
});

test('service selection updates capabilities and navigates to details', async ({ app, browser }) => {
  await app.open('/#solutions');
  const buttons = browser.locator('#solutions button');
  expect(await buttons.count()).toBeGreaterThan(2);
  await buttons.nth(1).click();
  await expect(browser.locator('#solution-details')).toContainText(/key capabilities/i);
  const link = browser.locator('#solution-details a');
  const href = await link.getAttribute('href');
  await link.click();
  await expect(browser).toHaveURL(href!);
  await expect(browser.locator('body')).toContainText('Customer management');
});

test('keyboard and mobile navigation reaches contact without overflow', async ({ app, browser, screen }) => {
  await app.open('/');
  const menu = screen.getByRole('button', { name: 'Toggle main menu' });
  if (await menu.isVisible()) {
    await menu.press('Enter');
    await expect(menu).toBeExpanded();
  }
  await screen.getByRole('link', { name: 'Contact', exact: true }).first().click();
  await expect(browser).toHaveURL('/#contact');
  await expect(screen.getByLabel('Full name')).toBeVisible();
  expect(await browser.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('admin password visibility and invalid demo credentials recover', async ({ app, browser, screen }) => {
  await app.open('/admin');
  await screen.getByPlaceholder('Password*').fill('synthetic-invalid');
  await screen.getByRole('button', { name: 'Show password' }).click();
  await expect(screen.getByPlaceholder('Password*')).toHaveAttribute('type', 'text');
  await screen.getByRole('button', { name: 'Hide password' }).click();
  await expect(screen.getByRole('button', { name: 'Show password' })).toBeVisible();
  await screen.getByPlaceholder('Email address*').fill('qa@example.test');
  let message = '';
  await browser.onDialog(async dialog => { message = dialog.message; await dialog.dismiss(); });
  await screen.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(screen.getByRole('button', { name: 'Continue', exact: true })).toBeEnabled();
  expect(message).toContain('Invalid credentials');
});

test('real local APIs reject incomplete contacts and unavailable authentication', async ({ app }) => {
  const invalid = await fetch(new URL('/api/contact', app.baseUrl), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  expect(invalid.status).toBe(400);
  const login = await fetch(new URL('/api/login', app.baseUrl), { method: 'POST' });
  expect(login.status).toBe(503);
  const history = await fetch(new URL('/api/login', app.baseUrl));
  expect(history.status).toBe(401);
});

test('brochure downloads resolve to actual documents', async ({ app, browser }) => {
  await app.open('/solutions/emerging');
  const links = await browser.evaluate(() => Array.from(document.querySelectorAll<HTMLAnchorElement>('a[download]')).map(a => a.getAttribute('href')!));
  expect(links.length).toBeGreaterThan(0);
  for (const href of links) {
    const response = await fetch(new URL(href, app.baseUrl));
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('pdf');
  }
});

test('experts search and sorting recover from empty results', async ({ app, browser, screen }) => {
  await app.open('/experts');
  const count = await browser.locator('article').count();
  expect(count).toBeGreaterThan(0);
  await screen.getByPlaceholder('Search by name or role...').fill('unmatched-synthetic-qa');
  await expect(browser.locator('article')).toHaveCount(0);
  await screen.getByPlaceholder('Search by name or role...').fill('');
  await expect(browser.locator('article')).toHaveCount(count);
  await browser.locator('select').selectOption({ index: 1 });
  expect(await browser.locator('article').count()).toBeLessThan(count);
});

test('chat service failure and keyboard retry return a real response', async ({ app, browser, screen }) => {
  let count = 0;
  await browser.route('**/api/chat', async route => {
    count++;
    await route.fulfill({ status: count === 1 ? 503 : 200, json: count === 1 ? { error: 'Synthetic outage' } : { reply: 'Synthetic energy response', model: 'test-fixture' } });
  });
  await app.open('/');
  await screen.getByRole('button', { name: 'Open chat assistant' }).click();
  await screen.getByPlaceholder('Ask me anything...').fill('Synthetic energy question');
  await screen.getByPlaceholder('Ask me anything...').press('Enter');
  await expect(screen.getByText('I encountered a temporary issue', { exact: false })).toBeVisible();
  await screen.getByPlaceholder('Ask me anything...').fill('Retry synthetic question');
  await screen.getByPlaceholder('Ask me anything...').press('Enter');
  await expect(screen.getByText('Synthetic energy response')).toBeVisible();
  await screen.getByRole('button', { name: 'Close chat assistant' }).click();
  await expect(screen.getByPlaceholder('Ask me anything...')).toBeHidden();
});

test('language switch tolerates translation service outage and returns to English', async ({ app, browser, screen }) => {
  await browser.route('**/api/translate', async route => { await route.fulfill({ status: 503, json: { error: 'Synthetic outage' } }); });
  await app.open('/');
  const menu = screen.getByRole('button', { name: 'Toggle main menu' });
  if (await menu.isVisible()) await menu.click();
  const selector = browser.locator('header select').last();
  await selector.selectOption({ index: 1 });
  await expect(selector).toBeEnabled();
  await selector.selectOption({ value: 'en' });
  await expect(selector).toHaveValue('en');
  await expect(screen.getByRole('link', { name: 'Contact', exact: true }).first()).toBeVisible();
});

test('innovation IoT module opens with settings and closes without crashing', async ({ app, browser, screen }) => {
  await browser.route('**/api/innovation**', async route => { await route.fulfill({ status: 503, json: { error: 'Synthetic outage' } }); });
  await app.open('/innovation');
  await screen.getByRole('button', { name: /IoT Dashboard/ }).click();
  await expect(screen.getByRole('button', { name: '°F', exact: true })).toBeVisible();
  await screen.getByRole('button', { name: '°F', exact: true }).click();
  await expect(browser.locator('body')).toContainText('°F');
  await screen.getByRole('checkbox', { name: 'Show humidity metrics' }).click();
  await expect(screen.getByRole('checkbox', { name: 'Show humidity metrics' })).not.toBeChecked();
  await screen.getByRole('button', { name: 'Close Module' }).click();
  await expect(screen.getByRole('button', { name: '°F', exact: true })).toBeHidden();
});

test('project regional cards preserve keyboard access alongside 3D preview', async ({ app, browser, screen }) => {
  await app.open('/innovation');
  await screen.getByRole('button', { name: /Project Showcase/ }).click();
  await expect(screen.getByRole('heading', { name: 'Global Project Showcase' })).toBeVisible();
  await screen.getByRole('button', { name: 'India', exact: true }).click();
  await expect(screen.getByRole('button', { name: /India Energy Storage Innovation Lab/ })).toBeVisible();
  await screen.getByRole('button', { name: /India Energy Storage Innovation Lab/ }).press('Enter');
  await expect(browser.locator('body')).toContainText('India Energy Storage Innovation Lab');
  await screen.getByRole('button', { name: 'All', exact: true }).last().click();
  await expect(screen.getByRole('button', { name: /CAISO Solar/ })).toBeVisible();
});

test('every solution contact CTA reaches the working contact form', async ({ app, browser, screen }) => {
  for (const path of ['generation', 'retail', 'distributed', 'emerging']) {
    await app.open(`/solutions/${path}`);
    const contact = browser.locator('a[href="/#contact"]').first();
    await expect(contact).toBeVisible();
    await contact.click();
    await expect(browser).toHaveURL('/#contact');
    await expect(screen.getByLabel('Project goals')).toBeVisible();
  }
});

test('career details expose application and sharing destinations and working contact', async ({ app, browser, screen }) => {
  await app.open('/careers/senior-full-stack-dotnet-developer');
  await expect(screen.getByRole('heading', { name: 'Senior Full-Stack .Net Developer', exact: true })).toBeVisible();
  await expect(screen.getByRole('link', { name: 'View official openings' })).toHaveAttribute('href', 'https://ces-ltd.com/careers/');
  await expect(screen.getByRole('link', { name: 'LinkedIn', exact: true })).toHaveAttribute('href', /linkedin.com\/sharing/);
  await expect(screen.getByRole('link', { name: 'Email', exact: true })).toHaveAttribute('href', /^mailto:/);
  await screen.getByRole('link', { name: 'View all jobs →' }).click();
  await expect(browser).toHaveURL('/careers');
  await screen.getByRole('link', { name: 'Contact Us About Opportunities' }).click();
  await expect(screen.getByLabel('Full name')).toBeVisible();
});

test('all public routes render actual content at both viewport sizes', async ({ app, browser }) => {
  for (const path of ['/', '/experts', '/team', '/careers', '/news', '/innovation', '/admin', '/solutions/generation', '/solutions/retail', '/solutions/distributed', '/solutions/emerging']) {
    await app.open(path);
    await expect(browser.locator('h1').first()).toBeVisible();
    expect(await browser.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(browser.locator('body')).not.toContainText('This page could not be found');
  }
});
