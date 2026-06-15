import { test, expect } from '@playwright/test';

/**
 * Customer Risk Assessment (CRA) UI tests.
 *
 * Prerequisites:
 *   - Backend running at http://localhost:8000
 *   - Frontend dev server running at http://localhost:5173
 *     (the Playwright config will start it automatically via webServer)
 *
 * Run with: npx playwright test
 */

const uniqueName = () => `Test Customer ${Date.now()}`;

async function login(page) {
  await page.goto('/login');
  await page.getByTestId('input-username').fill('admin');
  await page.getByTestId('input-password').fill('Password123!');
  await page.getByTestId('btn-login').click();
  await expect(page.getByRole('heading', { name: 'Customer Risk Assessment (CRA)' })).toBeVisible();
}

test.describe('CRA - Page load and listing', () => {
  test('should redirect unauthenticated users to login', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Sign in to continue' })).toBeVisible();
  });

  test('should load the page and display the CRA dashboard after login', async ({ page }) => {
    await login(page);
    await expect(page.getByText('All CRA Records')).toBeVisible();
  });

  test('should display existing CRA records with risk scores', async ({ page }) => {
    await login(page);
    // Either the table or the empty-state message should be visible
    const table = page.getByTestId('customer-table');
    const emptyState = page.getByTestId('empty-state');
    await expect(table.or(emptyState)).toBeVisible();
  });
});

test.describe('CRA - Create customer (Low risk)', () => {
  test('should create a low-risk individual customer', async ({ page }) => {
    await login(page);

    const name = uniqueName();
    await page.getByTestId('input-customer_name').fill(name);
    await page.getByTestId('select-country').selectOption('India');
    await page.getByTestId('select-individual_type').selectOption('Individual');
    await page.getByTestId('select-product_portfolio').selectOption('Savings');
    await page.getByTestId('select-occupation').selectOption('Software Engineer');
    await page.getByTestId('input-annual_income').fill('500000');

    await page.getByTestId('btn-submit').click();

    await expect(page.getByTestId('success-banner')).toBeVisible();
    await expect(page.getByText(name)).toBeVisible();

    // Verify risk level badge shows "Low"
    const row = page.locator('tr', { has: page.getByText(name) });
    await expect(row.locator('[data-testid^="risk-level-"]')).toHaveText('Low');
  });
});

test.describe('CRA - Create customer (High risk)', () => {
  test('should create a high-risk customer with sanction match', async ({ page }) => {
    await login(page);

    const name = uniqueName();
    await page.getByTestId('input-customer_name').fill(name);
    await page.getByTestId('select-country').selectOption('Afghanistan');
    await page.getByTestId('select-individual_type').selectOption('Corporate');
    await page.getByTestId('select-product_portfolio').selectOption('Trade Finance');
    await page.getByTestId('select-occupation').selectOption('Money Service Business');
    await page.getByTestId('checkbox-red_flags').check();
    await page.getByTestId('checkbox-pep').check();
    await page.getByTestId('checkbox-sanction').check();
    await page.getByTestId('input-annual_income').fill('15000000');

    await page.getByTestId('btn-submit').click();

    await expect(page.getByTestId('success-banner')).toBeVisible();

    const row = page.locator('tr', { has: page.getByText(name) });
    await expect(row.locator('[data-testid^="risk-level-"]')).toHaveText('High');

    const scoreCell = row.locator('[data-testid^="risk-score-"]');
    await expect(scoreCell).toHaveText('100');
  });
});

test.describe('CRA - Update customer', () => {
  test('should update an existing customer and recalculate risk', async ({ page }) => {
    await login(page);

    // Create a base customer first
    const name = uniqueName();
    await page.getByTestId('input-customer_name').fill(name);
    await page.getByTestId('select-country').selectOption('India');
    await page.getByTestId('select-individual_type').selectOption('Individual');
    await page.getByTestId('select-product_portfolio').selectOption('Savings');
    await page.getByTestId('select-occupation').selectOption('Software Engineer');
    await page.getByTestId('input-annual_income').fill('300000');
    await page.getByTestId('btn-submit').click();
    await expect(page.getByTestId('success-banner')).toBeVisible();

    // Click edit on the newly created row
    const row = page.locator('tr', { has: page.getByText(name) });
    const editButton = row.locator('[data-testid^="btn-edit-"]');
    await editButton.click();

    // Form should now be in edit mode
    await expect(page.getByRole('heading', { name: 'Update Customer KYC' })).toBeVisible();

    // Change country to a higher risk country
    await page.getByTestId('select-country').selectOption('Russia');
    await page.getByTestId('checkbox-pep').check();

    await page.getByTestId('btn-submit').click();
    await expect(page.getByTestId('success-banner')).toBeVisible();

    // Risk level for the updated row should now reflect the higher risk
    const updatedRow = page.locator('tr', { has: page.getByText(name) });
    const levelText = await updatedRow.locator('[data-testid^="risk-level-"]').textContent();
    expect(['Medium', 'High']).toContain(levelText);
  });

  test('should allow cancelling an edit', async ({ page }) => {
    await login(page);

    const name = uniqueName();
    await page.getByTestId('input-customer_name').fill(name);
    await page.getByTestId('select-country').selectOption('India');
    await page.getByTestId('select-individual_type').selectOption('Individual');
    await page.getByTestId('select-product_portfolio').selectOption('Savings');
    await page.getByTestId('select-occupation').selectOption('Teacher');
    await page.getByTestId('btn-submit').click();
    await expect(page.getByTestId('success-banner')).toBeVisible();

    const row = page.locator('tr', { has: page.getByText(name) });
    await row.locator('[data-testid^="btn-edit-"]').click();
    await expect(page.getByRole('heading', { name: 'Update Customer KYC' })).toBeVisible();

    await page.getByTestId('btn-cancel').click();
    await expect(page.getByRole('heading', { name: 'New Customer KYC' })).toBeVisible();
  });
});

test.describe('CRA - Delete customer', () => {
  test('should delete a customer record', async ({ page }) => {
    await login(page);

    const name = uniqueName();
    await page.getByTestId('input-customer_name').fill(name);
    await page.getByTestId('select-country').selectOption('India');
    await page.getByTestId('select-individual_type').selectOption('Individual');
    await page.getByTestId('select-product_portfolio').selectOption('Savings');
    await page.getByTestId('select-occupation').selectOption('Doctor');
    await page.getByTestId('btn-submit').click();
    await expect(page.getByTestId('success-banner')).toBeVisible();

    const row = page.locator('tr', { has: page.getByText(name) });
    await expect(row).toBeVisible();

    await row.locator('[data-testid^="btn-delete-"]').click();
    await expect(page.getByTestId('success-banner')).toBeVisible();

    await expect(page.getByText(name)).not.toBeVisible();
  });
});

test.describe('CRA - Form validation', () => {
  test('should require mandatory fields before submission', async ({ page }) => {
    await login(page);

    // Try to submit without filling anything
    await page.getByTestId('btn-submit').click();

    // Browser native validation should prevent submission;
    // the form heading should remain "New Customer KYC"
    await expect(page.getByRole('heading', { name: 'New Customer KYC' })).toBeVisible();
  });
});
