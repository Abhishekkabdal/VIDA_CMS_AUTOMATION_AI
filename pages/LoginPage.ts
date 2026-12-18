import type { Locator, Page } from "@playwright/test";

export class LoginPage {
  readonly loginIdInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;

  constructor(private readonly page: Page) {
    this.loginIdInput = this.page.getByRole("textbox", { name: "Login ID" });
    this.passwordInput = this.page.getByRole("textbox", { name: "Password" });
    this.signInButton = this.page.getByRole("button", { name: "Sign In" });
  }

  async open(url: string): Promise<void> {
    await this.page.goto(url);
  }

  async signIn(loginId: string, password: string): Promise<void> {
    await this.loginIdInput.fill(loginId);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }
}
