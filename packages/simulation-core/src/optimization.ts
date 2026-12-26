export type OptimizationLabId =
  | "quantization"
  | "speculative-decoding"
  | "prefix-caching"
  | "chunked-prefill"
  | "lora-routing"
  | "disaggregation"
  | "moe-routing";

export interface ExperimentValues {
  [key: string]: number;
}

export interface ExperimentMetric {
  label: string;
  value: number;
  unit: string;
}

export interface OptimizationResult {
  metrics: ExperimentMetric[];
  explanation: string;
  formula: string;
  fidelity: "Analytical estimate";
}

function positive(values: ExperimentValues, key: string): number {
  const value = values[key];
  if (!Number.isFinite(value) || value <= 0)
    throw new RangeError(`${key} must be a positive finite number.`);
  return value;
}

function fraction(values: ExperimentValues, key: string): number {
  const value = values[key];
  if (!Number.isFinite(value) || value < 0 || value > 1)
    throw new RangeError(`${key} must be between 0 and 1.`);
  return value;
}

/**
 * Transparent educational models for common inference optimizations.
 * All rates and capacities are user-supplied assumptions, not measured runtime data.
 */
export function calculateOptimizationExperiment(
  lab: OptimizationLabId,
  values: ExperimentValues,
): OptimizationResult {
  if (lab === "quantization") {
    const parametersB = positive(values, "parametersB");
    const sourceBits = positive(values, "sourceBits");
    const targetBits = positive(values, "targetBits");
    const groupSize = positive(values, "groupSize");
    const scaleBits = positive(values, "scaleBits");
    const sourceGiB = (parametersB * 1e9 * sourceBits) / 8 / 1024 ** 3;
    const packedGiB = (parametersB * 1e9 * targetBits) / 8 / 1024 ** 3;
    const groups = Math.ceil((parametersB * 1e9) / groupSize);
    const metadataGiB = (groups * scaleBits) / 8 / 1024 ** 3;
    const quantizedGiB = packedGiB + metadataGiB;
    return {
      metrics: [
        { label: "Source weight storage", value: sourceGiB, unit: "GiB" },
        { label: "Quantized + scale storage", value: quantizedGiB, unit: "GiB" },
        {
          label: "Estimated storage reduction",
          value: (1 - quantizedGiB / sourceGiB) * 100,
          unit: "%",
        },
      ],
      explanation:
        "This estimate includes one scale value per group. It excludes zero-points, packing alignment, outlier handling, activation quantization and runtime workspaces. Lower storage does not guarantee faster inference or unchanged model quality.",
      formula:
        "parameters × target bits ÷ 8 + (parameters ÷ group size) × scale bits ÷ 8",
      fidelity: "Analytical estimate",
    };
  }

  if (lab === "speculative-decoding") {
    const draftTokens = positive(values, "draftTokens");
    const acceptance = fraction(values, "acceptanceRate");
    const draftMs = positive(values, "draftMsPerToken");
    const targetMs = positive(values, "targetMsPerToken");
    const verifyMs = positive(values, "verifyMs");
    const expectedAccepted =
      Array.from(
        { length: draftTokens },
        (_, index) => acceptance ** (index + 1),
      ).reduce((sum, value) => sum + value, 0) +
      acceptance ** draftTokens;
    const baselineMs = (draftTokens + 1) * targetMs;
    const speculativeMs = draftTokens * draftMs + verifyMs;
    const speedup = baselineMs / speculativeMs;
    return {
      metrics: [
        { label: "Expected tokens per round", value: expectedAccepted, unit: "tokens" },
        { label: "Baseline round time", value: baselineMs, unit: "ms" },
        { label: "Draft + verify round time", value: speculativeMs, unit: "ms" },
        { label: "Analytical speedup", value: speedup, unit: "×" },
      ],
      explanation:
        "The model treats each draft token as independently accepted with the supplied probability and adds one bonus target token when all drafts are accepted. Real acceptance is correlated and verifier cost depends on model, batch and hardware.",
      formula:
        "expected accepted = Σ acceptance^i + acceptance^k; speedup ≈ baseline target time ÷ (draft time + verify time)",
      fidelity: "Analytical estimate",
    };
  }

  if (lab === "prefix-caching") {
    const requests = positive(values, "requests");
    const prefixTokens = positive(values, "prefixTokens");
    const hitRate = fraction(values, "hitRate");
    const capacity = positive(values, "capacityTokens");
    const prefillRate = positive(values, "prefillRate");
    const reusable = Math.min(prefixTokens, capacity);
    const hits = requests * hitRate;
    const savedTokens = hits * reusable;
    const savedMs = savedTokens / prefillRate;
    return {
      metrics: [
        { label: "Expected cache hits", value: hits, unit: "requests" },
        { label: "Prefill tokens avoided", value: savedTokens, unit: "tokens" },
        { label: "Prefill time avoided", value: savedMs, unit: "ms" },
        { label: "Reusable prefix per hit", value: reusable, unit: "tokens" },
      ],
      explanation:
        "This idealized model assumes a hit reuses the entire prefix that fits in the configured capacity. It excludes hash lookup, eviction, transfer, partial-prefix matching and cache warm-up.",
      formula: "requests × hit rate × min(prefix tokens, cache capacity)",
      fidelity: "Analytical estimate",
    };
  }

  if (lab === "chunked-prefill") {
    const promptTokens = positive(values, "promptTokens");
    const chunkTokens = positive(values, "chunkTokens");
    const prefillRate = positive(values, "prefillRate");
    const decodeStepMs = positive(values, "decodeStepMs");
    const chunks = Math.ceil(promptTokens / chunkTokens);
    const prefillMs = promptTokens / prefillRate;
    const maxChunkMs = Math.min(promptTokens, chunkTokens) / prefillRate;
    return {
      metrics: [
        { label: "Prefill chunks", value: chunks, unit: "chunks" },
        { label: "Total prefill work", value: prefillMs, unit: "ms" },
        { label: "Largest chunk service time", value: maxChunkMs, unit: "ms" },
        { label: "Decode step reference", value: decodeStepMs, unit: "ms" },
      ],
      explanation:
        "Chunking does not remove prompt computation in this model. It limits the size of one prefill scheduling unit, creating opportunities to interleave decode work. Scheduler overhead and real GPU efficiency are not modeled.",
      formula:
        "chunks = ceil(prompt tokens ÷ chunk tokens); largest chunk time = min(prompt, chunk) ÷ prefill rate",
      fidelity: "Analytical estimate",
    };
  }

  if (lab === "lora-routing") {
    const workers = positive(values, "workers");
    const adapters = positive(values, "adapters");
    const budgetMb = positive(values, "adapterBudgetMb");
    const adapterMb = positive(values, "adapterSizeMb");
    const requests = positive(values, "requests");
    const loadMs = positive(values, "adapterLoadMs");
    const residentPerWorker = Math.floor(budgetMb / adapterMb);
    if (residentPerWorker < 1)
      throw new RangeError("Adapter budget must fit at least one adapter per worker.");
    const totalSlots = residentPerWorker * workers;
    const hitRate = Math.min(1, totalSlots / adapters);
    const expectedMisses = requests * (1 - hitRate);
    return {
      metrics: [
        { label: "Resident adapter slots", value: totalSlots, unit: "adapters" },
        { label: "Idealized locality hit rate", value: hitRate * 100, unit: "%" },
        { label: "Expected adapter loads", value: expectedMisses, unit: "loads" },
        {
          label: "Estimated load overhead",
          value: expectedMisses * loadMs,
          unit: "ms",
        },
      ],
      explanation:
        "This capacity-only model assumes adapter slots are evenly available across workers and requests are uniformly distributed. It does not simulate a cache eviction policy, queue load or adapter popularity skew. Routing to a worker with the adapter resident can avoid a load.",
      formula: "slots = workers × floor(adapter memory budget ÷ adapter size)",
      fidelity: "Analytical estimate",
    };
  }

  if (lab === "disaggregation") {
    const promptTokens = positive(values, "promptTokens");
    const outputTokens = positive(values, "outputTokens");
    const prefillWorkers = positive(values, "prefillWorkers");
    const decodeWorkers = positive(values, "decodeWorkers");
    const prefillRate = positive(values, "prefillRate");
    const decodeRate = positive(values, "decodeRate");
    const kvTransferMb = positive(values, "kvTransferMb");
    const bandwidthGbps = positive(values, "bandwidthGbps");
    const transferLatencyMs = positive(values, "transferLatencyMs");
    const prefillMs = promptTokens / (prefillWorkers * prefillRate);
    const decodeMs = outputTokens / (decodeWorkers * decodeRate);
    const transferMs =
      transferLatencyMs + (kvTransferMb / (bandwidthGbps * 125)) * 1000;
    return {
      metrics: [
        { label: "Prefill pool service estimate", value: prefillMs, unit: "ms" },
        { label: "Decode pool service estimate", value: decodeMs, unit: "ms" },
        { label: "KV transfer estimate", value: transferMs, unit: "ms" },
        {
          label: "Sum of stage estimates",
          value: prefillMs + transferMs + decodeMs,
          unit: "ms",
        },
      ],
      explanation:
        "The model divides stage work by the configured worker counts and adds one KV transfer. It excludes queueing, parallel request overlap, network contention, protocol overhead and worker heterogeneity.",
      formula:
        "prompt ÷ (prefill workers × rate) + transfer latency + KV MiB ÷ (Gbps × 125 MB/s) × 1000 + output ÷ (decode workers × rate)",
      fidelity: "Analytical estimate",
    };
  }

  const tokens = positive(values, "tokens");
  const experts = positive(values, "experts");
  const topK = positive(values, "topK");
  const capacityFactor = positive(values, "capacityFactor");
  const skew = positive(values, "skewFactor");
  if (topK > experts) throw new RangeError("topK cannot exceed the number of experts.");
  const assignments = tokens * topK;
  const idealPerExpert = assignments / experts;
  const capacityPerExpert = Math.ceil(idealPerExpert * capacityFactor);
  const estimatedPeak = idealPerExpert * skew;
  const overflow = Math.max(0, estimatedPeak - capacityPerExpert);
  return {
    metrics: [
      { label: "Token-to-expert assignments", value: assignments, unit: "assignments" },
      { label: "Ideal assignments per expert", value: idealPerExpert, unit: "tokens" },
      { label: "Capacity per expert", value: capacityPerExpert, unit: "tokens" },
      { label: "Estimated peak overflow", value: overflow, unit: "tokens" },
    ],
    explanation:
      "This simplified load model applies a user-controlled skew factor to the ideal average expert load. It is not a learned router and does not model token dropping, rerouting, all-to-all communication or real expert popularity distributions.",
    formula:
      "assignments = tokens × top-k; capacity = ceil(assignments ÷ experts × capacity factor)",
    fidelity: "Analytical estimate",
  };
}
