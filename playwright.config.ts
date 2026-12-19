import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";
import { getCmsCredentialCount } from "./utils/cmsCredentials";

const isCI = Boolean(process.env.CI);

export default defineConfig({
  timeout: 30_000,
  testDir: "./tests",
  fullyParallel: true,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : getCmsCredentialCount(),
  grep: /@master/,

  reporter: [
    ["list"],
    // Keep Playwright's output separate from JUnit and the Allure HTML report.
    ["html", { open: "never", outputFolder: "reports/playwright-report" }],
    ["junit", { outputFile: "reports/results.xml" }],
    ["./utils/CustomReporter.ts"],
    ["allure-playwright", { resultsDir: "allure-results" }],
    // GitHub Actions generates the standalone Allure report after the test run.
    ...(!isCI ? [["./utils/AllureAutoOpenReporter.ts"] as [string]] : []),
  ],

  use: {
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    headless: isCI,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    permissions: ["geolocation"],
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    // { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    // { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
