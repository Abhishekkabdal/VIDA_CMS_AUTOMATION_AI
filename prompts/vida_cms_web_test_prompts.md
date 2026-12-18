# VIDA EV CMS — Web Test Generation Prompt

**Application:** VIDA EV Charging Management System (CMS)  
**Environment:** QA / Development  
**Login URL:** `https://charging-dev.vidaworld.com/Account/Login`  
**Automation layer:** Web UI  
**Language / runner:** Playwright + TypeScript + `@playwright/test`  
**Framework instructions:** `playwright-mcp-context.md`

---

## 1. Objective

Generate reliable, maintainable Playwright web automation for the VIDA EV CMS scenarios in this document.

Treat this file as the **source of WHAT to test** and `playwright-mcp-context.md` as the **source of HOW to implement it**.

Before writing code, inspect the existing repository and the application. Follow the framework's actual folder structure, naming conventions, Page Object Model (POM), custom fixtures, test-data utilities, reporting configuration, and execution conventions. Reuse existing components wherever possible.

### Mandatory implementation rules

1. Do not start coding before inspecting the repository, existing tests, Page Objects, fixtures, utilities, configuration, and `.env` variable names.
2. Do not create duplicate Page Objects, fixtures, helpers, test-data files, or configuration.
3. Use the existing custom page fixture and import `test` and `expect` from the framework's fixture module, as specified in `playwright-mcp-context.md`.
4. Implement UI interactions through Page Objects. Keep test orchestration and assertions in spec files; do not place business assertions inside Page Objects.
5. Use Playwright auto-waiting and web-first assertions. Avoid arbitrary `waitForTimeout()` calls, brittle selectors, and unnecessary XPath.
6. Inspect the live application DOM to identify and verify locators. Do not guess selectors, labels, accessible names, routes, or application behavior.
7. Read credentials from the existing `.env` configuration. Never print, expose, commit, or hardcode credentials.
8. Use unique, identifiable test data for records created by tests. Prefer the existing random-data utility; include a timestamp or unique suffix if needed.
9. Keep tests independently executable. Do not rely on a previous test having run or on a fixed execution order. If a scenario needs a CPO or another prerequisite record, create or obtain it through a suitable fixture/setup flow and clean it up when safe and supported.
10. Add meaningful `test.step()` blocks for the major workflow stages and assertions for each important business outcome.
11. Follow the project's existing tag conventions. Reuse tags already defined in `playwright.config.ts` / `package.json`; do not invent conflicting tags.
12. Do not modify application data outside the scope of the test. Do not use destructive cleanup unless the created record is uniquely identified and cleanup is safe.
13. If the UI, environment, permissions, or available test data prevent verification, report the exact blocker. Do not mark an unverified test as passed.
14. After implementation, run the relevant tests, investigate failures, fix root causes, and rerun. Report what was actually executed and its result.

---

## 2. Application authentication

- Navigate to the login URL above.
- Read the valid login ID and password from the existing `.env` variables. First inspect the repository to determine the actual variable names.
- Enter the credentials and submit the sign-in form.
- Verify that authentication succeeds and the CMS dashboard is displayed.
- Verify a dashboard-specific element, including the integrated map, is visible and ready.

**Expected result:** The user is authenticated and the dashboard with its integrated map is displayed.

**Test data / security:** Use the configured test account. Never include credential values in logs, screenshots, test titles, or source code.

---

## 3. Test scenarios

### WEB-001 — Login and verify CMS dashboard

**Objective:** Verify that a valid CMS user can sign in and reach the dashboard.

**Preconditions:**
- The application is reachable.
- Valid test credentials are configured in `.env`.
- The test account is active and has dashboard access.

**Steps:**
1. Open the login page.
2. Verify that the login form is displayed.
3. Read the login ID and password from the existing environment configuration.
4. Enter the credentials.
5. Click the sign-in button.
6. Wait for the authenticated navigation or dashboard-ready condition.
7. Verify that the dashboard is displayed.
8. Verify that the integrated map is visible.

**Expected results:**
- Login succeeds without an authentication error.
- The user is redirected to the CMS dashboard.
- The dashboard's integrated map is visible.

**Suggested coverage:** `@master @sanity @regression @web`

---

### WEB-002 — Verify Registered VIN charging-session data

**Objective:** Verify that charging-session records are displayed in the Registered VINs section for the last 30 days in completed & Cancelled tab.

**Preconditions:**
- The user can log in.
- The test account has access to Session Management.
- The environment contains session data in the selected date range, or the test has a verified data prerequisite.

**Steps:**
1. Log in using the existing authentication flow or reusable authenticated fixture.
2. Open **Session Management** from the side menu.
3. Open **Registered VINs**.
4. Open the date filter.
5. Select the option representing the **Last 30 Days**. Verify the actual date range applied by the UI; do not assume the application's date-filter semantics.
6. Wait for the grid to finish loading and confirm the selected filter is applied.
7. Open the **Completed** tab and verify the grid state and session records.
8. Open the **Cancelled** tab and verify the grid state and session records.

**Expected results:**
- The Registered VINs page is displayed.
- The last-30-days filter is applied successfully.
- Completed, and Cancelled tabs loads data without an application error.
- Session data is displayed mandatory in completed, cancelled tab when matching records exist in the environment.

**Important assertion guidance:**
- Do not assert that every tab must contain records unless the test environment guarantees records for all three statuses.
- If a tab is legitimately empty, assert the application's expected empty-state message or empty-grid behavior instead.
- If records are expected in all three tabs, establish that data prerequisite and report a missing prerequisite separately from a UI defect.
- Validate meaningful grid content (for example, a visible row and relevant columns) rather than only checking that the tab can be clicked.

**Suggested coverage:** `@master @regression @web`

---

### WEB-003 — Export Registered VIN session data and download the latest report

**Objective:** Verify that a Registered VIN session report can be generated and downloaded successfully.

**Preconditions:**
- The user can log in and access Session Management → Registered VINs.
- The environment supports report generation and the export page is accessible.
- The selected date range returns data if the application requires data to generate a report.

**Steps:**
1. Log in.
2. Open **Session Management** → **Registered VINs**.
3. Apply the last-30-days / previous-one-month date filter and verify it is applied.
4. Navigate to completed tab and then wait until data appears in session grid then Click **Export to Excel**.
5. Verify that the export confirmation popup appears.
6. Click the popup's **Click here** option to open the export/report page.
7. Verify that the export page is displayed & Toggle on Auto refresh option.
8. Identify the newest report using the report's displayed creation date/time or another verified ordering field. Do not assume the first row is newest unless the UI confirms descending order.
9. Inspect the report's **Status** column.
10. If the newest report is still processing, wait for a status change using a condition-based wait or bounded polling strategy. Do not use repeated arbitrary sleeps.
11. Once the report reaches the application's completed/downloadable state, click the download icon in that report's **Action** column.
12. Capture the download using Playwright's download event and verify that the download completes.
13. Verify the suggested filename and file extension. The expected report format is `.csv`, even though the initiating control is labelled **Export to Excel**.
14. Verify that the downloaded file exists and has non-zero size. If the project already has a download/file-validation utility, reuse it.

**Expected results:**
- The export request is accepted and a report is generated.
- The newest report reaches a downloadable status.
- The report downloads successfully as a `.csv` file.
- The downloaded file exists locally and is not empty.

**Important implementation guidance:**
- Register the Playwright download listener before clicking the download icon to avoid missing the event.
- Use the actual status values observed in the application; do not invent status names.
- Handle a report that is already complete as well as one that is still processing.
- Use a bounded timeout and provide a useful failure message if report generation does not complete.
- Do not download an older report when a newer report was generated by this test.
- Avoid depending on a fixed row index unless the report ordering has been verified.

**Suggested coverage:** `@master @regression @web`

---

### WEB-004 — Create a CPO and update its CPO settings

**Objective:** Verify that an Internal CPO can be created and its specified settings can be saved and found in the Manage CPOs grid.

**Preconditions:**
- The user can log in.
- The account has permission to create and update CPOs.
- Required dropdown options and form fields are available in the target environment.

**Test-data rules:**
- Generate a unique CPO name for every run, for example `VIDA_Test_CPO_<unique-suffix>`.
- Use valid values that satisfy the application's field validation.
- Use synthetic test contact details only. Do not use a real person's personal data.
- Use a validly formatted dummy phone number, email address, address, CPO code, SAC codes, and other mandatory values.
- Do not assume that arbitrary values are accepted. Inspect field constraints and validation messages first.
- Store generated values in the existing test-data mechanism so the same CPO name can be reused during the test and by a dependent setup flow.

**Part A — Create the CPO**

1. Log in.
2. From the side menu, open **Operation Management**.
3. Open **Manage CPOs**.
4. Verify that the Manage CPOs page/grid is displayed.
5. Click **Create New**.
6. In the creation form, set:
   - **Operator Type:** Internal CPO
   - **Network Type:** Open
   - **CPO Name:** A unique generated name
   - **Country:** India
   - **Theme:** `green ev`
   - **Contact Person:** Valid synthetic test value
   - **CPO Code:** Valid unique test value
   - **Phone Number:** Valid 10-digit synthetic test number
   - **Email:** Valid synthetic test email
   - **Address:** Valid synthetic test address
   - **SAC Code for Tariff:** Valid value accepted by the application
   - **SAC Code for Vendor:** Valid value accepted by the application
7. Submit the form.
8. Verify that the success popup displays **Record saved successfully** (allow only harmless punctuation/case differences if the UI uses them).
9. Click **OK** in the popup.

**Part B — Update CPO settings**

10. Navigate to the newly created CPO's **CPO Setting** tab/section. Use the actual UI navigation discovered during inspection.
11. Update only the following fields; preserve all other settings unless the application requires a value:

| Field / setting | Required value |
|---|---|
| Unlock capability to be given to end user | Checked |
| Estimated Price — By Time | Checked |
| Estimated Price — By Amount | Checked |
| Estimated Price — By SoC | Checked |
| Estimated Price — By Units | Checked |
| SMS Sender ID | `EKTRFI` |
| Email Display Name | `ELECTREEFI` |
| Mail From | `consult@electreefi.com` |
| Mail Base URL | `https://ev.electreefi.com/` |
| Release Interval For Successful Non Paid Booking (In Mins) | `15` |
| Avg. Charge Percentage (%) | `90` |
| Show energy consumed property on charging status screen | Checked |
| Show Price on Info Window | Checked |
| Enable Vendor Price | Checked |
| Vendor price textbox labelled `B` in the current UI | `Charging fee` |
| Enable Organization Wallet | Checked |
| Enable GST | Unchecked |

12. Before saving, verify that each requested checkbox/toggle and text field has the intended value.
13. Click **Submit**.
14. Verify that the success popup displays **Record update successfully** (or the exact success wording shown by the application).
15. Dismiss the popup.

**Part C — Verify the CPO in the grid**

16. Navigate back to **Operation Management** → **Manage CPOs**.
17. Locate the filter control for the CPO Name column.
18. Search using the exact unique CPO name generated for this test.
19. Wait for the grid to refresh.
20. Verify that the matching CPO row is displayed and that its CPO name matches the generated value.

**Expected results:**
- The CPO is created successfully.
- The requested CPO settings are saved successfully.
- The newly created CPO is displayed in the Manage CPOs grid when searched by its unique name.

**Important implementation guidance:**
- Verify the actual field labels and controls in the application before implementing locators.
- If a field is conditionally displayed, first identify the UI condition that reveals it.
- Verify checkbox state with the appropriate checked/selected assertion; do not rely only on clicking it.
- If creation succeeds but settings update fails, report the failing stage clearly.
- Do not silently retry the create operation and produce duplicate CPO records.
- Clean up the created CPO only if the application supports safe deletion and no other test depends on it. Otherwise, retain the unique test record and document that cleanup is not supported.

**Suggested coverage:** `@master @regression @web @end-to-end`

---

### WEB-005 — Create a Station using an existing test CPO

**Objective:** Verify that a station can be created for a CPO and that the station appears in the Station Configurator grid.

**Preconditions:**
- The user can log in.
- The account has permission to create stations.
- A valid CPO exists and is selectable in the CPO dropdown.
- If this test uses the CPO created by WEB-004, provision that CPO through a reusable setup/fixture or another independent prerequisite. Do not rely on WEB-004 having executed first.

**Test-data rules:**
- Use a unique station name for every run, for example `VIDA_Test_Station_<unique-suffix>`.
- Generate valid synthetic contact/address data.
- Use a valid postal code for the selected city/state.
- Use coordinates that are valid and geographically appropriate for the selected location. Do not generate arbitrary out-of-range coordinates.
- Keep the selected CPO name available to the test so the correct CPO can be verified.

**Steps:**
1. Log in.
2. From the side menu, open **Station Management**.
3. Open **Station Configurator**.
4. Verify that the Station Configurator page and station grid are displayed.
5. Click **Create New**.
6. Complete the station form with the following values:

| Field | Required value |
|---|---|
| CPO | The valid test CPO created/provisioned for this test |
| Register As | Public |
| Electricity Line | LT |
| Country | India |
| State | Bihar |
| City | Patna |
| Location Type | ON STREET |
| Station Name | Unique generated station name |
| Contact Number | Valid 10-digit synthetic test number |
| Address | Valid synthetic address in Patna |
| Postal Code | Valid postal code for the selected location |
| Latitude | Valid coordinate appropriate for Patna |
| Longitude | Valid coordinate appropriate for Patna |
| Is 24*7 | Enabled |

7. Verify that the selected CPO and all entered values are correct before submission.
8. Click **Submit**.
9. Verify that the success popup displays **Record saved successfully**.
10. Dismiss the popup.
11. Navigate to **Station Management** → **Station Configurator**.
12. Open the filter control for the Station Name column.
13. Search for the exact unique station name generated for this test.
14. Wait for the grid to refresh.
15. Verify that the matching station row is displayed and its name matches the generated value.
16. If the grid exposes the CPO association, verify that the station is associated with the intended CPO.

**Expected results:**
- The station is created successfully.
- The success confirmation is displayed.
- The newly created station appears in the Station Configurator grid when searched by its unique name.
- Where the grid exposes the association, the station is linked to the intended CPO.

**Important implementation guidance:**
- Verify actual dropdown dependencies and wait for dependent options to load before selecting State and City.
- Use the application's accepted coordinate format and precision.
- Do not assume that a random latitude/longitude is valid for Patna.
- Do not silently create another station if submission outcome is uncertain; first check whether the unique station already exists.
- Clean up only when safe and supported.

**Suggested coverage:** `@master @regression @web @end-to-end`

---

## 4. Test independence and shared setup

WEB-004 creates a CPO and WEB-005 requires a CPO. However, each test must remain independently runnable.

Choose the least complex approach consistent with the existing framework:

- Prefer a reusable setup fixture or helper that creates/provisions a uniquely named CPO when a station test needs one.
- Reuse the CPO created in the same test when implementing a combined CPO-to-Station end-to-end journey.
- Do not make WEB-005 depend on WEB-004's execution order, a hardcoded CPO name, or a record left behind by a previous run.
- Avoid unnecessary API setup if the requested coverage is specifically UI-only and the framework does not already provide an approved setup mechanism.
- Clearly distinguish standalone UI tests from a combined end-to-end workflow.

---

## 5. Locator discovery and application analysis

Before implementing Page Objects:

1. Open the application using the available browser/MCP tooling.
2. Inspect the login page and the complete navigation path for each scenario.
3. Inspect the actual DOM and accessible roles, labels, names, placeholders, and stable attributes.
4. Identify grid structures, column filters, tabs, dropdowns, modals, status indicators, and download controls.
5. Verify whether navigation opens a new page, tab, popup, or updates the current page.
6. Verify the actual success and error messages.
7. Record any UI ambiguity or unavailable functionality rather than inventing a locator or behavior.

Prefer, in order where applicable:
- `getByRole()`
- `getByLabel()`
- `getByPlaceholder()`
- `getByText()` when the text is unique and meaningful
- Stable, verified test IDs or attributes
- CSS selectors only when necessary and verified against the live DOM

Do not use positional selectors such as `nth()` unless the page structure makes the target unambiguous and the choice is documented.

---

## 6. Suggested logical Page Objects

These are logical responsibilities, **not instructions to create one class per item blindly**. Inspect the current project and reuse or extend existing classes. Follow the naming and folder conventions in `playwright-mcp-context.md`.

Potential responsibilities:

- Login page: login form and authentication actions.
- Dashboard page: dashboard-ready and integrated-map verification.
- Session Management / Registered VINs page: navigation, date filter, tabs, grid validation, export initiation.
- Export Reports page: report identification, status polling, and download action.
- Manage CPOs page: CPO grid, filters, creation form, and settings.
- Station Configurator page: station grid, filters, and creation form.

Keep Page Objects focused on page interactions. Keep test data generation, assertions, test steps, and scenario orchestration in the appropriate framework layers.

---

## 7. Required output from the AI agent

After inspecting the project and application, provide a short implementation plan before making changes. Then implement the scenarios using the existing framework conventions.

At completion, report:

1. Scenarios implemented and their test titles/tags.
2. Files created or modified, with a brief reason for each.
3. Existing Page Objects, fixtures, and utilities reused.
4. Any assumptions or application details that could not be verified.
5. Commands executed for type-checking and test execution.
6. Actual test results, including passed, failed, skipped, or blocked tests.
7. Any test-data prerequisites and cleanup limitations.

**Do not claim that a test passed unless it was actually executed and passed. Do not claim full coverage if any scenario remains unimplemented or unverified.**

---

## 8. Scope boundaries

This prompt covers **Web UI scenarios only**.

- Do not generate API or database tests from this file.
- Do not invent API endpoints or database details.
- Do not change the application's behavior.
- Do not redesign the existing framework.
- Do not add dependencies unless the required functionality cannot be implemented with the project's existing dependencies and the change is justified.
- Keep implementation readable, maintainable, reusable, and suitable for future regression execution.
