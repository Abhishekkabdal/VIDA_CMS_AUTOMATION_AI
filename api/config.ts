import "dotenv/config";

export interface EndUserApiConfig {
  baseUrl: string;
  apiKey: string;
  organizationId: string;
  vehicleModel: string;
}

export interface AutoChargeApiConfig {
  baseUrl: string;
  organizationId: number;
  phone: string;
  clientCode: string;
}

function requiredEnvironmentValue(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function apiBaseUrl(): string {
  const value = requiredEnvironmentValue("API_BASE_URL");
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("API_BASE_URL must be an absolute HTTP(S) URL.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("API_BASE_URL must be an absolute HTTP(S) URL.");
  }
  return url.toString();
}

function organizationId(): number {
  const value = requiredEnvironmentValue("VIDA_ORGANIZATION_ID");
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed !== 1) {
    throw new Error("VIDA_ORGANIZATION_ID must be 1 for these scenarios.");
  }
  return parsed;
}

export function getEndUserApiConfig(): EndUserApiConfig {
  const configuredOrganizationId = requiredEnvironmentValue(
    "VIDA_ORGANIZATION_ID",
  );
  const configuredVehicleModel = requiredEnvironmentValue(
    "VIDA_VEHICLE_MODEL",
  );
  if (configuredOrganizationId !== "1" || configuredVehicleModel !== "280") {
    throw new Error(
      "VIDA_ORGANIZATION_ID must be 1 and VIDA_VEHICLE_MODEL must be 280.",
    );
  }

  return {
    baseUrl: apiBaseUrl(),
    apiKey: requiredEnvironmentValue("VIDA_API_KEY"),
    organizationId: configuredOrganizationId,
    vehicleModel: configuredVehicleModel,
  };
}

export function getAutoChargeApiConfig(): AutoChargeApiConfig {
  const phone = requiredEnvironmentValue("VIDA_END_USER_PHONE");
  if (!/^[6-9]\d{9}$/.test(phone)) {
    throw new Error(
      "VIDA_END_USER_PHONE must be a 10-digit Indian mobile number.",
    );
  }

  return {
    baseUrl: apiBaseUrl(),
    organizationId: organizationId(),
    phone,
    clientCode: requiredEnvironmentValue("VIDA_CLIENT_CODE"),
  };
}
