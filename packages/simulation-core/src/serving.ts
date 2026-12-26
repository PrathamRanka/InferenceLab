export type BatchingPolicy = "static" | "continuous";
export interface ServingRequestInput {
  id: string;
  arrivalMs: number;
  promptTokens: number;
  outputTokens: number;
}
export interface ServingConfig {
  policy: BatchingPolicy;
  maxBatchSize: number;
  prefillTokensPerMs: number;
  decodeTokensPerMs: number;
  maxActiveSequences: number;
  kvCapacityBlocks: number;
  blockTokens: number;
  admissionControl: boolean;
  preemptOnPressure: boolean;
}
export interface ServingTraceEvent {
  atMs: number;
  requestId: string;
  stage:
    | "arrived"
    | "queued"
    | "admitted"
    | "prefill"
    | "decode"
    | "preempted"
    | "completed"
    | "rejected";
  detail: string;
}
export interface ServingRequestMetric {
  id: string;
  ttftMs: number | null;
  tpotMs: number | null;
  itlMs: number | null;
  e2eMs: number | null;
  queueMs: number;
  status: "completed" | "rejected" | "unfinished";
}
export interface ServingResult {
  policy: BatchingPolicy;
  metrics: ServingRequestMetric[];
  events: ServingTraceEvent[];
  throughputTokensPerSecond: number;
  p50E2eMs: number | null;
  p95E2eMs: number | null;
  peakActive: number;
  peakKvBlocks: number;
  rejected: number;
  notes: string[];
}
function positive(n: number, name: string) {
  if (!Number.isFinite(n) || n <= 0)
    throw new RangeError(`${name} must be positive and finite`);
}
function percentile(values: number[], p: number): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)];
}
export function estimateKvBlocks(
  promptTokens: number,
  outputTokens: number,
  blockTokens: number,
) {
  positive(promptTokens, "promptTokens");
  positive(outputTokens, "outputTokens");
  positive(blockTokens, "blockTokens");
  return Math.ceil((promptTokens + outputTokens) / blockTokens);
}
/** Deterministic educational scheduler. It models one shared prefill/decode device, not GPU kernel execution. */
export function simulateServing(
  requests: ServingRequestInput[],
  config: ServingConfig,
): ServingResult {
  positive(config.maxBatchSize, "maxBatchSize");
  positive(config.prefillTokensPerMs, "prefillTokensPerMs");
  positive(config.decodeTokensPerMs, "decodeTokensPerMs");
  positive(config.maxActiveSequences, "maxActiveSequences");
  positive(config.kvCapacityBlocks, "kvCapacityBlocks");
  positive(config.blockTokens, "blockTokens");
  const sorted = [...requests].sort(
    (a, b) => a.arrivalMs - b.arrivalMs || a.id.localeCompare(b.id),
  );
  const ids = new Set<string>();
  for (const r of sorted) {
    if (!r.id || ids.has(r.id))
      throw new RangeError("request IDs must be non-empty and unique");
    ids.add(r.id);
    if (!Number.isFinite(r.arrivalMs) || r.arrivalMs < 0)
      throw new RangeError("arrivalMs must be non-negative");
    positive(r.promptTokens, "promptTokens");
    positive(r.outputTokens, "outputTokens");
  }
  const events: ServingTraceEvent[] = [],
    metrics: ServingRequestMetric[] = [];
  let now = 0,
    active = 0,
    peakActive = 0,
    usedBlocks = 0,
    peakKvBlocks = 0,
    outputTokens = 0,
    rejected = 0;
  const pending: ServingRequestInput[] = [];
  const state = new Map<
    string,
    {
      arrival: number;
      first: number | null;
      done: number | null;
      tokenTimes: number[];
      queue: number;
      blocks: number;
      status: "completed" | "rejected" | "unfinished";
    }
  >();
  const emit = (
    atMs: number,
    requestId: string,
    stage: ServingTraceEvent["stage"],
    detail: string,
  ) => events.push({ atMs, requestId, stage, detail });
  const processCompletion = (
    r: ServingRequestInput,
    s: NonNullable<ReturnType<typeof state.get>>,
  ) => {
    const decodeMs = 1000 / config.decodeTokensPerMs;
    for (let token = 0; token < r.outputTokens; token++) {
      now += decodeMs;
      s.tokenTimes.push(now);
      outputTokens++;
      emit(
        now,
        r.id,
        "decode",
        `Generated token ${token + 1}/${r.outputTokens}`,
      );
    }
    s.done = now;
    s.status = "completed";
    active--;
    usedBlocks -= s.blocks;
    emit(now, r.id, "completed", "KV blocks released");
  };
  let cursor = 0;
  while (cursor < sorted.length || pending.length || active > 0) {
    if (
      cursor < sorted.length &&
      ((!pending.length && active === 0) || sorted[cursor].arrivalMs > now)
    )
      now = Math.max(now, sorted[cursor].arrivalMs);
    while (cursor < sorted.length && sorted[cursor].arrivalMs <= now) {
      const r = sorted[cursor++];
      pending.push(r);
      state.set(r.id, {
        arrival: r.arrivalMs,
        first: null,
        done: null,
        tokenTimes: [],
        queue: 0,
        blocks: estimateKvBlocks(
          r.promptTokens,
          r.outputTokens,
          config.blockTokens,
        ),
        status: "unfinished",
      });
      emit(now, r.id, "arrived", "Request entered the system");
      emit(now, r.id, "queued", "Waiting for scheduler");
    }
    const batchLimit =
      config.policy === "static"
        ? config.maxBatchSize
        : Math.min(config.maxBatchSize, config.maxActiveSequences - active);
    const batch: ServingRequestInput[] = [];
    while (
      pending.length &&
      batch.length < batchLimit &&
      active < config.maxActiveSequences
    ) {
      const r = pending[0],
        s = state.get(r.id)!;
      if (usedBlocks + s.blocks > config.kvCapacityBlocks) {
        if (config.preemptOnPressure && active > 0) {
          const victim = sorted.find(
            (x) =>
              state.get(x.id)?.status === "unfinished" &&
              state.get(x.id)?.first !== null,
          );
          if (victim) {
            const v = state.get(victim.id)!;
            v.status = "unfinished";
            active--;
            usedBlocks -= v.blocks;
            v.first = null;
            emit(
              now,
              victim.id,
              "preempted",
              "Released KV blocks under capacity pressure",
            );
          }
        }
        if (usedBlocks + s.blocks > config.kvCapacityBlocks) {
          if (config.admissionControl) {
            pending.shift();
            s.status = "rejected";
            rejected++;
            emit(now, r.id, "rejected", "Insufficient KV block capacity");
            continue;
          }
          break;
        }
      }
      pending.shift();
      batch.push(r);
      s.queue = now - s.arrival;
      s.blocks = estimateKvBlocks(
        r.promptTokens,
        r.outputTokens,
        config.blockTokens,
      );
      usedBlocks += s.blocks;
      active++;
      peakActive = Math.max(peakActive, active);
      peakKvBlocks = Math.max(peakKvBlocks, usedBlocks);
      emit(now, r.id, "admitted", `Reserved ${s.blocks} KV blocks`);
    }
    if (batch.length) {
      const batchPrompt = batch.reduce((sum, r) => sum + r.promptTokens, 0);
      const prefillDuration = batchPrompt / config.prefillTokensPerMs;
      now += prefillDuration;
      for (const r of batch) {
        const s = state.get(r.id)!;
        s.first = now;
        emit(
          now,
          r.id,
          "prefill",
          `Processed ${r.promptTokens} prompt tokens in shared batch`,
        );
      }
      // Static batches hold the batch until every sequence completes. Continuous batches
      // admit new work after each sequence completes, approximated at sequence granularity.
      for (const r of batch) processCompletion(r, state.get(r.id)!);
      continue;
    }
    if (cursor < sorted.length && !pending.length) continue;
    if (pending.length && !config.admissionControl) {
      // avoid deadlock if capacity cannot fit any queued request
      const r = pending.shift()!,
        s = state.get(r.id)!;
      s.status = "rejected";
      rejected++;
      emit(
        now,
        r.id,
        "rejected",
        "Queue cannot make progress within configured capacity",
      );
    }
  }
  for (const r of sorted) {
    const s = state.get(r.id)!;
    metrics.push({
      id: r.id,
      ttftMs: s.first === null ? null : s.first - s.arrival,
      tpotMs:
        s.first === null || r.outputTokens < 2
          ? null
          : (s.done! - s.first) / (r.outputTokens - 1),
      itlMs:
        s.first === null || r.outputTokens < 2
          ? null
          : (s.done! - s.first) / (r.outputTokens - 1),
      e2eMs: s.done === null ? null : s.done - s.arrival,
      queueMs: s.queue,
      status: s.status,
    });
  }
  const completed = metrics.filter((m) => m.status === "completed");
  const e2e = completed.map((m) => m.e2eMs!);
  const duration = Math.max(0, now - (sorted[0]?.arrivalMs ?? 0));
  return {
    policy: config.policy,
    metrics,
    events,
    throughputTokensPerSecond: duration ? outputTokens / (duration / 1000) : 0,
    p50E2eMs: percentile(e2e, 0.5),
    p95E2eMs: percentile(e2e, 0.95),
    peakActive,
    peakKvBlocks,
    rejected,
    notes: [
      "Educational discrete scheduler, not a GPU or engine benchmark.",
      "Static and continuous policies are represented at sequence admission granularity; continuous token-interleaving is simplified.",
      "Prefill and decode rates are user-supplied assumptions. Communication, kernel launch and allocator costs are excluded.",
    ],
  };
}
