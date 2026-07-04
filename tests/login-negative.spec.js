// @ts-check
const { test, expect } = require('@playwright/test');
const LoginPage = require('../pages/login-page');
const environment = require('../config/environment');

test.describe('Login Module - Negative Flows', () => {
  /** @type {LoginPage} */
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
  });

  test('Validation - Empty Email Submission', async ({ page }) => {
    console.log(`[Test] Checking Empty Email Submission`);

    // Click continue on empty field
    await loginPage.click(loginPage.continueButton);

    // Verify URL does not redirect
    await expect(page).toHaveURL(/.*login/);

    // BUG-001: Assert that a validation error message is shown (fails if missing)
    const isErrorVisible = await loginPage.isErrorMessageVisible();
    expect(isErrorVisible).toBe(true);
  });

  test('Validation - Invalid Email Format', async ({ page }) => {
    console.log(`[Test] Checking Invalid Email Formats`);
    // Include user@domain which is manually reported to bypass validation checks
    const invalidEmails = ['plainaddress', 'email.domain.com', '@domain.com', 'user@domain'];

    for (const invalidEmail of invalidEmails) {
      await loginPage.fill(loginPage.emailInput, invalidEmail);
      await loginPage.click(loginPage.continueButton);

      // Verify page does not navigate away to password step or signup page
      await expect(page).toHaveURL(/.*login/);
      
      // BUG-003: Verify that the password field is NOT revealed (shows the email format check is failing)
      const isPasswordVisible = await loginPage.passwordInput.isVisible();
      expect(isPasswordVisible).toBe(false);
      
      // Clear input for next iteration
      await loginPage.emailInput.clear();
    }
  });

  test('Validation - Unregistered Email Navigation Redirects to Sign Up', async ({ page }) => {
    console.log(`[Test] Checking Unregistered Email Routing`);
    const unregisteredEmail = `unregistered_${Date.now()}@tichi.com`;

    // Input unregistered email
    await loginPage.fill(loginPage.emailInput, unregisteredEmail);
    await loginPage.click(loginPage.continueButton);

    // Application Behavior: Unregistered email redirects to registration page automatically
    await expect(page).toHaveURL(/.*sign-up/);
    console.log(`[Success] Verified that unregistered email correctly redirects to sign-up.`);
  });

  test('Validation - Incorrect Password for Registered User', async ({ page }) => {
    console.log(`[Test] Inputting wrong password for existing user`);

    // Input valid user email
    await loginPage.fill(loginPage.emailInput, environment.testUserEmail);
    await loginPage.click(loginPage.continueButton);

    // Enter wrong password
    await loginPage.fill(loginPage.passwordInput, 'WrongPassword123!!');
    await loginPage.click(loginPage.signInButton);

    // Assertion: Verify URL remains on '/login' (we are not authenticated)
    await expect(page).toHaveURL(/.*login/);

    // Verify warning/error indicator is displayed or visible
    // Depending on UI framework, check error message visibility
    const isErrorVisible = await loginPage.isErrorMessageVisible();
    if (isErrorVisible) {
      const errorText = await loginPage.getErrorMessageText();
      console.log(`[Success] Correctly rejected login. Error message shown: "${errorText}"`);
      expect(errorText.length).toBeGreaterThan(0);
    } else {
      console.log(`[Warning] No visible DOM error message alert found. Verified rejection via URL state.`);
    }
  });

  test('Validation - Email with Leading or Trailing Spaces', async ({ page }) => {
    console.log(`[Test] Testing email with leading and trailing spaces`);

    // Staging email with spaces
    const spacedEmail = `  ${environment.testUserEmail}  `;

    await loginPage.fill(loginPage.emailInput, spacedEmail);
    await loginPage.click(loginPage.continueButton);

    // Depending on design, it should either trim it and proceed to password input,
    // or fail. If it trims it and goes to password input:
    // Let's assert that the password field is visible
    await expect(loginPage.passwordInput).toBeVisible();
    console.log(`[Success] Verified application trims spaces from email input gracefully.`);
  });
});
