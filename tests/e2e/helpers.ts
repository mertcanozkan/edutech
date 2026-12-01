import { expect, type Page } from "@playwright/test";

export const ADMIN = {
  email: process.env.SEED_ADMIN_EMAIL ?? "admin@edutech.local",
  password: process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe-Admin-2026!",
};

export function uniqueEmail(prefix = "e2e") {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.test`;
}

/** Registers a new student through the 4-step form and returns their student number. */
export async function registerStudent(page: Page, opts: { email?: string; firstName?: string } = {}) {
  const email = opts.email ?? uniqueEmail();
  const password = "correct horse battery staple";
  await page.goto("/register");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Create a password").fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByLabel("First name").fill(opts.firstName ?? "Playwright");
  await page.getByLabel("Last name").fill("Tester");
  await page.getByLabel("Date of birth").fill("1996-03-21");
  await page.getByLabel("Phone number").fill("07700 900982");
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByLabel("Address line 1").fill("221B Baker Street");
  await page.getByLabel("Town or city").fill("London");
  await page.getByLabel("Postcode").fill("nw16xe");
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByLabel(/I agree to the/).check();
  await page.getByRole("button", { name: "Create my account" }).click();
  await page.waitForURL("**/welcome");
  const number = (await page.getByTestId("welcome-student-number").textContent())?.trim() ?? "";
  return { email, password, studentNumber: number };
}

export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).not.toHaveURL(/\/login/);
}

export async function signOut(page: Page) {
  await page.context().clearCookies();
}
