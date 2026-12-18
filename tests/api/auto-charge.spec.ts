import { expect, test } from "@playwright/test";
import { getAutoChargeApiConfig } from "../../api/config";
import { VidaApiClient } from "../../api/clients/VidaApiClient";
import {
  assertAutoChargeResponse,
  assertHmclMobileLoginResponse,
} from "../../api/schemas/apiResponseSchemas";
import type {
  AutoChargeRequest,
  HmclMobileLoginResponse,
} from "../../api/types/apiResponses";

async function validateAutoChargeResponse(
  response: Awaited<ReturnType<VidaApiClient["updateAutoChargePreference"]>>,
): Promise<void> {
  expect(response.status(), "AutoCharge update should return HTTP 200").toBe(
    200,
  );
  expect(response.headers()["content-type"]).toContain("application/json");
  const body: unknown = await response.json();
  assertAutoChargeResponse(body);
  expect(body.statusCode).toBe(200);
  expect(body.isError).toBe(false);
  expect(body.errorMessage).toBeNull();
  expect(body.successMessage).toBe(
    "Auto charge preference updated successfully",
  );
}

test.describe("AutoCharge API", () => {
  test.describe.configure({ retries: 0 });

  test("Enable and disable AutoCharge for an authenticated End User @master @api @regression", async ({
    request,
  }) => {
    const config = getAutoChargeApiConfig();
    const client = new VidaApiClient(request, config.baseUrl);
    let authenticatedUser: HmclMobileLoginResponse | undefined;
    let enableMayHaveSucceeded = false;
    let disableAttempted = false;
    let operationFailed = false;

    try {
      await test.step("Authenticate the configured End User", async () => {
        const response = await client.loginHmclMobile(
          config.phone,
          config.clientCode,
          config.organizationId,
        );
        expect(response.status(), "HMCL Mobile Login should return HTTP 200").toBe(
          200,
        );
        expect(response.headers()["content-type"]).toContain("application/json");
        const body: unknown = await response.json();
        assertHmclMobileLoginResponse(body);
        authenticatedUser = {
          EmployeeId: body.EmployeeId,
          Token: body.Token,
        };
      });

      if (!authenticatedUser) {
        throw new Error("HMCL Mobile Login did not provide an authenticated user.");
      }

      const { EmployeeId: employeeId, Token: token } = authenticatedUser;
      const autoChargePayload: AutoChargeRequest = {
        UserId: employeeId,
        OrganizationId: config.organizationId,
        EnableAutoCharge: true,
      };

      await test.step("Enable AutoCharge and validate response", async () => {
        const response = await client.updateAutoChargePreference(
          autoChargePayload,
          token,
        );
        enableMayHaveSucceeded = response.status() === 200;
        await validateAutoChargeResponse(response);
      });

      disableAttempted = true;
      await test.step("Disable AutoCharge and validate response", async () => {
        const response = await client.updateAutoChargePreference(
          { ...autoChargePayload, EnableAutoCharge: false },
          token,
        );
        if (response.status() === 200) {
          enableMayHaveSucceeded = false;
        }
        await validateAutoChargeResponse(response);
      });
    } catch (error) {
      operationFailed = true;
      throw error;
    } finally {
      if (enableMayHaveSucceeded && !disableAttempted && authenticatedUser) {
        try {
          const cleanupResponse = await client.updateAutoChargePreference(
            {
              UserId: authenticatedUser.EmployeeId,
              OrganizationId: config.organizationId,
              EnableAutoCharge: false,
            },
            authenticatedUser.Token,
          );
          if (cleanupResponse.status() !== 200) {
            throw new Error(
              `AutoCharge cleanup returned HTTP ${cleanupResponse.status()}.`,
            );
          }
          await validateAutoChargeResponse(cleanupResponse);
        } catch (cleanupError) {
          if (operationFailed) {
            const detail =
              cleanupError instanceof Error &&
              /^AutoCharge cleanup returned HTTP \d+\.$/.test(cleanupError.message)
                ? "Cleanup returned a non-200 response."
                : "Cleanup request or response validation failed.";
            test.info().annotations.push({
              type: "AutoCharge cleanup failure",
              description: detail,
            });
            console.error(
              `AutoCharge cleanup failed: ${detail} Original test failure preserved.`,
            );
          } else {
            throw cleanupError;
          }
        }
      }
    }
  });
});
