
import { expect, test } from '@playwright/test';

test('main homepage provides audience pathways, context and a working maths example', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Find your pathway' }).getByRole('link')).toHaveCount(3);
  await expect(page.locator('.editorial-hero img')).toBeVisible();
  await expect.poll(() => page.locator('.editorial-hero img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);

  await page.getByRole('navigation', { name: 'Find your pathway' }).getByRole('link', { name: /Students and adult learners/ }).click();
  await page.getByRole('radio', { name: /at university/ }).check();
  const finder = page.locator('#finder');
  await expect(finder.getByRole('link', { name: 'University Maths Help', exact: true })).toHaveAttribute('href', /\/programmes\/university-maths\?learner=uni/);
  await finder.getByRole('link', { name: 'University Maths Help', exact: true }).click();
  await page.getByRole('button', { name: 'Linear algebra', exact: true }).click();
  await page.getByRole('button', { name: 'Show the first step' }).click();
  await expect(page.getByText('Add the equations', { exact: false })).toBeVisible();
  await page.getByRole('link', { name: 'Enquire about Linear algebra' }).click();
  await expect(page.getByLabel('University unit or topic')).toHaveValue('Linear algebra');
  await expect(page.getByLabel('Programme', { exact: true })).toHaveValue('university-maths');
  await expect(page.getByLabel('School year')).toHaveCount(0);
});

test('navigation and reduced-motion text resizing keep core actions available', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const categories = page.getByRole('button', { name: 'Programme categories' });
  await categories.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: 'VCE Maths Study Help', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(categories).toBeFocused();
  await expect(categories).toHaveAttribute('aria-expanded', 'false');
  expect(await page.locator('.finder-content').evaluate(node => getComputedStyle(node).animationName)).toBe('none');
  await page.setViewportSize({ width: 390, height: 850 });
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Request tutoring' }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('design-only routes stay out of the production preview', async ({ page }) => {
  test.skip(process.env.TRIGON_PREVIEW !== '1', 'Run against a built production preview.');
  await page.goto('/design-review/a3/booking');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});

test('A3 local review includes booking and component demonstrations', async ({ page }) => {
  test.skip(process.env.TRIGON_PREVIEW === '1', 'Design-review routes are development only.');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/design-review/a3/booking');
  await expect(page.getByRole('heading', { name: 'Your proposed lesson' })).toBeVisible();
  await page.screenshot({ path: 'docs/design-review/a3/booking-1440.png', fullPage: true });
  await page.goto('/design-review/a3/recruitment');
  await expect(page.getByRole('heading', { name: 'Tutor expression of interest' })).toBeVisible();
  await page.screenshot({ path: 'docs/design-review/a3/recruitment-1440.png', fullPage: true });
  await page.goto('/design-review/a3/system');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
