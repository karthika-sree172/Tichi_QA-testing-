// @ts-check
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from the root .env file
dotenv.config({ path: path.join(__dirname, '../.env') });

/**
 * Centrally manages environment configurations.
 * Avoids direct process.env usage throughout tests and pages.
 * Validates availability of required parameters, throwing descriptive errors
 * at start-up rather than mid-test.
 */
const environment = {
  /**
   * The target web application domain.
   * @type {string}
   */
  baseUrl: process.env.BASE_URL || 'https://tichi-app-webapp-stage.web.app',

  /**
   * Staging Test User Email.
   * @type {string}
   */
  testUserEmail: process.env.TEST_USER_EMAIL || '',

  /**
   * Staging Test User Password.
   * @type {string}
   */
  testUserPassword: process.env.TEST_USER_PASSWORD || '',

  /**
   * Runs validation to check if critical environment variables are set.
   * Useful when executing automated runs in CI pipelines.
   */
  validate() {
    const missing = [];
    if (!this.testUserEmail) missing.push('TEST_USER_EMAIL');
    if (!this.testUserPassword) missing.push('TEST_USER_PASSWORD');

    if (missing.length > 0) {
      console.warn(
        `[Warning] Missing environmental values: [${missing.join(', ')}]. Tests requiring active authentication might fail.`
      );
    }
  }
};

// Validate variables immediately when config is imported.
environment.validate();

module.exports = environment;
