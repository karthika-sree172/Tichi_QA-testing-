// @ts-check
const { Page, Locator } = require('@playwright/test');

/**
 * BasePage Class.
 * This class acts as a parent Page Object containing common operations, wrapper
 * methods for basic interactions (click, fill, wait, status checks), and utility functions.
 * All module Page Objects will extend this class to reuse methods and reduce code duplication.
 */
class BasePage {
  /**
   * @param {Page} page The Playwright Page instance
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Navigate to a URL relative to baseURL or absolute path.
   * @param {string} url The URL path or absolute address
   */
  async navigate(url) {
    console.log(`[Navigation] Navigating to: ${url}`);
    await this.page.goto(url, { waitUntil: 'load' });
  }

  /**
   * Return a Playwright Locator if a selector string is passed, or return the Locator directly.
   * @param {string | Locator} element Selector string or Playwright Locator object
   * @returns {Locator} The resolved Playwright Locator
   */
  getLocator(element) {
    if (typeof element === 'string') {
      return this.page.locator(element);
    }
    return element;
  }

  /**
   * Clicks on an element after auto-waiting.
   * @param {string | Locator} element Selector string or Playwright Locator object
   */
  async click(element) {
    const locator = this.getLocator(element);
    console.log(`[Interaction] Clicking element`);
    await locator.click();
  }

  /**
   * Fills an input field with the provided text after clearing it.
   * @param {string | Locator} element Selector string or Playwright Locator object
   * @param {string} text The text value to input
   */
  async fill(element, text) {
    const locator = this.getLocator(element);
    console.log(`[Interaction] Filling field with: ${text}`);
    await locator.fill(text);
  }

  /**
   * Types text key-by-key (useful for triggering autocompletes or input validations).
   * @param {string | Locator} element Selector string or Playwright Locator object
   * @param {string} text The text value to type
   * @param {object} [options] Optional keypress delay settings
   */
  async type(element, text, options = { delay: 100 }) {
    const locator = this.getLocator(element);
    console.log(`[Interaction] Pressing keys for: ${text}`);
    await locator.pressSequentially(text, options);
  }

  /**
   * Retrieves the inner text content of an element.
   * @param {string | Locator} element Selector string or Playwright Locator object
   * @returns {Promise<string>} The trimmed inner text content
   */
  async getText(element) {
    const locator = this.getLocator(element);
    const text = await locator.innerText();
    console.log(`[Retrieve] Retrieved text: "${text.trim()}"`);
    return text.trim();
  }

  /**
   * Retrieves an attribute value of an element.
   * @param {string | Locator} element Selector string or Playwright Locator object
   * @param {string} attribute Name of the attribute
   * @returns {Promise<string | null>} The attribute value
   */
  async getAttribute(element, attribute) {
    const locator = this.getLocator(element);
    const value = await locator.getAttribute(attribute);
    console.log(`[Retrieve] Retrieved attribute "${attribute}": "${value}"`);
    return value;
  }

  /**
   * Verifies if an element is visible on the page.
   * @param {string | Locator} element Selector string or Playwright Locator object
   * @returns {Promise<boolean>} True if visible, false otherwise
   */
  async isVisible(element) {
    const locator = this.getLocator(element);
    const visible = await locator.isVisible();
    console.log(`[Check] Visibility state for element: ${visible}`);
    return visible;
  }

  /**
   * Waits for an element to reach a specific state (e.g. attached, visible, hidden).
   * @param {string | Locator} element Selector string or Playwright Locator object
   * @param {'attached' | 'detached' | 'visible' | 'hidden'} state The state to wait for
   * @param {number} [timeoutMs] Maximum time to wait in milliseconds
   */
  async waitForElementState(element, state, timeoutMs = 5000) {
    const locator = this.getLocator(element);
    console.log(`[Wait] Waiting for element to be ${state}`);
    await locator.waitFor({ state, timeout: timeoutMs });
  }

  /**
   * Retrieves the current page's URL.
   * @returns {Promise<string>} The active URL
   */
  async getUrl() {
    const url = this.page.url();
    console.log(`[Retrieve] Active URL: "${url}"`);
    return url;
  }

  /**
   * Retrieves the current page's title.
   * @returns {Promise<string>} The active Title
   */
  async getTitle() {
    const title = await this.page.title();
    console.log(`[Retrieve] Page Title: "${title}"`);
    return title;
  }
}

module.exports = BasePage;
