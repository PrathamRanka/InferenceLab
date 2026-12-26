import { z } from "zod";

export const LabControlSchema = z.discriminatedUnion("type", [
  z.object({
    key: z.string().min(1).max(64),
    label: z.string().min(1).max(120),
    type: z.literal("number"),
    min: z.number().finite(),
    max: z.number().finite(),
    step: z.number().positive().finite(),
    unit: z.string().max(24).optional(),
  }),
  z.object({
    key: z.string().min(1).max(64),
    label: z.string().min(1).max(120),
    type: z.literal("select"),
    options: z
      .array(z.object({ label: z.string().min(1).max(80), value: z.number().finite() }))
      .min(1)
      .max(32),
    unit: z.string().max(24).optional(),
  }),
]);

export const LabDefinitionSchema = z
  .object({
    schemaVersion: z.literal(1),
    id: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(80),
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    title: z.string().min(3).max(120),
    category: z.string().min(2).max(48),
    summary: z.string().min(12).max(500),
    objective: z.string().min(12).max(500),
    fidelity: z.enum(["conceptual", "analytical", "simulated", "measured"]),
    prerequisites: z.array(z.string().max(80)).max(20),
    controls: z.array(LabControlSchema).max(32),
    defaults: z.record(z.string(), z.number().finite()),
    formula: z.string().min(3).max(1000),
    assumptions: z.array(z.string().min(3).max(500)).min(1).max(30),
    limitations: z.array(z.string().min(3).max(500)).min(1).max(30),
  })
  .superRefine((definition, context) => {
    const keys = new Set<string>();
    for (const control of definition.controls) {
      if (keys.has(control.key)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["controls"],
          message: `Duplicate control key: ${control.key}`,
        });
      }
      keys.add(control.key);
      if (control.type === "number" && control.max < control.min) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["controls"],
          message: `Invalid range for ${control.key}`,
        });
      }
      if (
        control.type === "select" &&
        new Set(control.options.map((option) => option.value)).size !==
          control.options.length
      ) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["controls"],
          message: `Duplicate options for ${control.key}`,
        });
      }
      if (!(control.key in definition.defaults)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["defaults", control.key],
          message: `Missing default for ${control.key}`,
        });
      }
    }
  });

export const CoursePathSchema = z.object({
  schemaVersion: z.literal(1),
  id: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(80),
  title: z.string().min(3).max(120),
  description: z.string().min(12).max(500),
  lessonIds: z.array(z.string().min(1).max(80)).min(1).max(100),
  audience: z.string().min(3).max(160),
  estimatedMinutes: z.number().int().positive().max(100_000),
});

export const BenchmarkRunSchema = z.object({
  id: z.string().min(1).max(120),
  measuredAt: z.string().datetime(),
  model: z.object({
    name: z.string().min(1),
    revision: z.string().min(1),
    precision: z.string().min(1),
  }),
  engine: z.object({
    name: z.string().min(1),
    version: z.string().min(1),
    configuration: z.record(z.string(), z.unknown()),
  }),
  hardware: z.object({
    accelerator: z.string().min(1),
    count: z.number().int().positive(),
    memoryGiBPerAccelerator: z.number().positive(),
    interconnect: z.string().min(1),
  }),
  workload: z.object({
    promptTokens: z.number().int().positive(),
    outputTokens: z.number().int().positive(),
    concurrency: z.number().int().positive(),
    requestCount: z.number().int().positive(),
  }),
  metrics: z.object({
    timeToFirstTokenMs: z.number().nonnegative(),
    interTokenLatencyMs: z.number().nonnegative(),
    outputTokensPerSecond: z.number().nonnegative(),
    p50LatencyMs: z.number().nonnegative(),
    p95LatencyMs: z.number().nonnegative(),
  }),
  methodology: z.string().min(20).max(4000),
  source: z.string().url().optional(),
  isMeasured: z.literal(true),
});

export const BenchmarkDatasetSchema = z.object({
  schemaVersion: z.literal(1),
  datasetId: z.string().min(3).max(120),
  title: z.string().min(3).max(160),
  description: z.string().min(20).max(2000),
  publisher: z.string().min(2).max(120),
  license: z.string().min(2).max(120),
  runs: z.array(BenchmarkRunSchema).min(1).max(100_000),
});

export type LabControl = z.infer<typeof LabControlSchema>;
export type LabDefinition = z.infer<typeof LabDefinitionSchema>;
export type CoursePathDefinition = z.infer<typeof CoursePathSchema>;
export type BenchmarkRun = z.infer<typeof BenchmarkRunSchema>;
export type BenchmarkDataset = z.infer<typeof BenchmarkDatasetSchema>;

export interface LabMetric {
  label: string;
  value: number;
  unit: string;
}

export interface LabRunOutput {
  metrics: LabMetric[];
  explanation: string;
}

export interface LabRuntime {
  run(inputs: Record<string, number>): LabRunOutput | Promise<LabRunOutput>;
}

/** Validate untrusted community metadata before it is displayed or considered for review. */
export function validateLabDefinition(input: unknown) {
  return LabDefinitionSchema.safeParse(input);
}

/** Validate imported benchmark evidence. Only explicitly measured runs are accepted. */
export function validateBenchmarkDataset(input: unknown) {
  return BenchmarkDatasetSchema.safeParse(input);
}

/** A runtime registry accepts only trusted, locally bundled implementations. */
export function createLabRegistry(
  entries: Array<{ definition: LabDefinition; runtime: LabRuntime }>,
) {
  const registry = new Map<
    string,
    { definition: LabDefinition; runtime: LabRuntime }
  >();
  for (const entry of entries) {
    const parsed = LabDefinitionSchema.parse(entry.definition);
    if (registry.has(parsed.id)) throw new Error(`Duplicate lab ID: ${parsed.id}`);
    registry.set(parsed.id, { definition: parsed, runtime: entry.runtime });
  }
  return registry;
}

/** Adapter contract for future engine integrations. No adapter is bundled by this package. */
export interface InferenceEngineAdapter {
  id: string;
  name: string;
  version: string;
  capabilities: string[];
  run(input: {
    model: string;
    prompt: string;
    maxOutputTokens: number;
    precision?: string;
  }): Promise<{
    output: string;
    timeToFirstTokenMs?: number;
    interTokenLatencyMs?: number;
    outputTokensPerSecond?: number;
  }>;
}
