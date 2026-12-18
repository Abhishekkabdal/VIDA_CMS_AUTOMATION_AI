import type { Locator, Page } from "@playwright/test";

export class DashboardPage {
  readonly dashboardLink: Locator;
  readonly chargingStationStatusHeading: Locator;
  readonly mapRegion: Locator;
  readonly mapCameraControls: Locator;
  readonly zoomInButton: Locator;
  readonly zoomOutButton: Locator;

  constructor(page: Page) {
    const sidebar = page.locator("#sidebar");
    this.dashboardLink = sidebar
      .getByRole("link", { name: /Dashboard/ })
      .first();
    this.chargingStationStatusHeading = page.getByText(
      "Charging Station Status",
      { exact: true },
    );
    this.mapRegion = page.getByRole("region", { name: "Map", exact: true });
    this.mapCameraControls = page.getByRole("button", {
      name: "Map camera controls",
      exact: true,
    });
    this.zoomInButton = page.getByRole("button", {
      name: "Zoom in",
      exact: true,
    });
    this.zoomOutButton = page.getByRole("button", {
      name: "Zoom out",
      exact: true,
    });
  }

  async waitForMapReady(): Promise<void> {
    await this.mapRegion.waitFor({ state: "visible", timeout: 120_000 });
    await this.mapCameraControls.waitFor({
      state: "visible",
      timeout: 120_000,
    });
    await this.zoomInButton.waitFor({ state: "visible", timeout: 120_000 });
  }
}
