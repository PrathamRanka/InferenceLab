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

test("kernel explorer responds to thread and stride controls", async ({ page }) => {
  await page.goto("/kernels");
  await expect(
    page.getByRole("heading", { name: "Map work onto a GPU" }),
  ).toBeVisible();
  await page.getByRole("combobox").first().selectOption("256");
  await expect(page.getByText("256 threads each")).toBeVisible();
  await page.getByRole("slider").nth(1).focus();
  await page.keyboard.press("End");
  await expect(page.getByText(/16×/)).toBeVisible();
  await expect(page.getByText(/TRANSACTIONS \/ WARP/)).toBeVisible();
});

test("optimization lab updates quantization and batching explanations", async ({
  page,
}) => {
  await page.goto("/optimization");
  await expect(
    page.getByRole("heading", { name: "Explore the trade-offs" }),
  ).toBeVisible();
  await page.getByRole("combobox").first().selectOption("8");
  await expect(page.getByText("8.0 GB")).toBeVisible();
  await page.getByRole("button", { name: "Static" }).click();
  await expect(page.getByText("ILLUSTRATIVE FILL WAIT")).toBeVisible();
  await expect(page.getByText(/Static batching may wait/)).toBeVisible();
});

test("mobile navigation closes with Escape and after following a link", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Open navigation" });
  await toggle.click();
  await expect(
    page.getByRole("navigation", { name: "Primary navigation" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeVisible();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "Learn" })
    .click();
  await expect(page).toHaveURL(/\/learn$/);
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeVisible();
});

test("serving topology nodes can be selected with the keyboard", async ({ page }) => {
  await page.goto("/serving/lab");
  const source = page.getByRole("button", { name: "Request source, source-1" });
  await source.focus();
  await page.keyboard.press("Enter");
  await expect(source).toHaveAttribute("aria-pressed", "true");
  const destination = page.getByRole("button", { name: "KV pool, kv-1" });
  await destination.focus();
  await page.keyboard.press("Space");
  await expect(destination).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(/7 LINKS/)).toBeVisible();
});

test("dark homepage presents the inference workbench and all five lab entry points", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Get under the hood of every token/i }),
  ).toBeVisible();
  await expect(page.getByLabel("Illustrative inference request trace")).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Open the playground/i }),
  ).toHaveAttribute("href", "/playground");
  for (const title of [
    "LLM foundations",
    "GPU architecture",
    "Inference serving",
    "Kernel playground",
    "Optimization lab",
  ]) {
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  }
});

test("dark homepage lab cards remain usable on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Get under the hood/i }),
  ).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
  await expect(page.getByRole("link", { name: /Kernel playground/i })).toBeVisible();
});
