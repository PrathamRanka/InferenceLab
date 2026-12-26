import type { RequestMetric, SimulatedRequest, SimulationResult } from "./types";

function toRequestMetric(request: SimulatedRequest): RequestMetric {
  const ttftMs =
    request.firstTokenAtMs === null
      ? null
      : request.firstTokenAtMs - request.arrivedAtMs;
  const tpotMs =
    request.firstTokenAtMs === null ||
    request.completedAtMs === null ||
    request.outputTokens < 2
      ? null
      : (request.completedAtMs - request.firstTokenAtMs) / (request.outputTokens - 1);
  const endToEndMs =
    request.completedAtMs === null ? null : request.completedAtMs - request.arrivedAtMs;
  return { requestId: request.id, ttftMs, tpotMs, endToEndMs };
}

export function buildSimulationResult(
  seed: number,
  durationMs: number,
  requests: readonly SimulatedRequest[],
  totalOutputTokens: number,
): SimulationResult {
  const completed = requests.filter((request) => request.completedAtMs !== null);
  const queueTime = requests.reduce((sum, request) => sum + request.queueTimeMs, 0);
  return {
    seed,
    simulatedDurationMs: durationMs,
    generatedRequests: requests.length,
    completedRequests: completed.length,
    totalOutputTokens,
    throughputTokensPerSecond: (totalOutputTokens / durationMs) * 1000,
    averageQueueTimeMs: requests.length ? queueTime / requests.length : 0,
    requestMetrics: requests.map(toRequestMetric),
  };
}
