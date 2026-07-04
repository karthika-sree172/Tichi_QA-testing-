// @ts-check
const { test, expect } = require('@playwright/test');
const LoginPage = require('../pages/login-page');
const loginData = require('../test-data/login-data.json');

test.describe('Login Module - Data-Driven Validation', () => {
  /** @type {LoginPage} */
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
  });

  // Dynamically generate a distinct test for each dataset record.
  // This executes in parallel and reports individual failures or successes.
  for (const record of loginData) {
    test(`Data-Driven Run - ${record.scenario} (Email: "${record.email}")`, async ({ page }) => {
      console.log(`[DDT Run] Executing dynamic case #${record.id}: ${record.scenario}`);

      // Input email under test
      await loginPage.fill(loginPage.emailInput, record.email);
      
      // Perform action
      await loginPage.click(loginPage.continueButton);

      // Assertion: Check that URL matches our expected routing outcome (e.g. stays on login vs. goes to signup)
      const expectedPattern = new RegExp(`.*${record.expectedRoute}`);
      await expect(page).toHaveURL(expectedPattern);

      // Expose BUG-001: Empty Email Input should show error alert
      if (record.scenario.includes("BUG-001")) {
        const isErrorVisible = await loginPage.isErrorMessageVisible();
        expect(isErrorVisible).toBe(true);
      }

      // Expose BUG-003: Malformed Email should not reveal password input box
      if (record.scenario.includes("BUG-003")) {
        const isPasswordVisible = await loginPage.passwordInput.isVisible();
        expect(isPasswordVisible).toBe(false);
      }

      // Expose BUG-008: Extremely Long Email must not crash the database or server with a 500 Stack Dump
      if (record.scenario.includes("BUG-008")) {
        const pageTitle = await page.title();
        expect(pageTitle.toLowerCase()).not.toContain('500');
        expect(pageTitle.toLowerCase()).not.toContain('internal server error');
        
        const bodyText = await page.innerText('body');
        expect(bodyText.toLowerCase()).not.toContain('internal server error');
        expect(bodyText.toLowerCase()).not.toContain('stack trace');
      }

      console.log(`[Success] Verified routing matched: "${record.expectedRoute}"`);
    });
  }
});
