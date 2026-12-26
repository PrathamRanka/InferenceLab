# Lab SDK contract

Package: @inferencelab/lab-sdk  
Current schema version: 1  
Package version: 0.1.0

## Purpose

The package provides typed metadata schemas and validation helpers for lab definitions, course paths and benchmark evidence. It also defines a trusted runtime registry and a future inference-engine adapter contract.

## Lab definition

A LabDefinition contains:

- Schema and semantic version.
- Stable ID, title, category, summary and objective.
- Fidelity and prerequisite IDs.
- Declarative number/select controls and defaults.
- Formula, assumptions and limitations.

Use validateLabDefinition on untrusted metadata before displaying it. Duplicate control keys, missing defaults and invalid ranges/options are rejected.

## Runtime trust boundary

A LabRuntime is executable code. createLabRegistry accepts runtime implementations only from trusted local application code. Never deserialize JavaScript or execute a runtime received in a community JSON file. Community submissions should be reviewed and bundled before they become runnable.

## Course path

CoursePathDefinition provides metadata for an ordered set of lesson IDs, intended audience and estimated duration. It is a schema contract only. No cohort, instructor or learner account service is provided.

## Benchmark evidence

validateBenchmarkDataset checks provenance and requires isMeasured: true for every run. Required metadata includes model revision, precision, inference engine/version/configuration, accelerator, workload, latency/throughput metrics, methodology and measurement time.

A valid schema is not proof that a measurement is accurate. Reviewers must verify the source, methodology and environment independently.

## Engine adapter

InferenceEngineAdapter is an interface for future integrations. An adapter must identify the exact engine version and capabilities. It must not silently map unsupported settings or describe estimates as measurements.

## Compatibility

Schema changes must increment schemaVersion when old data would be interpreted differently. Keep migration functions explicit and test old-version rejection or migration. Do not silently reinterpret user-supplied configuration.
