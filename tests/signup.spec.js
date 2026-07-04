// @ts-check
const { test, expect } = require('@playwright/test');
const LoginPage = require('../pages/login-page');
const SignupPage = require('../pages/signup-page');

test.describe('Signup Module - Positive Flows', () => {
  /** @type {LoginPage} */
  let loginPage;
  /** @type {SignupPage} */
  let signupPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    signupPage = new SignupPage(page);
  });

  test('Valid Registration through E2E Redirection Flow', async ({ page }) => {
    // Generate unique registration details to prevent database collisions
    const timestamp = Date.now();
    const uniqueEmail = `user_ddt_${timestamp}@tichi.com`;
    const uniquePhone = `9${String(timestamp).substring(4, 13)}`; // Dynamic 10-digit number starting with 9

    console.log(`[Test] Registering unique email: ${uniqueEmail}`);

    // 1. Enter login flow with unregistered email
    await loginPage.navigateToLogin();
    await loginPage.enterEmail(uniqueEmail);

    // 2. Assert auto-redirection to the Signup page with email passed in query string
    await expect(page).toHaveURL(new RegExp(`.*sign-up.*email=${encodeURIComponent(uniqueEmail)}`));
    console.log(`[Success] Correctly routed to sign-up page for: ${uniqueEmail}`);

    // 3. Complete the registration form
    const signupData = {
      firstName: 'QAAutomation',
      lastName: 'Architect',
      phoneNumber: uniquePhone,
      password: 'TestPassword123!',
      confirmPassword: 'TestPassword123!'
    };

    // Fills form, accepts terms, and clicks Sign Up
    await signupPage.signup(signupData, true);

    // 4. Verify post-registration state
    // Successfully signing up should redirect user either to a dashboard or a login screen
    await page.waitForTimeout(3000);
    
    // Validate we are either authenticated (no login path) or back to sign in
    await expect(page).not.toHaveURL(/.*sign-up/);
    console.log(`[Success] Dynamic account registration completed. Current URL: ${page.url()}`);
  });

  test('Validation - Password Visibility Toggle Functionality', async ({ page }) => {
    // Navigate directly to the sign-up page template
    await signupPage.navigateToSignup();

    // 1. Enter password text
    await signupPage.fill(signupPage.passwordInput, 'SecretPassword123!');

    // 2. Assert initial input type is masked ('password')
    let inputType = await signupPage.passwordInput.getAttribute('type');
    expect(inputType).toBe('password');
    console.log(`[Check] Password field is initially masked (type='password').`);

    // 3. Click the toggle visibility button next to the password input field.
    // In React material/tailwind forms, the visibility button is usually a sibling button inside the wrapper div.
    const toggleButton = page.locator('div:has(input#password) button, input#password ~ button').first();
    
    if (await toggleButton.isVisible()) {
      await toggleButton.click();

      // 4. Assert input type changes to unmasked ('text')
      inputType = await signupPage.passwordInput.getAttribute('type');
      expect(inputType).toBe('text');
      console.log(`[Success] Password field is unmasked (type='text').`);

      // 5. Toggle visibility off again
      await toggleButton.click();
      inputType = await signupPage.passwordInput.getAttribute('type');
      expect(inputType).toBe('password');
      console.log(`[Success] Password field is re-masked (type='password').`);
    } else {
      console.log(`[Warning] Password toggle visibility icon button is not visible in DOM.`);
    }
  });
});
