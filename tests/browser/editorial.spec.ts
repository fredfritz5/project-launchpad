
import { expect, test } from '@playwright/test';

test('editorial drafts and approval gates control simulated publication', async ({ page }) => {
  await page.goto('/admin/programmes/selective-entry');
  await page.getByLabel('Publication status').selectOption('Published');
  await page.getByRole('button', { name: 'Save programme' }).click();
  await expect(page.getByRole('status')).toContainText('Acknowledge the availability review');
  await page.getByRole('link', { name: 'Preview programme' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Programme preview');
  await expect(page.getByText('Editorial preview')).toBeVisible();

  await page.getByRole('navigation', { name: 'Administration' }).getByRole('link', { name: 'Policies' }).click();
  await page.getByRole('link', { name: 'Privacy Policy' }).click();
  await page.getByLabel('Draft wording').fill('Fictional review revision.');
  await page.getByRole('button', { name: 'Simulate publication' }).click();
  await expect(page.getByRole('status')).toContainText('Save this revision for approval first');
  await page.getByRole('button', { name: 'Mark approval required' }).click();
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Simulate publication' }).click();
  await page.getByRole('link', { name: 'View public review page' }).click();
  await expect(page.getByText('Fictional review revision.')).toBeVisible();

  await page.getByRole('link', { name: 'Administration prototype' }).click();
  await page.getByRole('link', { name: 'Website content' }).click();
  await page.getByLabel('Homepage headline', { exact: true }).fill('A sample maths heading');
  await page.getByLabel('Show the homepage illustration').uncheck();
  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  await expect(page.getByText('A sample maths heading', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Publish in prototype' }).click();
  await page.getByRole('link', { name: 'View website' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('A sample maths heading');
  await expect(page.getByRole('img', { name: 'An educator and a student working through a graph', exact: false })).toHaveCount(0);
});
