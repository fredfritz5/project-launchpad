import { expect, test } from '@playwright/test';

const base = '/design-review/a2';

test.describe('design preview A2 (development only)', () => {
  test.skip(process.env.TRIGON_PREVIEW === '1', 'Review routes are not part of production output.');

  test('finder follows programme year rules and carries context into the enquiry', async ({ page }) => {
    await page.goto(base);
    const finder = page.locator('.finder');
    await finder.getByRole('button', { name: 'Year 8' }).click();
    await expect(finder.getByRole('link', { name: /Selective Entry/ }).first()).toBeVisible();
    await expect(finder.getByRole('link', { name: /NAPLAN/ })).toHaveCount(0);
    await finder.getByRole('button', { name: 'Year 9' }).click();
    await expect(finder.getByRole('link', { name: /Selective Entry/ })).toHaveCount(0);
    await finder.getByRole('link', { name: /^Enquire about NAPLAN/ }).click();
    await expect(page.getByLabel('School year')).toHaveValue('9');
    await expect(page.getByLabel('Programme', { exact: true })).toHaveValue('naplan-numeracy');
  });

  test('enquiry validates, keeps state when going back and only simulates sending', async ({ page }) => {
    await page.goto(base + '/enquire?learner=vce&programme=vce-maths&subject=Mathematical%20Methods');
    await expect(page.getByRole('combobox', { name: 'VCE subject (optional)', exact: true })).toHaveValue('Mathematical Methods', { timeout: 15000 });
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: /^Online/ }).check({ force: true });
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('alert')).toContainText('Enter a name');
    await page.getByLabel(/learner name/).fill('Example Parent');
    await page.getByLabel('Email address').fill('person@gmail.com');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByLabel('Email address')).toBeFocused();
    await expect(page.locator('#email-error')).toContainText('example address');
    await page.getByLabel('Email address').fill('parent@example.test');
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByLabel('Email address')).toHaveValue('parent@example.test');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Send enquiry (simulation)' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Request preview complete');
  });

  test('menus, teaching demo and booking simulation work', async ({ page }) => {
    await page.goto(base);
    const trigger = page.getByRole('button', { name: /^Programmes/ });
    await trigger.click();
    await expect(page.locator('#programme-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#programme-menu')).toBeHidden();
    await expect(trigger).toBeFocused();
    await page.getByRole('button', { name: 'What a derivative measures VCE and university' }).click();
    await page.getByRole('slider', { name: 'Move the point along the curve' }).fill('2');
    await expect(page.getByText('At x = 2, the gradient is 0')).toBeVisible();
    await page.goto(base + '/booking');
    await page.getByRole('button', { name: 'Accept this proposal' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Acceptance recorded');
    await page.getByRole('button', { name: 'Simulate Trigon confirming' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your lesson is confirmed');
  });

  test('admin preview filters enquiries and creates a draft booking', async ({ page }) => {
    await page.goto(base + '/admin');
    await page.getByRole('button', { name: /R-102/ }).click();
    const sheet = page.getByRole('dialog');
    await sheet.getByRole('radio', { name: /Sample Tutor A/ }).check();
    await sheet.getByLabel('Date').fill('2027-01-19');
    await sheet.getByLabel('Start').fill('10:00');
    await sheet.getByLabel('End').fill('11:00');
    await sheet.getByLabel('Lesson arrangement').fill('Fictional online lesson');
    await sheet.getByLabel('Fee', { exact: true }).fill('Sample fee');
    await sheet.getByLabel('Terms reference').fill('Sample terms');
    await sheet.getByRole('button', { name: 'Save draft booking' }).click();
    await expect(page.getByRole('dialog')).toContainText('Draft');
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
    await page.getByRole('button', { name: 'Enquiries' }).click();
    await page.getByLabel('Search').fill('zzz');
    await expect(page.getByRole('heading', { name: 'No enquiries match' })).toBeVisible();
  });
});
