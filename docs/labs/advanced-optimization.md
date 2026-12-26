# Advanced inference optimization experiments

These Phase 4 experiments are analytical teaching models. They do not run vLLM, SGLang, TensorRT-LLM or GPU kernels, and they do not produce measured performance claims.

## Implemented optimization models

| Experiment                    | Main controls                                                                       | Outputs                                                                           | Model boundary                                                                                                    |
| ----------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Weight quantization           | Parameter count, source/target precision, group size, scale precision               | Source bytes, packed weights plus scale bytes, storage reduction                  | Includes one scale per group; excludes zero-points, alignment, outliers, activation quantization and quality loss |
| Speculative decoding          | Draft tokens, acceptance probability, draft cost, target cost, verification cost    | Expected tokens per round, baseline and speculative round time, estimated speedup | Independent acceptance approximation and one bonus token; no real verifier execution                              |
| Prefix caching                | Requests, prefix length, hit rate, capacity, prefill rate                           | Expected hits, tokens and prefill time avoided                                    | Ideal full-prefix reuse; excludes eviction, lookup, transfer and partial matching                                 |
| Chunked prefill               | Prompt length, chunk size, prefill rate, decode-step reference                      | Chunk count, total prefill work and largest chunk service time                    | No scheduler overhead or hardware-efficiency model                                                                |
| LoRA-aware routing            | Worker count, adapter count/size, worker memory budget, requests, load cost         | Adapter slots, idealized locality, expected loads and load overhead               | Capacity-only model; excludes adapter popularity, eviction and queue-load routing                                 |
| Prefill/decode disaggregation | Stage worker counts/rates, prompt/output tokens, KV transfer size/bandwidth/latency | Stage service estimates and KV transfer cost                                      | Single request-stage estimate; excludes queueing, overlap, contention and protocol overhead                       |
| MoE routing                   | Tokens, experts, top-k, capacity factor, peak skew                                  | Assignments, average capacity and estimated overflow                              | Synthetic peak-skew approximation; no learned router, token dropping or rerouting                                 |

## Shared playground

The open playground now discovers experiments from a typed registry. Each experiment definition includes:

- Stable ID, category, tags, description, objective and fidelity.
- Typed numeric/select controls, defaults and named presets.
- Formula, assumptions, explanation and an experiment challenge.

The workbench supports:

- Search and category filtering.
- Dynamic control rendering from the selected definition.
- Explicit run and reset.
- Named presets.
- Local browser save and run history.
- Side-by-side comparison of selected runs.
- Versioned JSON configuration import/export.
- Shareable links that encode the experiment ID and configuration.
- JSON and CSV result export.

Saved configurations and history stay in browser local storage. They are not uploaded or synchronized. Shared links contain the experiment settings in the URL. Imported values are validated against the current experiment schema before use.

## Fidelity and unit policy

All models use explicit user inputs and report analytical estimates. Time values are milliseconds unless stated otherwise. Transfer bandwidth is decimal Gbps converted using 125 MB/s per Gbps; transfer time is converted from seconds to milliseconds. The models are deliberately small and transparent so learners can inspect assumptions.

## Remaining limitations

- No measured model quality or quantization error is reported.
- Speculative decoding does not model real acceptance correlation or target verification kernels.
- Prefix caching does not implement an eviction algorithm or physical cache allocator.
- Chunked prefill does not simulate an actual serving scheduler.
- LoRA routing does not yet model LRU, popularity skew or queue-aware placement.
- Disaggregation does not model parallel request overlap or network contention.
- MoE routing does not run a learned router or distributed all-to-all.
- Learning progress, cloud sync and public configuration hosting are not implemented.
