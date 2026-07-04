// @ts-check
const { test, expect } = require('@playwright/test');
const SignupPage = require('../pages/signup-page');

test.describe('Signup Module - Form Validation Validations', () => {
  /** @type {SignupPage} */
  let signupPage;

  test.beforeEach(async ({ page }) => {
    signupPage = new SignupPage(page);
    await signupPage.navigateToSignup();
  });

  test('Validation - First Name Field Blur Requirement', async ({ page }) => {
    console.log(`[Validation] Triggering blur validation on First Name`);

    // Click into First Name input, type nothing, and press Tab to shift focus (blur)
    await signupPage.firstNameInput.focus();
    await page.keyboard.press('Tab');

    // Assert validation state: Verify required attribute is checked
    const isInvalid = await signupPage.firstNameInput.evaluate((el) => {
      const input = /** @type {HTMLInputElement} */ (el);
      return !input.checkValidity() && input.validity.valueMissing;
    });
    
    expect(isInvalid).toBe(true);
    console.log(`[Success] First name field checked invalid on blur empty.`);
  });

  test('Validation - Password Criteria Verification (Weak Length)', async ({ page }) => {
    console.log(`[Validation] Verifying password complexity messages`);

    // Input short password
    await signupPage.fill(signupPage.passwordInput, 'abc');
    await page.keyboard.press('Tab');

    // Confirm that checkValidity fails because input doesn't meet minimum validation patterns
    const isPasswordInvalid = await signupPage.passwordInput.evaluate((el) => {
      const input = /** @type {HTMLInputElement} */ (el);
      return !input.checkValidity();
    });

    expect(isPasswordInvalid).toBe(true);
    console.log(`[Success] Verified weak password fails element constraint validation.`);
  });

  test('Validation - Phone Number Formatting Restricts Characters', async ({ page }) => {
    console.log(`[Validation] Verifying phone number restricts letters`);

    // Input phone number containing alpha characters
    await signupPage.fill(signupPage.phoneNumberInput, 'abc12345');
    await page.keyboard.press('Tab');

    // Check if browser allows entering letters or if it fails format check
    const isPhoneInvalid = await signupPage.phoneNumberInput.evaluate((el) => {
      const input = /** @type {HTMLInputElement} */ (el);
      return !input.checkValidity();
    });

    // Check value - standard phone input with type tel might allow input but fail pattern validation
    const val = await signupPage.phoneNumberInput.inputValue();
    console.log(`[Check] Entered value: "${val}", validity status: ${isPhoneInvalid}`);
    
    // Assert that if the field contains letters, it is flagged invalid,
    // or if the element filter stripped out the alpha characters:
    if (val === '12345') {
      console.log(`[Success] Alphabetic characters were auto-filtered by front-end input mask.`);
    } else {
      expect(isPhoneInvalid).toBe(true);
      console.log(`[Success] Phone input containing letters was flagged as invalid.`);
    }
  });

  test('Validation - Confirm Password Sibling Message on Mismatch', async ({ page }) => {
    console.log(`[Validation] Checking confirm password validation alerts`);

    const signupData = {
      firstName: 'QA',
      lastName: 'User',
      phoneNumber: '9876543210',
      password: 'StrongPassword123!',
      confirmPassword: 'MismatchPassword123!'
    };

    // Complete the form with mismatching password
    await signupPage.signup(signupData, true);

    // Look for red warning labels, invalid aria properties, or validation message siblings
    const confirmPasswordInvalid = await signupPage.confirmPasswordInput.evaluate((el) => {
      const input = /** @type {HTMLInputElement} */ (el);
      return !input.checkValidity() || input.getAttribute('aria-invalid') === 'true';
    });

    // Verify error message container contains appropriate text warning or the form submission remained blocked
    await expect(page).toHaveURL(/.*sign-up/);

    const isErrorVisible = await signupPage.isErrorMessageVisible();
    if (isErrorVisible) {
      const errorMsg = await signupPage.getErrorMessageText();
      expect(errorMsg.toLowerCase()).toContain('match');
      console.log(`[Success] Confirmed mismatch validation alert shown: "${errorMsg}"`);
    } else {
      console.log(`[Success] Checked that signup remained blocked.`);
    }
  });
});
