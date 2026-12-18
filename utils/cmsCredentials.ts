import "dotenv/config";

export interface CmsCredentials {
  loginId: string;
  password: string;
}

const LOGIN_ID_PREFIX = "VIDA_CMS_LOGINID_";
const PASSWORD_PREFIX = "VIDA_CMS_LOGIN_PASSWORD_";

function requiredEnvironmentValue(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function credentialIndexes(): number[] {
  const indexes = new Set<number>();
  for (const key of Object.keys(process.env)) {
    const prefix = key.startsWith(LOGIN_ID_PREFIX)
      ? LOGIN_ID_PREFIX
      : key.startsWith(PASSWORD_PREFIX)
        ? PASSWORD_PREFIX
        : undefined;
    if (!prefix) {
      continue;
    }
    const suffix = key.slice(prefix.length);
    if (/^\d+$/.test(suffix)) {
      indexes.add(Number(suffix));
    }
  }
  return [...indexes].sort((a, b) => a - b);
}

export function getCmsCredentialSets(): CmsCredentials[] {
  const indexes = credentialIndexes();
  if (indexes.length === 0) {
    throw new Error(
      "Configure CMS login credentials using VIDA_CMS_LOGINID_1 and VIDA_CMS_LOGIN_PASSWORD_1 (increment the suffix for additional parallel workers).",
    );
  }
  return indexes.map((index) => ({
    loginId: requiredEnvironmentValue(`${LOGIN_ID_PREFIX}${index}`),
    password: requiredEnvironmentValue(`${PASSWORD_PREFIX}${index}`),
  }));
}

export function getCmsCredentialCount(): number {
  return getCmsCredentialSets().length;
}

export function getCmsCredentials(parallelIndex: number): CmsCredentials {
  const credentials = getCmsCredentialSets();
  return credentials[parallelIndex % credentials.length];
}
