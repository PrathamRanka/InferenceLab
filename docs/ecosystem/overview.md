# Ecosystem direction and current boundaries

InferenceLab remains browser-first. Ecosystem features must not make core learning depend on an account, hosted service or external inference engine.

## Current foundation

- A typed, versioned lab-definition schema and validation package exists in packages/lab-sdk.
- The SDK exposes a trusted runtime registry contract. Imported community metadata is data, not executable code.
- Course-path metadata can describe instructor-authored sequences.
- Benchmark dataset metadata has a strict schema that requires provenance and explicitly measured runs.
- An inference-engine adapter interface documents a future integration boundary. No external engine adapter is bundled.

## Community lab contribution model

Community submissions should include a versioned LabDefinition, source code for a trusted runtime, tests, documentation, fidelity label, assumptions and limitations. Metadata can be validated in isolation. Executable runtime code must go through code review and must never be loaded directly from untrusted JSON or a remote URL.

## Instructor and cohort direction

CoursePathDefinition provides a versioned metadata contract for a sequence of lesson IDs, audience and estimated duration. There is no instructor dashboard, cohort membership, learner roster or progress reporting service yet.

## Benchmark evidence

BenchmarkDataset requires model revision, engine and version, hardware, workload, metrics, methodology, timestamp and measured status. Synthetic examples must not be submitted as measured evidence. The repository contains no public measured benchmark dataset yet.

## External engine adapters

InferenceEngineAdapter defines the minimum typed boundary for a future engine integration. An adapter must record the exact engine version and configuration, identify supported capabilities and return measurements with units. No vLLM, SGLang or TensorRT-LLM adapter is implemented by this package.

## Accounts and cloud sync

Accounts and cloud synchronization are not implemented. Before selecting a provider, the product owner must approve the identity model, data retention, deletion/export behavior, consent, security review and operating cost. Browser-local learning and experiments continue to work without an account.
