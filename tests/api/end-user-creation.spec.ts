import "dotenv/config";
import { expect, test } from "@playwright/test";
import { getEndUserApiConfig } from "../../api/config";
import { buildCreateEndUserRequest } from "../../api/builders/endUserRequestBuilder";
import { VidaApiClient } from "../../api/clients/VidaApiClient";
import { assertEndUserCreationResponse } from "../../api/schemas/apiResponseSchemas";
import type { CreateEndUserRequest } from "../../api/types/apiResponses";

test.describe("End User creation API", () => {
  test.describe.configure({ retries: 0 });

  test("Create an End User with generated vehicle details @master @api @sanity @regression", async ({
    request,
  }) => {
    const config = getEndUserApiConfig();
    const client = new VidaApiClient(request, config.baseUrl);

    const payload: CreateEndUserRequest = await test.step(
      "Generate unique End User and vehicle details",
      async () => buildCreateEndUserRequest(config),
    );

    const response = await test.step("Execute End User creation API", () =>
      client.createEndUser(payload, config.apiKey), // sending actual request
    );

    expect(response.status(), "End User creation should return HTTP 200").toBe(
      200,
    );
    expect(response.headers()["content-type"]).toContain("application/json");

    const body: unknown = await response.json();
    await test.step("Validate End User response schema and business values", async () => {
      assertEndUserCreationResponse(body);
      expect(body.EmployeeId).toBeGreaterThan(0);
      expect(body.OrganizationId).toBe(1);
      expect(body.RoleName).toBe("EndUser");
      expect(body.MobileNumber).toBe(payload.phone);
      expect(body.ErrorDetail).toBe("Success.");
    });
  });
});
