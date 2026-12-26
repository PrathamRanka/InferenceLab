# Lab settings and open playground specification

This document defines what learners can configure in each lab and how real inference-system settings should be represented. It is a product specification, not a claim that every listed control is already implemented.

## Core rule: expose meaningful real-world settings

When a lab models a real system, include the settings that materially affect the concept being taught. Do not reduce a complex system to one or two arbitrary sliders if the omitted settings change the result.

At the same time, do not dump every possible production flag into every lab. Include settings that:

1. Change the behavior or result being taught.
2. Are needed to reproduce a meaningful scenario.
3. Explain a real trade-off.
4. Are necessary to make the model's assumptions explicit.

Separate controls into:

- **Core controls:** directly affect the experiment and are visible by default.
- **Advanced settings:** real and meaningful options that are collapsed by default.
- **System assumptions:** fixed or simplified behavior that the learner can inspect but not necessarily change.
- **Unsupported settings:** explain why a real-system option is not modeled.

Never show a setting as adjustable if it does not affect the underlying calculation or simulation.

## Shared playground canvas

The open playground should feel like an experiment workbench. Each lab uses the same structure:

1. **Experiment selector:** searchable list grouped by learning domain, with status and fidelity labels.
2. **Concept panel:** what is being explored, why it matters and prerequisites.
3. **Configuration panel:** core settings, advanced settings, presets and reset.
4. **Experiment canvas:** visual model, diagram, trace, chart or table that responds to settings.
5. **Results panel:** output metrics with units, definitions and interpretation.
6. **Explanation panel:** why results changed, formula/model and assumptions.
7. **Challenge panel:** guided questions and optional open-ended experiments.
8. **Run history / compare:** compare saved runs when supported.
9. **Export/share:** only when supported and validated.

The canvas must be more than a decorative illustration. It should show the actual state represented by the experiment. For example, a batching lab shows request arrivals, queues, active batches and completions; a memory lab shows the components contributing to memory.

### Shared workbench behavior

- Select an experiment from the dropdown or catalogue.
- Load its schema-defined defaults and supported presets.
- Change settings with immediate validation.
- Recalculate immediately for lightweight analytical labs, or use an explicit Run action for simulations.
- Reset to the documented default state.
- Show the current configuration and fidelity.
- Preserve configuration after a failed run.
- Provide deterministic reruns where possible.
- Compare runs only when they use compatible model versions and metrics.
- Export/share only a versioned, validated configuration.
- Display a clear empty state when no result exists.
- Never display stale results as if they correspond to newly edited inputs.

## Common model and runtime configuration

These are shared settings that may apply across multiple labs. A lab should expose only those relevant to its model.

### Model shape

- Model family / architecture (where a defined model profile exists).
- Number of layers.
- Hidden size.
- Attention heads.
- Key/value heads for GQA or MQA.
- Head dimension, derived or explicitly configured with validation.
- Vocabulary size where token/output dimensions matter.
- Parameter count or layer dimensions, with clear source and consistency checks.
- Context/window length.
- Maximum sequence length supported by the experiment.

### Precision and quantization

- Weight precision: FP32, FP16, BF16, INT8, INT4 and other formats only when accurately modeled.
- KV cache precision, independently from weight precision where supported.
- Activation precision where relevant.
- Quantization scheme (for example symmetric/asymmetric or group-wise) only when the model includes its behavior.
- Group size, scale and zero-point settings where applicable.
- Quantization overhead and metadata assumptions.

### Workload

- Prompt/input tokens.
- Output/generation tokens.
- Request count.
- Arrival pattern and rate.
- Concurrency.
- Request length distribution.
- Output length distribution.
- Random seed for stochastic or generated workloads.
- Warmup requests and measured interval where benchmark methodology is modeled.

### Hardware and resources

- GPU count.
- Per-GPU memory capacity.
- Memory bandwidth.
- Compute throughput.
- Interconnect bandwidth/latency where modeled.
- Available memory budget / reserved headroom.
- Number of workers or replicas.
- Resource values must be sourced or explicitly labelled as hypothetical presets.

### Runtime and serving

- Batch policy and maximum batch size.
- Maximum batched tokens.
- Queue capacity.
- Scheduling policy.
- Prefill/decode policy.
- KV block/page size and block pool capacity.
- Admission-control threshold.
- Preemption policy.
- Tensor/pipeline parallel degree where relevant.
- Adapter residency/routing policy where relevant.
- Prefix cache behavior where relevant.

## Lab-by-lab settings matrix

### LLM-01 — Tokens and tokenization

Core:

- Example text input.
- Tokenizer vocabulary/profile (use a clearly identified tokenizer or a simplified teaching tokenizer).
- Special token handling toggle where supported.

Advanced:

- Add BOS/EOS and other special tokens.
- Truncation and padding policy.
- Maximum token length.
- Batch of input strings.

Canvas:

- Text to token sequence, token IDs, token boundaries and token count.
- Make clear that a toy tokenizer is not equivalent to a named production tokenizer.

### LLM-02 — Embeddings

Core:

- Token IDs or selected tokens.
- Embedding dimension.
- Selectable vector display dimensions.

Advanced:

- Synthetic vs sourced embedding mode.
- Normalization.
- Similarity metric (cosine, dot product, Euclidean) where relevant.

Canvas:

- Token-to-vector mapping, vector values and similarity comparison.
- Synthetic vectors must be labelled synthetic.

### LLM-03 — Transformer block

Core:

- Hidden dimension.
- Number of attention heads.
- Sequence length.
- Layer component selection.

Advanced:

- MLP expansion ratio.
- Activation function.
- Pre-norm vs post-norm.
- Residual path display.

Canvas:

- Input, normalization, attention, residual, MLP and output flow.

### LLM-04 — Self-attention

Core:

- Input sequence length.
- Hidden size.
- Attention heads.
- Head dimension.
- Q/K/V values or a small editable example.

Advanced:

- Causal vs bidirectional mask.
- Attention scale.
- Softmax precision.
- GQA/MQA head mapping.

Canvas:

- Q, K, V, score matrix, softmax weights and weighted output.
- Show tensor shapes at each stage.

### LLM-05 — Causal masking

Core:

- Sequence length.
- Selected query position.
- Causal mask on/off for comparison.

Advanced:

- Padding mask.
- Sliding-window mask.
- Custom mask pattern for teaching.

Canvas:

- Visible/blocked attention positions and resulting probability distribution.

### LLM-06 — Positional information and RoPE

Core:

- Sequence length.
- Position IDs.
- Head dimension.
- Position pair/dimension to inspect.

Advanced:

- Base/theta.
- Scaling method when defined.
- Offset/long-context position.
- Compare absolute position embedding vs RoPE.

Canvas:

- Rotation of paired dimensions and position-dependent dot-product effect.
- Explain that long-context scaling methods differ by implementation.

### LLM-07 — Sampling

Core:

- Logits or probability distribution.
- Temperature.
- Top-k.
- Top-p.
- Random seed.
- Number of samples.

Advanced:

- Repetition penalty only if its exact behavior is specified.
- Min-p or other sampler options only when implemented.
- Greedy vs stochastic selection.
- Token filtering and special token behavior.

Canvas:

- Original and filtered distributions, selected token and reproducible sample history.

### GPU-01 — Weight memory

Core:

- Parameter count.
- Weight precision / bytes per parameter.

Advanced:

- Explicit parameter count by component if model shape is supplied.
- Quantization metadata overhead.
- Sharding / tensor-parallel degree.
- Per-GPU vs aggregate memory.
- Optional model profile with source.
- Memory headroom percentage.

Canvas:

- Weight memory breakdown, total and per-GPU estimate.
- State clearly whether embeddings, unquantized layers, scales, allocator reserve and runtime buffers are included.

### GPU-02 — KV cache memory

Core:

- Number of layers.
- KV heads.
- Head dimension.
- Batch/concurrent sequences.
- Context tokens.
- KV precision.

Advanced:

- Prompt and generated token split.
- Block/page size.
- Prefix sharing.
- Sliding-window attention.
- Tensor-parallel degree and KV sharding assumptions.
- Allocator/block metadata and fragmentation assumptions.
- Reserved capacity / memory headroom.

Canvas:

- KV growth by sequence and token, per-layer and total memory, optional block allocation view.
- State whether formula assumes full context retention or sliding window.

### GPU-03 — Precision formats

Core:

- Data type.
- Tensor element count.
- Weight vs activation vs KV selection.

Advanced:

- Quantization scheme, group size, scale/zero-point overhead.
- Accumulation precision.
- Error metric and input distribution.

Canvas:

- Storage, range, representable precision and illustrative quantization error.
- Do not imply all formats have identical hardware support.

### GPU-04 — Memory bandwidth

Core:

- Bytes transferred.
- Memory bandwidth.
- Reuse count / arithmetic intensity.

Advanced:

- Read/write ratio.
- Cache hit assumption.
- Effective bandwidth utilization.
- Batch size and token count.

Canvas:

- Theoretical transfer time and roofline placement, clearly labelled analytical.

### GPU-05 — Compute throughput

Core:

- Operation count / FLOPs.
- Peak compute throughput.
- Utilization.

Advanced:

- Precision mode.
- Tensor Core eligibility assumption.
- Batch/shape parameters.
- Launch overhead.

Canvas:

- Theoretical compute time, utilization and bottleneck comparison.

### GPU-06 — Roofline

Core:

- Arithmetic intensity.
- Peak compute throughput.
- Memory bandwidth.

Advanced:

- Precision-specific roofline.
- Operational point.
- Utilization assumptions.

Canvas:

- Roofline chart and compute-/bandwidth-bound region.

### GPU-07 — Memory hierarchy

Core:

- Memory level selection.
- Access pattern.
- Working-set size.

Advanced:

- Capacity, latency and bandwidth values for a named or hypothetical device profile.
- Reuse/locality settings.

Canvas:

- Data movement through registers, shared memory, cache and HBM. Device values need provenance.

### GPU-08 — Occupancy

Core:

- Threads per block.
- Registers per thread.
- Shared memory per block.
- SM resource capacity.

Advanced:

- Warps per block.
- Register allocation granularity and architecture profile if known.
- Blocks per SM constraints.

Canvas:

- Active warps/blocks and limiting resource. Label simplified occupancy calculations.

### INF-01 — Request lifecycle

Core:

- Prompt tokens.
- Requested output tokens.
- Request arrival time.
- Model/service profile.

Advanced:

- Tokenization and queue delay.
- Prefill duration assumptions.
- Decode token rate.
- Stop condition and cancellation.

Canvas:

- Timeline from arrival, queue, prefill, decode to completion, with explicit modeled vs omitted stages.

### INF-02 — Prefill vs decode

Core:

- Prompt tokens.
- Output tokens.
- Batch size.
- Compute and memory bandwidth profile.

Advanced:

- Precision.
- Model shape.
- KV read/write assumptions.
- Kernel efficiency assumptions.

Canvas:

- Separate phase timelines, estimated compute/memory work and bottleneck explanation.

### INF-03 — KV cache lifecycle

Core:

- Layers, KV heads and head dimension.
- Context length.
- KV precision.
- Request concurrency.

Advanced:

- Allocation timing.
- Retention policy.
- Prefix reuse.
- Sliding window.
- Eviction/release policy.

Canvas:

- Cache allocation, append, reuse and release across request lifecycle.

### INF-04 — Batch formation

Core:

- Arrival rate/pattern.
- Service time.
- Maximum batch size.
- Batch wait timeout.

Advanced:

- Max batched tokens.
- Queue capacity.
- Scheduling discipline.
- Workload length distribution.
- Random seed.

Canvas:

- Queue, batch composition, waiting and completion timeline.

### INF-05 — Continuous batching

Core:

- Arrival rate.
- Prompt/output lengths.
- Maximum active sequences.
- Maximum batched tokens.
- Scheduling step.

Advanced:

- Chunked prefill.
- Prefill/decode prioritization.
- Iteration-level scheduling policy.
- KV capacity.
- Request cancellation.

Canvas:

- Requests entering/leaving active batches over iterations.

### INF-06 — Queueing and latency

Core:

- Arrival rate.
- Service rate.
- Number of workers.
- Queue capacity.

Advanced:

- Service-time distribution.
- Burstiness.
- Scheduling discipline.
- Warmup and observation window.
- Random seed.

Canvas:

- Queue length, wait time, service time and latency distribution. Explain stability assumptions.

### INF-07 — TTFT, TPOT and ITL

Core:

- Prompt length.
- Output length.
- Prefill time.
- Decode rate / per-token time.
- Request concurrency.

Advanced:

- Queue delay.
- Network/transport overhead.
- Warmup exclusion.
- Percentile selection.
- Streaming behavior.

Canvas:

- Token timeline and metric calculation. Define each metric precisely.

### INF-08 — Paged KV cache

Core:

- Block size.
- KV capacity.
- Sequence lengths.
- Number of layers and KV heads.
- KV precision.

Advanced:

- Prefix sharing.
- Block allocator policy.
- Fragmentation.
- Eviction and preemption.
- Per-worker block pool.

Canvas:

- Logical token positions mapped to physical blocks, free/used blocks and allocation changes.

### INF-09 — Admission and preemption

Core:

- Memory capacity.
- Request size.
- Queue capacity.
- Admission threshold.

Advanced:

- Preemption policy.
- Recompute vs swap behavior.
- Priority classes.
- Resume cost.
- Request deadlines.

Canvas:

- Accepted/rejected/queued/preempted requests and resource timeline.

### KRN-01 — Matrix multiplication

Core:

- M, N and K dimensions.
- Tile M/N/K.
- Data type.
- Input/output layout.

Advanced:

- Warp count.
- Shared-memory tile staging.
- Accumulation type.
- Edge tile behavior.

Canvas:

- Tiled matrix, data reuse and operation count.

### KRN-02 — Attention kernels

Core:

- Batch, sequence length, heads and head dimension.
- Causal mode.
- Precision.

Advanced:

- GQA/MQA.
- Tile sizes.
- Masking.
- KV layout.

Canvas:

- Operation flow, intermediate tensor sizes and data movement.

### KRN-03 — FlashAttention

Core:

- Sequence length.
- Head dimension.
- Tile/block size.
- Precision.
- Causal mode.

Advanced:

- SRAM/shared-memory budget.
- Number of heads and batch.
- Dropout only if modeled.
- Compare baseline materialized attention with IO-aware approach.

Canvas:

- Tiling loop and HBM/SRAM traffic. Do not claim measured speedups.

### KRN-04 — Kernel fusion

Core:

- Operations to fuse.
- Tensor size.
- Launch overhead.
- Intermediate bytes.

Advanced:

- Memory bandwidth.
- Compute cost.
- Fusion constraints and register pressure assumptions.

Canvas:

- Separate kernels vs fused sequence, launch count and memory traffic.

### KRN-05 — Memory coalescing

Core:

- Warp width.
- Element size.
- Stride/access pattern.
- Alignment.

Advanced:

- Cache-line/transaction size for selected architecture.
- Offset and tensor layout.

Canvas:

- Lane-to-address mapping and estimated memory transactions.

### KRN-06 — Quantization

Core:

- Source precision.
- Target precision.
- Tensor size.
- Quantization range.

Advanced:

- Group size.
- Symmetric/asymmetric.
- Scale and zero point.
- Calibration distribution.
- Accumulation precision.

Canvas:

- Quantize/dequantize path, storage and numerical error. Use actual calculations or label synthetic illustration.

### KRN-07 — Speculative decoding

Core:

- Draft tokens per step.
- Draft acceptance probability/rate.
- Target verification cost.
- Baseline decode cost.

Advanced:

- Draft/target model speed ratio.
- Output length.
- Sampling compatibility assumptions.
- Communication overhead.

Canvas:

- Draft-and-verify rounds, accepted tokens and analytical speedup estimate. Clearly disclose simplified assumptions.

### KRN-08 — Prefix caching

Core:

- Prefix length.
- Cache hit rate.
- Request count.
- Cache capacity.

Advanced:

- Eviction policy.
- Prefix sharing scope.
- Hash/key assumptions.
- Cache lookup and transfer overhead.

Canvas:

- Cache hits/misses, prefill work avoided and capacity usage.

### OPS-01 — Throughput vs latency

Core:

- Arrival rate.
- Concurrency.
- Worker count.
- Service time.
- Batch policy.

Advanced:

- Prompt/output distributions.
- Queue capacity.
- Warmup and measurement window.
- Percentile.
- Random seed.

Canvas:

- Throughput and latency curves, queue depth and saturation point.

### OPS-02 — Load balancing

Core:

- Worker count/capacity.
- Routing policy.
- Request arrival pattern.
- Service time distribution.

Advanced:

- Least-loaded, round-robin or other explicitly modeled policy.
- Queue visibility.
- Worker heterogeneity.
- Retry/failure behavior.
- Adapter locality where relevant.

Canvas:

- Worker queues, assignments, utilization and tail latency.

### OPS-03 — LoRA-aware routing

Core:

- Adapter IDs and request mix.
- Worker count.
- Adapter memory budget.
- Routing policy.

Advanced:

- Adapter load/unload cost.
- LRU or selected residency policy.
- Cache hit rate.
- Base model replication.
- Queue/load weighting.

Canvas:

- Adapter residency by worker, cache hits, transfer/load events and request assignment.

### OPS-04 — Tensor parallelism

Core:

- GPU count.
- Tensor-parallel degree.
- Model dimensions.
- Interconnect bandwidth.

Advanced:

- Collective communication latency.
- Precision.
- Layer count.
- Partition strategy.

Canvas:

- Shard layout and communication collectives. Avoid claiming real scaling without measured data.

### OPS-05 — Prefill/decode disaggregation

Core:

- Prefill worker count.
- Decode worker count.
- Prompt/output lengths.
- KV transfer bandwidth.

Advanced:

- Transfer latency.
- Queue policy.
- Worker capacities.
- KV format and transfer size.
- Routing policy.

Canvas:

- Separate worker pools, KV transfer and stage utilization.

### OPS-06 — Benchmark design

Core:

- Workload shape.
- Concurrency.
- Request count.
- Warmup duration/count.
- Measurement window.

Advanced:

- Hardware/software profile.
- Model and precision.
- Batch/scheduler settings.
- Sampling method.
- Percentiles.
- Repetitions and confidence interval method.

Canvas:

- Benchmark protocol, run metadata and result distribution. A benchmark is measured only if actually run on hardware.

### KRN-09 — Activation quantization

Core:

- Activation element count.
- Source precision and target INT8/INT4 precision.
- Group size and scale precision.
- Assumed memory bandwidth.
- Quantization overhead.

Canvas and outputs:

- Source and quantized activation storage, including scale metadata.
- Estimated transfer time with the supplied bandwidth and overhead.
- Normalized uniform-quantizer RMS error proxy.

Fixed assumptions and exclusions:

- Error proxy assumes a symmetric uniform quantizer over normalized [-1, 1].
- It is not a measured model-quality metric.
- Calibration distributions, clipping, outliers, zero-points, fused kernels and hardware-specific INT throughput are not modeled.

### OPS-04 — Tensor parallelism trade-offs

Core:

- Compute work and per-GPU compute throughput.
- Available GPU count and tensor-parallel degree.
- Number of layers/collectives.
- Communication volume per collective.
- Interconnect bandwidth and collective latency.

Canvas and outputs:

- Single-GPU compute baseline.
- Sharded compute estimate.
- Collective communication estimate.
- Total parallel estimate and analytical speedup.

Fixed assumptions and exclusions:

- Compute is evenly sharded across the tensor-parallel degree.
- One collective is added per layer.
- Topology, overlap, contention, load imbalance, memory capacity and pipeline parallelism are excluded.

### OPS-08 — Batching policy comparison

Core:

- Request arrival rate and target batch size.
- Prompt and output tokens per request.
- Assumed aggregate token throughput.
- Scheduler overhead.
- Continuous-policy scheduler join interval.
- Continuous-policy efficiency multiplier.

Canvas and outputs:

- Static batch-fill wait and continuous join-wait assumption.
- Static and continuous service-time estimates.
- Effective throughput for both assumptions.

Fixed assumptions and exclusions:

- This is an analytical comparison, not token-level continuous batching.
- The continuous scheduler join interval and throughput multiplier are explicit teaching assumptions.
- Sequence admission, preemption, queue policy and production scheduler behavior are not implemented by this experiment.

### OPS-09 — Inference cost and throughput

Core:

- GPU count and user-supplied GPU-hour price.
- Separate aggregate prefill and decode throughput.
- Request demand per hour.
- Prompt and output token counts.
- Target service latency.

Canvas and outputs:

- Total hourly GPU cost.
- Estimated output request capacity and demand utilization.
- Cost per million output tokens and per request.
- Prefill plus decode service-time lower bound.

Fixed assumptions and exclusions:

- Prices and throughput are user inputs, not provider quotes or measured results.
- Queueing, idle capacity, discounts, failures and provider billing rules are excluded.
- The service-time estimate is not an SLO prediction.

### OPS-10 — Pipeline parallelism

Core:

- Compute work per microbatch and microbatch count.
- Pipeline stage count and available GPU count.
- Per-GPU compute throughput.
- Activation transfer per pipeline boundary.
- Interconnect bandwidth and link latency.

Canvas and outputs:

- Single-GPU batch baseline.
- Per-stage compute estimate.
- Pipeline fill/drain compute time.
- Inter-stage communication estimate.
- Total pipeline batch time and analytical speedup.

Fixed assumptions and exclusions:

- Equal work is assigned to each stage.
- The model uses a simplified GPipe-style fill/drain schedule.
- Communication/computation overlap, activation memory, 1F1B scheduling, recomputation, topology and stage imbalance are excluded.

## Playground-wide learning and compatibility behavior

- Each experiment exposes a guided challenge, a learner-revealed hint and an expected observation.
- Challenge completion is explicitly learner-marked. It is not graded or independently verified.
- Completion progress is stored in browser local storage and does not sync across devices.
- Result charts must provide accessible names and equivalent textual metric values. Event timelines must expose a labelled semantic list so their text remains navigable without relying on visual layout. Explain when unlike units make relative bar lengths unsuitable for direct comparison.
- Current exported configurations use schema version 1.
- Versionless legacy configs are treated as version 0 and migrated by applying current defaults before validation.
- Reject unknown experiment IDs, unknown setting keys, invalid values and unsupported future schema versions with a clear message.
- Share links include the schema version. Old versionless links remain eligible for the same legacy migration path.

## Settings parity and honesty

A real inference engine has many flags and version-specific behavior. InferenceLab should not imply exact parity with vLLM, SGLang, TensorRT-LLM or another runtime unless the lab implements and validates that exact behavior.

For every lab:

- Name the real-world setting and explain its meaning.
- Map it to the experiment control if modeled.
- Mark it fixed if the model assumes a value.
- Mark it unsupported if the experiment does not represent it.
- Link to versioned upstream documentation when describing a specific engine.
- Do not reuse an engine's flag name for a simplified control with different semantics.
- Record engine/version in any future integration preset.

## Real-system presets

Presets should be clearly classified:

- **Example workload:** illustrative values, not hardware claims.
- **Hypothetical hardware:** invented for teaching and explicitly labelled.
- **Published device profile:** values sourced from vendor specifications with links and date/version.
- **Measured run:** actual run with model, engine, hardware, software, workload, settings and methodology recorded.

Never silently use a device name for a generic hypothetical configuration.

## Lab completion gate

A lab can be marked Implemented only when the relevant settings in this matrix are either:

1. Implemented as working controls.
2. Documented as fixed assumptions with a clear reason.
3. Explicitly marked unsupported with an explanation.

Its canvas, outputs and explanation must respond consistently to the settings. A control that changes no result is a bug.
