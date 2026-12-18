import type { Locator, Page } from "@playwright/test";

export class EndUsersPage {
  readonly operationManagement: Locator;
  readonly manageUsers: Locator;
  readonly endUsersTab: Locator;
  readonly grid: Locator;
  readonly rows: Locator;
  readonly vinHeader: Locator;
  readonly vinFilter: Locator;
  readonly vinFilterMenu: Locator;

  constructor(private readonly page: Page) {
    const sidebar = page.locator("#sidebar");
    this.operationManagement = sidebar.getByRole("button", {
      name: "Operation Management",
      exact: true,
    });
    this.manageUsers = sidebar.locator("a.ManageUsers");
    this.endUsersTab = page.getByRole("tab", {
      name: "End Users",
      exact: true,
    });
    this.grid = page.locator("#ManageEndUserDetails");
    this.rows = this.grid.locator(".k-grid-content tr");
    this.vinHeader = this.grid.getByRole("columnheader", {
      name: /VIN/,
    });
    this.vinFilter = this.vinHeader.locator("a.k-grid-filter");
    this.vinFilterMenu = page.locator(".k-filter-menu:visible");
  }

  async openOperationManagement(): Promise<void> {
    await this.operationManagement.click();
  }

  async openManageUsers(): Promise<void> {
    await this.manageUsers.click();
  }

  async openEndUsersTab(): Promise<void> {
    await this.endUsersTab.click();
  }

  async openVinFilter(): Promise<void> {
    await this.vinFilter.click();
  }

  async applyVinFilter(vin: string): Promise<void> {
    await this.vinFilterMenu.locator("input.k-textbox").fill(vin);
    await this.vinFilterMenu.locator('button[type="submit"]').click();
  }

  matchingRows(vin: string): Locator {
    return this.rows.filter({ hasText: vin });
  }

  matchingVinText(vin: string): Locator {
    return this.matchingRows(vin).getByText(vin, { exact: true });
  }
}
