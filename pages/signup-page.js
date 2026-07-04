// @ts-check
const { Page, Locator } = require('@playwright/test');
const BasePage = require('./base-page');

/**
 * SignupPage Class.
 * Extends BasePage.
 * Maps selectors and exposes action methods for user account creation.
 */
class SignupPage extends BasePage {
  /**
   * @param {Page} page The Playwright Page instance
   */
  constructor(page) {
    super(page);

    // --- Form Field Locators ---

    /** @type {Locator} */
    this.firstNameInput = this.page.locator('input#firstName');

    /** @type {Locator} */
    this.lastNameInput = this.page.locator('input#lastName');

    /** @type {Locator} */
    this.phoneNumberInput = this.page.locator('input#phoneNumber');

    /** @type {Locator} */
    this.passwordInput = this.page.locator('input#password');

    /** @type {Locator} */
    this.confirmPasswordInput = this.page.locator('input#confirmPassword');

    /** 
     * Terms and Conditions Accept button/checkbox element.
     * @type {Locator} 
     */
    this.termsCheckbox = this.page.locator('button#remember');

    /** 
     * The final Submit/Sign Up trigger button.
     * @type {Locator} 
     */
    this.signupButton = this.page.locator('button:has-text("Sign Up")');

    // --- Validation and Error Indicator ---

    /** 
     * Error alert or warning message visible under input fields or as alerts.
     * Matches standard toast containers and alert roles (excluding Next.js announcers).
     * @type {Locator} 
     */
    this.errorMessage = this.page.locator('[role="alert"]:not(#__next-route-announcer__), .toast-error, .error-message');
  }

  /**
   * Navigates directly to the registration page.
   */
  async navigateToSignup() {
    await this.navigate('/sign-up');
  }

  /**
   * Fills in all user inputs and registers a user.
   * @param {object} signupDetails Object containing registration parameters
   * @param {string} signupDetails.firstName User's first name
   * @param {string} signupDetails.lastName User's last name
   * @param {string} signupDetails.phoneNumber User's telephone contact
   * @param {string} signupDetails.password Chosen password
   * @param {string} signupDetails.confirmPassword Password repeat check
   * @param {boolean} [acceptTerms] Default true to agree to terms
   */
  async signup(signupDetails, acceptTerms = true) {
    console.log(`[Signup Action] Completing registration form for: ${signupDetails.firstName}`);

    await this.fill(this.firstNameInput, signupDetails.firstName);
    await this.fill(this.lastNameInput, signupDetails.lastName);
    await this.fill(this.phoneNumberInput, signupDetails.phoneNumber);
    await this.fill(this.passwordInput, signupDetails.password);
    await this.fill(this.confirmPasswordInput, signupDetails.confirmPassword);

    if (acceptTerms) {
      // Click terms checkbox to toggle it on
      await this.click(this.termsCheckbox);
    }

    await this.click(this.signupButton);
  }

  /**
   * Retrieves the text description of the active on-screen registration validation warning.
   * @returns {Promise<string>}
   */
  async getErrorMessageText() {
    return await this.getText(this.errorMessage);
  }

  /**
   * Checks whether a validation error message is currently displayed.
   * @returns {Promise<boolean>}
   */
  async isErrorMessageVisible() {
    return await this.isVisible(this.errorMessage);
  }
}

module.exports = SignupPage;
