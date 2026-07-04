// @ts-check
const { test, expect } = require('@playwright/test');
const LoginPage = require('../pages/login-page');

test.describe('Login Module - Security & Edge Cases', () => {
  /** @type {LoginPage} */
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
  });

  test('Security - SQL Injection Prevention', async ({ page }) => {
    console.log(`[Security] Executing SQL Injection injection tests`);
    
    // Standard SQL Injection payloads
    const sqliPayloads = [
      "' OR '1'='1",
      "admin' --",
      "\" OR \"\"=\"",
      "SELECT * FROM users;"
    ];

    for (const payload of sqliPayloads) {
      // 1. Attempt to inject payload into email field
      await loginPage.fill(loginPage.emailInput, payload);
      await loginPage.click(loginPage.continueButton);

      // 2. Assert that we are not authenticated or routed to dashboard
      // The app must treat the payload as an invalid email string or redirect to signup
      // (because it is an unregistered string), but it must NOT bypass login.
      await expect(page).not.toHaveURL(/.*dashboard/);
      
      // Clear input
      await loginPage.emailInput.clear();
    }
    console.log(`[Success] Verified SQL injection payloads do not bypass login security.`);
  });

  test('Security - Cross-Site Scripting (XSS) Prevention', async ({ page }) => {
    console.log(`[Security] Executing XSS payload injection test`);

    // Listen to browser dialog alerts. If an alert triggers, our XSS payload executed,
    // which signifies a critical security vulnerability.
    page.on('dialog', (dialog) => {
      dialog.dismiss();
      throw new Error(`[Security Failure] XSS vulnerability detected! Browser dialog was triggered: "${dialog.message()}"`);
    });

    const xssPayloads = [
      "<script>alert('XSS')</script>",
      "<img src=x onerror=alert(1)>",
      "javascript:alert('XSS')"
    ];

    for (const payload of xssPayloads) {
      await loginPage.fill(loginPage.emailInput, payload);
      await loginPage.click(loginPage.continueButton);

      // Verify page remains secure and no execution happened (indicated by no thrown errors from our listener)
      await expect(page).toHaveURL(/.*login|.*sign-up/);
      await loginPage.navigateToLogin(); // Navigate back if redirected
    }
    console.log(`[Success] Verified XSS script payloads are escaped and do not execute.`);
  });

  test('Boundary - Extremely Long Input (Buffer Limit)', async ({ page }) => {
    console.log(`[Boundary] Executing extremely long input tests`);

    // Generate a 1000-character long email string
    const longEmail = 'a'.repeat(990) + '@tichi.com';

    await loginPage.fill(loginPage.emailInput, longEmail);
    
    // Check if input element enforces a maxlength restriction
    const maxLength = await loginPage.emailInput.getAttribute('maxlength');
    
    if (maxLength) {
      console.log(`[Check] Input has maxlength attribute of ${maxLength}.`);
      const enteredValue = await loginPage.emailInput.inputValue();
      expect(enteredValue.length).toBeLessThanOrEqual(parseInt(maxLength, 10));
    } else {
      console.log(`[Check] No maxlength attribute enforced. Submitting long payload.`);
      await loginPage.click(loginPage.continueButton);

      // Page should remain secure (should not crash with a 500 error or stack dump)
      await expect(page).toHaveURL(/.*login|.*sign-up/);

      // BUG-008: Check that the page does not render an Internal Server Error (500) crash screen or stack trace details
      const pageTitle = await page.title();
      expect(pageTitle.toLowerCase()).not.toContain('500');
      expect(pageTitle.toLowerCase()).not.toContain('internal server error');

      const bodyText = await page.innerText('body');
      expect(bodyText.toLowerCase()).not.toContain('internal server error');
      expect(bodyText.toLowerCase()).not.toContain('stack trace');
    }
    console.log(`[Success] Verified application handles high-length boundary inputs safely.`);
  });

  test('Edge Case - Special Characters Handling', async ({ page }) => {
    console.log(`[Edge Case] Testing special characters input`);

    const specialCharsInput = 'user_!#$%^&*()_+=-[]{}|;:\',.<>?/~`@tichi.com';

    await loginPage.fill(loginPage.emailInput, specialCharsInput);
    await loginPage.click(loginPage.continueButton);

    // Verify it handles validation or routing safely without crashing
    await expect(page).toHaveURL(/.*login|.*sign-up/);
    console.log(`[Success] Verified application handles special characters safely.`);
  });
});
