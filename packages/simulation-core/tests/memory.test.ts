import { describe, expect, it } from "vitest";
import { estimateKvCacheMemory, estimateModelMemory, formatBytes } from "../src/memory";
describe("estimateModelMemory", () => {
  it("calculates FP16 storage for an 8B parameter model", () =>
    expect(estimateModelMemory(8e9, 16)).toBe(16e9));
  it("scales linearly with precision", () => {
    expect(estimateModelMemory(1e9, 8)).toBe(1e9);
    expect(estimateModelMemory(1e9, 4)).toBe(0.5e9);
  });
  it("rejects negative and non-finite inputs", () => {
    expect(() => estimateModelMemory(-1, 16)).toThrow(RangeError);
    expect(() => estimateModelMemory(1e9, Infinity)).toThrow(RangeError);
    expect(() => estimateModelMemory(1e9, 0)).toThrow(RangeError);
  });
});
describe("estimateKvCacheMemory", () => {
  const baseline = {
    layers: 32,
    sequences: 1,
    contextLength: 2048,
    kvHeads: 8,
    headDimension: 128,
    bitsPerElement: 16,
  };
  it("includes both keys and values", () =>
    expect(estimateKvCacheMemory(baseline)).toBe(2 * 32 * 1 * 2048 * 8 * 128 * 2));
  it("scales with active sequences", () =>
    expect(estimateKvCacheMemory({ ...baseline, sequences: 4 })).toBe(
      estimateKvCacheMemory(baseline) * 4,
    ));
  it("scales with context length", () =>
    expect(estimateKvCacheMemory({ ...baseline, contextLength: 4096 })).toBe(
      estimateKvCacheMemory(baseline) * 2,
    ));
  it("rejects invalid dimensions", () =>
    expect(() => estimateKvCacheMemory({ ...baseline, layers: 0 })).toThrow(
      RangeError,
    ));
});
describe("formatBytes", () => {
  it("formats binary units", () => {
    expect(formatBytes(1024)).toBe("1.00 KiB");
    expect(formatBytes(1024 ** 3)).toBe("1.00 GiB");
    expect(formatBytes(0)).toBe("0 B");
  });
  it("rejects invalid values", () => expect(() => formatBytes(-1)).toThrow(RangeError));
});
