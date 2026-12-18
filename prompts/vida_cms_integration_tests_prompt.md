# VIDA CMS — Integration Test Prompts (API + Web UI)

## 1. Verify end-user creation through API and reflection in the CMS end-user grid

**Test ID:** INT-001  
**Test type:** API + Web UI integration  
**Suggested tags:** `@integration`, `@regression`, `@end-to-end`

### Objective

Verify that an end user created through the end-user creation API is available in the VIDA CMS end-user grid when filtered by the same VIN.

### API details

- Method: `POST`
- Endpoint: `https://charging-dev-api.vidaworld.com/api/users/create`
- Content-Type: `application/json`
- Authentication: `x-api-key` header; read the key from the `.env` file (`API_KEY`).

#### Reference cURL

```bash
curl --location 'https://charging-dev-api.vidaworld.com/api/users/create' \
  --header 'Content-Type: application/json' \
  --header "x-api-key: ${API_KEY}" \
  --data '{
    "phone": "8500266215",
    "vin": "MBLCEW0973879786",
    "vehicleModel": "280",
    "registrationNumber": "UK03WE00789",
    "organizationId": "1"
  }'
```

The cURL is a reference only. Use Playwright `APIRequestContext` for automation.

### Test data requirements

- Generate a fresh, unique 10-digit phone number for every execution.
- Generate a fresh, unique VIN starting with `MBLCEW`, followed by 10 digits, consistent with the supplied example.
- Generate a unique registration number following the API-supported format (example: `UK03WE00789`).
- Keep `vehicleModel` as `"280"` and `organizationId` as `"1"` unless configured otherwise.
- Store the generated request data and reuse the exact VIN in the CMS validation. Do not regenerate it during UI steps.
- Use authorized DEV test data only.

### Test execution steps

1. Generate the end-user request payload using the framework's test-data utility.
2. Send the end-user creation POST request with the generated payload.
3. Validate that the API returns a successful HTTP status and verify the creation outcome against the actual API response contract. Stop the test if creation fails.
4. Log in to VIDA CMS using configured credentials.
5. From the side menu, click **Operation Management**.
6. Click **Manage Users**.
7. Click the **End Users** tab.
8. Assert that the end-user grid is visible.
9. Locate the VIN filter and enter the exact VIN generated in step 1.
10. Apply the VIN filter using the available CMS control.
11. Wait for the filtered grid to update and assert that a row containing the exact VIN is visible.
12. Where corresponding columns are available, additionally compare the displayed phone number and registration number with the API request data.

### Expected result

The end user successfully created through the end-user creation API must be visible in the CMS end-user grid after applying the VIN filter. The VIN displayed in the matching row must exactly match the VIN sent in the API request.

### Automation implementation instructions

- Implement this as a single independent Playwright + TypeScript integration test under `tests/integration/`.
- Suggested filename: `end-user-creation-integration.spec.ts`.
- Reuse existing API clients, page objects, fixtures, login methods and test-data utilities wherever available.
- Follow the existing project structure and naming conventions; do not duplicate reusable functionality.
- Read API URL, API key, CMS URL and login credentials from environment configuration. Never hardcode secrets or print them in logs or reports.
- Use stable locators and Playwright web-first assertions. Inspect the actual CMS DOM before selecting locators; do not invent selectors.
- Account for possible API-to-UI synchronization delays with bounded polling or retryable assertions and an appropriate timeout. Avoid fixed sleeps.
- Use `test.step()` to separate API creation, CMS navigation, filtering and validation in the report.
- Capture useful failure diagnostics without exposing secrets or personal data.
- Do not delete created records unless an authorized cleanup mechanism is available.

### Acceptance criteria

- API creation succeeds using fresh test data.
- CMS login and navigation succeed.
- End-user grid is visible.
- VIN filtering returns the newly created user with an exact VIN match.
- The test fails clearly if API creation fails or the matching user is not visible within the configured timeout.

### Details to confirm during implementation

The exact API success response schema, supported registration-number format, CMS locators and synchronization timeout must be confirmed from the actual application or existing project context. The additional phone and registration-number checks are recommended where those columns exist.
