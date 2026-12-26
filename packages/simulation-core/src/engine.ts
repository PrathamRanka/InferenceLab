import { EventQueue } from "./event-queue";
import { buildSimulationResult } from "./metrics";
import { createSeededRandom } from "./random";
import type {
  SimulatedRequest,
  SimulationProgress,
  SimulationRequest,
  SimulationResult,
  WorkloadEvent,
} from "./types";
import { validateSimulationRequest } from "./validate";

export interface SimulationOptions {
  onProgress?: (progress: SimulationProgress) => void;
  progressEveryEvents?: number;
  yieldEveryEvents?: number;
  shouldCancel?: () => boolean;
}

export class SimulationCancelledError extends Error {
  constructor() {
    super("Simulation cancelled.");
    this.name = "SimulationCancelledError";
  }
}

/**
 * Deterministic, intentionally simplified single-device serving model.
 * It models Poisson arrivals, FIFO batching, a shared prefill stage and token-by-token decode.
 * It does not model real GPU kernels, KV memory capacity, preemption, network overhead or hardware contention.
 * Rates are input assumptions, not measured GPU performance.
 *
 * The asynchronous event-loop yield is intentional: workers must be able to
 * receive CANCEL messages while a simulation is running.
 */
export async function runServingSimulation(
  config: SimulationRequest,
  options: SimulationOptions = {},
): Promise<SimulationResult> {
  validateSimulationRequest(config);
  const random = createSeededRandom(config.seed);
  const events = new EventQueue();
  const requests = new Map<string, SimulatedRequest>();
  const pendingIds: string[] = [];
  const activeIds = new Set<string>();
  let nextEventId = 0;
  let nextRequestId = 1;
  let nowMs = 0;
  let totalOutputTokens = 0;
  let completedRequests = 0;
  let processedEvents = 0;
  let nextArrivalMs = 0;
  const progressEvery = Math.max(1, options.progressEveryEvents ?? 100);
  const yieldEvery = Math.max(1, options.yieldEveryEvents ?? 250);

  const schedule = (event: Omit<WorkloadEvent, "id">): void => {
    events.push({ ...event, id: nextEventId++ });
  };

  while (nextArrivalMs < config.durationMs) {
    const uniform = Math.max(Number.EPSILON, 1 - random.next());
    nextArrivalMs += (-Math.log(uniform) / config.requestRate) * 1000;
    if (nextArrivalMs >= config.durationMs) break;
    schedule({
      atMs: nextArrivalMs,
      type: "arrival",
      requestId: `req-${nextRequestId++}`,
    });
  }

  const emitProgress = (event: string): void => {
    options.onProgress?.({
      simulatedTimeMs: nowMs,
      generatedRequests: requests.size,
      queuedRequests: pendingIds.length,
      activeRequests: activeIds.size,
      completedRequests,
      outputTokens: totalOutputTokens,
      event,
    });
  };

  const startAvailableRequests = (): void => {
    const availableSlots = config.maxConcurrentRequests - activeIds.size;
    if (availableSlots <= 0 || pendingIds.length === 0) return;
    const batchSize = Math.min(config.maxBatchSize, availableSlots, pendingIds.length);
    const selected = pendingIds.splice(0, batchSize);
    const prefillTimeMs =
      config.promptLength / config.prefillTokensPerMs / selected.length;

    for (const requestId of selected) {
      const request = requests.get(requestId);
      if (!request) continue;
      activeIds.add(requestId);
      request.queueTimeMs = nowMs - request.arrivedAtMs;
      schedule({ atMs: nowMs + prefillTimeMs, type: "prefill-complete", requestId });
    }
  };

  while (events.size > 0) {
    if (options.shouldCancel?.()) throw new SimulationCancelledError();
    const event = events.pop();
    if (!event) break;
    nowMs = event.atMs;
    if (nowMs > config.durationMs + 60_000) break;

    if (event.type === "arrival") {
      const request: SimulatedRequest = {
        id: event.requestId,
        arrivedAtMs: event.atMs,
        firstTokenAtMs: null,
        completedAtMs: null,
        promptTokens: config.promptLength,
        outputTokens: config.outputLength,
        generatedTokens: 0,
        queueTimeMs: 0,
      };
      requests.set(request.id, request);
      pendingIds.push(request.id);
      startAvailableRequests();
    } else if (event.type === "prefill-complete") {
      const request = requests.get(event.requestId);
      if (request && request.completedAtMs === null) {
        request.firstTokenAtMs = nowMs;
        schedule({
          atMs: nowMs + 1000 / config.decodeTokensPerMs,
          type: "decode-token",
          requestId: request.id,
        });
      }
    } else {
      const request = requests.get(event.requestId);
      if (request && request.completedAtMs === null) {
        request.generatedTokens += 1;
        totalOutputTokens += 1;
        if (request.generatedTokens === request.outputTokens) {
          request.completedAtMs = nowMs;
          completedRequests += 1;
          activeIds.delete(request.id);
          startAvailableRequests();
        } else {
          schedule({
            atMs: nowMs + 1000 / config.decodeTokensPerMs,
            type: "decode-token",
            requestId: request.id,
          });
        }
      }
    }

    processedEvents += 1;
    if (processedEvents % progressEvery === 0) emitProgress(event.type);
    if (processedEvents % yieldEvery === 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  }

  if (processedEvents > 0 && processedEvents % progressEvery !== 0)
    emitProgress("complete");
  if (options.shouldCancel?.()) throw new SimulationCancelledError();
  return buildSimulationResult(
    config.seed,
    config.durationMs,
    [...requests.values()],
    totalOutputTokens,
  );
}
