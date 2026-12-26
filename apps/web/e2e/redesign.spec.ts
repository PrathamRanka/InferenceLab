import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/learn",
  "/learn/tokenization",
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

for (const width of [360, 390, 768, 1024, 1440]) {
  test(`all routes avoid horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator("#main-content")).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
      }));
      expect(
        dimensions.document,
        `${route} overflows at ${width}px`,
      ).toBeLessThanOrEqual(dimensions.viewport + 1);
    }
  });
}

test("lesson breadcrumb returns to the learning catalogue", async ({ page }) => {
  await page.goto("/learn/tokenization");
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: /Learning path/ })
    .click();
  await expect(page).toHaveURL(/\/learn$/);
});

test("lesson catalogue empty search can be reset", async ({ page }) => {
  await page.goto("/learn");
  await page.getByLabel("Search lessons").fill("this-lesson-does-not-exist");
  await expect(page.getByRole("heading", { name: "No lessons found" })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(
    page.getByRole("heading", { name: "10 interactive lessons" }),
  ).toBeVisible();
});
