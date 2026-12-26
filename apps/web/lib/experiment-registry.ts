import {
  calculateOptimizationExperiment,
  estimateKvCacheMemory,
  estimateModelMemory,
  formatBytes,
} from "@inferencelab/simulation-core";
import type {
  ExperimentMetric,
  ExperimentValues,
  OptimizationLabId,
  OptimizationResult,
} from "@inferencelab/simulation-core";

export interface ExperimentControl {
  key: string;
  label: string;
  type: "range" | "select";
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: { label: string; value: number }[];
}

export interface ExperimentPreset {
  name: string;
  values: ExperimentValues;
}

export interface ExperimentDefinition {
  id: string;
  title: string;
  category: "Memory" | "Optimization" | "Serving";
  description: string;
  objective: string;
  fidelity: string;
  tags: string[];
  prerequisites: string[];
  controls: ExperimentControl[];
  defaults: ExperimentValues;
  presets: ExperimentPreset[];
  formula: string;
  explanation: string;
  challenge: string;
}

const precisionOptions = [
  { label: "FP32 · 32 bit", value: 32 },
  { label: "FP16 / BF16 · 16 bit", value: 16 },
  { label: "INT8 · 8 bit", value: 8 },
  { label: "INT4 · 4 bit", value: 4 },
];

export const experimentRegistry: ExperimentDefinition[] = [
  {
    id: "weights",
    title: "Model weight memory",
    category: "Memory",
    description: "Estimate raw parameter storage at different numerical precisions.",
    objective:
      "See how parameter count and bit width determine raw model weight storage.",
    fidelity: "Formula",
    tags: ["weights", "memory", "precision"],
    prerequisites: [],
    controls: [
      {
        key: "parametersB",
        label: "Parameters",
        type: "range",
        min: 1,
        max: 70,
        step: 1,
        unit: "B",
      },
      {
        key: "weightBits",
        label: "Weight precision",
        type: "select",
        options: precisionOptions,
      },
    ],
    defaults: { parametersB: 8, weightBits: 16 },
    presets: [
      { name: "8B · FP16", values: { parametersB: 8, weightBits: 16 } },
      { name: "70B · INT4", values: { parametersB: 70, weightBits: 4 } },
    ],
    formula: "parameters × bits per parameter ÷ 8",
    explanation:
      "Raw storage only. Quantization metadata, padding, activations and runtime allocations are excluded.",
    challenge: "Keep the parameter count fixed and compare FP16 with INT4.",
  },
  {
    id: "kv-cache",
    title: "KV cache memory",
    category: "Memory",
    description:
      "Estimate dense key/value storage from model shape, context and concurrency.",
    objective:
      "Connect context length, active sequences and KV heads to memory growth.",
    fidelity: "Formula",
    tags: ["KV cache", "context", "memory"],
    prerequisites: ["Model weight memory"],
    controls: [
      {
        key: "layers",
        label: "Transformer layers",
        type: "range",
        min: 8,
        max: 96,
        step: 4,
      },
      { key: "sequences", label: "Active sequences", type: "range", min: 1, max: 128 },
      {
        key: "context",
        label: "Context length",
        type: "range",
        min: 256,
        max: 32768,
        step: 256,
        unit: "tokens",
      },
      { key: "kvHeads", label: "KV heads", type: "range", min: 1, max: 32 },
      {
        key: "headDimension",
        label: "Head dimension",
        type: "select",
        options: [64, 80, 96, 128, 192, 256].map((value) => ({
          label: String(value),
          value,
        })),
      },
      {
        key: "kvBits",
        label: "KV precision",
        type: "select",
        options: precisionOptions,
      },
    ],
    defaults: {
      layers: 32,
      sequences: 8,
      context: 2048,
      kvHeads: 8,
      headDimension: 128,
      kvBits: 16,
    },
    presets: [
      {
        name: "Short context",
        values: {
          layers: 32,
          sequences: 8,
          context: 2048,
          kvHeads: 8,
          headDimension: 128,
          kvBits: 16,
        },
      },
      {
        name: "Long context",
        values: {
          layers: 32,
          sequences: 8,
          context: 32768,
          kvHeads: 8,
          headDimension: 128,
          kvBits: 16,
        },
      },
    ],
    formula: "2 × layers × sequences × context × KV heads × head dimension × bytes",
    explanation:
      "Dense allocation assumes every sequence uses the full context length. Paging, padding and allocator overhead are excluded.",
    challenge:
      "Double the context length, then double active sequences. Each change doubles the estimate.",
  },
  {
    id: "quantization",
    title: "Weight quantization",
    category: "Optimization",
    description:
      "Compare source and packed weight storage, including one scale per group.",
    objective: "Explore how target bit width and group size change storage overhead.",
    fidelity: "Analytical estimate",
    tags: ["quantization", "weights", "scales"],
    prerequisites: ["Model weight memory"],
    controls: [
      {
        key: "parametersB",
        label: "Parameters",
        type: "range",
        min: 1,
        max: 70,
        unit: "B",
      },
      {
        key: "sourceBits",
        label: "Source precision",
        type: "select",
        options: [
          { label: "FP16 · 16 bit", value: 16 },
          { label: "FP32 · 32 bit", value: 32 },
        ],
      },
      {
        key: "targetBits",
        label: "Target precision",
        type: "select",
        options: [
          { label: "INT8 · 8 bit", value: 8 },
          { label: "INT4 · 4 bit", value: 4 },
        ],
      },
      {
        key: "groupSize",
        label: "Group size",
        type: "select",
        options: [32, 64, 128, 256].map((value) => ({ label: String(value), value })),
      },
      {
        key: "scaleBits",
        label: "Scale precision",
        type: "select",
        options: [
          { label: "FP16 scale", value: 16 },
          { label: "FP32 scale", value: 32 },
        ],
      },
    ],
    defaults: {
      parametersB: 8,
      sourceBits: 16,
      targetBits: 4,
      groupSize: 128,
      scaleBits: 16,
    },
    presets: [
      {
        name: "INT4 · group 128",
        values: {
          parametersB: 8,
          sourceBits: 16,
          targetBits: 4,
          groupSize: 128,
          scaleBits: 16,
        },
      },
      {
        name: "INT8 · group 64",
        values: {
          parametersB: 8,
          sourceBits: 16,
          targetBits: 8,
          groupSize: 64,
          scaleBits: 16,
        },
      },
    ],
    formula: "packed weights + (parameters ÷ group size) × scale storage",
    explanation:
      "This includes one scale per group only. It excludes zero-points, alignment, outliers, activation quantization and quality loss.",
    challenge:
      "Try INT4 with different group sizes and inspect the metadata contribution.",
  },
  {
    id: "speculative-decoding",
    title: "Speculative decoding",
    category: "Optimization",
    description: "Estimate draft-and-verify rounds under different acceptance rates.",
    objective: "See why draft speed and acceptance probability both matter.",
    fidelity: "Analytical estimate",
    tags: ["speculative decoding", "draft model", "acceptance"],
    prerequisites: ["Prefill vs decode"],
    controls: [
      {
        key: "draftTokens",
        label: "Draft tokens per round",
        type: "range",
        min: 1,
        max: 8,
      },
      {
        key: "acceptanceRate",
        label: "Draft acceptance rate",
        type: "range",
        min: 0.1,
        max: 1,
        step: 0.05,
        unit: "probability",
      },
      {
        key: "draftMsPerToken",
        label: "Draft time per token",
        type: "range",
        min: 0.2,
        max: 10,
        step: 0.2,
        unit: "ms",
      },
      {
        key: "targetMsPerToken",
        label: "Target time per token",
        type: "range",
        min: 1,
        max: 30,
        unit: "ms",
      },
      {
        key: "verifyMs",
        label: "Verification time",
        type: "range",
        min: 1,
        max: 100,
        unit: "ms",
      },
    ],
    defaults: {
      draftTokens: 4,
      acceptanceRate: 0.8,
      draftMsPerToken: 2,
      targetMsPerToken: 10,
      verifyMs: 12,
    },
    presets: [
      {
        name: "High acceptance",
        values: {
          draftTokens: 4,
          acceptanceRate: 0.9,
          draftMsPerToken: 2,
          targetMsPerToken: 10,
          verifyMs: 12,
        },
      },
      {
        name: "Low acceptance",
        values: {
          draftTokens: 4,
          acceptanceRate: 0.4,
          draftMsPerToken: 2,
          targetMsPerToken: 10,
          verifyMs: 12,
        },
      },
    ],
    formula: "expected accepted tokens ÷ (draft work + target verification)",
    explanation:
      "Simplified independent acceptance model with one bonus token when all draft tokens pass. Real acceptance and verification costs depend on model and workload.",
    challenge:
      "Lower the acceptance rate and see when speculative decoding loses its advantage.",
  },
  {
    id: "prefix-caching",
    title: "Prefix caching",
    category: "Optimization",
    description:
      "Estimate prompt prefill work avoided when requests reuse a cached prefix.",
    objective: "Connect hit rate, prefix length and cache capacity to saved work.",
    fidelity: "Analytical estimate",
    tags: ["prefix cache", "prompt cache", "reuse"],
    prerequisites: ["KV cache memory"],
    controls: [
      {
        key: "requests",
        label: "Requests",
        type: "range",
        min: 10,
        max: 1000,
        step: 10,
      },
      {
        key: "prefixTokens",
        label: "Shared prefix length",
        type: "range",
        min: 128,
        max: 8192,
        step: 128,
        unit: "tokens",
      },
      {
        key: "hitRate",
        label: "Cache hit rate",
        type: "range",
        min: 0,
        max: 1,
        step: 0.05,
      },
      {
        key: "capacityTokens",
        label: "Cache capacity",
        type: "range",
        min: 128,
        max: 16384,
        step: 128,
        unit: "tokens",
      },
      {
        key: "prefillRate",
        label: "Prefill rate",
        type: "range",
        min: 1,
        max: 128,
        unit: "tokens/ms",
      },
    ],
    defaults: {
      requests: 100,
      prefixTokens: 1024,
      hitRate: 0.5,
      capacityTokens: 8192,
      prefillRate: 32,
    },
    presets: [
      {
        name: "Warm cache",
        values: {
          requests: 100,
          prefixTokens: 1024,
          hitRate: 0.9,
          capacityTokens: 8192,
          prefillRate: 32,
        },
      },
      {
        name: "Cold cache",
        values: {
          requests: 100,
          prefixTokens: 1024,
          hitRate: 0.1,
          capacityTokens: 8192,
          prefillRate: 32,
        },
      },
    ],
    formula: "requests × hit rate × min(prefix length, cache capacity)",
    explanation:
      "Assumes a hit reuses the full prefix that fits. Lookup, eviction, partial matches and cache transfer are excluded.",
    challenge:
      "Reduce capacity below the shared prefix length and inspect how much work remains reusable.",
  },
  {
    id: "chunked-prefill",
    title: "Chunked prefill",
    category: "Serving",
    description:
      "Compare prompt chunk sizes and the largest individual prefill scheduling unit.",
    objective:
      "Understand how chunking can create opportunities to interleave decode work.",
    fidelity: "Analytical estimate",
    tags: ["chunked prefill", "scheduling", "latency"],
    prerequisites: ["Prefill vs decode"],
    controls: [
      {
        key: "promptTokens",
        label: "Prompt tokens",
        type: "range",
        min: 512,
        max: 32768,
        step: 512,
      },
      {
        key: "chunkTokens",
        label: "Chunk size",
        type: "select",
        options: [128, 256, 512, 1024, 2048, 4096].map((value) => ({
          label: `${value} tokens`,
          value,
        })),
      },
      {
        key: "prefillRate",
        label: "Prefill rate",
        type: "range",
        min: 1,
        max: 128,
        unit: "tokens/ms",
      },
      {
        key: "decodeStepMs",
        label: "Decode step reference",
        type: "range",
        min: 1,
        max: 100,
        unit: "ms",
      },
    ],
    defaults: {
      promptTokens: 4096,
      chunkTokens: 512,
      prefillRate: 32,
      decodeStepMs: 20,
    },
    presets: [
      {
        name: "Small chunks",
        values: {
          promptTokens: 4096,
          chunkTokens: 256,
          prefillRate: 32,
          decodeStepMs: 20,
        },
      },
      {
        name: "Large chunks",
        values: {
          promptTokens: 4096,
          chunkTokens: 2048,
          prefillRate: 32,
          decodeStepMs: 20,
        },
      },
    ],
    formula: "chunks = ceil(prompt tokens ÷ chunk size)",
    explanation:
      "Chunking does not remove prompt work. This model excludes scheduling overhead and hardware efficiency changes.",
    challenge:
      "Reduce chunk size and compare the number of scheduling opportunities with total prompt work.",
  },
  {
    id: "lora-routing",
    title: "LoRA-aware routing",
    category: "Serving",
    description: "Estimate adapter residency and avoidable load events across workers.",
    objective:
      "Explore why routing requests to workers with the required adapter already loaded can help.",
    fidelity: "Analytical estimate",
    tags: ["LoRA", "adapter cache", "routing"],
    prerequisites: ["Load balancing"],
    controls: [
      { key: "workers", label: "Workers", type: "range", min: 1, max: 32 },
      { key: "adapters", label: "Distinct adapters", type: "range", min: 1, max: 128 },
      {
        key: "adapterBudgetMb",
        label: "Adapter memory budget per worker",
        type: "range",
        min: 256,
        max: 8192,
        step: 256,
        unit: "MiB",
      },
      {
        key: "adapterSizeMb",
        label: "Adapter size",
        type: "range",
        min: 64,
        max: 2048,
        step: 64,
        unit: "MiB",
      },
      {
        key: "requests",
        label: "Requests",
        type: "range",
        min: 100,
        max: 10000,
        step: 100,
      },
      {
        key: "adapterLoadMs",
        label: "Adapter load cost",
        type: "range",
        min: 1,
        max: 500,
        unit: "ms",
      },
    ],
    defaults: {
      workers: 4,
      adapters: 16,
      adapterBudgetMb: 1024,
      adapterSizeMb: 256,
      requests: 1000,
      adapterLoadMs: 15,
    },
    presets: [
      {
        name: "Adapter rich",
        values: {
          workers: 8,
          adapters: 16,
          adapterBudgetMb: 2048,
          adapterSizeMb: 256,
          requests: 1000,
          adapterLoadMs: 15,
        },
      },
      {
        name: "Constrained workers",
        values: {
          workers: 2,
          adapters: 64,
          adapterBudgetMb: 512,
          adapterSizeMb: 256,
          requests: 1000,
          adapterLoadMs: 15,
        },
      },
    ],
    formula: "resident slots = workers × floor(worker adapter budget ÷ adapter size)",
    explanation:
      "Capacity-only model with uniform requests. It excludes popularity skew, eviction, queue load and adapter transfer between workers.",
    challenge:
      "Increase adapter count while keeping worker memory fixed. How quickly does locality degrade?",
  },
  {
    id: "disaggregation",
    title: "Prefill/decode disaggregation",
    category: "Serving",
    description:
      "Estimate separate prefill and decode worker pools plus KV transfer overhead.",
    objective:
      "Explore the trade-off between dedicated stage capacity and KV transfer cost.",
    fidelity: "Analytical estimate",
    tags: ["disaggregation", "prefill", "decode", "KV transfer"],
    prerequisites: ["Prefill vs decode", "KV cache memory"],
    controls: [
      {
        key: "promptTokens",
        label: "Prompt tokens",
        type: "range",
        min: 128,
        max: 32768,
        step: 128,
      },
      {
        key: "outputTokens",
        label: "Output tokens",
        type: "range",
        min: 16,
        max: 2048,
        step: 16,
      },
      {
        key: "prefillWorkers",
        label: "Prefill workers",
        type: "range",
        min: 1,
        max: 16,
      },
      { key: "decodeWorkers", label: "Decode workers", type: "range", min: 1, max: 16 },
      {
        key: "prefillRate",
        label: "Prefill rate per worker",
        type: "range",
        min: 1,
        max: 128,
      },
      {
        key: "decodeRate",
        label: "Decode rate per worker",
        type: "range",
        min: 0.2,
        max: 20,
        step: 0.2,
      },
      {
        key: "kvTransferMb",
        label: "KV transfer size",
        type: "range",
        min: 128,
        max: 16384,
        step: 128,
        unit: "MiB",
      },
      {
        key: "bandwidthGbps",
        label: "Transfer bandwidth",
        type: "range",
        min: 1,
        max: 200,
        unit: "Gbps",
      },
      {
        key: "transferLatencyMs",
        label: "Transfer latency",
        type: "range",
        min: 0.1,
        max: 20,
        step: 0.1,
        unit: "ms",
      },
    ],
    defaults: {
      promptTokens: 4096,
      outputTokens: 256,
      prefillWorkers: 2,
      decodeWorkers: 4,
      prefillRate: 32,
      decodeRate: 2,
      kvTransferMb: 2048,
      bandwidthGbps: 16,
      transferLatencyMs: 2,
    },
    presets: [
      {
        name: "More prefill capacity",
        values: {
          promptTokens: 4096,
          outputTokens: 256,
          prefillWorkers: 4,
          decodeWorkers: 2,
          prefillRate: 32,
          decodeRate: 2,
          kvTransferMb: 2048,
          bandwidthGbps: 16,
          transferLatencyMs: 2,
        },
      },
      {
        name: "Fast interconnect",
        values: {
          promptTokens: 4096,
          outputTokens: 256,
          prefillWorkers: 2,
          decodeWorkers: 4,
          prefillRate: 32,
          decodeRate: 2,
          kvTransferMb: 2048,
          bandwidthGbps: 100,
          transferLatencyMs: 0.5,
        },
      },
    ],
    formula: "prefill service + KV transfer + decode service",
    explanation:
      "One request-stage estimate. It excludes queueing, overlap, contention, protocol overhead and worker heterogeneity.",
    challenge:
      "Increase interconnect bandwidth and compare its impact with adding more prefill workers.",
  },
  {
    id: "moe-routing",
    title: "Mixture-of-Experts routing",
    category: "Serving",
    description:
      "Estimate expert assignments, per-expert capacity and overflow under load skew.",
    objective:
      "Understand how top-k routing and uneven expert load interact with capacity.",
    fidelity: "Analytical estimate",
    tags: ["MoE", "expert routing", "capacity"],
    prerequisites: ["Transformer block"],
    controls: [
      {
        key: "tokens",
        label: "Tokens per batch",
        type: "range",
        min: 64,
        max: 8192,
        step: 64,
      },
      { key: "experts", label: "Number of experts", type: "range", min: 2, max: 64 },
      {
        key: "topK",
        label: "Experts selected per token",
        type: "range",
        min: 1,
        max: 8,
      },
      {
        key: "capacityFactor",
        label: "Capacity factor",
        type: "range",
        min: 1,
        max: 2,
        step: 0.05,
      },
      {
        key: "skewFactor",
        label: "Peak load skew",
        type: "range",
        min: 1,
        max: 4,
        step: 0.1,
      },
    ],
    defaults: {
      tokens: 1024,
      experts: 8,
      topK: 2,
      capacityFactor: 1.25,
      skewFactor: 1.5,
    },
    presets: [
      {
        name: "Balanced routing",
        values: {
          tokens: 1024,
          experts: 8,
          topK: 2,
          capacityFactor: 1.25,
          skewFactor: 1,
        },
      },
      {
        name: "Skewed routing",
        values: {
          tokens: 1024,
          experts: 8,
          topK: 2,
          capacityFactor: 1.25,
          skewFactor: 2.5,
        },
      },
    ],
    formula:
      "assignments = tokens × top-k; capacity = ceil(assignments ÷ experts × capacity factor)",
    explanation:
      "The peak skew factor is a teaching input applied to average expert load. This is not a learned router and does not simulate token dropping or rerouting.",
    challenge:
      "Increase the skew factor and capacity factor separately. Which one reduces estimated overflow?",
  },
];

function positive(values: ExperimentValues, key: string): number {
  const value = values[key];
  if (!Number.isFinite(value) || value <= 0)
    throw new RangeError(`${key} must be a positive finite number.`);
  return value;
}

export function getExperiment(id: string): ExperimentDefinition {
  const experiment = experimentRegistry.find((item) => item.id === id);
  if (!experiment) throw new RangeError("Unknown experiment.");
  return experiment;
}

export function calculateExperiment(
  id: string,
  values: ExperimentValues,
): OptimizationResult {
  const definition = getExperiment(id);
  for (const control of definition.controls) {
    const value = values[control.key];
    if (!Number.isFinite(value))
      throw new RangeError(`${control.label} must be a finite number.`);
    if (
      control.type === "range" &&
      (value < (control.min ?? Number.NEGATIVE_INFINITY) ||
        value > (control.max ?? Number.POSITIVE_INFINITY))
    ) {
      throw new RangeError(`${control.label} is outside the supported range.`);
    }
    if (control.type === "range" && control.step) {
      const steps = (value - (control.min ?? 0)) / control.step;
      if (Math.abs(steps - Math.round(steps)) > 1e-7)
        throw new RangeError(
          `${control.label} does not match the supported step size.`,
        );
    }
    if (
      control.type === "select" &&
      !control.options?.some((option) => option.value === value)
    ) {
      throw new RangeError(`${control.label} is not a supported option.`);
    }
  }
  if (id === "weights") {
    const bytes = estimateModelMemory(
      positive(values, "parametersB") * 1e9,
      positive(values, "weightBits"),
    );
    return {
      metrics: [
        { label: "Raw model weight storage", value: bytes / 1024 ** 3, unit: "GiB" },
        { label: "Raw storage", value: bytes, unit: "bytes" },
      ],
      explanation:
        "Weight storage scales linearly with parameter count and bit width. Quantization metadata and runtime allocations are not included.",
      formula: "parameters × bits per parameter ÷ 8",
      fidelity: "Analytical estimate",
    };
  }
  if (id === "kv-cache") {
    const bytes = estimateKvCacheMemory({
      layers: positive(values, "layers"),
      sequences: positive(values, "sequences"),
      contextLength: positive(values, "context"),
      kvHeads: positive(values, "kvHeads"),
      headDimension: positive(values, "headDimension"),
      bitsPerElement: positive(values, "kvBits"),
    });
    return {
      metrics: [
        { label: "Dense KV cache", value: bytes / 1024 ** 3, unit: "GiB" },
        { label: "Dense allocation", value: bytes, unit: "bytes" },
      ],
      explanation:
        "This estimate assumes dense allocation for keys and values. Paging, padding and allocator overhead are excluded.",
      formula:
        "2 × layers × sequences × context × KV heads × head dimension × bits ÷ 8",
      fidelity: "Analytical estimate",
    };
  }
  return calculateOptimizationExperiment(id as OptimizationLabId, values);
}

export function formatMetric(metric: ExperimentMetric): string {
  if (metric.unit === "bytes") return formatBytes(metric.value);
  if (metric.unit === "GiB") return `${metric.value.toFixed(3)} GiB`;
  if (metric.unit === "%") return `${metric.value.toFixed(1)}%`;
  if (metric.unit === "×") return `${metric.value.toFixed(2)}×`;
  return `${metric.value.toFixed(metric.value >= 100 ? 0 : 2)} ${metric.unit}`;
}
