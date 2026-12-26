# Benchmark dataset policy

InferenceLab must not fabricate benchmark results.

A publishable measured run needs:

- Model name, exact revision and precision.
- Inference engine and exact version.
- Full relevant runtime configuration.
- Accelerator model/count, memory and interconnect.
- Prompt/output lengths, concurrency and request count.
- TTFT, ITL/TPOT, throughput and latency percentiles with units.
- Measurement timestamp, warmup, repetitions and methodology.
- Source, license and data publisher.

Use the BenchmarkDataset schema in @inferencelab/lab-sdk. A test fixture is not a benchmark result. A dataset passing schema validation still requires human review of provenance and methodology.

No public measured dataset is bundled with the current repository.
