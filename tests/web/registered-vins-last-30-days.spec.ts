import "dotenv/config";
import { expect, test } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage";
import { RegisteredVinsPage } from "../../pages/RegisteredVinsPage";
import { getCmsCredentials } from "../../utils/cmsCredentials";

test.use({ screenshot: "off", video: "off", trace: "off" });

test("Verify Registered VIN sessions for the last 30 days @master @regression @web", async (
  { page },
  testInfo,
) => {
  test.setTimeout(300_000);

  const webUrl = process.env.WEB_APP_URL?.trim();
  const { loginId, password } = getCmsCredentials(testInfo.parallelIndex);
  if (!webUrl) {
    throw new Error("WEB_APP_URL must be configured.");
  }

  const loginPage = new LoginPage(page);
  const registeredVinsPage = new RegisteredVinsPage(page);

  await test.step("Log in and open Registered VINs", async () => {
    await loginPage.open(webUrl);
    await loginPage.signIn(loginId, password);
    await expect(registeredVinsPage.sessionManagementButton).toBeVisible({
      timeout: 120_000,
    });
    const initialGridResponse = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname.endsWith(
          "/UpcomingBookingDataThroughAjax",
        ),
      { timeout: 60_000 },
    );
    await registeredVinsPage.openFromSidebar();
    const response = await initialGridResponse;
    expect(response.status()).toBe(200);
    await expect(page).toHaveURL(/\/AdminBookingDetails/);
    await expect(registeredVinsPage.grid).toBeVisible({ timeout: 60_000 });
  });

  await test.step("Apply and verify the last-30-days date range", async () => {
    await registeredVinsPage.openDateRangePicker();
    const selectedRange = await registeredVinsPage.selectLast30Days();
    const selectedBounds = selectedRange.split(" - ");
    expect(selectedBounds).toHaveLength(2);
    const selectedStart = new Date(selectedBounds[0]);
    const selectedEnd = new Date(selectedBounds[1]);
    expect(Number.isNaN(selectedStart.getTime())).toBe(false);
    expect(Number.isNaN(selectedEnd.getTime())).toBe(false);
    expect(selectedStart.getTime()).toBeLessThanOrEqual(selectedEnd.getTime());

    const filterResponse = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname.endsWith(
          "/UpcomingBookingDataThroughAjax",
        ),
      { timeout: 60_000 },
    );
    await registeredVinsPage.applyDateRange();
    const response = await filterResponse;
    expect(response.status()).toBe(200);
    await page.waitForTimeout(4_000);
    const appliedRange = (await registeredVinsPage.dateRangeButton.innerText())
      .replace(/\s+/g, " ")
      .trim();
    const rangeBounds = appliedRange.split(" - ");
    expect(rangeBounds).toHaveLength(2);
    expect(appliedRange).toBe(selectedRange);
    await expect(registeredVinsPage.grid).toBeVisible();
    await expect(registeredVinsPage.header("Booking ID")).toBeVisible();
  });

  for (const { status, endpoint } of [
    { status: "Completed", endpoint: "/PastBookingDataThroughAjax" },
    { status: "Cancelled", endpoint: "/CancelledBookingDataThroughAjax" },
  ] as const) {
    await test.step(`Verify ${status} session grid`, async () => {
      const tab = registeredVinsPage.tab(status);
      const tabResponse = page.waitForResponse(
        (response) => new URL(response.url()).pathname.endsWith(endpoint),
        { timeout: 60_000 },
      );
      await tab.click();
      await page.waitForTimeout(4_000);
      const response = await tabResponse;
      expect(response.status()).toBe(200);

      const sessionColumns = [
        "Booking ID",
        "Booking Status",
        status === "Cancelled" ? "Vehicle Number" : "VIN",
      ];
      for (const column of sessionColumns) {
        await expect(registeredVinsPage.header(column)).toBeVisible();
      }

      const rows = registeredVinsPage.gridRows();
      const rowCount = await rows.count();
      if (rowCount === 0) {
        await expect(rows).toHaveCount(0);
        return;
      }

      const headers = await registeredVinsPage.headers();
      const bookingIdIndex = headers.indexOf("Booking ID");
      const bookingStatusIndex = headers.indexOf("Booking Status");
      expect(bookingIdIndex).toBeGreaterThanOrEqual(0);
      expect(bookingStatusIndex).toBeGreaterThanOrEqual(0);

      const firstRow = rows.first();
      await expect(firstRow).toBeVisible();
      await expect(
        registeredVinsPage.cell(firstRow, bookingIdIndex),
      ).not.toBeEmpty();
      await expect(
        registeredVinsPage.cell(firstRow, bookingStatusIndex),
      ).not.toBeEmpty();
    });
  }
});
