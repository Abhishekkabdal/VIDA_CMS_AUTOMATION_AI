import "dotenv/config";
import { stat } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { ExportReportsPage } from "../../pages/ExportReportsPage";
import { LoginPage } from "../../pages/LoginPage";
import { RegisteredVinsPage } from "../../pages/RegisteredVinsPage";
import { getCmsCredentials } from "../../utils/cmsCredentials";

test.use({ screenshot: "off", video: "off", trace: "off" });

interface ExportReport {
  row: Locator;
  reportName: string;
  requestedOn: number;
  status: string;
}

async function readNewestReport(
  reports: ExportReportsPage,
): Promise<ExportReport | undefined> {
  const headers = await reports.headers();
  const reportNameIndex = headers.indexOf("Report");
  const requestedOnIndex = headers.indexOf("Requested On");
  const statusIndex = headers.indexOf("Status");
  expect(reportNameIndex).toBeGreaterThanOrEqual(0);
  expect(requestedOnIndex).toBeGreaterThanOrEqual(0);
  expect(statusIndex).toBeGreaterThanOrEqual(0);

  let newest: ExportReport | undefined;
  const rows = reports.rows();
  for (let index = 0; index < (await rows.count()); index += 1) {
    const row = rows.nth(index);
    const reportName = (
      await reports.cell(row, reportNameIndex).innerText()
    ).trim();
    const requestedOnText = (
      await reports.cell(row, requestedOnIndex).innerText()
    ).trim();
    const status = (await reports.cell(row, statusIndex).innerText()).trim();
    if (!requestedOnText) {
      continue;
    }

    const requestedOn = Date.parse(requestedOnText);
    if (Number.isNaN(requestedOn)) {
      throw new Error("Export report has an invalid Requested On timestamp.");
    }
    if (!newest || requestedOn > newest.requestedOn) {
      newest = { row, reportName, requestedOn, status };
    }
  }
  return newest;
}

test.describe("Registered VIN exports", () => {
  test.describe.configure({ retries: 0 });

  test("Export the latest Registered VIN report as CSV @master @regression @web", async (
    { page, context },
    testInfo,
  ) => {
    test.setTimeout(540_000);

    const webUrl = process.env.WEB_APP_URL?.trim();
    const { loginId, password } = getCmsCredentials(testInfo.parallelIndex);
    if (!webUrl) {
      throw new Error("WEB_APP_URL must be configured.");
    }

    const loginPage = new LoginPage(page);
    const registeredVinsPage = new RegisteredVinsPage(page);
    let reportsPage: Page = page;
    let exportReportsPage: ExportReportsPage | undefined;
    let newestReport: ExportReport | undefined;
    let baselineRequestedOn = Number.NEGATIVE_INFINITY;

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
      await expect(registeredVinsPage.grid).toBeVisible({ timeout: 60_000 });
    });

    await test.step("Apply and verify the Last 30 Days filter", async () => {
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
      await expect(registeredVinsPage.dateRangeButton).toHaveText(selectedRange);
      await expect(registeredVinsPage.grid).toBeVisible();
    });

    await test.step("Open Completed and wait for session data", async () => {
      const completedResponse = page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname.endsWith(
            "/PastBookingDataThroughAjax",
          ),
        { timeout: 60_000 },
      );
      await registeredVinsPage.tab("Completed").click();
      expect((await completedResponse).status()).toBe(200);

      const rows = registeredVinsPage.gridRows();
      await expect
        .poll(() => rows.count(), {
          timeout: 30_000,
          intervals: [500, 1_000, 2_000],
          message:
            "Missing data prerequisite: no Completed sessions in the selected date range.",
        })
        .toBeGreaterThan(0);
    });

    await test.step("Capture the current newest report timestamp", async () => {
      const downloadsLink = registeredVinsPage.myDownloadsLink();
      await expect(downloadsLink).toHaveCount(1);
      const href = await downloadsLink.getAttribute("href");
      if (!href) {
        throw new Error("My Downloads link has no destination.");
      }

      const baselinePage = await context.newPage();
      const baselineResponse = baselinePage.waitForResponse(
        (response) =>
          new URL(response.url()).pathname.endsWith(
            "/LoadExportRequestDataThroughAjax",
          ),
        { timeout: 60_000 },
      );
      await baselinePage.goto(new URL(href, page.url()).toString());
      expect((await baselineResponse).status()).toBe(200);

      const baselineReports = new ExportReportsPage(baselinePage);
      await expect(baselineReports.header("Requested On")).toBeVisible({
        timeout: 60_000,
      });
      const baseline = await readNewestReport(baselineReports);
      if (baseline) {
        baselineRequestedOn = baseline.requestedOn;
      }
      await baselinePage.close();
    });

    await test.step("Request the report and open its confirmation link", async () => {
      await expect(registeredVinsPage.exportToExcelControl()).toBeVisible();
      const exportResponse = page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname.endsWith(
            "/BookingDetailsExport",
          ),
        { timeout: 60_000 },
      );
      await registeredVinsPage.clickExportToExcel();
      expect((await exportResponse).status()).toBe(200);
      await expect(registeredVinsPage.exportConfirmationLink()).toBeVisible({
        timeout: 30_000,
      });

      const confirmationLink = registeredVinsPage.exportConfirmationLink();
      const target = await confirmationLink.evaluate((element) =>
        element.closest("a")?.getAttribute("target"),
      );
      if (target === "_blank") {
        const [popup] = await Promise.all([
          context.waitForEvent("page"),
          registeredVinsPage.clickExportConfirmationLink(),
        ]);
        reportsPage = popup;
      } else {
        await registeredVinsPage.clickExportConfirmationLink();
        await expect(page).toHaveURL(/\/LogsManagement\/ExportRequest/, {
          timeout: 45_000,
        });
      }

      await expect(reportsPage).toHaveURL(/\/LogsManagement\/ExportRequest/, {
        timeout: 45_000,
      });
      await reportsPage.waitForLoadState("domcontentloaded");
      await reportsPage.waitForLoadState("load");
      exportReportsPage = new ExportReportsPage(reportsPage);
    });

    await test.step("Enable Auto refresh on the export page", async () => {
      if (!exportReportsPage) {
        throw new Error("Export report page was not opened.");
      }

      const autoRefresh = exportReportsPage.autoRefreshToggle();
      await expect(exportReportsPage.autoRefreshLabel()).toBeVisible({
        timeout: 120_000,
      });
      await expect(autoRefresh).toHaveCount(1, { timeout: 120_000 });
      if (!(await autoRefresh.isChecked())) {
        await exportReportsPage.autoRefreshSwitch().click();
      }
      await expect(autoRefresh).toBeChecked();
    });

    await test.step("Wait for the newest report to become downloadable", async () => {
      if (!exportReportsPage) {
        throw new Error("Export report page was not opened.");
      }
      const reportGrid = exportReportsPage;
      await expect(reportGrid.header("Status")).toBeVisible({
        timeout: 60_000,
      });
      await expect(reportGrid.header("Requested On")).toBeVisible({
        timeout: 60_000,
      });

      await expect
        .poll(
          async () => {
            newestReport = await readNewestReport(reportGrid);
            if (
              !newestReport ||
              newestReport.requestedOn <= baselineRequestedOn
            ) {
              return "";
            }
            return newestReport.status;
          },
          {
            timeout: 120_000,
            intervals: [1_000, 2_000, 5_000],
            message:
              "The new report did not appear or reach a terminal export status.",
          },
        )
        .toMatch(/^(Ready For Download|Failed to Export)$/);

      newestReport = await readNewestReport(reportGrid);
      if (!newestReport) {
        throw new Error("No export report appeared in My Downloads.");
      }
      expect(newestReport.requestedOn).toBeGreaterThan(baselineRequestedOn);
      expect(newestReport.status).toBe("Ready For Download");
      expect(newestReport.reportName).toMatch(/Completed Bookings/i);
      await expect(reportGrid.downloadLink(newestReport.row)).toBeVisible();
    });

    await test.step("Download and verify the CSV file", async () => {
      if (!exportReportsPage || !newestReport) {
        throw new Error("No downloadable export report was identified.");
      }

      const downloadPromise = reportsPage.waitForEvent("download");
      await exportReportsPage.downloadLink(newestReport.row).click();
      const download = await downloadPromise;
      expect(await download.failure()).toBeNull();

      const suggestedFilename = download.suggestedFilename();
      expect(suggestedFilename).toMatch(/\.csv$/i);
      const outputPath = testInfo.outputPath(path.basename(suggestedFilename));
      await download.saveAs(outputPath);
      const downloadedFile = await stat(outputPath);
      expect(downloadedFile.size).toBeGreaterThan(0);
    });
  });
});
