# Playwright MCP Context — VIDA EV CMS Automation

**Project:** VIDA EV Charging Management System (CMS)  
**Automation stack:** Playwright + TypeScript + `@playwright/test`  
**Automation scope:** Web UI, REST API, and combined Web + API end-to-end testing  
**Primary application:** VIDA EV CMS  
**Known Web login URL:** `https://charging-dev.vidaworld.com/Account/Login`

This document is the **project-level source of truth for HOW AI coding agents should inspect, design, implement, execute, and maintain automation in the VIDA EV CMS repository**.

It must be used together with the relevant scenario prompt file(s), such as:

- `vida_cms_web_test_prompts.md` — Web UI scenarios.
- `vida_cms_api_test_prompts.md` — API scenarios.
- A combined Web + API prompt when a business workflow requires cross-layer validation.

The context file defines implementation conventions. Scenario prompt files define what must be tested.

---

# 1. Project Scope and Boundaries

This project automates the VIDA EV Charging Management System.

## 1.1 Supported automation layers

### A. Web UI automation

Automate user-facing CMS workflows through a real browser using Playwright.

Examples of functional areas include:

- Authentication and dashboard.
- Integrated map.
- Session Management and Registered VINs.
- Charging sessions: New, Completed, and Cancelled.
- Charger logs and long/infinite-scroll grids.
- Roaming sessions.
- Operation Management and Manage CPOs.
- CPO creation and CPO settings.
- Station Management and Station Configurator.
- Station, charger, and related configuration workflows.
- End-user and other CMS grids.
- Search, filters, pagination, exports, popups, and downloads.

Only implement scenarios that are specified by a test prompt or explicitly requested by the user. This list describes the application domain; it is not an instruction to generate every possible test.

### B. API automation

Automate the actual REST APIs used by the VIDA EV CMS.

Examples of API coverage:

- Authentication and authorization.
- GET/list/detail operations.
- POST/create operations.
- PUT/PATCH/update operations.
- DELETE operations, where supported and safe.
- Request validation and negative scenarios.
- Response structure and data-type validation.
- Business-rule validation.
- Filtering, pagination, sorting, and query parameters.
- Token handling and authorization behavior.
- Cross-checking data created or updated through the UI.

Use only endpoints, methods, payload fields, headers, and response contracts that are verified from the existing repository, application traffic, API documentation, or an explicitly supplied API prompt.

### C. Combined Web + API end-to-end automation

Use this layer when the business scenario requires both the CMS UI and its backend API.

Examples:

- Create a CPO through the UI and verify its persisted details through a verified API.
- Create a Station through the UI and validate its details through a verified API.
- Perform an operation through an API and verify that the result is reflected in the CMS UI.
- Read data through the UI and independently verify the corresponding API response.
- Validate that UI actions trigger the expected backend state changes.

Keep UI and API responsibilities separate even when they participate in the same test.

## 1.2 Explicitly out of scope

**Do not generate a separate database automation layer.**

Do not create or assume:

- `tests/db/`
- Database clients or connection utilities.
- SQL queries.
- Database schemas, tables, or columns.
- DB credentials or database configuration.
- DB fixtures or DB cleanup workflows.

Do not add database testing unless the user explicitly changes the project scope.

## 1.3 Technology boundaries

- Use Playwright with TypeScript.
- Use `@playwright/test`.
- Use Playwright browser fixtures for Web UI automation.
- Use Playwright's `request` fixture or an existing `APIRequestContext` abstraction for API automation.
- Use existing project dependencies and conventions.
- Do not introduce Cypress, Selenium, Supertest, Axios, another test runner, or another automation framework unless explicitly requested and justified.

---

# 2. Source-of-Truth Rules

Use the following priority when deciding how to implement a test:

1. Existing working code and established conventions in the VIDA automation repository.
2. This `playwright-mcp-context.md` file.
3. The relevant project-specific test prompt.
4. Verified application behavior, API documentation, and live application/API observations.
5. User clarification when required.

If this document suggests a default that conflicts with an established working convention in the repository, **preserve the repository's working convention** and report the difference.

Never invent:

- API endpoints or HTTP methods.
- Request payload fields or response fields.
- Authentication flows or token formats.
- UI labels, locators, selectors, or navigation paths.
- Test credentials or environment-variable names.
- CPO, Station, charger, session, or other business identifiers.
- Expected status codes or success messages.
- Project files, classes, fixtures, utilities, or npm scripts.

When information cannot be verified, identify the missing information and ask for it only when it blocks implementation. Do not silently guess.

---

# 3. Mandatory AI Agent Workflow

For every implementation request, follow this workflow.

## Phase 1 — Understand the request

1. Read the relevant test prompt completely.
2. Identify whether the request is Web, API, or combined Web + API.
3. Identify the business objective, preconditions, test data, steps, and expected results.
4. Identify dependencies between scenarios.
5. Identify which existing project components are likely to be reused.

## Phase 2 — Inspect the repository

Before creating or modifying files, inspect the actual repository.

At minimum, examine the relevant items that exist:

- Project directory structure.
- `package.json` and available npm scripts.
- `playwright.config.ts`.
- `tsconfig.json`.
- `.env` and `.env.example` (read variable names and configuration; never expose secret values).
- Existing Web tests and API tests.
- Page Objects.
- Custom fixtures.
- API routes/endpoints.
- API clients or request helpers.
- Request and response types.
- JSON schemas and validators.
- Test-data files and random-data utilities.
- Authentication/token utilities.
- Reporting and CI/Jenkins configuration where relevant.

Do not assume that a folder or file exists because it appears in this document.

## Phase 3 — Analyze the application or API

For Web:
- Inspect the live CMS using available Playwright MCP/browser tooling.
- Follow the actual navigation path.
- Inspect accessible roles, labels, text, stable attributes, grids, forms, tabs, filters, dialogs, and downloads.
- Verify page transitions, popup behavior, and loading states.
- Confirm actual UI messages and validation behavior.

For API:
- Inspect existing API code, documentation, browser network traffic, or verified requests.
- Identify the actual base URL, endpoint, method, headers, authentication, parameters, payload, and response.
- Verify successful and unsuccessful response behavior.
- Confirm whether a request requires a token, cookies, or other headers.
- Do not send destructive requests to production or shared environments without explicit authorization.

For combined Web + API:
- Identify the UI action.
- Identify the corresponding verified API operation.
- Determine which business data can be correlated across both layers.
- Define how the result will be independently verified.

## Phase 4 — Plan implementation

Before making substantial changes, provide a concise implementation plan containing:

- Scenarios to implement.
- Existing components to reuse.
- Files that need modification.
- New files that are genuinely required.
- Any blockers or assumptions.

## Phase 5 — Implement in dependency order

Create or update foundational components before dependent tests.

## Phase 6 — Execute and validate

1. Run the narrowest relevant test first.
2. Inspect the actual failure and trace/logs.
3. Identify the root cause.
4. Fix only the relevant issue.
5. Re-run the affected test.
6. Run the broader relevant suite when appropriate.
7. Report the actual execution result.

Do not claim that an unexecuted test passed.

---

# 4. Repository Structure and File Placement

The following is a **logical target structure**, not permission to restructure an existing working repository.

Preserve the actual folder names and conventions already used by the project. If the repository is new or has no equivalent structure, use this layout as a starting point.

```text
VIDA_EV_CMS_AUTOMATION/
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── playwright.config.ts
├── tsconfig.json
├── README.md
│
├── prompts/
│   ├── vida_cms_web_test_prompts.md
│   └── vida_cms_api_test_prompts.md
│
├── tests/
│   ├── web/
│   │   ├── authentication/
│   │   ├── sessions/
│   │   ├── exports/
│   │   ├── cpo/
│   │   ├── stations/
│   │   └── ...
│   │
│   ├── api/
│   │   ├── authentication/
│   │   ├── sessions/
│   │   ├── cpo/
│   │   ├── stations/
│   │   └── ...
│   │
│   └── e2e/
│       ├── cpo-workflows/
│       ├── station-workflows/
│       └── ...
│
├── pages/
│   ├── LoginPage.ts
│   ├── DashboardPage.ts
│   ├── SessionsPage.ts
│   ├── ExportReportsPage.ts
│   ├── ManageCPOsPage.ts
│   ├── StationConfiguratorPage.ts
│   └── ...
│
├── fixtures/
│   ├── pageFixtures.ts
│   └── ...
│
├── api/
│   ├── endpoints/
│   │   └── routes.ts
│   ├── clients/
│   ├── schemas/
│   └── types/
│
├── testdata/
│   ├── web/
│   └── api/
│
├── utils/
│   ├── dataGenerator.ts
│   ├── helper.ts
│   ├── DataReader.ts
│   └── ...
│
├── test-results/
├── playwright-report/
└── allure-results/          # Only if Allure is configured in the project
```

## File placement rules

| Artifact | Suggested location | Rule |
|---|---|---|
| Web test | `tests/web/` | Follow existing feature-based organization |
| API test | `tests/api/` | Follow existing feature-based organization |
| Combined Web + API test | `tests/e2e/` | Only for genuine cross-layer scenarios |
| Page Object | `pages/` | Reuse or extend existing page classes |
| Custom Web fixture | `fixtures/` | Follow existing fixture entry point |
| API route constants | `api/endpoints/` | Centralize verified endpoints |
| API client | `api/clients/` | Only if an existing abstraction or genuine need exists |
| API schema | `api/schemas/` | Reflect verified request/response contracts |
| API types | `api/types/` | Reuse existing types |
| Test data | `testdata/` | Keep secrets out of test data |
| Shared utility | `utils/` | Avoid duplicate helpers |
| Scenario prompt | `prompts/` or existing root convention | Preserve existing prompt-file convention |

Do not create every suggested folder automatically. Create only what the requested scenarios and current architecture require.

---

# 5. Web UI Automation Architecture

Web tests must use Playwright's browser capabilities and follow the existing project architecture.

Recommended dependency flow:

```text
Web Test Prompt
      ↓
Inspect VIDA CMS
      ↓
Identify Required Pages
      ↓
Create / Update Page Objects
      ↓
Create / Update Custom Fixtures (if used)
      ↓
Prepare Test Data / Utilities
      ↓
Create / Update Web Tests
      ↓
Execute and Validate
```

## 5.1 Web test requirements

Every Web test should:

- Use the existing Playwright configuration.
- Use the project's custom fixture when one is established.
- Use Page Objects for reusable page interactions.
- Use meaningful `test.step()` blocks for major business actions.
- Validate important intermediate and final outcomes.
- Use unique test data for created records.
- Handle navigation, loading, dialogs, popups, and downloads correctly.
- Avoid duplicated login logic where a supported authentication fixture is available.
- Remain independently executable unless it is explicitly a combined workflow.

## 5.2 Locator strategy

Discover locators from the actual application DOM.

Preferred locator order, where applicable:

1. `getByRole()`
2. `getByLabel()`
3. `getByPlaceholder()`
4. `getByText()` when the text is meaningful and unique.
5. `getByTestId()` when a stable test ID exists.
6. Verified CSS selectors or other stable attributes when semantic locators are unavailable.

Rules:

- Prefer accessible, user-facing locators.
- Use exact matching when needed to avoid ambiguous matches.
- Verify uniqueness when a locator could match multiple elements.
- Use `filter()` or a row-scoped locator for grids when appropriate.
- Use `nth()` only when the target's position is meaningful and verified.
- Avoid long CSS chains, brittle XPath, generated class names, and positional selectors based on incidental DOM order.
- Do not invent selectors from screenshots or assumptions.
- Do not change application code merely to make a locator work.

## 5.3 Page Object conventions

Follow the repository's established Page Object style.

A Page Object should normally contain:

- A `Page` reference.
- Page-specific `Locator` definitions.
- Page-specific actions and reusable interaction methods.
- Navigation methods where appropriate.
- Read-only state or page-identification methods when useful.

Keep business assertions and scenario orchestration in the test spec. Page Objects should expose actions and observable state; tests should use `expect()` to make the business assertion.

Example style (adapt names and imports to the existing project):

```ts
import { Page, Locator } from '@playwright/test';

export class LoginPage {
    private readonly page: Page;
    private readonly loginIdInput: Locator;
    private readonly passwordInput: Locator;
    private readonly signInButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Locators must be verified against the live application.
        this.loginIdInput = page.getByLabel('Login ID');
        this.passwordInput = page.getByLabel('Password');
        this.signInButton = page.getByRole('button', { name: /sign in/i });
    }

    async login(loginId: string, password: string): Promise<void> {
        await this.loginIdInput.fill(loginId);
        await this.passwordInput.fill(password);
        await this.signInButton.click();
    }

    async isLoginFormVisible(): Promise<boolean> {
        return await this.signInButton.isVisible();
    }
}
```

This is an illustration only. The actual VIDA labels and locators must be discovered; do not copy unverified labels into production tests.

Additional conventions:

- Use clear class names such as `ManageCPOsPage` and `StationConfiguratorPage` if consistent with the repository.
- Keep methods focused and reusable.
- Use typed parameters and return values.
- Do not swallow exceptions.
- Do not use `try/catch` merely to return `false` for every failure. Catch only when it adds useful context or supports a deliberate recovery strategy, and rethrow unexpected failures.
- Do not add assertions inside Page Objects.
- Avoid creating one giant Page Object for the entire CMS.
- Avoid creating a separate Page Object for every tiny UI fragment unless reuse and complexity justify it.

## 5.4 Custom fixture conventions

If the repository uses custom Page Object fixtures:

- Extend the existing base Playwright test fixture.
- Add a fixture for a Page Object only when required.
- Reuse the same browser-provided `page`.
- Keep fixture setup focused and predictable.
- Load environment configuration in the existing central configuration/fixture location.
- Re-export `expect` only if that is the established project convention.

Important:

- Do not create a second custom fixture entry point if one already exists.
- Do not manually create a browser or context when Playwright fixtures already provide them.
- Do not manually close Playwright-managed `page`, `context`, or `browser` in `afterEach` unless the project has a specific, verified reason.
- Do not navigate automatically in every fixture. Navigation should happen in a clearly defined fixture or test step appropriate to the project.
- API tests should not depend on Web Page Object fixtures.

If the project does not use custom fixtures, do not introduce them solely because this document contains an example.

## 5.5 Web authentication

For VIDA CMS login:

- Use the verified application login URL or configured environment variable.
- Read login credentials from the existing `.env` configuration.
- Inspect the actual variable names before using them.
- Never hardcode credentials.
- Never log credentials, tokens, cookies, or authorization headers.
- Verify successful login using a dashboard-specific condition.
- Verify the integrated map or another reliable dashboard-ready element when the scenario requires it.
- Handle authentication failures with meaningful assertions.
- Reuse a supported authenticated-state fixture only if it is secure, reliable, and already compatible with the application.

Do not assume that UI authentication and API authentication use the same credentials or token mechanism.

## 5.6 Dynamic UI behavior

For grids, filters, tabs, and asynchronous content:

- Wait for a meaningful state change, not an arbitrary duration.
- Verify the selected filter and resulting data.
- Use row-scoped assertions for the intended record.
- Handle empty states explicitly.
- For infinite scrolling, scroll incrementally and stop when the expected end condition is observed or a documented bound is reached.
- Prevent endless scroll loops with a maximum iteration or time bound.
- Do not assume the first grid row is newest unless the ordering is verified.

For dialogs and popups:

- Identify whether the UI uses a DOM dialog, browser dialog, new tab, or separate page.
- Register event listeners before the triggering action when required.
- Verify the expected popup content before interacting with it.

For downloads:

- Register the `download` event before clicking the download control.
- Wait for the download to complete.
- Save to the project's configured download/test-results location.
- Verify the expected filename/extension and non-zero file size.
- Validate file content when the scenario requires it and an existing parser/dependency is available.
- Clean up temporary files when safe.
- Do not confuse an export request being accepted with a report being ready for download.

---

# 6. Web Test Conventions

Follow the existing import paths, fixture names, tags, and file naming conventions.

Typical structure:

```ts
import { test, expect } from '../../fixtures/pageFixtures';

test('Login to VIDA CMS @master @sanity @web', async ({ loginPage, dashboardPage }) => {
    await test.step('1. Authenticate with valid credentials', async () => {
        // Read credentials using the project's existing configuration helper.
        // Perform login through the Page Object.
    });

    await test.step('2. Verify the dashboard', async () => {
        // Assert the dashboard and integrated map are visible.
    });
});
```

The example is illustrative. Use the actual fixture names and imports from the repository.

Rules:

- Do not import directly from `@playwright/test` if the project requires its custom Web fixture.
- If no custom fixture is used, follow the repository's normal Playwright import pattern.
- Destructure only the fixtures required by the test.
- Use `test.step()` for meaningful workflow stages.
- Use web-first assertions such as `toBeVisible()`, `toHaveText()`, `toHaveURL()`, and other appropriate locator assertions.
- Avoid converting every assertion into a boolean-returning Page Object method.
- Do not add success `console.log()` statements to every test unless the existing project convention requires them.
- Keep test titles descriptive and tags consistent with the configured suite.

---

# 7. API Automation Architecture

API tests must use the actual VIDA CMS API contract.

Recommended dependency flow:

```text
API Test Prompt
      ↓
Inspect API Documentation / Existing Code / Verified Traffic
      ↓
Identify Base URL, Authentication and Endpoints
      ↓
Create / Update Route Constants
      ↓
Create / Update Types and Schemas (when useful)
      ↓
Prepare Request Data
      ↓
Create / Update API Tests
      ↓
Execute and Validate
```

## 7.1 API request strategy

Prefer the existing project abstraction. Otherwise, use Playwright's built-in `request` fixture or a deliberately managed `APIRequestContext`.

Rules:

- Do not create a new HTTP client library when Playwright's request support is sufficient.
- Do not create a new API client abstraction for every endpoint.
- Keep API tests independent of browser Page Objects.
- Use the correct base URL for the selected environment.
- Use verified HTTP methods, endpoint paths, headers, parameters, and payloads.
- Set appropriate request timeouts through the established configuration.
- Do not disable TLS verification or bypass authentication to force a test to pass.
- Do not retry non-idempotent create/update/delete requests blindly.
- Do not log sensitive request or response data.

## 7.2 API routes

Centralize verified endpoint paths using the existing route convention.

A suggested structure, only if compatible with the repository:

```ts
export const Routes = {
    // Add only verified VIDA CMS API paths.
};
```

Rules:

- Inspect existing routes before adding new ones.
- Keep route names meaningful and consistent.
- Use path parameters safely.
- Encode dynamic path/query values where required.
- Avoid embedding the same endpoint string in multiple tests.
- Do not guess routes from UI labels or controller naming assumptions.
- Do not invent endpoint paths for CPO, Station, sessions, chargers, or other CMS modules.

## 7.3 API authentication and authorization

Authentication must be based on the actual API contract.

Before implementing authentication:

1. Inspect existing authentication helpers and environment variables.
2. Verify the authentication endpoint or supported token source.
3. Identify whether the API uses bearer tokens, cookies, API keys, or another mechanism.
4. Identify token expiry and refresh behavior if relevant.
5. Determine whether different roles have different permissions.

Rules:

- Never assume a UI login token can be reused as an API token.
- Never assume a token is static or never expires.
- Do not hardcode tokens in source files.
- Do not print tokens or authorization headers.
- Reuse a centralized auth helper or API fixture if it exists.
- Keep tests for unauthorized and forbidden behavior when required by the API prompt.
- Do not bypass role/permission restrictions.

## 7.4 Request payloads and test data

- Use verified required fields and accepted values.
- Use TypeScript interfaces/types where they improve correctness.
- Reuse existing payload builders and data generators.
- Generate unique identifiers for create tests when the application permits.
- Keep static reference data separate from secrets.
- Do not invent mandatory fields or assume arbitrary dummy values are accepted.
- Validate server-side constraints using actual API behavior or documentation.

For update tests, change only the intended fields unless the API contract requires a complete replacement payload.

## 7.5 API response validation

Validate the response at the level required by the scenario:

- HTTP status code.
- Response content type when relevant.
- Response body and structure.
- Required fields.
- Data types and nullability.
- Identifier values.
- Business-rule outcomes.
- Pagination and filtering metadata.
- Error response structure.
- Relevant headers.

Do not assert that every successful endpoint returns `200`. The expected status must come from the verified API contract; creation may use a different success status, and delete operations may return an empty body.

Do not assume every response is JSON. Check the content type and actual response behavior.

## 7.6 API schema validation

Use JSON Schema/AJV or the project's existing schema-validation solution when it adds value.

Rules:

- Inspect whether AJV or another validator is already installed.
- Reuse existing schema utilities.
- Create schemas from verified response/request examples and documented contracts.
- Reflect optional fields, nullability, arrays, nested objects, and data types accurately.
- Do not make a schema overly strict based on a single sample response.
- Do not make a schema overly permissive just to make tests pass.
- Keep schemas aligned with the actual environment/API version.
- Report schema mismatches as failures requiring investigation.

Not every API test needs a separate schema file. Use direct assertions for simple responses when that is clearer.

## 7.7 Positive and negative API scenarios

Where specified, cover:

**Positive cases**
- Valid request.
- Correct authentication and permissions.
- Valid required and optional fields.
- Expected create/read/update/delete behavior.
- Correct filtering and pagination.

**Negative cases**
- Missing required fields.
- Invalid field formats or values.
- Invalid identifiers.
- Unauthorized requests.
- Forbidden role/permission cases.
- Unsupported methods or invalid query parameters.
- Duplicate data, where the business rules define expected behavior.

Do not invent error status codes or error message text. Verify the actual contract.

## 7.8 API data cleanup

- Clean up only records created by the test.
- Use a unique test-data identifier to locate the created record.
- Perform cleanup only through a verified, supported API operation.
- Use `try/finally` when cleanup must happen even after an assertion failure.
- Do not delete shared reference data or records created by another test/user.
- Do not assume DELETE returns `200`; verify the documented response.
- If deletion is unavailable or unsafe, document the retained test data and use a unique naming strategy.
- Do not blindly retry a create request after a timeout because the first request may already have succeeded. Check whether the record was created before retrying.

Use `test.describe.serial` only when the scenario genuinely requires sequential operations that share state and cannot reasonably be isolated. Prefer independent tests and test-owned setup data.

---

# 8. API Test Conventions

Use the repository's actual API fixture/import convention.

If using Playwright's standard request fixture:

```ts
import { test, expect } from '@playwright/test';

test('GET - Verify a VIDA CMS resource @master @sanity @api', async ({ request }) => {
    // Use the verified base URL, endpoint, headers and query parameters.
    // Validate the actual response contract.
});
```

If the repository has a custom API fixture or request client, use it instead.

Rules:

- Keep base URL and environment configuration centralized.
- Reuse the project's authentication mechanism.
- Use route constants when available.
- Keep request payload creation readable.
- Assert status and response content.
- Add schema validation when appropriate.
- Keep tests isolated where possible.
- Avoid unnecessary `test.describe.serial`.
- Do not put API calls into Page Objects.
- Do not put browser interactions into API client classes.
- Do not use arbitrary sleeps to wait for backend processing. Poll a verified status/resource condition with a bounded timeout when asynchronous processing is part of the contract.

---

# 9. Combined Web + API End-to-End Architecture

Combined tests validate one business workflow across the CMS UI and its backend API.

They are not a third technology layer and do not imply database automation.

Example:

```text
Combined E2E Test
       |
       +---- Web UI
       |       |
       |       +-- Login to CMS
       |       +-- Create a CPO
       |       +-- Capture the generated CPO name / identifier
       |
       +---- API
               |
               +-- Retrieve the created CPO using a verified endpoint
               +-- Validate its fields and saved settings
```

## 9.1 Combined test rules

- Use a dedicated `tests/e2e/` location only if it fits the existing repository.
- Use the same test-owned data across UI and API steps.
- Keep Page Object interactions in Page Objects.
- Keep API calls in the API client/helper or the API portion of the test.
- Keep assertions close to the layer being validated.
- Use `test.step()` to distinguish UI actions from API verification.
- Correlate records using a verified identifier or unique test value.
- Avoid using an unverified UI display value as an API identifier.
- Do not duplicate the same workflow in Web, API, and E2E suites without a clear testing purpose.
- Do not make a UI test depend on an API test having executed earlier.
- Do not make an API test depend on a UI test having executed earlier.
- If the combined test creates data, clean up only its own data when safe and supported.

## 9.2 Choosing the correct test layer

| Scenario | Preferred layer |
|---|---|
| Verify login page and dashboard display | Web |
| Verify API authentication response | API |
| Validate session API response fields | API |
| Verify session grid, tabs, and filters | Web |
| Verify CPO creation form and success message | Web |
| Verify CPO create endpoint and response | API |
| Create CPO through UI and validate it through API | Combined Web + API |
| Verify station form and grid | Web |
| Create station through UI and validate backend record | Combined Web + API |
| Verify API filtering and pagination | API |
| Verify exported file download through CMS | Web |
| Verify a UI-triggered backend state change through API | Combined Web + API |

---

# 10. VIDA CMS Test Data Strategy

Test data must be reliable, traceable, and safe for the selected environment.

## 10.1 General rules

- Inspect existing test-data files and utilities before adding new ones.
- Keep secrets in `.env`, never in JSON, CSV, source code, or test titles.
- Use unique names for records created by tests.
- Prefer a timestamp, unique suffix, or existing random-data utility.
- Keep generated values available for later assertions and cleanup.
- Use valid domain-specific data rather than arbitrary random values.
- Avoid using real customer, vehicle, phone, email, or personal data.
- Avoid shared hardcoded IDs when the test can create or discover its own record.
- Do not assume a test record exists merely because it existed in a previous run.

## 10.2 VIDA domain data

For CPO, Station, Charger, VIN, session, roaming, and user scenarios:

- Use values accepted by the actual application/API.
- Respect required relationships, such as Station-to-CPO or Charger-to-Station, where verified.
- Respect country/state/city dependencies.
- Use valid geographic coordinates for the selected location.
- Respect unique constraints and business rules.
- Distinguish synthetic test records from shared environment records.
- Reuse a record only when the scenario explicitly requires it and its state is verified.

## 10.3 Test independence

Each test should be runnable on its own unless it is explicitly a combined workflow.

For example, a Station test must not depend on the CPO creation test having run earlier. It should provision or identify its own valid CPO using an approved setup approach.

Avoid fixed execution order as a substitute for test setup.

---

# 11. Environment Configuration and Secrets

Use the existing `.env`, `.env.example`, and Playwright configuration.

Known Web login URL:

```text
https://charging-dev.vidaworld.com/Account/Login
```

The actual environment variable names must be discovered from the repository. Do not rename existing variables or introduce duplicate variables without a reason.

Potential configuration categories include:

```text
# Web environment
WEB_APP_URL

# API environment
API_BASE_URL

# Authentication
WEB_LOGIN_ID
WEB_PASSWORD
API_USERNAME
API_PASSWORD
API_TOKEN

# Other verified environment-specific values
# Only add values required by the actual project.
```

These are illustrative names, not a declaration that all these variables exist or should be created.

Rules:

- Inspect the actual `.env` and configuration before using any variable.
- Reuse existing variable names.
- Keep environment-specific URLs and credentials out of source code.
- Keep `.env` out of source control.
- Maintain `.env.example` with placeholder values only, if the project uses it.
- Never print `.env` contents.
- Never expose credentials, tokens, cookies, or authorization headers in test output, screenshots, traces, or reports.
- Fail early with a clear configuration error if a required environment variable is missing.
- Do not silently fall back to production or another environment.

---

# 12. Playwright Waiting, Reliability, and Failure Handling

Prefer Playwright's built-in synchronization.

Use:

- Locator auto-waiting.
- Web-first assertions.
- `waitForURL()` where navigation is expected.
- `expect.poll()` or bounded condition-based polling for asynchronous state.
- Response/event waiting when the test depends on a network event.
- Explicit, scenario-appropriate timeouts where necessary.

Avoid:

- Arbitrary `waitForTimeout()` calls.
- Fixed sleeps for report generation or API processing.
- Repeated clicking without checking the current state.
- Blind retries for non-idempotent actions.
- Ignoring failed responses.
- Catching errors and returning success-like values.
- Increasing all timeouts to hide a synchronization or application issue.

If an explicit wait is genuinely necessary, document why and use the smallest suitable bounded wait.

When a test fails, determine whether the root cause is:

- Application defect.
- Environment or connectivity issue.
- Authentication/authorization issue.
- Invalid test data.
- Incorrect API contract assumption.
- Locator or UI synchronization issue.
- Fixture or test setup issue.
- Actual test assertion defect.

Do not label an environment failure as an application pass.

---

# 13. TypeScript and Code Quality

Follow the existing `tsconfig.json`.

- Use strict and meaningful types.
- Avoid unnecessary `any`.
- Avoid duplicate interfaces and types.
- Reuse existing request/response types.
- Use clear names for methods, variables, classes, and test data.
- Keep functions focused.
- Prefer readable code over unnecessary abstraction.
- Avoid overengineering.
- Do not modify `tsconfig.json` unless implementation genuinely requires it.
- Do not add dependencies without checking `package.json` and explaining the need.
- Keep imports consistent with the repository.

Do not introduce a new framework architecture merely to satisfy an example in this document.

---

# 14. Test Organization, Naming, and Tags

Follow the actual `playwright.config.ts` and `package.json` conventions.

Suggested tags, only where compatible with the current project:

| Tag | Meaning |
|---|---|
| `@master` | Included in the project's default/core suite |
| `@sanity` | Critical quick validation |
| `@regression` | Broader functional regression |
| `@web` | Web UI test |
| `@api` | API test |
| `@e2e` | Combined Web + API workflow |
| `@datadriven` | Data-driven test |

Examples:

```ts
test('Login to VIDA CMS @master @sanity @web', async ({ ... }) => {
    // ...
});

test('GET - Verify charging sessions @master @regression @api', async ({ request }) => {
    // ...
});

test('Create CPO in UI and verify through API @master @regression @e2e', async ({ ... }) => {
    // ...
});
```

Tag rules:

- Reuse the exact tag names and filtering behavior already configured.
- Do not invent a new tag if an existing one has the same meaning.
- Do not assume every test must carry every tag.
- Do not add DB-related tags.
- Keep test titles descriptive and business-focused.

Naming:

- Use the existing file naming convention.
- Prefer descriptive `kebab-case.spec.ts` names if consistent with the repository.
- Organize tests by VIDA feature/module.
- Avoid vague names such as `test1.spec.ts` or `api-test.spec.ts`.

---

# 15. Playwright Configuration, Browser, and Reporting

Inspect and preserve the existing `playwright.config.ts`.

Do not create a second configuration file for the same project.

Check the existing settings for:

- `testDir`.
- `projects`.
- Browser selection.
- Base URL.
- Environment loading.
- Workers and parallelism.
- Retries.
- Timeouts.
- Reporters.
- Screenshot/video/trace settings.
- Grep/tag filtering.
- Output directories.

Rules:

- Reuse configured browser projects.
- Do not assume Chromium is the only configured browser.
- Do not change worker counts or parallel execution without understanding test-data isolation.
- Do not increase retries to conceal flaky tests.
- Preserve existing HTML or Allure reporting configuration.
- Do not add a reporter unless required.
- Ensure test artifacts do not expose secrets or sensitive data.
- Keep generated reports and test results out of source control when appropriate.

If Jenkins is configured, use the repository's existing Jenkins pipeline and npm scripts. Do not invent Jenkins jobs, credentials, or public report URLs.

---

# 16. File Creation and Modification Rules

Before creating a file, determine:

1. Does the file already exist?
2. Does equivalent functionality already exist?
3. Is a new file genuinely required?
4. Where does the repository place this type of file?
5. Which existing files depend on it?
6. Will the change introduce duplication?

When modifying files:

- Preserve working functionality.
- Make the smallest relevant change.
- Do not rewrite unrelated code.
- Do not rename existing classes, methods, fixtures, or environment variables without a reason.
- Do not delete working tests or utilities.
- Check imports and dependent files after modifications.
- Do not modify application code unless explicitly requested.

Never create DB files or DB infrastructure under this project's current scope.

---

# 17. Execution and Debugging Workflow

Use the project's existing npm scripts where available.

If no suitable script exists, inspect the configuration and use the appropriate Playwright CLI command.

Typical examples:

```bash
npx playwright test
npx playwright test tests/web
npx playwright test tests/api
npx playwright test tests/e2e
npx playwright test path/to/specific.spec.ts
npx playwright test --grep "@sanity"
npx tsc --noEmit
```

These are examples only. Confirm the actual test paths, scripts, projects, and TypeScript setup before execution.

When a test fails:

1. Read the full error and stack trace.
2. Inspect the Playwright trace, screenshot, video, and error context when available.
3. Reproduce the failure if appropriate.
4. Check whether the environment and test data are valid.
5. Inspect the relevant UI locator or API request/response.
6. Identify the root cause.
7. Make the smallest correct fix.
8. Re-run the affected test.
9. Run related tests to check for regressions.

Do not:

- Remove meaningful assertions just to get a green result.
- Add `.only` and leave it behind.
- Silently skip failing tests.
- Change expected API status codes without verifying the contract.
- Use arbitrary waits as a permanent fix.
- Claim a full suite passed when only one test was run.

---

# 18. Completion Checklist — Definition of Done

A requested implementation is complete only when the applicable items below have been addressed.

## Repository and architecture

- [ ] Existing project structure was inspected.
- [ ] Existing components were reused where appropriate.
- [ ] No unnecessary duplicate files/classes/utilities were created.
- [ ] Web, API, and combined test responsibilities remain separated.
- [ ] No DB automation was introduced.

## Web tests

- [ ] UI navigation and locators were verified against the actual application.
- [ ] Page Objects and fixtures follow the repository conventions.
- [ ] Important business outcomes are asserted.
- [ ] Dialogs, popups, grids, filters, and downloads are handled correctly where applicable.
- [ ] Test data is valid and uniquely identifiable where required.

## API tests

- [ ] Endpoints, methods, headers, and payloads were verified.
- [ ] Authentication is implemented using the actual API contract.
- [ ] Status codes and response assertions reflect actual behavior.
- [ ] Types and schemas, when used, match the verified contract.
- [ ] Negative cases are included when required.
- [ ] Test-created data is cleaned up safely or its retention is documented.

## Combined Web + API tests

- [ ] The same test-owned data is correlated across layers.
- [ ] UI actions and API validations are clearly separated.
- [ ] Cross-layer assertions verify the intended business outcome.
- [ ] The test does not depend on another test's execution order.

## Execution and delivery

- [ ] Imports and TypeScript types are valid.
- [ ] Relevant tests were actually executed.
- [ ] Failures were investigated rather than hidden.
- [ ] No accidental `.only`, debug code, or unintended skipped tests remain.
- [ ] No secrets are exposed in source code or reports.
- [ ] Actual passed/failed/skipped/blocked results are reported.
- [ ] Any unverified behavior, assumptions, or environment blockers are documented.

**A 100% pass rate is not a condition that can be fabricated.** If the environment is unavailable, credentials are missing, or a backend prerequisite is absent, report the test as blocked or not executed rather than claiming success.

---

# 19. AI Agent Final Response Format

After implementation, provide a concise but complete summary:

1. **Implementation summary** — which Web, API, and/or combined scenarios were implemented.
2. **Files changed** — created and modified files with their purpose.
3. **Components reused** — existing Page Objects, fixtures, API clients, routes, schemas, and utilities reused.
4. **Validation performed** — commands actually executed.
5. **Execution results** — passed, failed, skipped, and blocked counts.
6. **Known issues** — environment limitations, missing credentials, unverified API contracts, or test-data prerequisites.
7. **Cleanup** — whether created CPOs, Stations, or other records were safely removed or intentionally retained.

Never report a test as passed unless it was actually executed and passed.

---

# 20. Quick Reference

| Request | Required implementation guidance |
|---|---|
| Login/dashboard test | Web architecture, authentication, Page Objects, dashboard assertions |
| CMS grid/filter/tab test | Web architecture, locator strategy, grid and empty-state assertions |
| Export/download test | Web architecture, popup handling, download event and file validation |
| CPO or Station UI test | Web architecture, dynamic test data, form validation, safe cleanup |
| GET API test | API architecture, route, authentication, response assertions |
| POST API test | API architecture, verified payload, response validation, unique test data |
| PUT/PATCH API test | API architecture, update contract and post-update verification |
| DELETE API test | API architecture, safe test-owned data cleanup and actual response contract |
| API schema test | Verified schema and existing validator |
| Negative API test | Verified validation/authentication behavior |
| UI action + API verification | Combined Web + API architecture |
| API action + UI verification | Combined Web + API architecture |
| Debug failing test | Execution workflow, trace/log inspection and root-cause analysis |

---

# Final Project Rule

This document is specific to the **VIDA EV CMS Playwright automation project**.

The supported scope is:

```text
Playwright + TypeScript
│
├── Web UI Automation
│   ├── Page Objects
│   ├── Custom Fixtures (if used by the repository)
│   ├── UI Test Data
│   ├── UI Utilities
│   └── Web Tests
│
├── API Automation
│   ├── API Routes / Endpoints
│   ├── Authentication
│   ├── API Clients / Request Helpers (if required)
│   ├── Request / Response Types
│   ├── Schemas (when useful)
│   ├── API Test Data
│   └── API Tests
│
└── Combined Web + API E2E
    ├── Shared Test-Owned Data
    ├── Web UI Actions
    ├── API Verification
    └── Cross-Layer Business Assertions
```

Use this file as the implementation guide and the relevant VIDA scenario prompt as the test requirement.

**Do not introduce database testing, unrelated frameworks, unnecessary dependencies, speculative API contracts, or a new architecture that conflicts with the existing working repository.**

Inspect first. Reuse existing code. Verify actual application behavior. Implement only what is required. Execute and report honestly.
