import { describe, expect, it } from "vitest";
import {
  calculateRoofline,
  comparePrecision,
  estimateCoalescing,
  estimateOccupancy,
  estimateTiledMatmul,
} from "../src/gpu";
describe("GPU analytical helpers", () => {
  it("compares all five precision formats", () => {
    expect(comparePrecision(1e9).map((x) => x.name)).toEqual([
      "FP32",
      "FP16",
      "BF16",
      "INT8",
      "INT4",
    ]);
    expect(comparePrecision(1e9)[4].bytes).toBe(500_000_000);
  });
  it("finds memory and compute roofline regions", () => {
    expect(
      calculateRoofline({
        peakFlops: 100,
        bandwidthBytesPerSecond: 10,
        arithmeticIntensity: 2,
      }).bound,
    ).toBe("memory");
    expect(
      calculateRoofline({
        peakFlops: 100,
        bandwidthBytesPerSecond: 10,
        arithmeticIntensity: 20,
      }).bound,
    ).toBe("compute");
  });
  it("calculates occupancy under register limits", () => {
    expect(
      estimateOccupancy({
        registersPerSm: 65536,
        sharedMemoryBytesPerSm: 65536,
        maxWarpsPerSm: 64,
        registersPerThread: 64,
        sharedMemoryBytesPerBlock: 8192,
        threadsPerBlock: 256,
        maxBlocksPerSm: 16,
      }).occupancy,
    ).toBeGreaterThan(0);
  });
  it("estimates tiled matrix multiplication reuse", () => {
    const x = estimateTiledMatmul({
      m: 1024,
      n: 1024,
      k: 1024,
      tileM: 64,
      tileN: 64,
      tileK: 32,
      elementBytes: 2,
    });
    expect(x.totalTiles).toBe(8192);
    expect(x.reuseFactor).toBeGreaterThan(1);
  });
  it("identifies coalesced contiguous access", () => {
    expect(estimateCoalescing(32, 4, 1).coalesced).toBe(true);
    expect(estimateCoalescing(32, 4, 8).coalesced).toBe(false);
  });
});
