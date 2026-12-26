export type PrecisionName = "FP32" | "FP16" | "BF16" | "INT8" | "INT4";
export interface PrecisionSpec {
  name: PrecisionName;
  bits: 32 | 16 | 8 | 4;
  bytesPerParameter: number;
  relativeStorage: number;
  notes: string;
}
export const PRECISIONS: PrecisionSpec[] = [
  {
    name: "FP32",
    bits: 32,
    bytesPerParameter: 4,
    relativeStorage: 1,
    notes: "Full precision baseline; highest storage of these formats.",
  },
  {
    name: "FP16",
    bits: 16,
    bytesPerParameter: 2,
    relativeStorage: 0.5,
    notes: "16-bit floating point with limited exponent range.",
  },
  {
    name: "BF16",
    bits: 16,
    bytesPerParameter: 2,
    relativeStorage: 0.5,
    notes:
      "16-bit format with FP32-like exponent range and fewer mantissa bits.",
  },
  {
    name: "INT8",
    bits: 8,
    bytesPerParameter: 1,
    relativeStorage: 0.25,
    notes: "8-bit integer quantization; scales/zero-points add overhead.",
  },
  {
    name: "INT4",
    bits: 4,
    bytesPerParameter: 0.5,
    relativeStorage: 0.125,
    notes: "4-bit packed weights; group metadata and padding add overhead.",
  },
];
export function comparePrecision(
  parameters: number,
): Array<PrecisionSpec & { bytes: number; gib: number }> {
  if (!Number.isFinite(parameters) || parameters < 0)
    throw new RangeError("parameters must be finite and non-negative");
  return PRECISIONS.map((p) => ({
    ...p,
    bytes: (parameters * p.bits) / 8,
    gib: (parameters * p.bits) / 8 / 1024 ** 3,
  }));
}
export interface RooflineInput {
  peakFlops: number;
  bandwidthBytesPerSecond: number;
  arithmeticIntensity: number;
  utilization?: number;
}
export function calculateRoofline(input: RooflineInput) {
  for (const [key, value] of Object.entries(input))
    if (key !== "utilization" && (!Number.isFinite(value) || value <= 0))
      throw new RangeError(`${key} must be positive and finite`);
  const utilization = input.utilization ?? 1;
  if (!Number.isFinite(utilization) || utilization <= 0 || utilization > 1)
    throw new RangeError("utilization must be in (0, 1]");
  const ridgePoint = input.peakFlops / input.bandwidthBytesPerSecond;
  const bandwidthCeiling =
    input.bandwidthBytesPerSecond * input.arithmeticIntensity;
  const attainableFlops =
    Math.min(input.peakFlops, bandwidthCeiling) * utilization;
  return {
    ridgePointFlopsPerByte: ridgePoint,
    bandwidthCeilingFlops: bandwidthCeiling,
    attainableFlops,
    bound:
      input.arithmeticIntensity < ridgePoint
        ? ("memory" as const)
        : ("compute" as const),
  };
}
export interface OccupancyInput {
  registersPerSm: number;
  sharedMemoryBytesPerSm: number;
  maxWarpsPerSm: number;
  registersPerThread: number;
  sharedMemoryBytesPerBlock: number;
  threadsPerBlock: number;
  maxBlocksPerSm: number;
}
export function estimateOccupancy(i: OccupancyInput) {
  const values = Object.values(i);
  if (values.some((v) => !Number.isSafeInteger(v) || v <= 0))
    throw new RangeError("occupancy inputs must be positive integers");
  if (i.threadsPerBlock % 32 !== 0)
    throw new RangeError(
      "threadsPerBlock must be a multiple of warp size (32)",
    );
  const warpsPerBlock = i.threadsPerBlock / 32;
  const registerLimited = Math.floor(
    i.registersPerSm / (i.registersPerThread * i.threadsPerBlock),
  );
  const sharedLimited =
    i.sharedMemoryBytesPerBlock === 0
      ? i.maxBlocksPerSm
      : Math.floor(i.sharedMemoryBytesPerSm / i.sharedMemoryBytesPerBlock);
  const activeBlocks = Math.max(
    0,
    Math.min(
      registerLimited,
      sharedLimited,
      i.maxBlocksPerSm,
      Math.floor(i.maxWarpsPerSm / warpsPerBlock),
    ),
  );
  const activeWarps = activeBlocks * warpsPerBlock;
  return {
    activeBlocks,
    activeWarps,
    occupancy: Math.min(1, activeWarps / i.maxWarpsPerSm),
    limitingResource:
      registerLimited <= sharedLimited && registerLimited <= i.maxBlocksPerSm
        ? ("registers" as const)
        : sharedLimited <= i.maxBlocksPerSm
          ? ("shared-memory" as const)
          : ("block-or-warp-limit" as const),
  };
}
export interface TilingInput {
  m: number;
  n: number;
  k: number;
  tileM: number;
  tileN: number;
  tileK: number;
  elementBytes: number;
}
export function estimateTiledMatmul(i: TilingInput) {
  for (const [key, value] of Object.entries(i))
    if (!Number.isSafeInteger(value) || value <= 0)
      throw new RangeError(`${key} must be a positive integer`);
  const tilesM = Math.ceil(i.m / i.tileM),
    tilesN = Math.ceil(i.n / i.tileN),
    tilesK = Math.ceil(i.k / i.tileK);
  const flops = 2 * i.m * i.n * i.k;
  const outputBytes = i.m * i.n * i.elementBytes;
  const idealTileLoads =
    tilesM *
    tilesN *
    tilesK *
    (i.tileM * i.tileK + i.tileK * i.tileN) *
    i.elementBytes;
  const naiveLoads = (i.m * i.k + i.k * i.n) * tilesM * tilesN * i.elementBytes;
  return {
    tilesM,
    tilesN,
    tilesK,
    totalTiles: tilesM * tilesN * tilesK,
    flops,
    outputBytes,
    estimatedInputBytes: idealTileLoads,
    naiveRepeatedInputBytes: naiveLoads,
    reuseFactor: naiveLoads / Math.max(idealTileLoads, 1),
  };
}
export function estimateCoalescing(
  lanes: number,
  bytesPerElement: number,
  strideElements: number,
  transactionBytes = 128,
) {
  for (const [key, value] of Object.entries({
    lanes,
    bytesPerElement,
    strideElements,
    transactionBytes,
  }))
    if (!Number.isSafeInteger(value) || value <= 0)
      throw new RangeError(`${key} must be a positive integer`);
  const requestedBytes = lanes * bytesPerElement;
  const spanBytes = ((lanes - 1) * strideElements + 1) * bytesPerElement;
  const transactions = Math.ceil(spanBytes / transactionBytes);
  return {
    requestedBytes,
    spanBytes,
    transactions,
    utilization: requestedBytes / (transactions * transactionBytes),
    coalesced: strideElements === 1,
  };
}
export interface MemoryHierarchyLevel {
  name: string;
  role: string;
  relativeCapacity: string;
  latency: string;
  scope: string;
}
export const MEMORY_HIERARCHY: MemoryHierarchyLevel[] = [
  {
    name: "Registers",
    role: "Thread-local operands and accumulators",
    relativeCapacity: "Very small",
    latency: "Lowest",
    scope: "One thread",
  },
  {
    name: "Shared memory",
    role: "Explicitly managed tile reuse and communication",
    relativeCapacity: "Small",
    latency: "Low",
    scope: "Thread block",
  },
  {
    name: "L1 / texture cache",
    role: "Caches selected local/global accesses",
    relativeCapacity: "Small",
    latency: "Low to moderate",
    scope: "SM",
  },
  {
    name: "L2 cache",
    role: "Shared on-chip cache for GPU memory traffic",
    relativeCapacity: "Medium",
    latency: "Moderate",
    scope: "GPU",
  },
  {
    name: "HBM / device memory",
    role: "Weights, KV cache and large tensors",
    relativeCapacity: "Large",
    latency: "Highest of listed levels",
    scope: "GPU device",
  },
];
export interface GpuProfile {
  name: string;
  sms: number;
  memoryGiB: number;
  bandwidthGBs: number;
  peakTflopsFp16: number;
  source: string;
  note: string;
}
export const GPU_PROFILES: GpuProfile[] = [
  {
    name: "Custom / enter your own",
    sms: 1,
    memoryGiB: 1,
    bandwidthGBs: 1,
    peakTflopsFp16: 1,
    source: "User-provided inputs",
    note: "No vendor claim or hardware preset.",
  },
];
