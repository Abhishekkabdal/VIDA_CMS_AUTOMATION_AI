import type { Locator, Page, Response } from "@playwright/test";

export interface CreateStationDetails {
  registerAs: string;
  electricityLine: string;
  country: string;
  state: string;
  city: string;
  locationType: string;
  stationName: string;
  contactNumber: string;
  address: string;
  postalCode: string;
  latitude: string;
  longitude: string;
  isTwentyFourSeven: boolean;
}

export interface SelectedTestCpo {
  value: string;
  name: string;
}

export class StationConfiguratorPage {
  private readonly page: Page;
  readonly sidebar: Locator;
  readonly stationManagementButton: Locator;
  readonly grid: Locator;
  readonly stationNameHeader: Locator;

  readonly cpoSelect: Locator;
  readonly registerAsSelect: Locator;
  readonly electricityLineSelect: Locator;
  readonly stationNameInput: Locator;
  readonly contactNumberInput: Locator;
  readonly countrySelect: Locator;
  readonly stateSelect: Locator;
  readonly citySelect: Locator;
  readonly locationTypeSelect: Locator;
  readonly addressInput: Locator;
  readonly postalCodeInput: Locator;
  readonly latitudeInput: Locator;
  readonly longitudeInput: Locator;
  readonly isTwentyFourSevenCheckbox: Locator;
  readonly isTwentyFourSevenSwitch: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sidebar = page.locator("#sidebar");
    this.stationManagementButton = this.sidebar.getByRole("button", {
      name: "Station Management",
      exact: true,
    });
    this.grid = page.locator("#ChargingStationInfo");
    this.stationNameHeader = this.grid.locator(
      'thead th[data-field="ChargingStationName"]',
    );

    this.cpoSelect = page.locator("#TenantID");
    this.registerAsSelect = page.locator("#RegisteredAs");
    this.electricityLineSelect = page.locator("#ElectricityType");
    this.stationNameInput = page.locator("#ChargingStationName");
    this.contactNumberInput = page.locator("#ChargingStationMobileNumber");
    this.countrySelect = page.locator("#ChargingStationCountryId");
    this.stateSelect = page.locator("#ChargingStationStateId");
    this.citySelect = page.locator("#ChargingStationCityId");
    this.locationTypeSelect = page.locator("#LocationTypeId");
    this.addressInput = page.locator("#ChargingStationAddress");
    this.postalCodeInput = page.locator("#PostalCode");
    this.latitudeInput = page.locator("#LatValue");
    this.longitudeInput = page.locator("#LongValue");
    this.isTwentyFourSevenCheckbox = page.locator("#IsTwentyFourSeven");
    this.isTwentyFourSevenSwitch = page.locator(
      "label.switch:has(#IsTwentyFourSeven) .slider",
    );
  }

  async openFromSidebar(): Promise<void> {
    const stationConfiguratorLink = this.sidebar.locator(
      'a[href*="StationConfigurator"]:visible',
    );
    if ((await stationConfiguratorLink.count()) === 0) {
      await this.stationManagementButton.click();
    }
    await this.sidebar
      .locator('a[href*="StationConfigurator"]:visible')
      .first()
      .click();
    await this.page.waitForURL(
      (url) => url.pathname.endsWith("/ChargingStationManagement/ChargingStation"),
      { timeout: 120_000 },
    );
  }

  createNewLink(): Locator {
    return this.page.getByRole("link", { name: /Create New/ });
  }

  private waitForDropdownResponse(
    endpoint: string,
    bodyPattern: RegExp,
  ): Promise<Response> {
    return this.page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname.endsWith(endpoint) &&
        bodyPattern.test(response.request().postData() ?? ""),
      { timeout: 120_000 },
    );
  }

  async openCreateForm(): Promise<void> {
    const initialStateList = this.waitForDropdownResponse(
      "/GetStateList",
      /(?:^|&)CountryId=(?:&|$)/,
    );
    const initialCityList = this.waitForDropdownResponse(
      "/GetCityList",
      /(?:^|&)StateId=(?:&|$)/,
    );
    await this.createNewLink().first().click();
    await this.page.waitForURL(/\/LoadChargingStationForm/, {
      timeout: 120_000,
    });
    await this.cpoSelect.waitFor({ state: "visible", timeout: 60_000 });
    await Promise.all([initialStateList, initialCityList]);
    await this.stateSelect
      .locator("option")
      .nth(1)
      .waitFor({ state: "attached", timeout: 120_000 });
  }

  async selectExistingTestCpo(): Promise<SelectedTestCpo> {
    const options = await this.cpoSelect.locator("option").evaluateAll((elements) =>
      elements.map((element) => ({
        value: (element as HTMLOptionElement).value,
        name: (element.textContent ?? "").trim(),
      })),
    );
    const target = options.find((option) =>
      /^VIDA_Test_CPO_/.test(option.name),
    );
    if (!target) {
      throw new Error(
        "No existing test CPO matching VIDA_Test_CPO_* was found in the Station CPO dropdown.",
      );
    }
    await this.cpoSelect.selectOption(target.value);
    await this.registerAsSelect
      .locator("option")
      .nth(1)
      .waitFor({ state: "attached", timeout: 30_000 });
    return target;
  }

  async fillCreateForm(details: CreateStationDetails): Promise<void> {
    await this.registerAsSelect.selectOption({ label: details.registerAs });
    await this.electricityLineSelect.selectOption({
      label: details.electricityLine,
    });
    await this.stationNameInput.fill(details.stationName);
    await this.contactNumberInput.fill(details.contactNumber);
    await this.addressInput.fill(details.address);
    await this.postalCodeInput.fill(details.postalCode);
    await this.latitudeInput.fill(details.latitude);
    await this.longitudeInput.fill(details.longitude);

    const stateListResponse = this.waitForDropdownResponse(
      "/GetStateList",
      /(?:^|&)CountryId=\d+/,
    );
    await this.countrySelect.selectOption({ label: details.country });
    await stateListResponse;
    await this.stateSelect
      .locator("option")
      .filter({ hasText: details.state })
      .first()
      .waitFor({ state: "attached", timeout: 120_000 });

    const cityListResponse = this.waitForDropdownResponse(
      "/GetCityList",
      /(?:^|&)StateId=\d+/,
    );
    await this.stateSelect.selectOption({ label: details.state });
    await cityListResponse;
    await this.citySelect
      .locator("option")
      .filter({ hasText: details.city })
      .first()
      .waitFor({ state: "attached", timeout: 120_000 });
    await this.citySelect.selectOption({ label: details.city });

    await this.locationTypeSelect.selectOption({ label: details.locationType });
    const isTwentyFourSevenChecked =
      await this.isTwentyFourSevenCheckbox.isChecked();
    if (isTwentyFourSevenChecked !== details.isTwentyFourSeven) {
      await this.isTwentyFourSevenSwitch.click();
    }
  }

  selectedOptionText(select: Locator): Promise<string> {
    return select
      .locator("option:checked")
      .first()
      .evaluate((option) => (option.textContent ?? "").trim());
  }

  async submitCreateForm(): Promise<void> {
    await this.page
      .locator("#CreateChargingStationForm")
      .getByRole("button", { name: "Submit", exact: true })
      .click();
  }

  dialogMessage(): Locator {
    return this.page.locator("#alertMessageDetails .messagePara");
  }

  dialogOkButton(): Locator {
    return this.page.locator("#alertMessageDetails #okButton");
  }

  async dismissDialog(): Promise<void> {
    await this.dialogOkButton().click();
  }

  gridRows(): Locator {
    return this.grid.locator(".k-grid-content tbody tr");
  }

  async filterByStationName(stationName: string): Promise<void> {
    await this.stationNameHeader.locator(".k-grid-filter").click();
    const filterMenu = this.page.locator(".k-filter-menu:visible");
    await filterMenu.locator('input[title="Value"]').fill(stationName);
    await filterMenu
      .getByRole("button", { name: "Filter", exact: true })
      .click();
  }

  rowByStationName(stationName: string): Locator {
    return this.gridRows().filter({ hasText: stationName });
  }

  async columnIndex(headerName: string): Promise<number> {
    const headers = (
      await this.grid.locator("thead th").allTextContents()
    ).map((header) => header.replace(/\s+/g, " ").trim());
    return headers.indexOf(headerName);
  }

  async cellInRow(row: Locator, columnName: string): Promise<Locator> {
    const index = await this.columnIndex(columnName);
    if (index < 0) {
      throw new Error(`Column "${columnName}" was not found in the station grid.`);
    }
    return row.locator("td").nth(index);
  }
}
