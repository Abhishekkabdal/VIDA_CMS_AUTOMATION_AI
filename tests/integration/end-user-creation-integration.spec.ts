import "dotenv/config";
import { expect, test } from "@playwright/test";
import { getEndUserApiConfig } from "../../api/config";
import { buildCreateEndUserRequest } from "../../api/builders/endUserRequestBuilder";
import { VidaApiClient } from "../../api/clients/VidaApiClient";
import { assertEndUserCreationResponse } from "../../api/schemas/apiResponseSchemas";
import type { CreateEndUserRequest } from "../../api/types/apiResponses";
import { EndUsersPage } from "../../pages/EndUsersPage";
import { LoginPage } from "../../pages/LoginPage";
import { getCmsCredentials } from "../../utils/cmsCredentials";

test.use({ screenshot: "off", video: "off", trace: "off" });

test.describe("End User API and CMS integration", () => {
  test.describe.configure({ retries: 0 });

  test("Created End User appears in CMS after exact VIN filtering @master @integration @regression @end-to-end", async (
    { page, request },
    testInfo,
  ) => {
    test.setTimeout(480_000);

    const apiConfig = getEndUserApiConfig();
    const apiClient = new VidaApiClient(request, apiConfig.baseUrl);
    const payload: CreateEndUserRequest = buildCreateEndUserRequest(apiConfig);

    await test.step("Create an end user through the API", async () => {
      const response = await apiClient.createEndUser(payload, apiConfig.apiKey);
      expect(response.status(), "End-user creation should return HTTP 200").toBe(
        200,
      );
      expect(response.headers()["content-type"]).toContain("application/json");

      const body: unknown = await response.json();
      assertEndUserCreationResponse(body);
      expect(body.EmployeeId).toBeGreaterThan(0);
      expect(body.OrganizationId).toBe(1);
      expect(body.RoleName).toBe("EndUser");
      expect(body.MobileNumber).toBe(payload.phone);
      expect(body.ErrorDetail).toBe("Success.");
    });

    const loginPage = new LoginPage(page);
    const endUsersPage = new EndUsersPage(page);

    await test.step("Log in to VIDA CMS", async () => {
      const webAppUrl = process.env.WEB_APP_URL?.trim();
      const { loginId, password } = getCmsCredentials(testInfo.parallelIndex);
      if (!webAppUrl) {
        throw new Error("WEB_APP_URL must be configured.");
      }

      await loginPage.open(webAppUrl);
      await loginPage.signIn(loginId, password);
      await expect(endUsersPage.operationManagement).toBeVisible({
        timeout: 120_000,
      });
    });

    await test.step("Navigate to the End Users grid", async () => {
      await endUsersPage.openOperationManagement();
      await expect(endUsersPage.manageUsers).toBeVisible({ timeout: 120_000 });
      await endUsersPage.openManageUsers();
      await expect(endUsersPage.endUsersTab).toBeVisible({ timeout: 120_000 });
      await endUsersPage.openEndUsersTab();
      await expect(endUsersPage.grid).toBeVisible({ timeout: 60_000 });
      await expect(endUsersPage.vinHeader).toBeVisible({ timeout: 60_000 });
      await expect(endUsersPage.rows.first()).toBeVisible({ timeout: 60_000 });
    });

    await test.step("Filter the grid by the generated VIN", async () => {
      await endUsersPage.openVinFilter();
      await expect(endUsersPage.vinFilterMenu).toBeVisible({ timeout: 15_000 });
      await endUsersPage.applyVinFilter(payload.vin);
    });

    await test.step("Verify the exact VIN appears in the grid", async () => {
      const matchingRows = endUsersPage.matchingRows(payload.vin);
      await expect(matchingRows).toHaveCount(1, { timeout: 60_000 });
      await expect(endUsersPage.matchingVinText(payload.vin)).toBeVisible({
        timeout: 30_000,
      });
    });
  });
});
