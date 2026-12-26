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
  const tokenizationLesson = page.locator('a.learn-card[href="/learn/tokenization"]');
  await expect(tokenizationLesson).toBeVisible();
  await tokenizationLesson.click();
  await expect(
    page.getByRole("heading", { name: "Tokens and tokenization" }),
  ).toBeVisible();
  await page.getByLabel("Prompt").fill("A new prompt, 42!");
  await expect(page.locator(".llm-stat-row strong")).toHaveText("6");
});

test("LLM lesson challenges and completion progress persist locally", async ({
  page,
}) => {
  await page.goto("/learn/tokenization");
  await expect(page.getByText("Lesson not marked complete yet.")).toBeVisible();
  await page.getByText("Reveal a hint").click();
  await expect(page.getByText(/same word with and without punctuation/)).toBeVisible();
  await page.getByRole("button", { name: "Mark lesson complete" }).click();
  await expect(
    page.getByText("Lesson completion saved in this browser."),
  ).toBeVisible();

  await page.goto("/learn");
  await expect(
    page.getByText("1 of 10 lessons completed on this device."),
  ).toBeVisible();
  await expect(
    page.locator('a.learn-card[href="/learn/tokenization"]'),
  ).toContainText("COMPLETED");
  await page.reload();
  await expect(
    page.getByText("1 of 10 lessons completed on this device."),
  ).toBeVisible();
});

test("learner can run a schema-driven quantization experiment", async ({ page }) => {
  await page.goto("/playground");
  await page.getByLabel("Choose experiment").selectOption("quantization");
  await page.getByRole("button", { name: /Run experiment/ }).click();
  const metrics = page.locator(".experiment-metrics");
  await expect(metrics.getByText("Quantized + scale storage")).toBeVisible();
  await expect(metrics.getByText("Estimated storage reduction")).toBeVisible();
});

test("remaining Phase 4 experiments expose analytical results", async ({ page }) => {
  await page.goto("/playground");
  const selector = page.getByLabel("Choose experiment");
  const cases = [
    ["activation-quantization", "Uniform quantizer relative RMS error proxy"],
    ["parallelism", "Collective communication estimate"],
    ["pipeline-parallelism", "Pipeline fill/drain compute"],
    ["batching-comparison", "Static average batch-fill wait"],
    ["cost-tradeoff", "Cost per million output tokens"],
  ] as const;

  for (const [experimentId, expectedMetric] of cases) {
    await selector.selectOption(experimentId);
    await page.getByRole("button", { name: /Run experiment/ }).click();
    await expect(
      page.locator(".experiment-metrics").getByText(expectedMetric),
    ).toBeVisible();
    await expect(
      page.getByRole("img", { name: new RegExp(expectedMetric) }),
    ).toBeVisible();
  }
});

test("challenge progress persists locally and exposes guided hints", async ({
  page,
}) => {
  await page.goto("/playground");
  await expect(page.getByText("0 of 14 challenges completed")).toBeVisible();
  await page.getByText("Reveal a hint").click();
  await expect(page.getByText(/Change only the precision selector/)).toBeVisible();
  await page.getByRole("button", { name: "Mark challenge complete" }).click();
  await expect(page.getByText("1 of 14 challenges completed")).toBeVisible();
  await page.reload();
  await expect(page.getByText("1 of 14 challenges completed")).toBeVisible();
});

test("legacy configs migrate and future config versions are rejected clearly", async ({
  page,
}) => {
  await page.goto("/playground");
  const upload = page.locator('input[type="file"]');
  await upload.setInputFiles({
    name: "legacy-config.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        experimentId: "weights",
        values: { parametersB: 8, weightBits: 16 },
      }),
    ),
  });
  await expect(
    page.getByText(/Imported a legacy configuration and upgraded it to schema v1/),
  ).toBeVisible();

  await upload.setInputFiles({
    name: "future-config.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        schemaVersion: 99,
        experimentId: "weights",
        values: { parametersB: 8, weightBits: 16 },
      }),
    ),
  });
  await expect(page.getByText(/created by a newer InferenceLab version/)).toBeVisible();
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

test("serving event trace has a semantic textual timeline", async ({ page }) => {
  await page.goto("/serving/lab");
  const timeline = page.getByRole("list", {
    name: /Request event timeline, showing first/,
  });
  await expect(timeline).toBeVisible();
  await expect(timeline.getByRole("listitem").first()).toContainText("req-01");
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
