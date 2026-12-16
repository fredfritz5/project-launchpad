
import { expect, test } from '@playwright/test';

test('production output serves meaningful HTML and hydrates direct public routes', async ({ page, request }) => {
  test.skip(process.env.TRIGON_PREVIEW !== '1', 'Run against a built production preview.');
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const endpoints = [
    ['/', 'Make sense of'],
    ['/programmes/university-maths/', 'University Maths Help'],
    ['/policies/raise-a-concern/', 'Raise a Child Safety Concern'],
  ];
  for (const [path, heading] of endpoints) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    expect(html).toContain('data-prerender-path');
    expect(html).toContain(heading);
    expect(html).toContain('property="og:description"');
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(heading);
  }
  await page.goto('/programmes/university-maths/');
  await page.getByRole('link', { name: 'Enquire about university maths' }).click();
  await expect(page.getByLabel('Programme', { exact: true })).toHaveValue('university-maths');
  await page.reload();
  await expect(page.getByLabel('Programme', { exact: true })).toHaveValue('university-maths');
  await page.goto('/admin/bookings/B-101');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Booking B-101');
  expect(errors).toEqual([]);
});
