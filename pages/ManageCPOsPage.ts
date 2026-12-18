import type { Locator, Page } from "@playwright/test";

export interface CreateCpoDetails {
  name: string;
  theme: string;
  contactPerson: string;
  cpoCode: string;
  contactNumber: string;
  email: string;
  address: string;
  sacCodeTariff: string;
  sacCodeVendor: string;
}

export interface CpoSettingsValues {
  unlockCapability: boolean;
  estimatedPriceByTime: boolean;
  estimatedPriceByAmount: boolean;
  estimatedPriceBySoC: boolean;
  estimatedPriceByUnits: boolean;
  smsSenderId: string;
  emailDisplayName: string;
  mailFrom: string;
  mailBaseUrl: string;
  releaseInterval: string;
  avgChargePercentage: string;
  showEnergyConsumed: boolean;
  showPriceOnInfoWindow: boolean;
  enableVendorPrice: boolean;
  vendorPriceText: string;
  enableOrganizationWallet: boolean;
  enableGst: boolean;
}

export class ManageCPOsPage {
  private readonly page: Page;
  readonly operationManagementButton: Locator;
  readonly grid: Locator;

  readonly operatorTypeSelect: Locator;
  readonly networkTypeSelect: Locator;
  readonly cpoNameInput: Locator;
  readonly countrySelect: Locator;
  readonly themeInput: Locator;
  readonly contactPersonInput: Locator;
  readonly cpoCodeInput: Locator;
  readonly contactNumberInput: Locator;
  readonly emailInput: Locator;
  readonly addressInput: Locator;
  readonly sacCodeTariffInput: Locator;
  readonly sacCodeVendorInput: Locator;

  readonly unlockCapability: Locator;
  readonly estimatedPriceByTime: Locator;
  readonly estimatedPriceByAmount: Locator;
  readonly estimatedPriceBySoC: Locator;
  readonly estimatedPriceByUnits: Locator;
  readonly smsSenderId: Locator;
  readonly emailDisplayName: Locator;
  readonly mailFrom: Locator;
  readonly mailBaseUrl: Locator;
  readonly releaseInterval: Locator;
  readonly avgChargePercentage: Locator;
  readonly showEnergyConsumed: Locator;
  readonly showPriceOnInfoWindow: Locator;
  readonly enableVendorPrice: Locator;
  readonly vendorPriceText: Locator;
  readonly enableOrganizationWallet: Locator;
  readonly enableGst: Locator;

  constructor(page: Page) {
    this.page = page;
    this.operationManagementButton = page
      .locator("#sidebar")
      .getByRole("button", { name: "Operation Management", exact: true });
    this.grid = page.locator("#ManageServiceProvider");

    this.operatorTypeSelect = page.locator("#OperatorType");
    this.networkTypeSelect = page.locator("#NetworkTypeId");
    this.cpoNameInput = page.locator("#ChargingStationOperator");
    this.countrySelect = page.locator("#CountryId");
    this.themeInput = page.locator("#Theme");
    this.contactPersonInput = page.locator("#ContactPerson");
    this.cpoCodeInput = page.locator("#CPOCode");
    this.contactNumberInput = page.locator("#ContactNumber");
    this.emailInput = page.locator("#EmailID");
    this.addressInput = page.locator("#Address");
    this.sacCodeTariffInput = page.locator("#HSNCode");
    this.sacCodeVendorInput = page.locator("#SACCode");

    this.unlockCapability = page.locator("#CPOSettings_CSK11_Value");
    this.estimatedPriceByTime = page.locator(
      "#CPOSettings_EstimatedPrice_Value_ByTime",
    );
    this.estimatedPriceByAmount = page.locator(
      "#CPOSettings_EstimatedPrice_Value_ByAmount",
    );
    this.estimatedPriceBySoC = page.locator(
      "#CPOSettings_EstimatedPrice_Value_BySoC",
    );
    this.estimatedPriceByUnits = page.locator(
      "#CPOSettings_EstimatedPrice_Value_ByUnits",
    );
    this.smsSenderId = page.locator("#CPOSettings_SmsSenderId_Value");
    this.emailDisplayName = page.locator(
      "#CPOSettings_EMAIL_DISPLAY_NAME_Value",
    );
    this.mailFrom = page.locator("#CPOSettings_MAIL_FROM_Value");
    this.mailBaseUrl = page.locator("#CPOSettings_MAIL_BASE_URL_Value");
    this.releaseInterval = page.locator(
      "#CPOSettings_ReleaseIntervalForSuccessfulNonPaidBookingForBookNowInMins_Value",
    );
    this.avgChargePercentage = page.locator(
      "#CPOSettings_AvgChargePercentage_Value",
    );
    this.showEnergyConsumed = page.locator("#CPOSettings_CSK63_Value");
    this.showPriceOnInfoWindow = page.locator(
      "#CPOSettings_ShowPriceOnInfoWindow_Value",
    );
    this.enableVendorPrice = page.locator(
      "#CPOSettings_EnableVendorPrice_Value",
    );
    this.vendorPriceText = page.locator("#CPOSettings_B_Value");
    this.enableOrganizationWallet = page.locator("#CPOSettings_CSK68_Value");
    this.enableGst = page.locator("#CPOSettings_EnableGST_Value");
  }

  async openFromSidebar(): Promise<void> {
    const sidebar = this.page.locator("#sidebar");
    const manageCposLink = sidebar.locator('a[href*="ManageCPOs"]:visible');
    if ((await manageCposLink.count()) === 0) {
      await this.operationManagementButton.click();
    }
    await sidebar.locator('a[href*="ManageCPOs"]:visible').first().click();
    await this.page.waitForURL(/\/ChargingStationServiceProvider/, {
      timeout: 120_000,
    });
  }

  createNewLink(): Locator {
    return this.page.getByRole("link", { name: /Create New/ });
  }

  async openCreateForm(): Promise<void> {
    await this.createNewLink().click();
    await this.page.waitForURL(/LoadChargingStationServiceProviderForm/, {
      timeout: 120_000,
    });
    await this.operatorTypeSelect.waitFor({ state: "visible", timeout: 60_000 });
  }

  async fillCreateForm(details: CreateCpoDetails): Promise<void> {
    await this.operatorTypeSelect.selectOption({ label: "Internal CPO" });
    await this.networkTypeSelect.selectOption({ label: "Open" });
    await this.cpoNameInput.fill(details.name);
    await this.countrySelect.selectOption({ label: "India" });
    await this.themeInput.fill(details.theme);
    await this.contactPersonInput.fill(details.contactPerson);
    await this.cpoCodeInput.fill(details.cpoCode);
    await this.contactNumberInput.fill(details.contactNumber);
    await this.emailInput.fill(details.email);
    await this.addressInput.fill(details.address);
    await this.sacCodeTariffInput.fill(details.sacCodeTariff);
    await this.sacCodeVendorInput.fill(details.sacCodeVendor);
  }

  async submitCreateForm(): Promise<void> {
    await this.page
      .getByRole("button", { name: "Submit", exact: true })
      .click();
  }

  dialogMessage(): Locator {
    return this.page.locator("#alertMessageDetails .messagePara");
  }

  dialogOkButton(): Locator {
    return this.page.locator("#alertMessageDetails #okButton");
  }

  cpoSettingsTab(): Locator {
    return this.page.getByRole("link", { name: "CPO Settings", exact: true });
  }

  async openCpoSettingsTab(): Promise<void> {
    await this.cpoSettingsTab().click();
    await this.unlockCapability.waitFor({ state: "visible", timeout: 30_000 });
  }

  private async setChecked(locator: Locator, checked: boolean): Promise<void> {
    if (checked) {
      await locator.check();
    } else {
      await locator.uncheck();
    }
  }

  async applyCpoSettings(values: CpoSettingsValues): Promise<void> {
    await this.setChecked(this.unlockCapability, values.unlockCapability);
    await this.setChecked(this.estimatedPriceByTime, values.estimatedPriceByTime);
    await this.setChecked(
      this.estimatedPriceByAmount,
      values.estimatedPriceByAmount,
    );
    await this.setChecked(this.estimatedPriceBySoC, values.estimatedPriceBySoC);
    await this.setChecked(
      this.estimatedPriceByUnits,
      values.estimatedPriceByUnits,
    );
    await this.smsSenderId.fill(values.smsSenderId);
    await this.emailDisplayName.fill(values.emailDisplayName);
    await this.mailFrom.fill(values.mailFrom);
    await this.mailBaseUrl.fill(values.mailBaseUrl);
    await this.releaseInterval.fill(values.releaseInterval);
    await this.avgChargePercentage.fill(values.avgChargePercentage);
    await this.setChecked(this.showEnergyConsumed, values.showEnergyConsumed);
    await this.setChecked(
      this.showPriceOnInfoWindow,
      values.showPriceOnInfoWindow,
    );
    await this.setChecked(this.enableVendorPrice, values.enableVendorPrice);
    if (values.enableVendorPrice) {
      await this.vendorPriceText.waitFor({ state: "visible" });
      await this.vendorPriceText.fill(values.vendorPriceText);
    }
    await this.setChecked(
      this.enableOrganizationWallet,
      values.enableOrganizationWallet,
    );
    await this.setChecked(this.enableGst, values.enableGst);
  }

  async submitCpoSettings(): Promise<void> {
    await this.page
      .locator("form#CreateConfigurationSetting")
      .getByRole("button", { name: "Submit", exact: true })
      .click();
  }

  cpoNameHeader(): Locator {
    return this.grid.locator('thead th[data-field="ChargingStationOperator"]');
  }

  gridRows(): Locator {
    return this.grid.locator(".k-grid-content tbody tr");
  }

  async headers(): Promise<string[]> {
    const headers = await this.grid.locator("thead th").allTextContents();
    return headers.map((header) => header.replace(/\s+/g, " ").trim());
  }

  cell(row: Locator, columnIndex: number): Locator {
    return row.locator("td").nth(columnIndex);
  }

  rowByCpoName(cpoName: string): Locator {
    return this.gridRows().filter({ hasText: cpoName });
  }

  async filterByCpoName(cpoName: string): Promise<void> {
    await this.cpoNameHeader().locator(".k-grid-filter").click();
    const filterMenu = this.page.locator(".k-filter-menu:visible");
    await filterMenu.locator('input[title="Value"]').fill(cpoName);
    await filterMenu
      .getByRole("button", { name: "Filter", exact: true })
      .click();
  }
}
