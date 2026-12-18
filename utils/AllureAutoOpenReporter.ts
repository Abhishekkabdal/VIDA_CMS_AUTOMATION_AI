import { spawn, spawnSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import path from "node:path";
import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from "@playwright/test/reporter";

export default class AllureAutoOpenReporter implements Reporter {
  private executed = 0;

  onBegin(_config: FullConfig, _suite: Suite): void {
    rmSync(path.resolve(__dirname, "..", "allure-results"), {
      recursive: true,
      force: true,
    });
  }

  onTestEnd(_test: TestCase, _result: TestResult): void {
    this.executed += 1;
  }

  onEnd(_result: FullResult): void {
    if (
      this.executed === 0 ||
      process.env.CI ||
      process.env.ALLURE_AUTO_OPEN === "false"
    ) {
      return;
    }

    const rootDir = path.resolve(__dirname, "..");
    const resultsDir = path.join(rootDir, "allure-results");
    const reportDir = path.join(rootDir, "reports", "allure-report");
    const reportIndex = path.join(reportDir, "index.html");
    const allureCommand = process.platform === "win32" ? "allure.cmd" : "allure";
    const useShell = process.platform === "win32";

    const generation = spawnSync(
      allureCommand,
      ["generate", resultsDir, "-o", reportDir, "--clean", "--single-file"],
      { cwd: rootDir, encoding: "utf8", shell: useShell },
    );
    if (generation.error || generation.status !== 0) {
      const output = `${generation.stderr ?? ""}${generation.stdout ?? ""}`.trim();
      const detail =
        generation.error?.message ??
        (output || `exit code ${generation.status}`);
      console.warn(`Allure report generation failed: ${detail}`);
      return;
    }
    if (!existsSync(reportIndex)) {
      console.warn(`Allure report was not generated at ${reportIndex}.`);
      return;
    }

    if (process.platform === "win32") {
      const quotedIndex = `"${reportIndex.replace(/"/g, '""')}"`;
      spawn(`start "" ${quotedIndex}`, {
        cwd: rootDir,
        detached: true,
        stdio: "ignore",
        shell: true,
      }).unref();
      return;
    }

    const opener = spawn(
      process.platform === "darwin" ? "open" : "xdg-open",
      [reportIndex],
      { cwd: rootDir, detached: true, stdio: "ignore" },
    );
    opener.on("error", (error) => {
      console.warn(`Unable to open Allure report: ${error.message}`);
    });
    opener.unref();
  }
}
