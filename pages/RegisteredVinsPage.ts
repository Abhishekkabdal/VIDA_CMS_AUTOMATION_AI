import type { Locator, Page } from "@playwright/test";

export class RegisteredVinsPage {
  private readonly page: Page;
  readonly sessionManagementButton: Locator;
  readonly dateRangeButton: Locator;
  readonly grid: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sessionManagementButton = page
      .locator("#sidebar")
      .getByRole("button", { name: "Session Management", exact: true });
    this.dateRangeButton = page.locator("#daterange-btn");
    this.grid = page.locator(".k-grid").first();
  }

  async openFromSidebar(): Promise<void> {
    await this.sessionManagementButton.click();
    await this.page
      .locator("#sidebar")
      .locator('a[href*="RegisteredVIN"]:visible')
      .first()
      .click({ noWaitAfter: true });
    await this.page.waitForURL(/\/AdminBookingDetails/, { timeout: 120_000 });
  }

  async openDateRangePicker(): Promise<void> {
    await this.dateRangeButton.click();
  }

  async selectLast30Days(): Promise<string> {
    const datePicker = this.page.locator(".daterangepicker:visible");
    await datePicker.getByText("Last 30 Days", { exact: true }).click();
    if ((await datePicker.count()) === 0) {
      await this.dateRangeButton.click();
    }
    return (await this.dateRangeButton.innerText()).replace(/\s+/g, " ").trim();
  }

  async applyDateRange(): Promise<void> {
    await this.page
      .locator(".daterangepicker:visible")
      .getByRole("button", { name: "Apply", exact: true })
      .click();
  }

  exportToExcelControl(): Locator {
    return this.page.getByText(/export\s+to\s+excel/i);
  }

  async clickExportToExcel(): Promise<void> {
    await this.exportToExcelControl().click();
  }

  exportConfirmationLink(): Locator {
    return this.page.getByText("Click here", { exact: true });
  }

  async clickExportConfirmationLink(): Promise<void> {
    await this.exportConfirmationLink().click();
  }

  tab(status: "Completed" | "Cancelled"): Locator {
    return this.page.locator(".nav-tabs").getByRole("link", {
      name: status,
      exact: true,
    });
  }

  gridRows(): Locator {
    return this.grid.locator(".k-grid-content tr");
  }

  header(columnName: string): Locator {
    return this.grid.locator("thead th").filter({ hasText: columnName });
  }

  async headers(): Promise<string[]> {
    const headers = await this.grid.locator("thead th").allTextContents();
    return headers.map((header) => header.replace(/\s+/g, " ").trim());
  }

  cell(row: Locator, columnIndex: number): Locator {
    return row.locator("td").nth(columnIndex);
  }

  myDownloadsLink(): Locator {
    return this.page.locator('a[title="My Downloads"]');
  }
}
