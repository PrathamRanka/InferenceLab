import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/learn",
  "/gpu",
  "/gpu/architecture",
  "/gpu/memory",
  "/kernels",
  "/optimization",
  "/playground",
  "/simulator",
  "/serving/lab",
  "/community-labs",
];

test.describe("redesigned application shell", () => {
  for (const route of routes) {
    test(`keeps the shared navigation available on ${route}`, async ({ page }) => {
      await page.goto(route);
      await expect(
        page.getByRole("navigation", { name: "Primary navigation" }),
      ).toBeVisible();
      await expect(page.getByRole("link", { name: "InferenceLab home" })).toBeVisible();
      await expect(page.locator("#main-content")).toBeVisible();
    });
  }

  test("mobile navigation opens, navigates and closes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open navigation" });
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(
      page
        .getByRole("navigation", { name: "Primary navigation" })
        .getByRole("link", { name: "Learn" }),
    ).toBeVisible();
    await page
      .getByRole("navigation", { name: "Primary navigation" })
      .getByRole("link", { name: "Learn" })
      .click();
    await expect(page).toHaveURL(/\/learn$/);
    await expect(page.getByRole("button", { name: "Open navigation" })).toBeVisible();
  });

  test("reduced motion preference is accepted without blocking navigation", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/playground");
    await expect(
      page.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
