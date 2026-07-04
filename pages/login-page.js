// @ts-check
const { Page, Locator } = require('@playwright/test');
const BasePage = require('./base-page');

/**
 * LoginPage Class.
 * Extends BasePage.
 * Maps all user interface locators for the landing page and multi-step login flow.
 * Action methods will be added in the next step.
 */
class LoginPage extends BasePage {
  /**
   * @param {Page} page The Playwright Page instance
   */
  constructor(page) {
    // Call the parent BasePage constructor to initialize the page instance
    super(page);

    // --- Landing Page Locators ---
    
    /** 
     * The main "Sign In" button on the landing page header/hero.
     * @type {Locator} 
     */
    this.landingSignInButton = this.page.locator('a[href="/login"] button');

    // --- Login Step 1: Email Verification ---

    /** 
     * Email input field on the login page.
     * @type {Locator} 
     */
    this.emailInput = this.page.locator('input#email');

    /** 
     * The "Continue" button on the first step of login.
     * @type {Locator} 
     */
    this.continueButton = this.page.locator('button:has-text("Continue")');

    // --- Login Step 2: Password Verification ---

    /** 
     * Password input field on the second step of login.
     * @type {Locator} 
     */
    this.passwordInput = this.page.locator('input#password');

    /** 
     * The final "Login" button on the password step of login.
     * @type {Locator} 
     */
    this.signInButton = this.page.locator('button:has-text("Login"), button:has-text("Sign In"), button[type="submit"]');

    // --- Validation and Error Locators ---

    /** 
     * General error messages or validation alert containers that appear on the screen.
     * Matches standard toast containers and alert roles (excluding Next.js announcers).
     * @type {Locator} 
     */
    this.errorMessage = this.page.locator('[role="alert"]:not(#__next-route-announcer__), .toast-error, .error-message');
  }

  /**
   * Navigates directly to the login page using the configured Base URL.
   */
  async navigateToLogin() {
    await this.navigate('/login');
  }

  /**
   * Navigates to the landing page and clicks the "Sign In" button to open the login screen.
   */
  async navigateToLoginViaLandingPage() {
    await this.navigate('/');
    await this.click(this.landingSignInButton);
  }

  /**
   * Fills in the email address and clicks the Continue button.
   * @param {string} email The user's email address
   */
  async enterEmail(email) {
    await this.fill(this.emailInput, email);
    await this.click(this.continueButton);
  }

  /**
   * Fills in the password and clicks the final Sign In button.
   * @param {string} password The user's password
   */
  async enterPassword(password) {
    await this.fill(this.passwordInput, password);
    await this.click(this.signInButton);
  }

  /**
   * Executes a complete multi-step login flow using the provided email and password.
   * @param {string} email The user's email address
   * @param {string} password The user's password
   */
  async login(email, password) {
    await this.enterEmail(email);
    // Note: In an enterprise application, you can add an explicit wait for the next locator here
    await this.enterPassword(password);
  }

  /**
   * Retrieves the text of the displayed validation or api error message.
   * @returns {Promise<string>} Trimmed error message text
   */
  async getErrorMessageText() {
    return await this.getText(this.errorMessage);
  }

  /**
   * Returns whether an error message is visible on the screen.
   * @returns {Promise<boolean>} True if visible, false otherwise
   */
  async isErrorMessageVisible() {
    return await this.isVisible(this.errorMessage);
  }
}

module.exports = LoginPage;
