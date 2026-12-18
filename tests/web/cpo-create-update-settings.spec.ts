import "dotenv/config";
import { expect, test } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage";
import {
  ManageCPOsPage,
  type CpoSettingsValues,
} from "../../pages/ManageCPOsPage";
import { generatePhoneNumber } from "../../utils/apiDataGenerator";
import { getCmsCredentials } from "../../utils/cmsCredentials";

test.use({ screenshot: "off", video: "off", trace: "off" });

async function expectCpoSettings(
  cpoPage: ManageCPOsPage,
  values: CpoSettingsValues,
): Promise<void> {
  await expect(cpoPage.unlockCapability).toBeChecked();
  await expect(cpoPage.estimatedPriceByTime).toBeChecked();
  await expect(cpoPage.estimatedPriceByAmount).toBeChecked();
  await expect(cpoPage.estimatedPriceBySoC).toBeChecked();
  await expect(cpoPage.estimatedPriceByUnits).toBeChecked();
  await expect(cpoPage.smsSenderId).toHaveValue(values.smsSenderId);
  await expect(cpoPage.emailDisplayName).toHaveValue(values.emailDisplayName);
  await expect(cpoPage.mailFrom).toHaveValue(values.mailFrom);
  await expect(cpoPage.mailBaseUrl).toHaveValue(values.mailBaseUrl);
  await expect(cpoPage.releaseInterval).toHaveValue(values.releaseInterval);
  await expect(cpoPage.avgChargePercentage).toHaveValue(
    values.avgChargePercentage,
  );
  await expect(cpoPage.showEnergyConsumed).toBeChecked();
  await expect(cpoPage.showPriceOnInfoWindow).toBeChecked();
  await expect(cpoPage.enableVendorPrice).toBeChecked();
  await expect(cpoPage.vendorPriceText).toHaveValue(values.vendorPriceText);
  await expect(cpoPage.enableOrganizationWallet).toBeChecked();
  await expect(cpoPage.enableGst).not.toBeChecked();
}

test("Create an Internal CPO and update its CPO settings @master @regression @web @end-to-end", async (
  { page },
  testInfo,
) => {
  test.setTimeout(540_000);

  const webUrl = process.env.WEB_APP_URL?.trim();
  const { loginId, password } = getCmsCredentials(testInfo.parallelIndex);
  if (!webUrl) {
    throw new Error("WEB_APP_URL must be configured.");
  }

  const uniqueSuffix = Date.now();
  const cpoName = `VIDA_Test_CPO_${uniqueSuffix}`;
  const cpoCode = `VCPO${uniqueSuffix}`;
  const cpoDetails = {
    name: cpoName,
    theme: "green ev",
    contactPerson: "VIDA Test User",
    cpoCode,
    contactNumber: generatePhoneNumber(),
    email: `vida.test.${uniqueSuffix}@example.com`,
    address: "Plot 12, Sector 62, Noida, Uttar Pradesh 201301",
    sacCodeTariff: "998714",
    sacCodeVendor: "998714",
  };
  const settingsValues: CpoSettingsValues = {
    unlockCapability: true,
    estimatedPriceByTime: true,
    estimatedPriceByAmount: true,
    estimatedPriceBySoC: true,
    estimatedPriceByUnits: true,
    smsSenderId: "EKTRFI",
    emailDisplayName: "ELECTREEFI",
    mailFrom: "consult@electreefi.com",
    mailBaseUrl: "https://ev.electreefi.com/",
    releaseInterval: "15",
    avgChargePercentage: "90",
    showEnergyConsumed: true,
    showPriceOnInfoWindow: true,
    enableVendorPrice: true,
    vendorPriceText: "Charging fee",
    enableOrganizationWallet: true,
    enableGst: false,
  };

  const loginPage = new LoginPage(page);
  const manageCPOsPage = new ManageCPOsPage(page);

  await test.step("1. Log in and open Manage CPOs", async () => {
    await loginPage.open(webUrl);
    await loginPage.signIn(loginId, password);
    await expect(manageCPOsPage.operationManagementButton).toBeVisible({
      timeout: 120_000,
    });

    await manageCPOsPage.openFromSidebar();
    await expect(manageCPOsPage.grid).toBeVisible({ timeout: 60_000 });
    await expect(manageCPOsPage.cpoNameHeader()).toBeVisible();
  });

  await test.step("2. Create the Internal CPO", async () => {
    await expect(manageCPOsPage.createNewLink()).toBeVisible();
    await manageCPOsPage.openCreateForm();
    await manageCPOsPage.fillCreateForm(cpoDetails);
    await manageCPOsPage.submitCreateForm();
    await expect(manageCPOsPage.dialogMessage()).toHaveText(
      /Record saved successfully\.?/i,
      { timeout: 30_000 },
    );
    await manageCPOsPage.dialogOkButton().click();
    await page.waitForURL(
      /EditChargingStationOperator\?.*ChargingStationOperatorID=/,
      { timeout: 45_000 },
    );
    await expect(manageCPOsPage.cpoSettingsTab()).toBeVisible({
      timeout: 45_000,
    });
  });

  await test.step("3. Update CPO settings and verify values before saving", async () => {
    await manageCPOsPage.openCpoSettingsTab();
    await manageCPOsPage.applyCpoSettings(settingsValues);
    await expectCpoSettings(manageCPOsPage, settingsValues);
    await manageCPOsPage.submitCpoSettings();
    await expect(manageCPOsPage.dialogMessage()).toHaveText(
      /Record updated successfully\.?/i,
      { timeout: 30_000 },
    );

    const reloadResponse = page.waitForResponse(
      (response) =>
        response.request().resourceType() === "document" &&
        new URL(response.url()).pathname.endsWith(
          "/EditChargingStationOperator",
        ),
      { timeout: 45_000 },
    );
    await manageCPOsPage.dialogOkButton().click();
    const response = await reloadResponse;
    expect(response.status()).toBe(200);
    await page.waitForLoadState("load");
  });

  await test.step("4. Verify saved CPO settings persisted after reload", async () => {
    await manageCPOsPage.openCpoSettingsTab();
    await expectCpoSettings(manageCPOsPage, settingsValues);
  });

  await test.step("5. Verify the CPO in the Manage CPOs grid", async () => {
    await manageCPOsPage.openFromSidebar();
    await expect(manageCPOsPage.grid).toBeVisible({ timeout: 60_000 });
    await expect
      .poll(() => manageCPOsPage.gridRows().count(), {
        timeout: 60_000,
        intervals: [500, 1_000, 2_000],
      })
      .toBeGreaterThan(0);

    const filterResponse = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname.endsWith(
          "/LoadServiceProviderGridViewThroughAjax",
        ),
      { timeout: 60_000 },
    );
    await manageCPOsPage.filterByCpoName(cpoName);
    const response = await filterResponse;
    expect(response.status()).toBe(200);

    const cpoNameIndex = (await manageCPOsPage.headers()).indexOf("CPO Name");
    expect(cpoNameIndex).toBeGreaterThanOrEqual(0);

    const matchingRows = manageCPOsPage.rowByCpoName(cpoName);
    await expect(matchingRows).toHaveCount(1);
    await expect(manageCPOsPage.cell(matchingRows, cpoNameIndex)).toHaveText(
      cpoName,
    );
  });
});
