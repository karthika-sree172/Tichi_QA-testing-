# Tichi App E2E Test Automation & Quality Assurance Framework

An enterprise-grade, production-ready test automation framework for the **Tichi App** job marketplace platform. Built using **Playwright**, **Node.js**, and **JavaScript**, this repository models professional software development architectures following the **Page Object Model (POM)** design pattern, **Data-Driven Testing (DDT)**, and test suite partitioning principles.

This repository integrates E2E automated regression testing scripts with comprehensive exploratory manual defect reporting, mapping automation checks directly to verified application defects.

---

## 🏗️ Framework Architecture

The framework is structured to separate concern configurations, test suites, Page Objects, and test assets:

```text
Tichi-Automation-Framework/
├── Documentation/       # QA Master Documentation & Defect Trackers
│   └── Bug Reports/     # Standalone Microsoft Word Bug Reports (.docx)
│       ├── Tichi_Comprehensive_Bug_Report_v1.0.docx
│       ├── Screenshots/        # Failure screenshot attachments
│       └── Execution-Evidence/ # Web session videos, trace logs, console errors
├── config/              # Environment configurations & validation wrappers
│   └── environment.js   # Centralized env reader and validator
├── fixtures/            # Custom test fixtures extending Playwright runner
│   └── base-fixture.js  # Automatic Page Object instantiations
├── pages/               # Page Object Model (POM) representations
│   ├── base-page.js     # Parent page wrapping standard actions and logs
│   ├── login-page.js    # Login module element mappings and actions
│   └── signup-page.js   # Signup module element mappings and actions
├── test-data/           # Static data inputs for DDT
│   └── login-data.json  # Dataset for data-driven validation
├── tests/               # spec suites grouped by function
│   ├── login.spec.js           # Positive login E2E scenarios
│   ├── login-negative.spec.js  # Invalid inputs E2E scenarios
│   ├── login-ddt.spec.js       # Data-Driven execution tests
│   ├── login-security.spec.js  # SQLi, XSS, and boundary tests
│   ├── signup.spec.js          # Positive registration and toggle tests
│   ├── signup-negative.spec.js # Form validation failures tests
│   └── signup-validation.spec.js # Granular blur & constraint validations
├── test-results/        # Dynamic folder for E2E failure screenshots, videos, and traces
├── playwright-report/   # Compiled HTML test execution report
├── package.json         # Project manifest and runner scripts
├── playwright.config.js # Centralized Playwright E2E configurations
└── .gitignore           # Version control tracking exclude list
```

---

## 🚀 Setup & Installation

### 1. Prerequisites
Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (version 18 or above recommended)
*   [Git](https://git-scm.com/)

### 2. Clone and Setup
Run the following commands in your shell terminal:
```bash
# Clone the repository
git clone <repository-url>
cd Tichi-Automation-Framework

# Install dependencies (Playwright, Dotenv)
npm install

# Download pinned browser binaries (Chromium, Firefox, WebKit)
npx playwright install
```

### 3. Configure Local Settings
Create a `.env` file in the root directory (based on the template below) to manage environment-specific credentials locally:
```env
# Target Web Host
BASE_URL=https://tichi-app-webapp-stage.web.app

# Credentials for Positive E2E Verification
TEST_USER_EMAIL=testuser_stage@tichi.com
TEST_USER_PASSWORD=StagingPassword123!
```

---

## 🧪 Test Execution Suites

We partition executions using tags directly inside the test names. Run specific suites using npm scripts:

### Standard Execution
*   **Run All Tests (Cross-Browser)**: Runs all specs on Chromium, Firefox, and WebKit.
    ```bash
    npm run test
    ```
*   **Run All Tests (Headed Mode)**: Launches the browser UI window during runs.
    ```bash
    npx playwright test --headed
    ```

### Tagged Executions (CMD / PowerShell Resilient Quoting)
*   **Smoke Suite (`@smoke`)**: Quick happy path E2E login validations.
    ```bash
    npx playwright test --project=chromium --grep "@smoke"
    ```
*   **Sanity Suite (`@sanity`)**: High-level validations checking login and logout routines.
    ```bash
    npx playwright test --project=chromium --grep "@sanity"
    ```
*   **Regression Suite (`@regression`)**: Exhaustive spec executions checking all E2E validation states.
    ```bash
    npx playwright test --project=chromium --grep "@regression"
    ```

### Granular Specs Executions
*   **Run Data-Driven tests**: Runs looping scenarios from JSON.
    ```bash
    npx playwright test tests/login-ddt.spec.js --project=chromium
    ```
*   **Run Security tests**: Runs SQLi, XSS script injection, and boundary checks.
    ```bash
    npx playwright test tests/login-security.spec.js --project=chromium
    ```

---

## 🐞 Defect Management & Tracking

We maintain a central repository of identified application defects linking E2E script assertions directly to manual findings.

### 1. Defect Summary Dashboard

| Bug ID | Summary / Description | Module | Severity | Priority | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-001** | Missing validation label on blank email submission | Login | Medium | High | Open |
| **BUG-002** | Staging lockout loop due to email verification check | Login / Signup | High | High | Open |
| **BUG-003** | Malformed email (no TLD) accepted on login screen | Login | High | High | Open |
| **BUG-004** | Signup accepts invalid email address prefill | Signup | High | High | Open |
| **BUG-005** | Lack of email mailbox validation on registration | Signup | Medium | Medium | Open |
| **BUG-006** | "Resend Verification" timer does not disable button | Verification | Low | Medium | Open |
| **BUG-007** | Auto-redirection to Signup without warning banner | Navigation | Medium | Medium | Open |
| **BUG-008** | Internal Server Error (500) thrown on overflow input | Database | High | High | Open |

---

### 2. Traceability Matrix

| Bug ID | Related Spec / Test File | Test Case Name | Status | Artifact Reference |
| :--- | :--- | :--- | :--- | :--- |
| **BUG-001** | [login-negative.spec.js](file:///c:/Karthika%20sree%20QA%20Assignment/tests/login-negative.spec.js) | `Validation - Empty Email Submission` | FAILED | `error-context.md` |
| **BUG-002** | [login.spec.js](file:///c:/Karthika%20sree%20QA%20Assignment/tests/login.spec.js) | `Valid Login with Registered Staging User` | FAILED | `test-failed-1.png` |
| **BUG-003** | [login-negative.spec.js](file:///c:/Karthika%20sree%20QA%20Assignment/tests/login-negative.spec.js) | `Validation - Invalid Email Format` | FAILED | `Console Log` |
| **BUG-004** | [signup-negative.spec.js](file:///c:/Karthika%20sree%20QA%20Assignment/tests/signup-negative.spec.js) | `Validation - Malformed Prefilled Email Rejection` | FAILED | `Screenshots/` |
| **BUG-005** | Manual exploratory session | `Exploratory Audit - Verification Link Flow` | Open | manual run log |
| **BUG-006** | Manual exploratory session | `Exploratory Audit - Cooldown Countdown` | Open | UI cooldown trace |
| **BUG-007** | [signup.spec.js](file:///c:/Karthika%20sree%20QA%20Assignment/tests/signup.spec.js) | `Valid Registration through E2E Redirection Flow` | PASSED | redirects directly |
| **BUG-008** | [login-security.spec.js](file:///c:/Karthika%20sree%20QA%20Assignment/tests/login-security.spec.js) | `Boundary - Extremely Long Input` | PASSED | 500 crash check |

---

## 📊 Reports & Debugging Artifacts

On E2E failures, Playwright automatically generates debugging files in `test-results/` for post-mortem analysis:

1.  **HTML Report**: Displays screenshots, execution logs, and timing details.
    ```bash
    # Open the latest report locally
    npm run report
    ```
2.  **Failure Screenshots**: Auto-saved to `test-results/` named `test-failed-1.png`.
3.  **Session Videos**: Compiled `.webm` files of the failing browser session.
4.  **Trace Viewer File**: Detailed post-mortem timeline zip. Run trace viewer:
    ```bash
    npx playwright show-trace test-results/<folder-name>/trace.zip
    ```

---

## 🌟 Best Practices Followed

*   **DRY (Don't Repeat Yourself)**: A parent `BasePage` wraps standard actions like click, fill, and text resolution, standardizing logs and element waits.
*   **Resilient Locators**: Avoids fragile absolute CSS/Xpath chains. Employs compound locators (like `button:has-text("Login")`) and excludes required field asterisks to prevent strict mode violations.
*   **Self-Healing Hooks**: Login tests dynamically check if the staging user exists. If redirected to `/sign-up`, the test automatically registers the account with a random phone number to ensure a clean login state.
*   **Data-Driven Isolation**: Externalizes input sets into JSON. Uses standard Javascript loops to register distinct, parallelized tests.
*   **XSS Prevent Observers**: Hooks into Playwright dialog listeners `page.on('dialog')` during script injection to fail tests immediately if code executes, auditing web client security natively.
