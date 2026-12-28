import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`VR preview keeps the scene and sensor readings usable offline at ${width}px`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const fonts: string[] = [];
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (/typeface|unicode-font-resolver/.test(url.href)) fonts.push(url.pathname);
      if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort();
      return route.continue();
    });
    await page.setViewportSize({ width, height: 780 });
    await page.goto('/innovation');
    await page.getByTestId('launch-module-vr-preview').click();
    const panel = page.getByTestId('active-module');
    const canvas = panel.locator('canvas');
    await expect(canvas).toBeVisible();
    await expect.poll(() => canvas.evaluate(node => node.clientHeight)).toBeGreaterThanOrEqual(320);
    await expect(panel.getByText('Temperature: 24°C')).toBeVisible();
    await expect(panel.getByText('Humidity: 65%')).toBeVisible();
    await expect(panel.getByText('Energy: 285 kW')).toBeVisible();
    await panel.getByRole('button', { name: 'CES VR Experience' }).press('Enter');
    await panel.getByRole('button', { name: 'Exit VR' }).click();
    // The building is centred in the initial view. Exercise the mesh as well as the keyboard path.
    await canvas.click();
    await expect(panel.getByRole('heading', { name: 'Smart Green Building' })).toBeVisible();
    await panel.getByRole('button', { name: 'Hide building details' }).click();
    await panel.getByRole('button', { name: 'Show building details' }).press('Enter');
    await expect(panel.getByRole('heading', { name: 'Smart Green Building' })).toBeVisible();
    await expect(panel.getByTestId('module-error')).toHaveCount(0);
    expect(fonts).toEqual([]);
  });
}

test('without WebGL the site description and keyboard controls remain usable', async ({ page, baseURL }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = new Proxy(getContext, {
      apply(target, canvas, args) {
        return args[0] === 'webgl2' ? null : Reflect.apply(target, canvas, args);
      },
    });
  });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === new URL(baseURL!).origin && !url.pathname.startsWith('/api/')
      ? route.continue() : route.abort();
  });
  await page.goto('/innovation');
  await page.getByTestId('launch-module-vr-preview').click();
  const panel = page.getByTestId('active-module');
  await expect(panel.getByText(/3D preview unavailable/)).toBeVisible();
  await expect(panel.getByRole('button', { name: 'CES VR Experience' })).toHaveCount(0);
  await expect(panel.getByText('Energy: 285 kW')).toBeVisible();
  await panel.getByRole('button', { name: 'Show building details' }).press('Enter');
  await expect(panel.getByRole('heading', { name: 'Smart Green Building' })).toBeVisible();
  expect(errors).toEqual([]);
});
