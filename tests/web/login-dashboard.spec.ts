import "dotenv/config";
import { expect, test } from "@playwright/test";
import { DashboardPage } from "../../pages/DashboardPage";
import { LoginPage } from "../../pages/LoginPage";
import { getCmsCredentials } from "../../utils/cmsCredentials";

test.use({ screenshot: "off", video: "off", trace: "off" });

test("Login and verify CMS dashboard @master @sanity @regression @web", async (
  { page },
  testInfo,
) => {
  test.setTimeout(360_000);

  const webUrl = process.env.WEB_APP_URL?.trim();
  const { loginId, password } = getCmsCredentials(testInfo.parallelIndex);
  if (!webUrl) {
    throw new Error("WEB_APP_URL must be configured.");
  }

  const loginPage = new LoginPage(page);
  const dashboardPage = new DashboardPage(page);

  await test.step("Open the login page and verify the login form", async () => {
    await loginPage.open(webUrl);
    await expect(loginPage.loginIdInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.signInButton).toBeVisible();
  });

  await test.step("Sign in with the configured CMS test account", async () => {
    await loginPage.signIn(loginId, password);
    await expect(loginPage.signInButton).toBeHidden({ timeout: 45_000 });
  });

  await test.step("Verify the CMS dashboard and its integrated map", async () => {
    await expect(page).toHaveURL(
      /\/GoogleMapPresenter\/ChargingStationGoogleMap\/LoadChargingStationsGoogleMapView/,
      { timeout: 120_000 },
    );
    await expect(dashboardPage.dashboardLink).toBeVisible({
      timeout: 120_000,
    });
    await expect(dashboardPage.chargingStationStatusHeading).toBeVisible({
      timeout: 120_000,
    });
    await dashboardPage.waitForMapReady();
    await expect(dashboardPage.mapRegion).toBeVisible();
    await expect(dashboardPage.mapCameraControls).toBeVisible();
    await expect(dashboardPage.zoomInButton).toBeVisible();
    await expect(dashboardPage.zoomOutButton).toBeVisible();
  });
});
