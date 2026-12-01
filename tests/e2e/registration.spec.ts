import { expect, test } from "@playwright/test";
import { registerStudent } from "./helpers";

test.describe("registration", () => {
  test("shows an error summary when the first step is empty", async ({ page }) => {
    await page.goto("/register");
    await page.getByRole("button", { name: "Continue" }).click();
    const summary = page.getByRole("alert").filter({ hasText: "There is a problem" });
    await expect(summary).toBeVisible();
    await expect(summary.getByRole("link", { name: /Email address/ })).toBeVisible();
    await expect(page.getByText("Step 1 of 4", { exact: true })).toBeVisible();
  });

  test("rejects an invalid UK postcode", async ({ page }) => {
    await page.goto("/register");
    await page.getByLabel("Email address").fill("postcode@example.test");
    await page.getByLabel("Create a password").fill("long enough password");
    await page.getByLabel("Confirm password").fill("long enough password");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel("First name").fill("A");
    await page.getByLabel("Last name").fill("B");
    await page.getByLabel("Date of birth").fill("1990-01-01");
    await page.getByLabel("Phone number").fill("07700900982");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel("Address line 1").fill("1 Road");
    await page.getByLabel("Town or city").fill("Leeds");
    await page.getByLabel("Postcode").fill("12345");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.locator("#postcode-error")).toContainText("real UK postcode");
  });

  test("issues a six-digit student number starting from 400000", async ({ page }) => {
    const { studentNumber } = await registerStudent(page);
    expect(studentNumber).toMatch(/^\d{6}$/);
    expect(Number(studentNumber)).toBeGreaterThanOrEqual(400000);

    await page.goto("/dashboard");
    await expect(page.getByTestId("student-number")).toHaveText(studentNumber);
  });
});
