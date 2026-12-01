import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { ADMIN, registerStudent, signIn } from "./helpers";

async function expectNoSeriousViolations(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  const summary = serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
  expect(summary, `Accessibility violations on ${path}`).toEqual([]);
}

test.describe("accessibility (axe, WCAG 2.2 AA)", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  for (const path of [
    "/",
    "/courses",
    "/courses/html-css-foundations",
    "/categories/web-development",
    "/membership",
    "/login",
    "/register",
    "/courses/html-css-foundations/learn/how-the-web-works",
  ]) {
    test(`public: ${path}`, async ({ page }) => {
      await expectNoSeriousViolations(page, path);
    });
  }

  test("dark mode: home and course page", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await expectNoSeriousViolations(page, "/");
    await expectNoSeriousViolations(page, "/courses/practical-machine-learning");
  });

  test("student area", async ({ page }) => {
    await registerStudent(page);
    await expectNoSeriousViolations(page, "/welcome");
    await expectNoSeriousViolations(page, "/dashboard");
    await expectNoSeriousViolations(page, "/account");
  });

  test("admin area", async ({ page }) => {
    await signIn(page, ADMIN.email, ADMIN.password);
    await expectNoSeriousViolations(page, "/admin");
    await expectNoSeriousViolations(page, "/admin/students");
    await expectNoSeriousViolations(page, "/admin/courses");
  });
});
