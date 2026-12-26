import { describe, expect, it } from "vitest";
import { calculateOptimizationExperiment } from "../src/optimization";

describe("inference optimization teaching models", () => {
  it("estimates quantized weight storage including scale metadata", () => {
    const result = calculateOptimizationExperiment("quantization", {
      parametersB: 8,
      sourceBits: 16,
      targetBits: 4,
      groupSize: 128,
      scaleBits: 16,
    });
    expect(result.metrics[0].value).toBeCloseTo(14.901);
    expect(result.metrics[1].value).toBeGreaterThan(3.7);
    expect(result.metrics[1].value).toBeLessThan(4);
  });

  it("models speculative decoding acceptance and round timing", () => {
    const result = calculateOptimizationExperiment("speculative-decoding", {
      draftTokens: 4,
      acceptanceRate: 0.8,
      draftMsPerToken: 2,
      targetMsPerToken: 10,
      verifyMs: 12,
    });
    expect(result.metrics[0].value).toBeGreaterThan(2.7);
    expect(result.metrics[3].value).toBeGreaterThan(1);
  });

  it("estimates prefix cache reuse from hit rate and capacity", () => {
    const result = calculateOptimizationExperiment("prefix-caching", {
      requests: 100,
      prefixTokens: 1000,
      hitRate: 0.5,
      capacityTokens: 800,
      prefillRate: 10,
    });
    expect(result.metrics[1].value).toBe(40_000);
    expect(result.metrics[2].value).toBe(4_000);
  });

  it("keeps total prefill work constant while chunk size changes", () => {
    const base = { promptTokens: 4096, prefillRate: 16, decodeStepMs: 20 };
    const large = calculateOptimizationExperiment("chunked-prefill", {
      ...base,
      chunkTokens: 1024,
    });
    const small = calculateOptimizationExperiment("chunked-prefill", {
      ...base,
      chunkTokens: 256,
    });
    expect(large.metrics[1].value).toBe(small.metrics[1].value);
    expect(small.metrics[0].value).toBe(large.metrics[0].value * 4);
    expect(small.metrics[2].value).toBeLessThan(large.metrics[2].value);
  });

  it("estimates adapter residency and load events", () => {
    const result = calculateOptimizationExperiment("lora-routing", {
      workers: 4,
      adapters: 16,
      adapterBudgetMb: 1024,
      adapterSizeMb: 256,
      requests: 100,
      adapterLoadMs: 15,
    });
    expect(result.metrics[0].value).toBe(16);
    expect(result.metrics[1].value).toBe(100);
    expect(result.metrics[2].value).toBe(0);
  });

  it("includes KV transfer cost in disaggregated serving estimate", () => {
    const result = calculateOptimizationExperiment("disaggregation", {
      promptTokens: 4096,
      outputTokens: 256,
      prefillWorkers: 2,
      decodeWorkers: 4,
      prefillRate: 32,
      decodeRate: 2,
      kvTransferMb: 2048,
      bandwidthGbps: 16,
      transferLatencyMs: 2,
    });
    expect(result.metrics[2].value).toBeCloseTo(1026);
    expect(result.metrics[3].value).toBeGreaterThan(
      result.metrics[0].value + result.metrics[1].value,
    );
  });

  it("estimates MoE expert capacity and overflow under skew", () => {
    const result = calculateOptimizationExperiment("moe-routing", {
      tokens: 1024,
      experts: 8,
      topK: 2,
      capacityFactor: 1.25,
      skewFactor: 2,
    });
    expect(result.metrics[0].value).toBe(2048);
    expect(result.metrics[2].value).toBe(320);
    expect(result.metrics[3].value).toBe(192);
  });

  it("rejects invalid fractions and impossible MoE top-k", () => {
    expect(() =>
      calculateOptimizationExperiment("speculative-decoding", {
        draftTokens: 4,
        acceptanceRate: 1.2,
        draftMsPerToken: 1,
        targetMsPerToken: 2,
        verifyMs: 3,
      }),
    ).toThrow(RangeError);
    expect(() =>
      calculateOptimizationExperiment("moe-routing", {
        tokens: 10,
        experts: 4,
        topK: 5,
        capacityFactor: 1.2,
        skewFactor: 1,
      }),
    ).toThrow(RangeError);
  });
});
