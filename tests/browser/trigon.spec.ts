
import { expect, test } from '@playwright/test';

test('public and administrative routes render without page errors', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const paths = [
    '/', '/about', '/programmes', '/programmes/homeschooling-maths', '/programmes/early-intervention',
    '/programmes/naplan-numeracy', '/programmes/selective-entry', '/programmes/vce-maths', '/programmes/university-maths',
    '/programmes/lantite-numeracy', '/careers', '/careers/expression-of-interest', '/careers/confirmation',
    '/policies', '/policies/child-safety', '/policies/raise-a-concern', '/policies/privacy', '/policies/terms',
    '/policies/code-of-conduct', '/policies/complaints', '/enquire', '/enquire/confirmation', '/unknown',
    '/admin', '/admin/enquiries', '/admin/customers', '/admin/bookings', '/admin/calendar', '/admin/tutors',
    '/admin/recruitment', '/admin/vacancies', '/admin/programmes', '/admin/content', '/admin/policies',
    '/admin/notifications', '/admin/reports', '/admin/settings', '/admin/access', '/admin/safeguarding',
  ];
  for (const path of paths) {
    await page.goto(path);
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow');
    if (path === '/unknown') await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  }
  expect(errors).toEqual([]);
  await page.goto('/policies/raise-a-concern');
  await expect(page.getByRole('link', { name: 'Triple Zero (000)' })).toHaveAttribute('href', 'tel:000');
  await expect(page.getByRole('textbox')).toHaveCount(0);
});

test('programme enquiry becomes a mock booking with recorded acceptance and rescheduling', async ({ page }) => {
  await page.goto('/programmes/university-maths');
  await page.getByRole('link', { name: 'Enquire about university maths' }).click();
  await expect(page.getByRole('combobox', { name: 'Programme', exact: true })).toHaveValue('university-maths');
  await expect(page.getByRole('heading', { name: 'What would you like to work on?' })).toBeVisible();
  await expect(page.getByLabel('School year')).toHaveCount(0);
  await page.getByLabel('University unit or topic').fill('Calculus');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('For in-person lessons involving a child', { exact: false })).toBeVisible();
  await page.getByRole('group', { name: 'Lesson format' }).getByText('Online', { exact: true }).click();
  await expect(page.getByLabel('Preferred Victorian suburb')).toHaveCount(0);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByLabel('University unit or topic')).toHaveValue('Calculus');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('radio', { name: /^Online/ })).toBeChecked();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Parent, carer or adult learner name').fill('Demo University Student');
  await page.getByLabel('Email address').fill('demo@invalid.test');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('fictional example');
  await page.getByLabel('Email address').fill('demo@example.test');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Check your request' })).toBeVisible();
  await page.getByRole('button', { name: 'Send enquiry (simulation)' }).click();
  await expect(page.getByRole('heading', { name: 'Simulation complete' })).toBeVisible();
  await page.getByRole('link', { name: 'Open sample record' }).click();
  await page.getByRole('link', { name: 'Back to list' }).click();
  await page.getByRole('searchbox', { name: 'Search' }).fill('Demo University');
  await expect(page.getByRole('row')).toHaveCount(2);
  await page.getByRole('link', { name: /^R-/ }).click();
  for (const name of ['Under review', 'Contacted', 'Ready for booking']) await page.getByRole('button', { name, exact: true }).click();
  await page.getByRole('link', { name: 'Convert to booking' }).click();
  await page.getByLabel('Assigned tutor').selectOption('T-102');
  await page.getByLabel('Lesson date').fill('2027-01-20');
  await page.getByLabel('Start time').fill('15:00');
  await page.getByLabel('End time').fill('16:00');
  await page.getByLabel('Online lesson information').fill('Sample Zoom arrangement');
  await page.getByLabel('Agreed sample fees').fill('Sample fee');
  await page.getByLabel('Booking terms reference').fill('Sample terms v1');
  await page.getByRole('button', { name: 'Save booking' }).click();
  await page.getByRole('button', { name: 'Proposed', exact: true }).click();
  await page.getByRole('button', { name: 'Awaiting acceptance', exact: true }).click();
  await page.getByRole('button', { name: 'Confirmed', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Record customer acceptance');
  await page.getByLabel('Acceptance record').fill('Sample phone call');
  await page.getByRole('button', { name: 'Record acceptance' }).click();
  await page.getByRole('button', { name: 'Confirmed', exact: true }).click();
  await expect(page.getByText('Confirmed recorded.')).toBeVisible();
  await page.getByRole('button', { name: 'Rescheduling requested' }).click();
  await page.getByRole('link', { name: 'Edit arrangements' }).click();
  await page.getByLabel('Lesson date').fill('2027-01-21');
  await page.getByRole('button', { name: 'Save booking' }).click();
  await expect(page.getByText('Draft', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Cancelled', exact: true }).click();
  await expect(page.getByText('Cancelled recorded.')).toBeVisible();
  await page.getByRole('link', { name: 'Arrange another lesson' }).click();
  await expect(page.getByRole('combobox', { name: 'Programme', exact: true })).toHaveValue('university-maths');
});

test('vacancy publication and recruitment stay separate from tutoring', async ({ page }) => {
  await page.goto('/careers');
  await expect(page.getByText('There are no advertised vacancies', { exact: false })).toBeVisible();
  await page.goto('/careers/vacancies/sample-maths-educator');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await page.goto('/admin/vacancies');
  await page.getByRole('link', { name: 'Sample maths educator', exact: true }).click();
  await page.getByRole('button', { name: 'Publish in prototype' }).click();
  await page.getByRole('link', { name: 'View website' }).click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Teach with Trigon' }).click();
  await page.getByRole('link', { name: /Sample maths educator/ }).click();
  await page.getByRole('link', { name: 'Preview application' }).click();
  await page.getByLabel('Name', { exact: true }).fill('Sample Applicant');
  await page.getByLabel('Email', { exact: true }).fill('educator@example.test');
  await page.getByLabel('Mathematics levels and topics').fill('Years 7 to 9');
  await page.getByLabel('Availability').fill('Thursday afternoons');
  await page.getByLabel('Relevant experience').fill('Fictional sample tutoring experience.');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Review expression of interest' }).click();
  await expect(page.getByRole('heading', { name: 'Check your expression of interest' })).toBeVisible();
  await page.getByRole('button', { name: 'Edit details' }).click();
  await expect(page.getByLabel('Email', { exact: true })).toHaveValue('educator@example.test');
  await page.getByRole('button', { name: 'Review expression of interest' }).click();
  await page.getByRole('button', { name: 'Send expression of interest (simulation)' }).click();
  await page.getByRole('link', { name: 'Open sample record' }).click();
  await expect(page.getByRole('heading', { name: 'Sample Applicant' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Administration' }).getByRole('link', { name: 'Enquiries' }).click();
  await expect(page.getByText('Sample Applicant')).toHaveCount(0);
});

for (const width of [360, 390, 768, 1024, 1440]) {
  test('responsive layout at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/programmes', '/programmes/vce-maths', '/enquire', '/careers', '/admin', '/admin/enquiries', '/admin/calendar']) {
      await page.goto(path);
      await expect(page.locator('main h1')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if ([390, 768, 1440].includes(width) && path === '/') {
        await page.locator('.educator-feature img').scrollIntoViewIfNeeded();
        await page.locator('.educator-feature img').evaluate((image: HTMLImageElement) => image.decode());
        await page.evaluate(() => window.scrollTo(0, 0));
        if (width !== 768) await page.screenshot({ path: 'docs/design-review/a3/fold-' + width + '.png' });
      }
      if ([390, 1440].includes(width) && ['/enquire', '/careers', '/programmes/vce-maths'].includes(path)) {
        const name = path.split('/').at(-1);
        await page.screenshot({ path: 'docs/design-review/a3/' + name + '-' + width + '.png', fullPage: true });
      }
      if ([390, 768, 1440].includes(width) && (path === '/' || (width === 1440 && path === '/admin'))) {
        await page.screenshot({ path: 'docs/design-review/a3/' + (path === '/' ? 'home-' : 'admin-') + width + '.png', fullPage: true });
      }
    }
    if (width > 850) {
      await page.goto('/');
      await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeHidden();
    }
    if (width <= 850) {
      await page.goto('/');
      await page.getByRole('button', { name: 'Menu', exact: true }).focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused();
      await page.getByRole('button', { name: 'Menu', exact: true }).click();
      await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Programmes', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Maths programmes', exact: true })).toBeVisible();
    }
  });
}
