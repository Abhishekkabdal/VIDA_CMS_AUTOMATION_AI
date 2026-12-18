import type { EndUserApiConfig } from "../config";
import type { CreateEndUserRequest } from "../types/apiResponses";
import {
  generatePhoneNumber,
  generateRegistrationNumber,
  generateVin,
} from "../../utils/apiDataGenerator";

export function buildCreateEndUserRequest(
  config: EndUserApiConfig,
): CreateEndUserRequest {
  return {
    phone: generatePhoneNumber(),
    vin: generateVin(),
    vehicleModel: config.vehicleModel,
    registrationNumber: generateRegistrationNumber(),
    organizationId: config.organizationId,
  };
}
