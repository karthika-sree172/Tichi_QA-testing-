// @ts-check
const { test, expect } = require('@playwright/test');
const SignupPage = require('../pages/signup-page');
const environment = require('../config/environment');

test.describe('Signup Module - Negative Flows', () => {
  /** @type {SignupPage} */
  let signupPage;

  test.beforeEach(async ({ page }) => {
    signupPage = new SignupPage(page);
    await signupPage.navigateToSignup();
  });

  test('Validation - Empty Form Submission', async ({ page }) => {
    console.log(`[Test] Submitting blank registration form`);

    // Click Sign Up immediately
    await signupPage.click(signupPage.signupButton);

    // Verify page does not navigate away from sign-up
    await expect(page).toHaveURL(/.*sign-up/);

  });

  test('Validation - Password and Confirm Password Mismatch', async ({ page }) => {
    console.log(`[Test] Verifying password mismatch rejection`);

    const mismatchDetails = {
      firstName: 'QA',
      lastName: 'User',
      phoneNumber: '9876543210',
      password: 'TestPassword123!',
      confirmPassword: 'MismatchPassword123!'
    };

    // Attempt registration
    await signupPage.signup(mismatchDetails, true);

    // Assert redirection is blocked (remains on signup page)
    await expect(page).toHaveURL(/.*sign-up/);

    // Check for error text indicator in the DOM (e.g. check for toast or text warning)
    const isErrorVisible = await signupPage.isErrorMessageVisible();
    if (isErrorVisible) {
      const errorMsg = await signupPage.getErrorMessageText();
      console.log(`[Success] Verified warning message was shown: "${errorMsg}"`);
    }
  });

  test('Validation - Invalid Phone Number Length', async ({ page }) => {
    console.log(`[Test] Verifying invalid phone length rejection`);

    const invalidPhoneDetails = {
      firstName: 'QA',
      lastName: 'User',
      phoneNumber: '12345', // Short phone number
      password: 'TestPassword123!',
      confirmPassword: 'TestPassword123!'
    };

    await signupPage.signup(invalidPhoneDetails, true);

    // Assert redirection is blocked
    await expect(page).toHaveURL(/.*sign-up/);
  });

  test('Validation - Weak Password Structure', async ({ page }) => {
    console.log(`[Test] Verifying weak password rejection`);

    const weakPasswordDetails = {
      firstName: 'QA',
      lastName: 'User',
      phoneNumber: '9876543210',
      password: '123', // Weak password
      confirmPassword: '123'
    };

    await signupPage.signup(weakPasswordDetails, true);

    // Assert redirection is blocked
    await expect(page).toHaveURL(/.*sign-up/);
  });

  test('Validation - Existing User Registration Reject', async ({ page }) => {
    console.log(`[Test] Verifying existing user email registration reject`);

    // Navigating with a pre-existing email in the query params
    await page.goto(`/sign-up?email=${encodeURIComponent(environment.testUserEmail)}`);

    const existingUserDetails = {
      firstName: 'QA',
      lastName: 'User',
      phoneNumber: '9876543210',
      password: environment.testUserPassword,
      confirmPassword: environment.testUserPassword
    };

    await signupPage.signup(existingUserDetails, true);

    // Assert redirection remains blocked on sign-up page because the email is in use
    await expect(page).toHaveURL(/.*sign-up/);

    const isErrorVisible = await signupPage.isErrorMessageVisible();
    if (isErrorVisible) {
      const errorMsg = await signupPage.getErrorMessageText();
      console.log(`[Success] Correctly rejected existing user signup. Toast message: "${errorMsg}"`);
      expect(errorMsg.toLowerCase()).toContain('already');
    }
  });

  test('Validation - Malformed Prefilled Email Rejection', async ({ page }) => {
    console.log(`[Test] Prefilling signup with malformed email`);
    
    // Prefill signup page with invalid email format (no @, no TLD)
    await page.goto(`/sign-up?email=invalidemail`);

    const signupDetails = {
      firstName: 'QA',
      lastName: 'User',
      phoneNumber: '9876543210',
      password: 'TestPassword123!',
      confirmPassword: 'TestPassword123!'
    };

    await signupPage.signup(signupDetails, true);

    // Assert that the page blocks registration and stays on signup
    await expect(page).toHaveURL(/.*sign-up/);

    // BUG-004: Check if validation error warning is displayed on screen
    const isErrorVisible = await signupPage.isErrorMessageVisible();
    expect(isErrorVisible).toBe(true);
  });
});
