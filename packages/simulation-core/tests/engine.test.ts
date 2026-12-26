import { describe, expect, it } from "vitest";
import { runServingSimulation, SimulationCancelledError } from "../src/engine";
import type { SimulationProgress, SimulationRequest } from "../src/types";

const baseline: SimulationRequest = {
  seed: 42,
  durationMs: 10_000,
  requestRate: 2,
  promptLength: 128,
  outputLength: 8,
  maxBatchSize: 4,
  prefillTokensPerMs: 64,
  decodeTokensPerMs: 2,
  maxConcurrentRequests: 16,
};

describe("runServingSimulation", () => {
  it("is deterministic for a fixed seed and configuration", async () => {
    expect(await runServingSimulation(baseline)).toEqual(
      await runServingSimulation(baseline),
    );
  });

  it("assigns a unique ID to every generated request", async () => {
    const result = await runServingSimulation({ ...baseline, requestRate: 40 });
    const ids = result.requestMetrics.map((metric) => metric.requestId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => /^req-\d+$/.test(id))).toBe(true);
  });

  it("reports arrivals, completions and output token throughput", async () => {
    const result = await runServingSimulation(baseline);
    expect(result.generatedRequests).toBeGreaterThan(0);
    expect(result.completedRequests).toBeGreaterThan(0);
    expect(result.totalOutputTokens).toBe(
      result.requestMetrics.filter((metric) => metric.endToEndMs !== null).length *
        baseline.outputLength,
    );
    expect(result.throughputTokensPerSecond).toBeGreaterThan(0);
  });

  it("emits monotonic progress without changing the final result", async () => {
    const progress: SimulationProgress[] = [];
    const result = await runServingSimulation(baseline, {
      progressEveryEvents: 1,
      yieldEveryEvents: 1,
      onProgress: (event) => progress.push(event),
    });
    expect(progress.length).toBeGreaterThan(0);
    expect(
      progress.every(
        (event, index) =>
          index === 0 || event.simulatedTimeMs >= progress[index - 1].simulatedTimeMs,
      ),
    ).toBe(true);
    expect(await runServingSimulation(baseline)).toEqual(result);
  });

  it("keeps active requests within configured capacity and queue accounting non-negative", async () => {
    const progress: SimulationProgress[] = [];
    await runServingSimulation(
      { ...baseline, requestRate: 30, maxConcurrentRequests: 3 },
      {
        progressEveryEvents: 1,
        onProgress: (event) => progress.push(event),
      },
    );
    expect(progress.every((event) => event.activeRequests <= 3)).toBe(true);
    expect(progress.every((event) => event.queuedRequests >= 0)).toBe(true);
    expect(
      progress.every(
        (event) =>
          event.generatedRequests ===
          event.activeRequests + event.queuedRequests + event.completedRequests,
      ),
    ).toBe(true);
  });

  it("supports cooperative cancellation between event-loop yields", async () => {
    let progressCount = 0;
    await expect(
      runServingSimulation(
        { ...baseline, requestRate: 40 },
        {
          progressEveryEvents: 1,
          yieldEveryEvents: 1,
          onProgress: () => {
            progressCount += 1;
          },
          shouldCancel: () => progressCount >= 3,
        },
      ),
    ).rejects.toBeInstanceOf(SimulationCancelledError);
    expect(progressCount).toBeGreaterThanOrEqual(3);
  });

  it("rejects invalid workload configuration", async () => {
    await expect(runServingSimulation({ ...baseline, requestRate: 0 })).rejects.toThrow(
      RangeError,
    );
  });
});
