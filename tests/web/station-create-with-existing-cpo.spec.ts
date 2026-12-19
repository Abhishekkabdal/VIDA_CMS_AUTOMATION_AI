import "dotenv/config";
import { expect, test } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage";
import {
  StationConfiguratorPage,
  type CreateStationDetails,
  type SelectedTestCpo,
} from "../../pages/StationConfiguratorPage";
import { generatePhoneNumber } from "../../utils/apiDataGenerator";
import { getCmsCredentials } from "../../utils/cmsCredentials";

test.use({ screenshot: "off", video: "off", trace: "off" });

test("Create a Station using an existing test CPO @master @regression @web @end-to-end", async (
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
  const stationName = `VIDA_Test_Station_${uniqueSuffix}`;
  const stationDetails: CreateStationDetails = {
    registerAs: "Public",
    electricityLine: "LT",
    country: "India",
    state: "Bihar",
    city: "Patna",
    locationType: "ON_STREET",
    stationName,
    contactNumber: generatePhoneNumber(),
    address: "Plot 45, Bailey Road, Patna, Bihar 800001",
    postalCode: "800001",
    latitude: "25.59412",
    longitude: "85.13756",
    isTwentyFourSeven: true,
  };

  const loginPage = new LoginPage(page);
  const stationConfiguratorPage = new StationConfiguratorPage(page);

  await test.step("1. Log in and open Station Configurator", async () => {
    await loginPage.open(webUrl);
    await loginPage.signIn(loginId, password);
    await expect(stationConfiguratorPage.stationManagementButton).toBeVisible({
      timeout: 120_000,
    });

    await stationConfiguratorPage.openFromSidebar();
    await expect(stationConfiguratorPage.grid).toBeVisible({
      timeout: 60_000,
    });
    await expect(stationConfiguratorPage.stationNameHeader).toBeVisible({
      timeout: 60_000,
    });
  });

  let selectedCpo: SelectedTestCpo;
  await test.step("2. Open the create form with an existing test CPO and fill station details", async () => {
    await expect(stationConfiguratorPage.createNewLink().first()).toBeVisible();
    await stationConfiguratorPage.openCreateForm();
    selectedCpo = await stationConfiguratorPage.selectExistingTestCpo();
    await stationConfiguratorPage.fillCreateForm(stationDetails);
  });

  await test.step("3. Verify the selected CPO and all entered values before submission", async () => {
    await expect(stationConfiguratorPage.cpoSelect).toHaveValue(
      selectedCpo.value,
    );
    await expect
      .poll(() =>
        stationConfiguratorPage.selectedOptionText(
          stationConfiguratorPage.cpoSelect,
        ),
      )
      .toBe(selectedCpo.name);
    await expect
      .poll(() =>
        stationConfiguratorPage.selectedOptionText(
          stationConfiguratorPage.registerAsSelect,
        ),
      )
      .toBe(stationDetails.registerAs);
    await expect
      .poll(() =>
        stationConfiguratorPage.selectedOptionText(
          stationConfiguratorPage.electricityLineSelect,
        ),
      )
      .toBe(stationDetails.electricityLine);
    await expect(stationConfiguratorPage.stationNameInput).toHaveValue(
      stationDetails.stationName,
    );
    await expect(stationConfiguratorPage.contactNumberInput).toHaveValue(
      stationDetails.contactNumber,
    );
    await expect
      .poll(() =>
        stationConfiguratorPage.selectedOptionText(
          stationConfiguratorPage.countrySelect,
        ),
      )
      .toBe(stationDetails.country);
    await expect
      .poll(() =>
        stationConfiguratorPage.selectedOptionText(
          stationConfiguratorPage.stateSelect,
        ),
      )
      .toBe(stationDetails.state);
    await expect
      .poll(() =>
        stationConfiguratorPage.selectedOptionText(
          stationConfiguratorPage.citySelect,
        ),
      )
      .toBe(stationDetails.city);
    await expect
      .poll(() =>
        stationConfiguratorPage.selectedOptionText(
          stationConfiguratorPage.locationTypeSelect,
        ),
      )
      .toBe(stationDetails.locationType);
    await expect(stationConfiguratorPage.addressInput).toHaveValue(
      stationDetails.address,
    );
    await expect(stationConfiguratorPage.postalCodeInput).toHaveValue(
      stationDetails.postalCode,
    );
    await expect(stationConfiguratorPage.latitudeInput).toHaveValue(
      stationDetails.latitude,
    );
    await expect(stationConfiguratorPage.longitudeInput).toHaveValue(
      stationDetails.longitude,
    );
    await expect(
      stationConfiguratorPage.isTwentyFourSevenCheckbox,
    ).toBeChecked();
  });

  await test.step("4. Submit and verify the success popup", async () => {
    await stationConfiguratorPage.submitCreateForm();
    await expect(stationConfiguratorPage.dialogMessage()).toHaveText(
      /Record saved successfully\.?/i,
      { timeout: 30_000 },
    );
  });

  await test.step("5. Dismiss the success popup", async () => {
    await stationConfiguratorPage.dismissDialog();
    await expect(page).toHaveURL(/LoadChargingStationEditForm/, {
      timeout: 45_000,
    });
  });

  await test.step("6. Verify the new Station in the Station Configurator grid", async () => {
    await stationConfiguratorPage.openFromSidebar();
    await expect(stationConfiguratorPage.grid).toBeVisible({
      timeout: 60_000,
    });
    await expect(stationConfiguratorPage.stationNameHeader).toBeVisible({
      timeout: 60_000,
    });
    await expect
      .poll(() => stationConfiguratorPage.gridRows().count(), {
        timeout: 60_000,
        intervals: [500, 1_000, 2_000],
      })
      .toBeGreaterThan(0);

    const filterResponse = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname.endsWith(
          "/LoadManageChargeStationThroughAjaxForData",
        ),
      { timeout: 60_000 },
    );
    await stationConfiguratorPage.filterByStationName(stationName);
    const response = await filterResponse;
    expect(response.status()).toBe(200);

    const matchingRow = stationConfiguratorPage.rowByStationName(stationName);
    await expect(matchingRow).toHaveCount(1);
    await expect(matchingRow).toBeVisible();
    await expect(
      await stationConfiguratorPage.cellInRow(matchingRow, "Station Name"),
    ).toHaveText(stationName);
    await expect(
      await stationConfiguratorPage.cellInRow(matchingRow, "CPO"),
    ).toHaveText(selectedCpo.name);
  });
});
