# VIDA EV CMS – API Automation Context

## 1. Project Overview

This document provides application-specific API automation requirements for the VIDA EV Charging Management System (CMS).

### Technology Stack

- Playwright
- TypeScript
- Playwright APIRequestContext
- Environment-based configuration
- Dynamic test data generation
- API response schema validation

### API Base URL

```text
https://charging-dev-api.vidaworld.com
```

### Instructions for the AI Agent

- Read `playwright-mcp-context.md` before implementing any test scripts.
- Follow the existing project architecture, coding standards, fixtures, utilities and reporting configuration.
- Inspect existing API clients, routes, schemas and data generators before creating new ones.
- Use Playwright's APIRequestContext for API automation.
- Do not launch a browser for API-only test scenarios.
- Do not introduce database automation.
- Never hardcode API keys, credentials or authentication tokens.
- Generate dynamic test data wherever required.
- Validate HTTP status codes, response schemas and business logic.
- Do not invent undocumented API endpoints or response properties.
- Execute the generated tests and resolve implementation-related failures.
- Do not modify or weaken valid assertions merely to make tests pass.

---

## 2. Environment Configuration

Use the existing `.env` file for environment-specific configuration.

The following environment variables are recommended. Reuse equivalent existing variables wherever available.

```dotenv
# VIDA API CONFIGURATION
API_BASE_URL=https://charging-dev-api.vidaworld.com

# API AUTHENTICATION
VIDA_API_KEY=

# ORGANIZATION CONFIGURATION
VIDA_ORGANIZATION_ID=1

# VEHICLE CONFIGURATION
VIDA_VEHICLE_MODEL=280

# END USER CONFIGURATION
VIDA_END_USER_PHONE=9289887630
VIDA_CLIENT_CODE=HMCL01
```

### Environment Rules

- Load environment variables using the existing project configuration.
- Validate required environment variables before test execution.
- Never commit confidential environment values to GitHub.
- Never print API keys, access tokens or refresh tokens in console logs or test reports.
- Authentication tokens must be generated dynamically during test execution.

---

## 3. End User Creation API

### 3.1 Test Objective

Verify that a new end user can be successfully created through the End User Creation API using dynamically generated user and vehicle information.

### 3.2 API Details

**HTTP Method:** POST

**Endpoint:**

```text
/api/users/create
```

**Complete URL:**

```text
https://charging-dev-api.vidaworld.com/api/users/create
```

### 3.3 Request Headers

```json
{
  "Content-Type": "application/json",
  "x-api-key": "<VIDA_API_KEY_FROM_ENV>"
}
```

### 3.4 Sample Request Body

```json
{
  "phone": "8500265405",
  "vin": "MBLCEW09367479742",
  "vehicleModel": "280",
  "registrationNumber": "UK03WE00265",
  "organizationId": "1"
}
```

The above request body is provided for reference only. Do not reuse the sample phone, VIN or registration number during automation.

### 3.5 Dynamic Test Data Generation

Generate fresh test data every time a new end-user creation request is sent.

| Field | Data Type | Generation Rule |
|---|---|---|
| phone | string | Random 10-digit mobile number |
| vin | string | MBLCEW followed by exactly 10 random digits |
| vehicleModel | string | Always "280" |
| registrationNumber | string | Random valid vehicle registration number |
| organizationId | string | Always "1" |

#### Phone Number Generation

- Must contain exactly 10 digits.
- Must be represented as a string.
- Prefer Indian mobile number formats starting with 6, 7, 8 or 9.
- Generate a fresh number for every creation request.

Example:

```text
9876543210
```

#### VIN Generation

- VIN must start with `MBLCEW`.
- Append exactly 10 randomly generated numeric digits.
- Generate a fresh VIN for every creation request.
- Do not append alphabetic characters after the prefix.

Example:

```text
MBLCEW1234567890
```

**Important:** The supplied sample VIN contains 11 digits after the prefix, whereas the stated requirement specifies 10 digits. Follow the explicitly stated 10-digit requirement initially. If the API rejects this format, report the discrepancy and confirm the correct VIN length before changing the generator.

#### Registration Number Generation

Generate a random valid vehicle registration number.

Suggested generation format:

```text
UK + 2-digit RTO code + 2 uppercase letters + 4 digits
```

Examples:

```text
UK04RE4345
UK06AB7821
UK03XY5678
```

The exact accepted registration number format must be confirmed against the API because one supplied example contains five trailing digits.

Avoid duplicate registration numbers during positive test execution.

#### Fixed Values

The following values must remain constant:

```json
{
  "vehicleModel": "280",
  "organizationId": "1"
}
```

### 3.6 Expected HTTP Status Code

```text
200 OK
```

### 3.7 Expected Response Body

```json
{
  "EmployeeId": 12970,
  "OrganizationId": 1,
  "RoleID": 546,
  "MasterRoleID": 3,
  "RoleName": "EndUser",
  "EmployeeDisplayName": "EndUser12970",
  "MobileNumber": "8500265405",
  "Token": "<DYNAMIC_JWT_TOKEN>",
  "RefreshToken": "<DYNAMIC_REFRESH_TOKEN>",
  "ErrorCode": 12970,
  "ErrorDetail": "Success."
}
```

The response values shown above are examples. Dynamically generated IDs and tokens must not be hardcoded in assertions.

### 3.8 Response Schema Validation

| Response Property | Expected Type | Validation |
|---|---|---|
| EmployeeId | number | Present, positive integer |
| OrganizationId | number | Equals 1 |
| RoleID | number | Present, integer |
| MasterRoleID | number | Present, integer; sample value is 3 |
| RoleName | string | Equals "EndUser" |
| EmployeeDisplayName | string | Present and non-empty |
| MobileNumber | string | Matches generated request phone |
| Token | string | Present and non-empty |
| RefreshToken | string | Present and non-empty |
| ErrorCode | number | Present, integer |
| ErrorDetail | string | Equals "Success." |

### 3.9 Business Logic Validations

Verify the following:

- HTTP status code is 200.
- Response body is valid JSON.
- All required response properties are present.
- Response properties have the expected data types.
- EmployeeId is successfully generated.
- OrganizationId equals 1.
- RoleName equals "EndUser".
- MobileNumber matches the phone number sent in the request.
- Token and RefreshToken are successfully generated.
- ErrorDetail equals "Success.".

The sample response indicates the following relationships:

```text
EmployeeDisplayName = "EndUser" + EmployeeId
ErrorCode = EmployeeId
MasterRoleID = 3
```

Confirm these relationships against the actual API contract before treating them as mandatory assertions.

### 3.10 Test Execution Flow

1. Load API configuration from environment variables.
2. Generate a random 10-digit phone number.
3. Generate a random VIN.
4. Generate a random valid registration number.
5. Construct the request payload.
6. Send the POST request with the required headers.
7. Verify HTTP status code 200.
8. Parse the response body.
9. Validate the response schema.
10. Validate business logic.
11. Capture generated user details for potential subsequent operations.
12. Report successful end-user creation without exposing authentication tokens.

### 3.11 Expected Result

A new end user should be successfully created with the dynamically generated phone number, VIN and registration number.

The API should return HTTP status code 200 and a response matching the expected response schema.

### 3.12 Suggested Test Title

```text
Verify end user creation using dynamically generated user and vehicle details
```

### 3.13 Suggested Test Tags

```text
@master @api @sanity @regression
```

---

## 4. Enable and Disable AutoCharge API

### 4.1 Test Objective

Verify that AutoCharge can be successfully enabled and subsequently disabled for an authenticated end user using the EnableDisableAutoCharge API.

This is a chained API workflow.

### 4.2 Workflow

```text
HMCL Mobile Login API
        |
        v
Capture EmployeeId and Token
        |
        v
Enable AutoCharge (true)
        |
        v
Validate Response
        |
        v
Disable AutoCharge (false)
        |
        v
Validate Response
```

Execute the dependent operations within a single test using `test.step()`.

Do not make this workflow dependent on the execution of the end-user creation test.

---

## 5. Step 1 – Authenticate End User

### 5.1 API Details

**HTTP Method:** POST

**Endpoint:**

```text
/api/Authentication/HMCLLoginMobile
```

**Complete URL:**

```text
https://charging-dev-api.vidaworld.com/api/Authentication/HMCLLoginMobile
```

### 5.2 Request Headers

```json
{
  "Content-Type": "application/json"
}
```

### 5.3 Request Body

```json
{
  "ActionID": 2,
  "LoginID": "{\"UserId\":\"9289887630\",\"VehicleModel\":\"\",\"RegistrationNo\":\"\",\"ClientCode\":\"HMCL01\"}",
  "Password": "",
  "OrganizationId": "1"
}
```

### 5.4 Login Payload Configuration

| Field | Data Type | Expected Value |
|---|---|---|
| ActionID | number | 2 |
| LoginID | string | JSON-stringified login details |
| Password | string | Empty string |
| OrganizationId | string | "1" |

The LoginID property contains a JSON-encoded string rather than a nested JSON object.

Use `JSON.stringify()` when constructing this property.

Example TypeScript implementation:

```typescript
const loginDetails = {
  UserId: process.env.VIDA_END_USER_PHONE,
  VehicleModel: "",
  RegistrationNo: "",
  ClientCode: process.env.VIDA_CLIENT_CODE
};

const loginPayload = {
  ActionID: 2,
  LoginID: JSON.stringify(loginDetails),
  Password: "",
  OrganizationId: "1"
};
```

### 5.5 Authentication Response Validation

After sending the login request:

- Verify successful authentication.
- Verify HTTP status code 200.
- Parse the response body.
- Verify EmployeeId is present and is a positive integer.
- Verify Token is present and is a non-empty string.
- Capture both values dynamically.

Example:

```typescript
const employeeId = loginResponseBody.EmployeeId;
const token = loginResponseBody.Token;
```

The complete login response schema has not been provided. Inspect the actual API response before implementing additional schema assertions.

### 5.6 Data Correlation

The following response properties must be reused in subsequent API requests:

| Captured Property | Usage |
|---|---|
| EmployeeId | UserId in AutoCharge request body |
| Token | Bearer token in Authorization header |

Never hardcode EmployeeId or reuse previously generated bearer tokens.

---

## 6. Step 2 – Enable AutoCharge

### 6.1 API Details

**HTTP Method:** POST

**Endpoint:**

```text
/api/UserPreferences/UserPreferences/EnableDisableAutoCharge
```

**Complete URL:**

```text
https://charging-dev-api.vidaworld.com/api/UserPreferences/UserPreferences/EnableDisableAutoCharge
```

### 6.2 Request Headers

```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <DYNAMIC_TOKEN>"
}
```

The bearer token must be captured from the HMCL Mobile Login API response.

### 6.3 Sample Request Body

```json
{
  "UserId": 12951,
  "OrganizationId": 1,
  "EnableAutoCharge": true
}
```

### 6.4 Dynamic Request Payload

```typescript
const enableAutoChargePayload = {
  UserId: employeeId,
  OrganizationId: 1,
  EnableAutoCharge: true
};
```

### 6.5 Request Body Rules

| Field | Data Type | Expected Value |
|---|---|---|
| UserId | number | EmployeeId captured from login response |
| OrganizationId | number | 1 |
| EnableAutoCharge | boolean | true |

### 6.6 Expected HTTP Status Code

```text
200 OK
```

### 6.7 Expected Response Body

```json
{
  "statusCode": 200,
  "isError": false,
  "errorMessage": null,
  "successMessage": "Auto charge preference updated successfully",
  "data": 6169
}
```

### 6.8 Response Validations

- HTTP status code equals 200.
- statusCode equals 200.
- isError equals false.
- errorMessage equals null.
- successMessage equals "Auto charge preference updated successfully".
- data is present and is numeric.

Do not hardcode the sample data value of 6169.

### 6.9 Expected Result

The API should successfully process the request to enable AutoCharge for the authenticated end user and return the expected success response.

---

## 7. Step 3 – Disable AutoCharge

After successfully enabling AutoCharge, send another request to the same endpoint with `EnableAutoCharge` set to `false`.

### 7.1 Request Headers

```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <DYNAMIC_TOKEN>"
}
```

Reuse the valid authentication token generated during the login step.

### 7.2 Request Body

```typescript
const disableAutoChargePayload = {
  UserId: employeeId,
  OrganizationId: 1,
  EnableAutoCharge: false
};
```

### 7.3 Expected HTTP Status Code

```text
200 OK
```

### 7.4 Expected Response Body

```json
{
  "statusCode": 200,
  "isError": false,
  "errorMessage": null,
  "successMessage": "Auto charge preference updated successfully",
  "data": 6169
}
```

### 7.5 Response Schema Validation

Use the same response schema for both enabling and disabling AutoCharge.

| Property | Expected Type | Expected Value |
|---|---|---|
| statusCode | number | 200 |
| isError | boolean | false |
| errorMessage | null | null |
| successMessage | string | Auto charge preference updated successfully |
| data | number | Dynamically returned value |

### 7.6 Expected Result

The API should successfully process the request to disable AutoCharge for the same authenticated end user and return the expected success response.

---

## 8. Complete AutoCharge Test Execution Flow

1. Load required environment variables.
2. Construct the HMCL Mobile Login request payload.
3. Execute the login API.
4. Verify successful authentication.
5. Capture EmployeeId.
6. Capture Token.
7. Construct the Enable AutoCharge request payload.
8. Send the request with EnableAutoCharge set to true.
9. Validate HTTP status code and response schema.
10. Construct the Disable AutoCharge request payload.
11. Send the request with EnableAutoCharge set to false.
12. Validate HTTP status code and response schema.
13. Report successful completion of both operations.

### Suggested Test Title

```text
Verify enabling and disabling AutoCharge for an authenticated end user
```

### Suggested Test Tags

```text
@master @api @regression
```

### Test Independence and State Management

- Use a dedicated existing test end user for this scenario.
- Do not depend on another test creating the end user.
- Generate a fresh authentication token for every test execution.
- Execute enabling and disabling within the same test.
- Avoid running simultaneous AutoCharge tests against the same user.
- If enabling succeeds but a later assertion fails, attempt to disable AutoCharge during cleanup.
- Report cleanup failures without hiding the original test failure.
- Do not assume repeated requests with the same preference value will always succeed.

**Validation limitation:** The success response confirms that the API reports a successful preference update. Independent verification of the persisted AutoCharge state requires a corresponding read API or UI verification. No such endpoint has been supplied, so do not invent one.

---

## 9. API Automation Implementation Guidelines

### 9.1 API Clients

Create or reuse reusable API client methods for the following operations:

```typescript
createEndUser()
loginHMCLMobile()
enableAutoCharge()
disableAutoCharge()
```

Alternatively, use a parameterized method for AutoCharge:

```typescript
updateAutoChargePreference()
```

Keep request construction and execution reusable. Keep test-specific assertions in the test specification or established validation layer.

### 9.2 Data Generator Utilities

Create or reuse the following utility methods:

```typescript
generatePhoneNumber()
generateVIN()
generateRegistrationNumber()
```

The utility methods should:

- Generate fresh data for each creation request.
- Return correctly formatted string values.
- Minimize duplicate data generation.
- Be reusable across API and future Web + API integration tests.

### 9.3 API Response Schema Validation

Create or reuse response schemas for:

```text
EndUserCreationResponseSchema
AutoChargeResponseSchema
```

Use the existing schema validation library, such as AJV, if already configured in the framework.

Validate:

- Required properties.
- Property data types.
- Nullability.
- Fixed business values.
- Dynamically generated response values.

Do not reject additional response properties unless the documented API contract explicitly prohibits them.

### 9.4 Error Handling

- Report meaningful assertion failures.
- Capture HTTP status codes when requests fail.
- Include sanitized API response details in failure reports.
- Never expose authentication tokens or API keys.
- Do not suppress unexpected exceptions.
- Do not automatically retry user creation requests without considering duplicate resource creation.
- Report genuine application defects separately from automation implementation failures.

### 9.5 Reporting

Use the existing Playwright and Allure reporting configuration.

Use `test.step()` for meaningful API operations, such as:

```text
Generate dynamic end user details
Execute end user creation API
Validate end user creation response
Authenticate end user
Capture EmployeeId and Token
Enable AutoCharge
Validate enable response
Disable AutoCharge
Validate disable response
```

Ensure authentication headers and sensitive response properties are redacted from logs, attachments and reports.

---

## 10. Future API Test Scenarios

The following scenarios may be implemented after their expected API behavior is confirmed:

| Scenario | Priority |
|---|---|
| Create end user with duplicate phone number | High |
| Create end user with duplicate VIN | High |
| Create end user with duplicate registration number | High |
| Create end user with invalid phone number | High |
| Create end user with invalid VIN | High |
| Create end user with missing mandatory fields | High |
| Create end user with invalid vehicle model | Medium |
| Create end user with invalid organization ID | Medium |
| Create end user with invalid API key | High |
| Create end user without API key | High |
| Enable AutoCharge with invalid token | High |
| Enable AutoCharge with expired token | High |
| Enable AutoCharge without authorization | High |
| Enable AutoCharge with invalid UserId | High |
| Enable AutoCharge with mismatched authenticated user and UserId | High |
| Enable AutoCharge when already enabled | Medium |
| Disable AutoCharge when already disabled | Medium |
| Update AutoCharge with invalid organization ID | Medium |
| Update AutoCharge with missing mandatory fields | Medium |

Do not implement these additional scenarios until the expected status codes, error messages and business behavior are established.

---

## 11. Definition of Done

- [ ] Existing project architecture is followed.
- [ ] API configuration is loaded from environment variables.
- [ ] API keys and authentication tokens are not hardcoded.
- [ ] Dynamic phone number generation is implemented.
- [ ] Dynamic VIN generation is implemented.
- [ ] Dynamic registration number generation is implemented.
- [ ] End User Creation API is automated.
- [ ] End User Creation response schema is validated.
- [ ] End User Creation business validations are implemented.
- [ ] HMCL Mobile Login API is implemented.
- [ ] EmployeeId is dynamically extracted.
- [ ] Token is dynamically extracted.
- [ ] Enable AutoCharge API operation is automated.
- [ ] Disable AutoCharge API operation is automated.
- [ ] Both AutoCharge responses are validated.
- [ ] Tests are independent and repeatable.
- [ ] Shared user-state conflicts are prevented.
- [ ] Sensitive information is excluded from logs and reports.
- [ ] Existing reporting configuration is preserved.
- [ ] Tests are executed and results are reviewed.
- [ ] No undocumented API behavior is assumed.

---

## 12. Final Instructions for the AI Agent

Use this document as the source of truth for VIDA-specific API automation requirements.

Use `playwright-mcp-context.md` as the source of truth for framework architecture and implementation standards.

Before generating automation scripts:

1. Read both context files.
2. Inspect the existing project.
3. Identify reusable fixtures, clients, schemas and utilities.
4. Prepare an implementation plan.
5. Implement the required API scenarios.
6. Execute the tests.
7. Resolve automation-related failures.
8. Report modified files, execution results, unresolved assumptions and application defects.

Do not unnecessarily restructure the existing framework or introduce unrelated functionality.