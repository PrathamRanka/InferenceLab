import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("learner can search the curriculum and open a tokenization lesson", async ({
  page,
}) => {
  await page.goto("/learn");
  await expect(
    page.getByRole("heading", {
      name: /Understand the model before the serving stack/,
    }),
  ).toBeVisible();
  await page.getByLabel("Search lessons").fill("tokenization");
  const tokenizationLesson = page.getByRole("link", {
    name: /Tokens and tokenization/,
  });
  await expect(tokenizationLesson).toBeVisible();
  await tokenizationLesson.click();
  await expect(
    page.getByRole("heading", { name: "Tokens and tokenization" }),
  ).toBeVisible();
  await page.getByLabel("Prompt").fill("A new prompt, 42!");
  await expect(page.locator(".llm-stat-row strong")).toHaveText("6");
});

test("learner can run a schema-driven quantization experiment", async ({ page }) => {
  await page.goto("/playground");
  await page.getByLabel("Choose experiment").selectOption("quantization");
  await page.getByRole("button", { name: /Run experiment/ }).click();
  await expect(page.getByText("Quantized + scale storage")).toBeVisible();
  await expect(page.getByText("Estimated storage reduction")).toBeVisible();
});

test("learning catalogue fits a narrow mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn");
  await expect(
    page.getByRole("heading", {
      name: /Understand the model before the serving stack/,
    }),
  ).toBeVisible();
  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(widths.document).toBeLessThanOrEqual(widths.viewport);
});

test("learning catalogue has no automated WCAG 2.1 A/AA violations", async ({
  page,
}) => {
  await page.goto("/learn");
  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test("community lab metadata can be validated without executing code", async ({
  page,
}) => {
  await page.goto("/community-labs");
  await page.getByRole("button", { name: /Validate definition/ }).click();
  await expect(
    page.getByText("Definition is valid against Lab SDK schema v1."),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "My first lab" })).toBeVisible();
});
