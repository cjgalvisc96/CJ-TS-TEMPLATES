import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// The tests share one mock API and run in parallel: each one only counts on its own dummies.

test('creates a dummy, finds it after a reload and deletes it', async ({ page }) => {
  const name = `Made by a test ${crypto.randomUUID()}`;
  await page.goto('/');
  await page.getByRole('link', { name: 'See the example' }).click();

  await page.getByLabel('Name').fill(name);
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();

  await page.reload();
  await page.getByRole('button', { name: `Delete ${name}` }).click();
  await page.getByRole('button', { name: 'Yes, delete it' }).click();
  await expect(page.getByRole('heading', { name, exact: true })).toBeHidden();
});

test('keeps the page of the list in the URL', async ({ page }) => {
  await page.goto('/dummies');
  await page.getByRole('link', { name: 'Next', exact: true }).click();

  await expect(page).toHaveURL('/dummies?page=2');
  await expect(page.getByText(/^Page 2 of/)).toBeVisible();

  await page.goBack();
  await expect(page.getByText(/^Page 1 of/)).toBeVisible();
});

test('ignores a page that is not a number', async ({ page }) => {
  await page.goto('/dummies?page=nonsense');

  await expect(page.getByText(/^Page 1 of/)).toBeVisible();
});

test('says when a page does not exist', async ({ page }) => {
  await page.goto('/nowhere');

  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`has no accessibility violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    for (const [path, heading] of [
      ['/', 1],
      ['/dummies', 3],
    ] as const) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: heading }).first()).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  });
}

test('logs no errors, such as a blocked script or a hydration mismatch', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/dummies');
  await expect(page.getByRole('heading', { level: 3 }).first()).toBeVisible();

  expect(errors).toEqual([]);
});
