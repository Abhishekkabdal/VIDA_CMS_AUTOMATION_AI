import type {
  APIRequestContext,
  APIResponse,
} from "@playwright/test";
import { VIDA_API_ROUTES } from "../endpoints/routes";
import type {
  AutoChargeRequest,
  CreateEndUserRequest,
} from "../types/apiResponses";

export class VidaApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly baseUrl: string,
  ) {}

  createEndUser(
    payload: CreateEndUserRequest,
    apiKey: string,
  ): Promise<APIResponse> {
    return this.request.post(
      new URL(VIDA_API_ROUTES.createEndUser, this.baseUrl).toString(),
      {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        data: payload,
      },
    );
  }

  loginHmclMobile(
    phone: string,
    clientCode: string,
    organizationId: number,
  ): Promise<APIResponse> {
    return this.request.post(
      new URL(VIDA_API_ROUTES.hmclLoginMobile, this.baseUrl).toString(),
      {
        headers: { "Content-Type": "application/json" },
        data: {
          ActionID: 2,
          LoginID: JSON.stringify({
            UserId: phone,
            VehicleModel: "",
            RegistrationNo: "",
            ClientCode: clientCode,
          }),
          Password: "",
          OrganizationId: String(organizationId),
        },
      },
    );
  }

  updateAutoChargePreference(
    payload: AutoChargeRequest,
    token: string,
  ): Promise<APIResponse> {
    return this.request.post(
      new URL(VIDA_API_ROUTES.enableDisableAutoCharge, this.baseUrl).toString(),
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        data: payload,
      },
    );
  }
}
