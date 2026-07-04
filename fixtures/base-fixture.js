// @ts-check
const base = require('@playwright/test');
const LoginPage = require('../pages/login-page');
const SignupPage = require('../pages/signup-page');

/**
 * Custom base test fixture.
 * Extends the default Playwright test runner.
 * Dynamically instantiates and injects Page Object classes (loginPage, signupPage)
 * into test arguments, removing setup boilerplate from spec files.
 * 
 * @see https://playwright.dev/docs/fixtures
 */
const test = base.test.extend({
  // Define 'loginPage' fixture. It will be initialized only when requested by a test.
  loginPage: async ({ page }, use) => {
    console.log(`[Fixture] Instantiating LoginPage Page Object...`);
    const loginPage = new LoginPage(page);
    
    // Provide the instantiated page object to the test.
    // Execution suspends here and runs the test body.
    await use(loginPage);

    // Teardown/Cleanup steps can be written after the 'use' statement if needed.
    console.log(`[Fixture] Teardown for LoginPage complete.`);
  },

  // Define 'signupPage' fixture.
  signupPage: async ({ page }, use) => {
    console.log(`[Fixture] Instantiating SignupPage Page Object...`);
    const signupPage = new SignupPage(page);
    
    await use(signupPage);
    
    console.log(`[Fixture] Teardown for SignupPage complete.`);
  }
});

// Re-export the extended test runner and the default expect assertions wrapper
module.exports = {
  test,
  expect: base.expect
};
