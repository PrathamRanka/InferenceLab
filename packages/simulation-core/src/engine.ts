import { EventQueue } from "./event-queue";
import { buildSimulationResult } from "./metrics";
import { createSeededRandom } from "./random";
import { selectFifoBatch } from "./scheduler";
import { validateSimulationRequest } from "./validate";
import type { SimulatedRequest, SimulationProgress, SimulationRequest, SimulationResult, WorkloadEvent } from "./types";

export interface SimulationOptions {
  onProgress?: (progress: SimulationProgress) => void;
  progressEveryEvents?: number;
}

/**
 * Deterministic, intentionally simplified single-device serving model.
 * It models Poisson arrivals, FIFO batching, a shared prefill stage and token-by-token decode.
 * It does not model real GPU kernels, KV memory capacity, preemption, network overhead or hardware contention.
 * Rates are input assumptions, not measured GPU performance.
 */
export function runServingSimulation(config: SimulationRequest, options: SimulationOptions = {}): SimulationResult {
  validateSimulationRequest(config);
  const random = createSeededRandom(config.seed);
  const events = new EventQueue();
  const requests = new Map<string, SimulatedRequest>();
  const pendingIds: string[] = [];
  const activeIds = new Set<string>();
  let nextEventId = 0;
  let nowMs = 0;
  let totalOutputTokens = 0;
  let processedEvents = 0;
  let nextArrivalMs = 0;
  const progressEvery = Math.max(1, options.progressEveryEvents ?? 100);

  const schedule = (event: Omit<WorkloadEvent, "id">): void => {
    events.push({ ...event, id: nextEventId++ });
  };

  while (nextArrivalMs < config.durationMs) {
    const uniform = Math.max(Number.EPSILON, 1 - random.next());
    nextArrivalMs += (-Math.log(uniform) / config.requestRate) * 1000;
    if (nextArrivalMs >= config.durationMs) break;
    schedule({ atMs: nextArrivalMs, type: "arrival", requestId: `req-${requests.size + pendingIds.length + 1}` });
  }

  const startAvailableRequests = (): void => {
    const availableSlots = config.maxConcurrentRequests - activeIds.size;
    if (availableSlots <= 0 || pendingIds.length === 0) return;

    const batchSize = Math.min(config.maxBatchSize, availableSlots);
    const selected = pendingIds.splice(0, batchSize);
    const prefillTimeMs = (config.promptLength / config.prefillTokensPerMs) / selected.length;

    for (const requestId of selected) {
      const request = requests.get(requestId);
      if (!request) continue;
      activeIds.add(requestId);
      request.queueTimeMs = nowMs - request.arrivedAtMs;
      schedule({ atMs: nowMs + prefillTimeMs, type: "prefill-complete", requestId });
    }
  };

  while (events.size > 0) {
    const event = events.pop();
    if (!event) break;
    nowMs = event.atMs;
    if (nowMs > config.durationMs + 60_000) break;

    if (event.type === "arrival") {
      const request: SimulatedRequest = {
        id: event.requestId, arrivedAtMs: event.atMs, firstTokenAtMs: null, completedAtMs: null,
        promptTokens: config.promptLength, outputTokens: config.outputLength, generatedTokens: 0, queueTimeMs: 0,
      };
      requests.set(request.id, request);
      pendingIds.push(request.id);
      startAvailableRequests();
    } else if (event.type === "prefill-complete") {
      const request = requests.get(event.requestId);
      if (!request || request.completedAtMs !== null) continue;
      request.firstTokenAtMs = nowMs;
      schedule({ atMs: nowMs + 1000 / config.decodeTokensPerMs, type: "decode-token", requestId: request.id });
    } else if (event.type === "decode-token") {
      const request = requests.get(event.requestId);
      if (!request || request.completedAtMs !== null) continue;
      request.generatedTokens += 1;
      totalOutputTokens += 1;
      if (request.generatedTokens === request.outputTokens) {
        request.completedAtMs = nowMs;
        activeIds.delete(request.id);
        startAvailableRequests();
      } else {
        schedule({ atMs: nowMs + 1000 / config.decodeTokensPerMs, type: "decode-token", requestId: request.id });
      }
    }

    processedEvents += 1;
    if (options.onProgress && processedEvents % progressEvery === 0) {
      options.onProgress({
        simulatedTimeMs: nowMs,
        generatedRequests: requests.size,
        queuedRequests: pendingIds.length,
        activeRequests: activeIds.size,
        completedRequests: [...requests.values()].filter((request) => request.completedAtMs !== null).length,
        outputTokens: totalOutputTokens,
        event: event.type,
      });
    }
  }

  return buildSimulationResult(config.seed, config.durationMs, [...requests.values()], totalOutputTokens);
}
