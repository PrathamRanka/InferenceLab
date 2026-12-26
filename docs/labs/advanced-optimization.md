# Advanced inference optimization experiments

Phase 4 experiments are analytical teaching models. They do not run vLLM, SGLang, TensorRT-LLM or GPU kernels, and they do not produce measured performance claims. Rates, prices, hardware capacities and efficiencies are user-supplied assumptions unless explicitly stated otherwise.

## Implemented optimization models

| Experiment                    | Main controls                                                                                                                                        | Outputs                                                                                                                      | Model boundary                                                                                                                                                        |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Weight quantization           | Parameter count, source/target precision, group size, scale precision                                                                                | Source storage, packed weights plus scale metadata, storage reduction                                                        | Includes one scale per group; excludes zero-points, alignment, outliers, activation quantization and model-quality loss                                               |
| Activation quantization       | Activation element count, source/target precision, group size, scale precision, bandwidth and quantization overhead                                  | Activation storage, metadata overhead, transfer-time estimate and normalized quantizer error proxy                           | Assumes a uniform symmetric quantizer over normalized [-1, 1]; error is not measured model-quality loss and excludes calibration distributions, clipping and outliers |
| Speculative decoding          | Draft tokens, acceptance probability, draft cost, target cost and verification cost                                                                  | Expected accepted tokens, baseline and speculative round time, estimated speedup                                             | Independent acceptance approximation and one bonus token; no real verifier execution                                                                                  |
| Prefix caching                | Requests, prefix length, hit rate, capacity and prefill rate                                                                                         | Expected hits, tokens and prefill time avoided                                                                               | Ideal full-prefix reuse; excludes eviction, lookup, transfer and partial matching                                                                                     |
| Chunked prefill               | Prompt length, chunk size, prefill rate and decode-step reference                                                                                    | Chunk count, total prefill work and largest chunk service time                                                               | No scheduler overhead or hardware-efficiency model                                                                                                                    |
| LoRA-aware routing            | Worker count, adapter count/size, worker memory budget, requests and load cost                                                                       | Adapter slots, idealized locality, expected loads and load overhead                                                          | Capacity-only model; excludes adapter popularity, eviction and queue-load routing                                                                                     |
| Prefill/decode disaggregation | Stage worker counts/rates, prompt/output tokens, KV transfer size/bandwidth/latency                                                                  | Stage service estimates and KV transfer cost                                                                                 | Single request-stage estimate; excludes queueing, overlap, contention and protocol overhead                                                                           |
| MoE routing                   | Tokens, experts, top-k, capacity factor and peak skew                                                                                                | Assignments, average capacity and estimated overflow                                                                         | Synthetic peak-skew approximation; no learned router, token dropping or rerouting                                                                                     |
| Tensor parallelism            | Compute work, GPU count, TP degree, per-GPU throughput, collective size, interconnect bandwidth/latency and layer count                              | Single-GPU baseline, sharded compute, collective communication, total estimate and speedup                                   | Ideal even sharding with one collective per layer; excludes topology, overlap, imbalance, contention and pipeline parallelism                                         |
| Pipeline parallelism           | Compute work, microbatch count, pipeline stages, GPU count, stage throughput, activation transfer size, interconnect bandwidth and latency              | Single-GPU baseline, pipeline fill/drain compute, inter-stage communication, total estimate and speedup                       | Simplified GPipe-style model with equal stage work and no communication overlap; excludes activation memory, 1F1B, imbalance and topology                             |
| Batching policy comparison    | Arrival rate, target batch size, prompt/output tokens, throughput, scheduler overhead, continuous join interval and continuous-efficiency assumption | Static and continuous fill/join wait, service-time and effective-throughput estimates                                        | Simplified analytical comparison; does not implement token-level continuous batching, preemption or production scheduling                                             |
| Cost and throughput           | GPU count, GPU-hour price, separate prefill/decode rates, request demand and token lengths                                                           | Hourly GPU cost, output capacity, utilization, cost per million output tokens, cost per request and service-time lower bound | Uses user-supplied rates and price; excludes queueing, idle capacity, discounts, failures and provider-specific billing rules                                         |

## Shared playground

The open playground discovers experiments from a typed registry. Each experiment definition includes:

- Stable ID, category, tags, description, objective and fidelity.
- Typed numeric/select controls, defaults and named presets.
- Formula, assumptions, explanation and a guided challenge.
- A hint and expected observation for each registered experiment.

The workbench supports:

- Search and category filtering.
- Dynamic control rendering from the selected definition.
- Explicit run and reset.
- Named presets.
- Local browser save and run history.
- Side-by-side comparison of selected runs.
- Versioned JSON configuration import/export.
- Shareable links that encode the experiment ID, schema version and configuration.
- JSON and CSV result export.
- A relative metric chart with an accessible textual metric list.
- A labelled semantic list for the serving request-event timeline.
- Browser-local completion tracking for guided experiment challenges.

Saved configurations, run history and challenge progress stay in browser local storage. They are not uploaded or synchronized. Shared links contain experiment settings in the URL.

## Configuration compatibility

The current configuration schema is version 1. Versionless legacy configurations are treated as version 0 and migrated by applying current defaults before validating supplied values. Unknown setting keys, invalid values, unknown experiment IDs and unsupported future schema versions are rejected with a clear error. New exports and share links always include schema version 1.

A schema version is not permission to silently reinterpret settings. If a future change alters the meaning or units of an existing setting, add an explicit migration and test it before accepting the old format.

## Fidelity and unit policy

All models use explicit user inputs and report analytical estimates. Time values are milliseconds unless stated otherwise. Transfer bandwidth uses decimal Gbps converted using 125 MB/s per Gbps. The activation quantization error is a normalized mathematical proxy, not a model-quality score. The tensor-parallel model assumes even compute sharding and adds a per-layer collective estimate. The batching comparison uses user-supplied scheduling-efficiency assumptions. The cost model uses user-supplied prices and throughput, not a cloud provider quote.

## Remaining limitations

- No measured model quality, quantization error or hardware throughput is reported.
- Weight and activation quantization do not model calibration, clipping, outliers, zero-points or actual fused quantization kernels.
- Speculative decoding does not model correlated acceptance or target verification kernels.
- Prefix caching does not implement eviction or a physical cache allocator.
- Chunked prefill and batching comparison do not simulate a production scheduler.
- LoRA routing does not model LRU, popularity skew or queue-aware placement.
- Disaggregation does not model parallel request overlap or network contention.
- MoE routing does not run a learned router or distributed all-to-all.
- Tensor parallelism omits real interconnect topology, overlap and imbalance. Pipeline parallelism is a simplified GPipe-style estimate, not a 1F1B runtime, and omits activation memory, recomputation and topology.
- Challenge completion is a learner-controlled browser-local marker, not an assessment of correctness.
- Learning progress does not sync across devices. Public configuration hosting and accounts are not implemented.
