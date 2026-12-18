import Ajv, { type JSONSchemaType } from "ajv";
import type {
  AutoChargeResponse,
  EndUserCreationResponse,
  HmclMobileLoginResponse,
} from "../types/apiResponses";

const ajv = new Ajv();

const endUserCreationResponseSchema: JSONSchemaType<EndUserCreationResponse> = {
  type: "object",
  properties: {
    EmployeeId: { type: "integer", minimum: 1 },
    OrganizationId: { type: "integer" },
    RoleID: { type: "integer" },
    MasterRoleID: { type: "integer" },
    RoleName: { type: "string", minLength: 1 },
    EmployeeDisplayName: { type: "string", minLength: 1 },
    MobileNumber: { type: "string", minLength: 1 },
    Token: { type: "string", minLength: 1 },
    RefreshToken: { type: "string", minLength: 1 },
    ErrorCode: { type: "integer" },
    ErrorDetail: { type: "string" },
  },
  required: [
    "EmployeeId",
    "OrganizationId",
    "RoleID",
    "MasterRoleID",
    "RoleName",
    "EmployeeDisplayName",
    "MobileNumber",
    "Token",
    "RefreshToken",
    "ErrorCode",
    "ErrorDetail",
  ],
  additionalProperties: true,
};

const autoChargeResponseSchema = {
  type: "object",
  properties: {
    statusCode: { type: "integer" },
    isError: { type: "boolean" },
    errorMessage: { const: null },
    successMessage: { type: "string" },
    data: { type: "number" },
  },
  required: [
    "statusCode",
    "isError",
    "errorMessage",
    "successMessage",
    "data",
  ],
  additionalProperties: true,
};

const hmclMobileLoginResponseSchema = {
  type: "object",
  properties: {
    EmployeeId: { type: "integer", minimum: 1 },
    Token: { type: "string", minLength: 1 },
  },
  required: ["EmployeeId", "Token"],
  additionalProperties: true,
};

const validateEndUserCreationResponse = ajv.compile<EndUserCreationResponse>(
  endUserCreationResponseSchema,
);
const validateAutoChargeResponse =
  ajv.compile<AutoChargeResponse>(autoChargeResponseSchema);
const validateHmclMobileLoginResponse =
  ajv.compile<HmclMobileLoginResponse>(hmclMobileLoginResponseSchema);

export function assertEndUserCreationResponse(
  body: unknown,
): asserts body is EndUserCreationResponse {
  if (!validateEndUserCreationResponse(body)) {
    throw new Error(
      `End User response schema validation failed: ${ajv.errorsText(validateEndUserCreationResponse.errors)}`,
    );
  }
}

export function assertAutoChargeResponse(
  body: unknown,
): asserts body is AutoChargeResponse {
  if (!validateAutoChargeResponse(body)) {
    throw new Error(
      `AutoCharge response schema validation failed: ${ajv.errorsText(validateAutoChargeResponse.errors)}`,
    );
  }
}

export function assertHmclMobileLoginResponse(
  body: unknown,
): asserts body is HmclMobileLoginResponse {
  if (!validateHmclMobileLoginResponse(body)) {
    throw new Error(
      `HMCL Mobile Login response schema validation failed: ${ajv.errorsText(validateHmclMobileLoginResponse.errors)}`,
    );
  }
}
