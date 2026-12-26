# Simulation fidelity and numerical policy

## Fidelity labels

- Analytical estimate: deterministic equation from inputs and documented assumptions.
- Conceptual: explains a mechanism, not predictive performance.
- Discrete-event simulation: simplified event and scheduling model, not hardware benchmark.
- Measured benchmark: named hardware/software and reproducible methodology.

Never describe the first three as measured benchmarks.

## Units

Use bytes internally and label binary KiB/MiB/GiB or decimal kB/MB/GB explicitly. Use seconds internally for simulation time and label displayed units. Distinguish per-request latency from aggregate throughput and prompt tokens from generated tokens.

## Existing memory formulas

Raw weight storage: parameter_count × weight_bits / 8.

Dense decoder KV cache: 2 × layers × active_sequences × context_tokens × kv_heads × head_dimension × kv_bits / 8.

The factor 2 accounts for keys and values. This excludes allocator overhead, block rounding, temporary activations, graph pools, CUDA context, workspace and fragmentation. For GQA/MQA, use KV head count, not query head count.

## Simulation disclosure

The initial serving model is educational. It uses simplified arrivals, FIFO admission and approximate service-time rules. It does not represent a specific vLLM, SGLang or TensorRT-LLM release. Validate unique request identity, queue invariants, completion accounting, drain behavior, cancellation and metric definitions before extending it.

## Hardware facts

For every preset record vendor, exact product name, memory capacity, bandwidth, compute format, source URL and access date. Never infer a SKU from a neighboring model. Unknown values remain unknown.

## Benchmark policy

Record GPU SKU/count, driver, CUDA/runtime, framework and engine versions, model revision, precision, workload, batch/concurrency, input/output length, warmup, repetitions, measurement method and raw artifact. Include variance where possible.
