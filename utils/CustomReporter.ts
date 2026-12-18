import type {
  FullResult,
  Reporter,
  TestCase,
  TestResult,
} from "@playwright/test/reporter";

export default class CustomReporter implements Reporter {
  private executed = 0;
  private passed = 0;
  private failed = 0;
  private skipped = 0;

  onTestEnd(_test: TestCase, result: TestResult): void {
    this.executed += 1;
    if (result.status === "passed") {
      this.passed += 1;
    } else if (result.status === "skipped") {
      this.skipped += 1;
    } else {
      this.failed += 1;
    }
  }

  onEnd(result: FullResult): void {
    if (this.executed === 0) {
      return;
    }
    console.log(
      `Custom report: ${this.passed} passed, ${this.failed} failed, ${this.skipped} skipped (${result.status}).`,
    );
  }
}
