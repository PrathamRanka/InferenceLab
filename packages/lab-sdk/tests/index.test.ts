import { describe, expect, it } from "vitest";
import {
  createLabRegistry,
  validateBenchmarkDataset,
  validateLabDefinition,
} from "../src/index";

const lab = {
  schemaVersion: 1,
  id: "toy-attention",
  version: "1.0.0",
  title: "Toy attention",
  category: "LLM foundations",
  summary: "Explore a small attention probability matrix with editable inputs.",
  objective: "Understand how query and key scores become normalized weights.",
  fidelity: "analytical",
  prerequisites: [],
  controls: [
    {
      key: "sequenceLength",
      label: "Sequence length",
      type: "number",
      min: 2,
      max: 12,
      step: 1,
    },
  ],
  defaults: { sequenceLength: 4 },
  formula: "softmax(QKᵀ / √dₖ) V",
  assumptions: ["Uses a deterministic toy query and key matrix."],
  limitations: ["Does not load trained model weights."],
};

describe("lab definition SDK", () => {
  it("validates a well-formed community lab definition", () => {
    expect(validateLabDefinition(lab).success).toBe(true);
  });

  it("rejects duplicate controls and missing defaults", () => {
    const invalid = {
      ...lab,
      controls: [...lab.controls, ...lab.controls],
      defaults: {},
    };
    expect(validateLabDefinition(invalid).success).toBe(false);
  });

  it("creates a registry from trusted runtime implementations", () => {
    const definition = validateLabDefinition(lab);
    if (!definition.success) throw new Error("fixture invalid");
    const registry = createLabRegistry([
      {
        definition: definition.data,
        runtime: { run: () => ({ metrics: [], explanation: "ok" }) },
      },
    ]);
    expect(registry.has("toy-attention")).toBe(true);
    expect(() =>
      createLabRegistry([
        {
          definition: definition.data,
          runtime: { run: () => ({ metrics: [], explanation: "ok" }) },
        },
        {
          definition: definition.data,
          runtime: { run: () => ({ metrics: [], explanation: "ok" }) },
        },
      ]),
    ).toThrow(/Duplicate lab ID/);
  });
});

describe("benchmark evidence schema", () => {
  const dataset = {
    schemaVersion: 1,
    datasetId: "sample-run-set",
    title: "Sample benchmark dataset",
    description:
      "A documented benchmark set used only as a schema fixture in unit tests.",
    publisher: "InferenceLab test suite",
    license: "MIT",
    runs: [
      {
        id: "run-001",
        measuredAt: "2026-12-01T10:00:00.000Z",
        model: { name: "Example model", revision: "abc123", precision: "FP16" },
        engine: { name: "Example engine", version: "1.0.0", configuration: {} },
        hardware: {
          accelerator: "Example accelerator",
          count: 1,
          memoryGiBPerAccelerator: 80,
          interconnect: "N/A",
        },
        workload: {
          promptTokens: 1024,
          outputTokens: 128,
          concurrency: 1,
          requestCount: 10,
        },
        metrics: {
          timeToFirstTokenMs: 20,
          interTokenLatencyMs: 5,
          outputTokensPerSecond: 200,
          p50LatencyMs: 100,
          p95LatencyMs: 150,
        },
        methodology:
          "Measured on a named device with a fixed model revision and documented workload.",
        isMeasured: true,
      },
    ],
  };

  it("accepts benchmark runs with provenance and measured status", () => {
    expect(validateBenchmarkDataset(dataset).success).toBe(true);
  });

  it("rejects datasets that do not explicitly declare measured evidence", () => {
    const invalid = { ...dataset, runs: [{ ...dataset.runs[0], isMeasured: false }] };
    expect(validateBenchmarkDataset(invalid).success).toBe(false);
  });
});
