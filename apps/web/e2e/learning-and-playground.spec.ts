import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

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
  await page.getByRole("textbox", { name: "Prompt" }).fill("A new prompt, 42!");
  await expect(page.locator(".llm-stat-row strong")).toHaveText("6");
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

test("serving simulator starts idle and plays an interactive event trace", async ({
  page,
}) => {
  await page.goto("/serving/lab");
  await expect(page.getByText("NO SIMULATION RUNNING", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "No simulation running" }),
  ).toBeVisible();
  await expect(page.getByText("0 / 0 EVENTS")).toBeVisible();

  await page.getByRole("button", { name: "Run simulation" }).click();
  await page.getByLabel("Playback speed").selectOption("4");
  await expect(page.getByText("SIMULATION PLAYING")).toBeVisible();
  await expect(page.getByText("NOW HAPPENING")).toBeVisible();
  // exact: the metrics placeholder says "when the trace completes", which a
  // substring match accepts long before playback has finished.
  await expect(page.getByText("TRACE COMPLETE", { exact: true })).toBeVisible({
    timeout: 25000,
  });
  await expect(page.locator(".serving-final-metrics")).toBeVisible();
  await expect(page.getByText("FINAL RESULT", { exact: true })).toBeVisible();
  await expect(
    page.locator(".serving-final-metrics").getByText("THROUGHPUT", { exact: true }),
  ).toBeVisible();
});

test("serving simulator can pause and step through a single event", async ({
  page,
}) => {
  await page.goto("/serving/lab");
  await page.getByRole("button", { name: "Run simulation" }).click();
  await page.getByLabel("Playback speed").selectOption("0.5");
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByText("SIMULATION PAUSED")).toBeVisible();
  const before = await page.locator(".serving-clock-row").innerText();
  const beforeIndex = Number(before.match(/EVENT (\d+) \/ /)?.[1] ?? 0);
  await page.getByRole("button", { name: "Step one event" }).click();
  await expect(page.locator(".serving-clock-row")).toContainText(
    `EVENT ${beforeIndex + 1} /`,
  );
});

test("serving graph editor supports drag, connect and remove interactions", async ({
  page,
}) => {
  await page.goto("/serving/lab");
  const canvas = page.locator(".serving-graph-canvas");
  await expect(canvas).toBeVisible();
  await expect(page.locator(".serving-graph-node")).toHaveCount(6);

  await page
    .locator(".serving-graph-palette button")
    .first()
    .dragTo(canvas, {
      targetPosition: { x: 180, y: 310 },
    });
  await expect(page.locator(".serving-graph-node")).toHaveCount(7);
  await expect(page.getByText("7 NODES · 6 LINKS")).toBeVisible();

  await page.locator(".serving-graph-node").filter({ hasText: "source-1" }).click();
  await page.locator(".serving-graph-node").filter({ hasText: "kv-1" }).click();
  await expect(page.getByText("7 NODES · 7 LINKS")).toBeVisible();

  await page.locator(".serving-graph-node").last().click();
  await page.getByRole("button", { name: "Remove selected node" }).click();
  await expect(page.locator(".serving-graph-node")).toHaveCount(6);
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
