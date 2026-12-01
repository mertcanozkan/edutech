import { expect, test } from "@playwright/test";
import { registerStudent } from "./helpers";

test.describe("course access", () => {
  test("anonymous visitors can watch previews but not full lessons", async ({ page }) => {
    await page.goto("/courses/practical-machine-learning");
    await page.getByRole("link", { name: "Watch free preview" }).click();
    await expect(page.getByText("You're watching a free preview")).toBeVisible();

    await page.goto("/courses/practical-machine-learning/learn/feature-engineering");
    await expect(page).toHaveURL(/\/login\?next=/);
  });

  test("free members get exactly one free course", async ({ page }) => {
    await registerStudent(page);

    // Choose a free course.
    await page.goto("/courses/python-for-absolute-beginners");
    await page.getByRole("button", { name: "Choose as my free course" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Yes, start this course" }).click();
    await page.waitForURL("**/courses/python-for-absolute-beginners/learn/**");
    await expect(page.getByRole("button", { name: /Complete & continue/ })).toBeVisible();

    // Track progress.
    await page.getByRole("button", { name: /Complete & continue/ }).click();
    await expect(page.getByText("Lesson 2 of")).toBeVisible();

    // Premium courses stay locked.
    await page.goto("/courses/react-nextjs-production-apps/learn/state-and-effects");
    await expect(page).toHaveURL(/\/courses\/react-nextjs-production-apps\?locked=1/);
    await expect(page.getByText("That lesson is locked")).toBeVisible();
    await expect(page.getByRole("link", { name: "Request Premium" })).toBeVisible();

    // A second free course is locked behind the 30-day switch cooldown.
    await page.goto("/courses/networking-fundamentals");
    await expect(page.getByText(/Switch available on/)).toBeVisible();
    await page.goto("/courses/networking-fundamentals/learn/vlans");
    await expect(page).toHaveURL(/locked=1/);

    // Dashboard reflects the free course and progress.
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Your free course" })).toBeVisible();
    await expect(page.getByText(/You can switch free course on/)).toBeVisible();
  });
});
