import { expect, test } from "@playwright/test";
import { ADMIN, registerStudent, signIn, signOut } from "./helpers";

test.describe("admin", () => {
  test("students can't open the admin area", async ({ page }) => {
    await registerStudent(page);
    const res = await page.goto("/admin");
    expect(res?.status()).toBe(404);
  });

  test("approving a Premium request unlocks every course", async ({ page }) => {
    const student = await registerStudent(page, { firstName: "Premiumrequester" });

    await page.goto("/account#premium");
    await page.getByLabel("Message to our team").fill("Invoice paid by bank transfer.");
    await page.getByRole("button", { name: "Send Premium request" }).click();
    await expect(page.getByText("Request pending")).toBeVisible();

    await signOut(page);
    await signIn(page, ADMIN.email, ADMIN.password);
    await page.goto("/admin/requests");
    const card = page.locator("li").filter({ hasText: student.studentNumber });
    await card.getByText("Approve & grant Premium…").click();
    await card.getByRole("button", { name: "Grant Premium" }).click();
    await expect(page.getByText("Request approved")).toBeVisible();

    await page.goto(`/admin/students?q=${student.studentNumber}`);
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await expect(page.locator("tbody")).toContainText("Premium member");

    await signOut(page);
    await signIn(page, student.email, student.password);
    await page.goto("/courses/react-nextjs-production-apps/learn/state-and-effects");
    await expect(page.getByRole("heading", { level: 1, name: "State and effects" })).toBeVisible();
    await expect(page.getByText("You're watching a free preview")).toHaveCount(0);
  });

  test("admins can build a course and publish it", async ({ page }) => {
    const slug = `e2e-course-${Date.now()}`;
    await signIn(page, ADMIN.email, ADMIN.password);
    await page.goto("/admin/courses/new");
    await page.locator("#title").fill("E2E Course");
    await page.getByLabel("URL slug").fill(slug);
    await page.getByLabel("Subtitle").fill("Created by an automated test.");
    await page.locator("#description").fill("A course created during end-to-end testing.");
    await page.getByLabel("Category").selectOption({ label: "Programming" });
    await page.getByLabel("Instructor").fill("Test Bot");
    await page.getByLabel("Published").check();
    await page.getByRole("button", { name: "Create course" }).click();
    await page.waitForURL(/created=1/);

    await page.getByLabel("New module title").fill("Module one");
    await page.getByRole("button", { name: "Add module" }).click();
    await page.getByRole("link", { name: /Add lesson/ }).click();
    await page.getByLabel("Lesson title").fill("Hello lesson");
    await page.getByRole("button", { name: "Create lesson" }).click();
    await page.waitForURL(/lessonSaved=1/);

    await page.goto(`/courses/${slug}`);
    await expect(page.getByRole("heading", { level: 1, name: "E2E Course" })).toBeVisible();
    await expect(page.getByText("Hello lesson")).toBeVisible();
  });
});
