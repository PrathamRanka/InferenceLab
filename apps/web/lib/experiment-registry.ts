import type {
  ExperimentMetric,
  ExperimentValues,
  OptimizationLabId,
  OptimizationResult,
} from "@inferencelab/simulation-core";
import {
  calculateOptimizationExperiment,
  estimateKvCacheMemory,
  estimateModelMemory,
  formatBytes,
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

  {
    id: "activation-quantization",
    title: "Activation quantization",
    category: "Optimization",
    description:
      "Estimate activation storage, scale overhead and bandwidth trade-offs.",
    objective:
      "Explore how lower activation precision changes memory traffic and numerical error.",
    fidelity: "Analytical estimate",
    tags: ["activation quantization", "INT8", "INT4", "bandwidth"],
    prerequisites: ["Weight quantization", "GPU memory"],
    controls: [
      {
        key: "elementsM",
        label: "Activation elements",
        type: "range",
        min: 1,
        max: 256,
        step: 1,
        unit: "M",
      },
      {
        key: "sourceBits",
        label: "Source precision",
        type: "select",
        options: [
          { label: "FP16 / BF16 · 16 bit", value: 16 },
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
        label: "Scale group size",
        type: "select",
        options: [32, 64, 128, 256].map((value) => ({ label: String(value), value })),
      },
      {
        key: "scaleBits",
        label: "Scale precision",
        type: "select",
        options: [
          { label: "FP16", value: 16 },
          { label: "FP32", value: 32 },
        ],
      },
      {
        key: "bandwidthGbps",
        label: "Assumed memory bandwidth",
        type: "range",
        min: 10,
        max: 2000,
        step: 10,
        unit: "Gbps",
      },
      {
        key: "quantizationOverheadMs",
        label: "Quantization overhead",
        type: "range",
        min: 0.1,
        max: 20,
        step: 0.1,
        unit: "ms",
      },
    ],
    defaults: {
      elementsM: 64,
      sourceBits: 16,
      targetBits: 8,
      groupSize: 128,
      scaleBits: 16,
      bandwidthGbps: 800,
      quantizationOverheadMs: 1,
    },
    presets: [
      {
        name: "INT8 activations",
        values: {
          elementsM: 64,
          sourceBits: 16,
          targetBits: 8,
          groupSize: 128,
          scaleBits: 16,
          bandwidthGbps: 800,
          quantizationOverheadMs: 1,
        },
      },
      {
        name: "Aggressive INT4",
        values: {
          elementsM: 64,
          sourceBits: 16,
          targetBits: 4,
          groupSize: 64,
          scaleBits: 16,
          bandwidthGbps: 800,
          quantizationOverheadMs: 2,
        },
      },
    ],
    formula:
      "quantized bytes = elements × target bits ÷ 8 + scale metadata; transfer time = bytes ÷ bandwidth + quantization overhead",
    explanation:
      "The error metric is a normalized uniform-quantizer RMS proxy, not measured model-quality loss. Calibration, clipping, outliers and hardware-specific kernel throughput are excluded.",
    challenge:
      "Compare INT8 and INT4 while keeping the activation count and bandwidth fixed.",
  },
  {
    id: "parallelism",
    title: "Tensor parallelism trade-offs",
    category: "Serving",
    description:
      "Compare ideal compute sharding with collective communication overhead.",
    objective:
      "See when adding GPUs helps and when communication erases the compute benefit.",
    fidelity: "Analytical estimate",
    tags: ["tensor parallelism", "multi-GPU", "collectives", "communication"],
    prerequisites: ["GPU throughput", "Serving fundamentals"],
    controls: [
      {
        key: "workTflops",
        label: "Compute work",
        type: "range",
        min: 1,
        max: 1000,
        step: 1,
        unit: "TFLOP",
      },
      { key: "gpuCount", label: "Available GPUs", type: "range", min: 1, max: 16 },
      {
        key: "tpDegree",
        label: "Tensor-parallel degree",
        type: "range",
        min: 1,
        max: 16,
      },
      {
        key: "computeTflopsPerGpu",
        label: "Assumed compute per GPU",
        type: "range",
        min: 10,
        max: 2000,
        step: 10,
        unit: "TFLOP/s",
      },
      {
        key: "layers",
        label: "Collective operations",
        type: "range",
        min: 1,
        max: 120,
      },
      {
        key: "communicationMbPerLayer",
        label: "Communication per collective",
        type: "range",
        min: 1,
        max: 4096,
        step: 1,
        unit: "MB",
      },
      {
        key: "interconnectGbps",
        label: "Interconnect bandwidth",
        type: "range",
        min: 10,
        max: 1600,
        step: 10,
        unit: "Gbps",
      },
      {
        key: "collectiveLatencyMs",
        label: "Collective latency",
        type: "range",
        min: 0.01,
        max: 5,
        step: 0.01,
        unit: "ms",
      },
    ],
    defaults: {
      workTflops: 100,
      gpuCount: 8,
      tpDegree: 4,
      computeTflopsPerGpu: 500,
      layers: 32,
      communicationMbPerLayer: 64,
      interconnectGbps: 400,
      collectiveLatencyMs: 0.05,
    },
    presets: [
      {
        name: "Single GPU baseline",
        values: {
          workTflops: 100,
          gpuCount: 1,
          tpDegree: 1,
          computeTflopsPerGpu: 500,
          layers: 32,
          communicationMbPerLayer: 64,
          interconnectGbps: 400,
          collectiveLatencyMs: 0.05,
        },
      },
      {
        name: "Fast interconnect",
        values: {
          workTflops: 100,
          gpuCount: 8,
          tpDegree: 8,
          computeTflopsPerGpu: 500,
          layers: 32,
          communicationMbPerLayer: 64,
          interconnectGbps: 1600,
          collectiveLatencyMs: 0.02,
        },
      },
    ],
    formula:
      "parallel time = sharded compute time + layers × (collective latency + transfer time)",
    explanation:
      "This is an idealized tensor-parallel estimate. It excludes topology, contention, compute imbalance, overlap, memory capacity and pipeline parallelism.",
    challenge:
      "Increase tensor-parallel degree, then reduce interconnect bandwidth. Find when communication dominates.",
  },

  {
    id: "pipeline-parallelism",
    title: "Pipeline parallelism trade-offs",
    category: "Serving",
    description:
      "Estimate pipeline fill/drain bubbles and inter-stage communication cost.",
    objective:
      "Understand how microbatch count and stage count affect pipeline utilization.",
    fidelity: "Analytical estimate",
    tags: ["pipeline parallelism", "multi-GPU", "microbatching", "communication"],
    prerequisites: ["Tensor parallelism trade-offs", "Serving fundamentals"],
    controls: [
      {
        key: "workTflops",
        label: "Compute work per microbatch",
        type: "range",
        min: 1,
        max: 1000,
        step: 1,
        unit: "TFLOP",
      },
      {
        key: "microbatches",
        label: "Microbatch count",
        type: "range",
        min: 1,
        max: 128,
      },
      {
        key: "pipelineStages",
        label: "Pipeline stages",
        type: "range",
        min: 1,
        max: 16,
      },
      { key: "gpuCount", label: "Available GPUs", type: "range", min: 1, max: 16 },
      {
        key: "computeTflopsPerGpu",
        label: "Assumed compute per GPU",
        type: "range",
        min: 10,
        max: 2000,
        step: 10,
        unit: "TFLOP/s",
      },
      {
        key: "communicationMbPerBoundary",
        label: "Activation transfer per boundary",
        type: "range",
        min: 1,
        max: 4096,
        step: 1,
        unit: "MB",
      },
      {
        key: "interconnectGbps",
        label: "Interconnect bandwidth",
        type: "range",
        min: 10,
        max: 1600,
        step: 10,
        unit: "Gbps",
      },
      {
        key: "linkLatencyMs",
        label: "Link latency",
        type: "range",
        min: 0.01,
        max: 5,
        step: 0.01,
        unit: "ms",
      },
    ],
    defaults: {
      workTflops: 40,
      microbatches: 16,
      pipelineStages: 4,
      gpuCount: 8,
      computeTflopsPerGpu: 500,
      communicationMbPerBoundary: 32,
      interconnectGbps: 400,
      linkLatencyMs: 0.05,
    },
    presets: [
      {
        name: "Few microbatches",
        values: {
          workTflops: 40,
          microbatches: 4,
          pipelineStages: 4,
          gpuCount: 8,
          computeTflopsPerGpu: 500,
          communicationMbPerBoundary: 32,
          interconnectGbps: 400,
          linkLatencyMs: 0.05,
        },
      },
      {
        name: "More microbatches",
        values: {
          workTflops: 40,
          microbatches: 32,
          pipelineStages: 4,
          gpuCount: 8,
          computeTflopsPerGpu: 500,
          communicationMbPerBoundary: 32,
          interconnectGbps: 400,
          linkLatencyMs: 0.05,
        },
      },
    ],
    formula:
      "pipeline compute time = stage time × (microbatches + stages − 1) + inter-stage communication",
    explanation:
      "Simplified GPipe-style model with equal stage work and no communication/computation overlap. It excludes activation memory, 1F1B scheduling, stage imbalance, recomputation and topology.",
    challenge:
      "Increase microbatch count while holding stage count fixed. Watch the fill/drain overhead relative to total pipeline work.",
  },
  {
    id: "batching-comparison",
    title: "Batching policy comparison",
    category: "Serving",
    description:
      "Compare simplified static and continuous batching assumptions under the same workload.",
    objective:
      "Understand the trade-off between batch-fill waiting and scheduling efficiency.",
    fidelity: "Analytical estimate",
    tags: ["batching", "continuous batching", "scheduler", "latency"],
    prerequisites: ["Prefill vs decode", "Serving workload"],
    controls: [
      {
        key: "arrivalRate",
        label: "Request arrival rate",
        type: "range",
        min: 1,
        max: 500,
        step: 1,
        unit: "requests/s",
      },
      { key: "batchSize", label: "Target batch size", type: "range", min: 1, max: 128 },
      {
        key: "promptTokens",
        label: "Prompt tokens per request",
        type: "range",
        min: 16,
        max: 8192,
        step: 16,
      },
      {
        key: "outputTokens",
        label: "Output tokens per request",
        type: "range",
        min: 16,
        max: 2048,
        step: 16,
      },
      {
        key: "tokenThroughput",
        label: "Assumed aggregate throughput",
        type: "range",
        min: 100,
        max: 100000,
        step: 100,
        unit: "tokens/s",
      },
      {
        key: "schedulerOverheadMs",
        label: "Scheduler overhead per batch",
        type: "range",
        min: 0.1,
        max: 20,
        step: 0.1,
        unit: "ms",
      },
      {
        key: "continuousEfficiency",
        label: "Continuous throughput multiplier",
        type: "range",
        min: 0.5,
        max: 1.5,
        step: 0.05,
      },
      {
        key: "continuousJoinIntervalMs",
        label: "Continuous scheduler join interval",
        type: "range",
        min: 0.1,
        max: 50,
        step: 0.1,
        unit: "ms",
      },
    ],
    defaults: {
      arrivalRate: 40,
      batchSize: 16,
      promptTokens: 512,
      outputTokens: 128,
      tokenThroughput: 20000,
      schedulerOverheadMs: 1,
      continuousEfficiency: 1.1,
      continuousJoinIntervalMs: 5,
    },
    presets: [
      {
        name: "Low arrival rate",
        values: {
          arrivalRate: 5,
          batchSize: 16,
          promptTokens: 512,
          outputTokens: 128,
          tokenThroughput: 20000,
          schedulerOverheadMs: 1,
          continuousEfficiency: 1.1,
          continuousJoinIntervalMs: 5,
        },
      },
      {
        name: "High arrival rate",
        values: {
          arrivalRate: 200,
          batchSize: 16,
          promptTokens: 512,
          outputTokens: 128,
          tokenThroughput: 20000,
          schedulerOverheadMs: 1,
          continuousEfficiency: 1.1,
          continuousJoinIntervalMs: 5,
        },
      },
    ],
    formula:
      "batch-fill wait + batch token work ÷ assumed throughput + scheduler overhead",
    explanation:
      "The continuous case uses explicit user-supplied scheduler join-interval and efficiency assumptions. It is not token-level continuous batching or a production scheduler implementation.",
    challenge:
      "Raise arrival rate and compare the estimated waiting time under the two simplified policies.",
  },
  {
    id: "cost-tradeoff",
    title: "Inference cost and throughput",
    category: "Serving",
    description:
      "Estimate unit economics and capacity from GPU price and sustained output throughput.",
    objective:
      "Connect GPU count, hourly price, token throughput and workload demand to unit cost.",
    fidelity: "Analytical estimate",
    tags: ["cost", "throughput", "latency", "capacity"],
    prerequisites: ["Throughput vs latency", "GPU memory"],
    controls: [
      { key: "gpuCount", label: "GPU count", type: "range", min: 1, max: 64 },
      {
        key: "gpuHourlyCost",
        label: "Cost per GPU-hour",
        type: "range",
        min: 0.1,
        max: 20,
        step: 0.1,
        unit: "USD/h",
      },
      {
        key: "prefillTokensPerSecond",
        label: "Aggregate prefill throughput",
        type: "range",
        min: 10,
        max: 100000,
        step: 10,
        unit: "tokens/s",
      },
      {
        key: "outputTokensPerSecond",
        label: "Aggregate decode throughput",
        type: "range",
        min: 10,
        max: 100000,
        step: 10,
        unit: "tokens/s",
      },
      {
        key: "requestsPerHour",
        label: "Demand",
        type: "range",
        min: 100,
        max: 1000000,
        step: 100,
        unit: "requests/h",
      },
      {
        key: "promptTokens",
        label: "Prompt tokens per request",
        type: "range",
        min: 16,
        max: 8192,
        step: 16,
      },
      {
        key: "outputTokens",
        label: "Output tokens per request",
        type: "range",
        min: 16,
        max: 4096,
        step: 16,
      },
      {
        key: "targetLatencyMs",
        label: "Target service latency",
        type: "range",
        min: 100,
        max: 60000,
        step: 100,
        unit: "ms",
      },
    ],
    defaults: {
      gpuCount: 4,
      gpuHourlyCost: 2.5,
      prefillTokensPerSecond: 5000,
      outputTokensPerSecond: 1200,
      requestsPerHour: 12000,
      promptTokens: 512,
      outputTokens: 128,
      targetLatencyMs: 2000,
    },
    presets: [
      {
        name: "Lower cost capacity",
        values: {
          gpuCount: 2,
          gpuHourlyCost: 2.5,
          prefillTokensPerSecond: 2000,
          outputTokensPerSecond: 500,
          requestsPerHour: 6000,
          promptTokens: 512,
          outputTokens: 128,
          targetLatencyMs: 2000,
        },
      },
      {
        name: "Higher throughput capacity",
        values: {
          gpuCount: 8,
          gpuHourlyCost: 2.5,
          prefillTokensPerSecond: 12000,
          outputTokensPerSecond: 3200,
          requestsPerHour: 30000,
          promptTokens: 512,
          outputTokens: 128,
          targetLatencyMs: 2000,
        },
      },
    ],
    formula:
      "unit cost = GPU count × hourly GPU price ÷ hourly output-token capacity; service estimate = prompt ÷ prefill rate + output ÷ decode rate",
    explanation:
      "Throughput and price are user-supplied assumptions, not provider quotes or measured serving results. The service-time estimate is a lower-bound arithmetic estimate and excludes queueing and idle capacity.",
    challenge:
      "Compare the lower-cost and higher-throughput presets. Check how unit cost changes with capacity.",
  },
];

const challengeGuidance: Record<string, { hint: string; expectedObservation: string }> =
  {
    weights: {
      hint: "Change only the precision selector and keep parameter count fixed.",
      expectedObservation:
        "Raw storage changes in direct proportion to bits per parameter.",
    },
    "kv-cache": {
      hint: "Double context length while leaving layers, heads and concurrency unchanged.",
      expectedObservation:
        "Dense KV storage doubles because context length is a linear factor.",
    },
    quantization: {
      hint: "Keep the source precision fixed and compare group sizes at the same target bit width.",
      expectedObservation:
        "Smaller groups add more scale metadata, slightly increasing packed storage.",
    },
    "speculative-decoding": {
      hint: "Keep draft and verification costs fixed, then reduce acceptance rate.",
      expectedObservation:
        "Expected accepted tokens fall and the estimated speedup can disappear.",
    },
    "prefix-caching": {
      hint: "Set cache capacity below the shared prefix length.",
      expectedObservation:
        "Only the prefix portion that fits contributes to avoided prefill work.",
    },
    "chunked-prefill": {
      hint: "Reduce chunk size without changing prompt length or prefill rate.",
      expectedObservation:
        "The number of chunks rises while total prompt work stays constant.",
    },
    "lora-routing": {
      hint: "Increase adapter count without changing worker memory budgets.",
      expectedObservation:
        "The idealized residency hit rate falls and expected adapter loads rise.",
    },
    disaggregation: {
      hint: "Increase transfer bandwidth while holding the KV transfer size fixed.",
      expectedObservation:
        "The transfer component shrinks, but prefill and decode estimates do not change.",
    },
    "moe-routing": {
      hint: "Raise skew while keeping expert count and capacity factor fixed.",
      expectedObservation:
        "Estimated peak overflow increases as load concentrates on fewer experts.",
    },
    "activation-quantization": {
      hint: "Compare INT8 and INT4 with the same element count and group size.",
      expectedObservation:
        "INT4 reduces storage further but increases the uniform quantizer error proxy.",
    },
    parallelism: {
      hint: "Increase tensor-parallel degree, then lower interconnect bandwidth.",
      expectedObservation:
        "Compute time falls with sharding, but communication can dominate and reduce speedup.",
    },
    "pipeline-parallelism": {
      hint: "Compare a small and large microbatch count with the same number of pipeline stages.",
      expectedObservation:
        "More microbatches amortize pipeline fill/drain bubbles, while communication cost remains part of the total.",
    },
    "batching-comparison": {
      hint: "Increase request arrival rate while keeping batch size fixed.",
      expectedObservation:
        "The static batch-fill wait falls as requests arrive more frequently.",
    },
    "cost-tradeoff": {
      hint: "Compare the lower-cost and higher-throughput presets.",
      expectedObservation:
        "More GPU capacity increases hourly spend; unit cost depends on throughput scaling relative to GPU count.",
    },
  };

export function getChallengeGuidance(id: string) {
  const guidance = challengeGuidance[id];
  if (!guidance)
    throw new RangeError("Challenge guidance is unavailable for this experiment.");
  return guidance;
}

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

export interface NormalizedExperimentConfig {
  experimentId: string;
  values: ExperimentValues;
  migrated: boolean;
}

/** Validate current configs and safely upgrade legacy versionless configs. */
export function normalizeExperimentConfig(input: unknown): NormalizedExperimentConfig {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new RangeError("Configuration must be a JSON object.");
  }
  const config = input as Record<string, unknown>;
  const version = config.schemaVersion ?? 0;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 0) {
    throw new RangeError("Configuration schema version is invalid.");
  }
  if (version > 1) {
    throw new RangeError(
      "This configuration was created by a newer InferenceLab version. Update the app before importing it.",
    );
  }
  if (typeof config.experimentId !== "string") {
    throw new RangeError("Configuration is missing its experiment ID.");
  }
  if (
    !config.values ||
    typeof config.values !== "object" ||
    Array.isArray(config.values)
  ) {
    throw new RangeError("Configuration values must be a JSON object.");
  }

  const definition = getExperiment(config.experimentId);
  const supplied = config.values as Record<string, unknown>;
  const supportedKeys = new Set(definition.controls.map((control) => control.key));
  const unknownKeys = Object.keys(supplied).filter((key) => !supportedKeys.has(key));
  if (unknownKeys.length > 0) {
    throw new RangeError(
      `Configuration contains unsupported settings: ${unknownKeys.join(", ")}.`,
    );
  }

  const values = { ...definition.defaults };
  for (const [key, value] of Object.entries(supplied)) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new RangeError(`Configuration value for ${key} must be a finite number.`);
    }
    values[key] = value;
  }
  calculateExperiment(config.experimentId, values);
  return {
    experimentId: config.experimentId,
    values,
    migrated: version === 0,
  };
}

export function formatMetric(metric: ExperimentMetric): string {
  if (metric.unit === "bytes") return formatBytes(metric.value);
  if (metric.unit === "GiB") return `${metric.value.toFixed(3)} GiB`;
  if (metric.unit === "%") return `${metric.value.toFixed(1)}%`;
  if (metric.unit === "×") return `${metric.value.toFixed(2)}×`;
  return `${metric.value.toFixed(metric.value >= 100 ? 0 : 2)} ${metric.unit}`;
}
