import { describe, expect, it } from "vitest";
import {
  applyRope,
  calculateSampling,
  calculateToyAttention,
  createToyEmbedding,
  estimatePrefillDecode,
  tokenizeIllustratively,
} from "../src/llm-fundamentals";

describe("illustrative tokenization", () => {
  it("returns token text, stable local IDs and source offsets", () => {
    expect(tokenizeIllustratively("Hello, world!")).toEqual([
      { text: "Hello", id: 0, start: 0, end: 5 },
      { text: ",", id: 1, start: 5, end: 6 },
      { text: "world", id: 2, start: 7, end: 12 },
      { text: "!", id: 3, start: 12, end: 13 },
    ]);
  });
  it("handles empty and whitespace-only input", () =>
    expect(tokenizeIllustratively("  \n")).toEqual([]));
});

describe("toy embeddings", () => {
  it("is deterministic and returns the requested dimensions", () => {
    expect(createToyEmbedding("hello", 4)).toEqual(createToyEmbedding("hello", 4));
    expect(createToyEmbedding("hello", 4)).toHaveLength(4);
  });
  it("rejects invalid dimensions and empty tokens", () => {
    expect(() => createToyEmbedding("", 4)).toThrow(RangeError);
    expect(() => createToyEmbedding("x", 1)).toThrow(RangeError);
  });
});

describe("toy self-attention", () => {
  it("returns normalized probability rows", () => {
    const result = calculateToyAttention(4, false);
    for (const row of result.probabilities)
      expect(row.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1);
  });
  it("masks all future positions in causal mode", () => {
    const result = calculateToyAttention(4, true);
    expect(result.mask[0]).toEqual([false, true, true, true]);
    expect(result.probabilities[0].slice(1)).toEqual([0, 0, 0]);
    expect(result.mask[3]).toEqual([false, false, false, false]);
  });
  it("rejects sequence lengths outside the supported range", () =>
    expect(() => calculateToyAttention(0, true)).toThrow(RangeError));
});

describe("RoPE", () => {
  it("preserves each pair's vector norm", () => {
    const before = [0.4, -0.8, 0.2, 0.9];
    const after = applyRope(before, 17);
    for (let i = 0; i < before.length; i += 2) {
      expect(after[i] ** 2 + after[i + 1] ** 2).toBeCloseTo(
        before[i] ** 2 + before[i + 1] ** 2,
      );
    }
  });
  it("does not change a vector at position zero", () =>
    expect(applyRope([1, 2, 3, 4], 0)).toEqual([1, 2, 3, 4]));
  it("rejects odd vector dimensions", () =>
    expect(() => applyRope([1, 2, 3], 1)).toThrow(RangeError));
});

describe("sampling", () => {
  const logits = [2.4, 1.7, 0.9, 0.2, -0.4];
  it("greedy always selects the highest logit", () => {
    const result = calculateSampling({
      logits,
      temperature: 0.8,
      topK: 3,
      topP: 0.8,
      strategy: "greedy",
    });
    expect(result.find((item) => item.kept)?.index).toBe(0);
    expect(result.reduce((sum, item) => sum + item.probability, 0)).toBe(1);
  });
  it("temperature changes the probability distribution", () => {
    const cold = calculateSampling({
      logits,
      temperature: 0.3,
      topK: 5,
      topP: 1,
      strategy: "sample",
    });
    const hot = calculateSampling({
      logits,
      temperature: 1.5,
      topK: 5,
      topP: 1,
      strategy: "sample",
    });
    expect(cold[0].probability).toBeGreaterThan(hot[0].probability);
  });
  it("top-k and top-p retain a normalized subset", () => {
    const result = calculateSampling({
      logits,
      temperature: 1,
      topK: 3,
      topP: 0.75,
      strategy: "sample",
    });
    expect(result.filter((item) => item.kept).length).toBeLessThanOrEqual(3);
    expect(result.reduce((sum, item) => sum + item.probability, 0)).toBeCloseTo(1);
    expect(
      result.filter((item) => !item.kept).every((item) => item.probability === 0),
    ).toBe(true);
  });
  it("rejects invalid sampling settings", () => {
    expect(() =>
      calculateSampling({
        logits,
        temperature: 0,
        topK: 3,
        topP: 1,
        strategy: "sample",
      }),
    ).toThrow(RangeError);
  });
});

describe("prefill and decode estimate", () => {
  it("keeps prompt processing and token generation as separate stages", () => {
    const result = estimatePrefillDecode({
      promptTokens: 1000,
      outputTokens: 100,
      prefillTokensPerMs: 20,
      decodeTokensPerMs: 2,
    });
    expect(result.prefillMs).toBe(50);
    expect(result.decodeMs).toBe(50);
    expect(result.totalMs).toBe(100);
    expect(result.timePerOutputTokenMs).toBe(500);
  });
  it("rejects non-positive inputs", () =>
    expect(() =>
      estimatePrefillDecode({
        promptTokens: 1,
        outputTokens: 1,
        prefillTokensPerMs: 0,
        decodeTokensPerMs: 1,
      }),
    ).toThrow(RangeError));
});
