import type { Locator, Page } from "@playwright/test";

export class ExportReportsPage {
  private readonly page: Page;
  readonly grid: Locator;

  constructor(page: Page) {
    this.page = page;
    this.grid = page.locator("#ExportJobGrid");
  }

  autoRefreshToggle(): Locator {
    return this.page.locator("#toggleswitchbox");
  }

  autoRefreshSwitch(): Locator {
    return this.page.locator("label:has(#toggleswitchbox) .slider");
  }

  autoRefreshLabel(): Locator {
    return this.page.getByText("Auto Refresh", { exact: true });
  }

  header(name: string): Locator {
    return this.grid.locator("thead th").filter({ hasText: name });
  }

  rows(): Locator {
    return this.grid.locator(".k-grid-content tbody tr");
  }

  async headers(): Promise<string[]> {
    const headers = await this.grid.locator("thead th").allTextContents();
    return headers.map((header) => header.replace(/\s+/g, " ").trim());
  }

  cell(row: Locator, columnIndex: number): Locator {
    return row.locator("td").nth(columnIndex);
  }

  downloadLink(row: Locator): Locator {
    return row.locator("a[download]");
  }
}
