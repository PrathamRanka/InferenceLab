import { describe, expect, it } from "vitest";
import { estimateKvBlocks, simulateServing } from "../src/serving";
const config = {
  policy: "continuous" as const,
  maxBatchSize: 2,
  prefillTokensPerMs: 100,
  decodeTokensPerMs: 2,
  maxActiveSequences: 4,
  kvCapacityBlocks: 64,
  blockTokens: 16,
  admissionControl: true,
  preemptOnPressure: false,
};
describe("serving simulator", () => {
  it("estimates paged KV blocks", () =>
    expect(estimateKvBlocks(20, 10, 16)).toBe(2));
  it("emits lifecycle trace and latency metrics", () => {
    const r = simulateServing(
      [
        { id: "a", arrivalMs: 0, promptTokens: 32, outputTokens: 3 },
        { id: "b", arrivalMs: 5, promptTokens: 16, outputTokens: 2 },
      ],
      config,
    );
    expect(r.metrics.every((m) => m.status === "completed")).toBe(true);
    expect(r.events.some((e) => e.stage === "prefill")).toBe(true);
    expect(r.metrics[0].ttftMs).toBeGreaterThan(0);
    expect(r.p95E2eMs).toBeGreaterThan(0);
  });
  it("rejects requests exceeding KV capacity", () => {
    const r = simulateServing(
      [{ id: "huge", arrivalMs: 0, promptTokens: 2048, outputTokens: 512 }],
      { ...config, kvCapacityBlocks: 1 },
    );
    expect(r.rejected).toBe(1);
    expect(r.metrics[0].status).toBe("rejected");
  });
  it("rejects duplicate IDs", () =>
    expect(() =>
      simulateServing(
        [
          { id: "x", arrivalMs: 0, promptTokens: 1, outputTokens: 1 },
          { id: "x", arrivalMs: 1, promptTokens: 1, outputTokens: 1 },
        ],
        config,
      ),
    ).toThrow(/unique/));
});
