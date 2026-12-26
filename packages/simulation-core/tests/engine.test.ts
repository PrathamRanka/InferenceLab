import { describe, expect, it } from "vitest";
import { runServingSimulation } from "../src/engine";
import type { SimulationRequest } from "../src/types";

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
  it("is deterministic for a fixed seed and configuration", () => {
    expect(runServingSimulation(baseline)).toEqual(runServingSimulation(baseline));
  });

  it("reports arrivals, completions and output token throughput", () => {
    const result = runServingSimulation(baseline);
    expect(result.generatedRequests).toBeGreaterThan(0);
    expect(result.completedRequests).toBeGreaterThan(0);
    expect(result.totalOutputTokens).toBe(
      result.requestMetrics.filter((metric) => metric.endToEndMs !== null).length * baseline.outputLength,
    );
    expect(result.throughputTokensPerSecond).toBeGreaterThan(0);
  });

  it("emits progress without changing the final result", () => {
    const progress: number[] = [];
    const result = runServingSimulation(baseline, {
      progressEveryEvents: 1,
      onProgress: (event) => progress.push(event.simulatedTimeMs),
    });
    expect(progress.length).toBeGreaterThan(0);
    expect(runServingSimulation(baseline)).toEqual(result);
  });

  it("rejects invalid workload configuration", () => {
    expect(() => runServingSimulation({ ...baseline, requestRate: 0 })).toThrow(RangeError);
  });
});
