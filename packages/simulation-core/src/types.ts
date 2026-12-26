export type PrecisionBits = 4 | 8 | 16 | 32;

export interface KvCacheInput {
  layers: number;
  sequences: number;
  contextLength: number;
  kvHeads: number;
  headDimension: number;
  bitsPerElement: PrecisionBits;
}

export interface SimulationRequest {
  seed: number;
  durationMs: number;
  requestRate: number;
  promptLength: number;
  outputLength: number;
  maxBatchSize: number;
  prefillTokensPerMs: number;
  decodeTokensPerMs: number;
  maxConcurrentRequests: number;
}

export interface SimulatedRequest {
  id: string;
  arrivedAtMs: number;
  firstTokenAtMs: number | null;
  completedAtMs: number | null;
  promptTokens: number;
  outputTokens: number;
  generatedTokens: number;
  queueTimeMs: number;
}

export interface RequestMetric {
  requestId: string;
  ttftMs: number | null;
  tpotMs: number | null;
  endToEndMs: number | null;
}

export interface SimulationResult {
  seed: number;
  simulatedDurationMs: number;
  generatedRequests: number;
  completedRequests: number;
  totalOutputTokens: number;
  throughputTokensPerSecond: number;
  averageQueueTimeMs: number;
  requestMetrics: RequestMetric[];
}

export interface SimulationProgress {
  simulatedTimeMs: number;
  generatedRequests: number;
  queuedRequests: number;
  activeRequests: number;
  completedRequests: number;
  outputTokens: number;
  event: string;
}

export interface WorkloadEvent {
  id: number;
  atMs: number;
  type: "arrival" | "prefill-complete" | "decode-token";
  requestId: string;
}
