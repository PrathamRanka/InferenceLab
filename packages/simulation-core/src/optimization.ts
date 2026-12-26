export type OptimizationLabId =
  | "quantization"
  | "speculative-decoding"
  | "prefix-caching"
  | "chunked-prefill"
  | "lora-routing"
  | "disaggregation"
  | "moe-routing"
  | "activation-quantization"
  | "parallelism"
  | "pipeline-parallelism"
  | "batching-comparison"
  | "cost-tradeoff";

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

  if (lab === "activation-quantization") {
    const elementsM = positive(values, "elementsM");
    const sourceBits = positive(values, "sourceBits");
    const targetBits = positive(values, "targetBits");
    const groupSize = positive(values, "groupSize");
    const scaleBits = positive(values, "scaleBits");
    const bandwidthGbps = positive(values, "bandwidthGbps");
    const quantizationOverheadMs = positive(values, "quantizationOverheadMs");
    if (targetBits >= sourceBits) {
      throw new RangeError("Target precision must be lower than source precision.");
    }
    const elements = elementsM * 1e6;
    const sourceBytes = (elements * sourceBits) / 8;
    const packedBytes = (elements * targetBits) / 8;
    const scaleBytes = (Math.ceil(elements / groupSize) * scaleBits) / 8;
    const quantizedBytes = packedBytes + scaleBytes;
    const baselineTransferMs = (sourceBytes / (bandwidthGbps * 125_000_000)) * 1000;
    const quantizedTransferMs = (quantizedBytes / (bandwidthGbps * 125_000_000)) * 1000;
    const quantizedTotalMs = quantizedTransferMs + quantizationOverheadMs;
    const levels = 2 ** targetBits - 1;
    const relativeRmsErrorPercent = (2 / levels / Math.sqrt(12)) * 100;
    return {
      metrics: [
        {
          label: "Source activation storage",
          value: sourceBytes / 1024 ** 2,
          unit: "MiB",
        },
        {
          label: "Quantized + scale storage",
          value: quantizedBytes / 1024 ** 2,
          unit: "MiB",
        },
        {
          label: "Storage reduction",
          value: (1 - quantizedBytes / sourceBytes) * 100,
          unit: "%",
        },
        { label: "Baseline transfer estimate", value: baselineTransferMs, unit: "ms" },
        { label: "Quantized transfer + overhead", value: quantizedTotalMs, unit: "ms" },
        {
          label: "Uniform quantizer relative RMS error proxy",
          value: relativeRmsErrorPercent,
          unit: "%",
        },
      ],
      explanation:
        "This is a uniform symmetric quantizer proxy over a user-supplied normalized range. It estimates storage and bandwidth time, not model accuracy. It excludes calibration distributions, clipping, outliers, fused kernels, dequantization placement and hardware-specific INT throughput.",
      formula:
        "quantized bytes = elements × target bits ÷ 8 + ceil(elements ÷ group size) × scale bits ÷ 8; transfer time = bytes ÷ assumed bandwidth + quantization overhead",
      fidelity: "Analytical estimate",
    };
  }

  if (lab === "parallelism") {
    const workTflops = positive(values, "workTflops");
    const gpuCount = positive(values, "gpuCount");
    const tpDegree = positive(values, "tpDegree");
    const computeTflopsPerGpu = positive(values, "computeTflopsPerGpu");
    const layers = positive(values, "layers");
    const communicationMbPerLayer = positive(values, "communicationMbPerLayer");
    const interconnectGbps = positive(values, "interconnectGbps");
    const collectiveLatencyMs = positive(values, "collectiveLatencyMs");
    if (tpDegree > gpuCount) {
      throw new RangeError("Tensor-parallel degree cannot exceed available GPUs.");
    }
    const baselineMs = (workTflops / computeTflopsPerGpu) * 1000;
    const parallelComputeMs = (workTflops / (computeTflopsPerGpu * tpDegree)) * 1000;
    const transferMs = (communicationMbPerLayer / (interconnectGbps * 125)) * 1000;
    const communicationMs = layers * (collectiveLatencyMs + transferMs);
    const parallelTotalMs = parallelComputeMs + communicationMs;
    return {
      metrics: [
        { label: "Single-GPU compute estimate", value: baselineMs, unit: "ms" },
        { label: "Sharded compute estimate", value: parallelComputeMs, unit: "ms" },
        {
          label: "Collective communication estimate",
          value: communicationMs,
          unit: "ms",
        },
        { label: "Parallel total estimate", value: parallelTotalMs, unit: "ms" },
        {
          label: "Estimated speedup vs one GPU",
          value: baselineMs / parallelTotalMs,
          unit: "×",
        },
      ],
      explanation:
        "This idealized tensor-parallel model divides compute evenly across the selected degree and adds one collective per layer. It excludes imbalance, overlap, topology, contention, memory capacity, kernel efficiency and pipeline parallelism. More GPUs can be slower when communication dominates.",
      formula:
        "parallel time = compute work ÷ (per-GPU throughput × TP degree) + layers × (collective latency + communication bytes ÷ link bandwidth)",
      fidelity: "Analytical estimate",
    };
  }

  if (lab === "pipeline-parallelism") {
    const workTflops = positive(values, "workTflops");
    const microbatches = positive(values, "microbatches");
    const pipelineStages = positive(values, "pipelineStages");
    const gpuCount = positive(values, "gpuCount");
    const computeTflopsPerGpu = positive(values, "computeTflopsPerGpu");
    const communicationMbPerBoundary = positive(values, "communicationMbPerBoundary");
    const interconnectGbps = positive(values, "interconnectGbps");
    const linkLatencyMs = positive(values, "linkLatencyMs");
    if (pipelineStages > gpuCount) {
      throw new RangeError("Pipeline stages cannot exceed available GPUs.");
    }
    const baselineMs = ((workTflops * microbatches) / computeTflopsPerGpu) * 1000;
    const stageComputeMs = (workTflops / pipelineStages / computeTflopsPerGpu) * 1000;
    const pipelineComputeMs = stageComputeMs * (microbatches + pipelineStages - 1);
    const transferMs = (communicationMbPerBoundary / (interconnectGbps * 125)) * 1000;
    const communicationMs =
      (pipelineStages - 1) * microbatches * (linkLatencyMs + transferMs);
    const totalMs = pipelineComputeMs + communicationMs;
    return {
      metrics: [
        { label: "Single-GPU batch baseline", value: baselineMs, unit: "ms" },
        { label: "Pipeline stage compute", value: stageComputeMs, unit: "ms" },
        { label: "Pipeline fill/drain compute", value: pipelineComputeMs, unit: "ms" },
        { label: "Inter-stage communication", value: communicationMs, unit: "ms" },
        { label: "Pipeline batch estimate", value: totalMs, unit: "ms" },
        { label: "Estimated pipeline speedup", value: baselineMs / totalMs, unit: "×" },
      ],
      explanation:
        "This simplified GPipe-style estimate assumes equal stage work, one microbatch at a time per stage and no communication/computation overlap. It exposes fill/drain bubbles and inter-stage transfer cost. It excludes activation memory, 1F1B scheduling, stage imbalance, recomputation, topology and real pipeline runtimes.",
      formula:
        "pipeline compute time = stage time × (microbatches + stages − 1); total time = pipeline compute + (stages − 1) × microbatches × link transfer time",
      fidelity: "Analytical estimate",
    };
  }

  if (lab === "batching-comparison") {
    const arrivalRate = positive(values, "arrivalRate");
    const batchSize = positive(values, "batchSize");
    const promptTokens = positive(values, "promptTokens");
    const outputTokens = positive(values, "outputTokens");
    const tokenThroughput = positive(values, "tokenThroughput");
    const schedulerOverheadMs = positive(values, "schedulerOverheadMs");
    const continuousEfficiency = positive(values, "continuousEfficiency");
    const continuousJoinIntervalMs = positive(values, "continuousJoinIntervalMs");
    const tokensPerBatch = batchSize * (promptTokens + outputTokens);
    const staticFillWaitMs = ((batchSize - 1) / arrivalRate) * 500;
    const continuousFillWaitMs = 500 / arrivalRate;
    const staticServiceMs =
      (tokensPerBatch / tokenThroughput) * 1000 + schedulerOverheadMs;
    const continuousServiceMs =
      (tokensPerBatch / (tokenThroughput * continuousEfficiency)) * 1000 +
      schedulerOverheadMs;
    return {
      metrics: [
        {
          label: "Static average batch-fill wait",
          value: staticFillWaitMs,
          unit: "ms",
        },
        {
          label: "Continuous average join wait",
          value: continuousFillWaitMs,
          unit: "ms",
        },
        { label: "Static batch service estimate", value: staticServiceMs, unit: "ms" },
        {
          label: "Continuous batch service estimate",
          value: continuousServiceMs,
          unit: "ms",
        },
        {
          label: "Static effective token throughput",
          value: (tokensPerBatch / staticServiceMs) * 1000,
          unit: "tokens/s",
        },
        {
          label: "Continuous effective token throughput",
          value: (tokensPerBatch / continuousServiceMs) * 1000,
          unit: "tokens/s",
        },
      ],
      explanation:
        "This is a deliberately simplified comparison. Static batching waits for a full batch; the continuous case uses a user-supplied scheduler join interval and throughput-efficiency assumption. It does not implement token-level scheduling, sequence admission, preemption or a production engine scheduler.",
      formula:
        "static wait ≈ (batch size − 1) ÷ arrival rate ÷ 2; service time = batch tokens ÷ assumed throughput + scheduler overhead",
      fidelity: "Analytical estimate",
    };
  }

  if (lab === "cost-tradeoff") {
    const gpuCount = positive(values, "gpuCount");
    const gpuHourlyCost = positive(values, "gpuHourlyCost");
    const prefillTokensPerSecond = positive(values, "prefillTokensPerSecond");
    const outputTokensPerSecond = positive(values, "outputTokensPerSecond");
    const requestsPerHour = positive(values, "requestsPerHour");
    const promptTokens = positive(values, "promptTokens");
    const outputTokens = positive(values, "outputTokens");
    const targetLatencyMs = positive(values, "targetLatencyMs");
    const hourlyCost = gpuCount * gpuHourlyCost;
    const outputTokensPerHour = outputTokensPerSecond * 3600;
    const capacityRequestsPerHour = outputTokensPerHour / outputTokens;
    const utilizationPercent = (requestsPerHour / capacityRequestsPerHour) * 100;
    const costPerMillionOutputTokens = hourlyCost / (outputTokensPerHour / 1e6);
    const costPerRequest = hourlyCost / requestsPerHour;
    const serviceEstimateMs =
      (promptTokens / prefillTokensPerSecond + outputTokens / outputTokensPerSecond) *
      1000;
    return {
      metrics: [
        { label: "Total GPU cost per hour", value: hourlyCost, unit: "USD/h" },
        {
          label: "Estimated output capacity",
          value: capacityRequestsPerHour,
          unit: "requests/h",
        },
        {
          label: "Configured capacity utilization",
          value: utilizationPercent,
          unit: "%",
        },
        {
          label: "Cost per million output tokens",
          value: costPerMillionOutputTokens,
          unit: "USD",
        },
        { label: "Cost per request", value: costPerRequest, unit: "USD" },
        {
          label: "Prefill + decode service estimate",
          value: serviceEstimateMs,
          unit: "ms",
        },
        { label: "Latency target", value: targetLatencyMs, unit: "ms" },
      ],
      explanation:
        "This is a capacity and unit-cost calculator using user-supplied throughput and cloud price assumptions. It is not a cloud price quote or an SLO prediction. Prefill and output throughput are separate sustained aggregate rates; queueing, idle capacity, discounts and failures are not modeled.",
      formula:
        "cost per million output tokens = GPU count × hourly price ÷ (aggregate output tokens/s × 3600 ÷ 1,000,000)",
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
