# Inference serving systems lab

## What is implemented

The browser lab at `/serving/lab` runs a deterministic synthetic request workload through a simplified scheduler. It exposes arrival, queue, admission, prefill, decode, completion/rejection events, request-level latency metrics, throughput and fixed-size KV block accounting.

## Metrics

- **TTFT**: first-token timestamp minus request arrival.
- **TPOT**: average time between generated tokens after the first token.
- **ITL**: inter-token latency. The current summary reports an average proxy, not the complete per-token distribution.
- **End-to-end latency**: completion timestamp minus arrival.
- **Throughput**: generated output tokens divided by simulated elapsed time.
- **P50/P95**: nearest-rank percentiles over completed request end-to-end latency.

## Batching and scheduling

Static and continuous batching are exposed as policy choices, but the current implementation is a simplified sequence-admission model. It must not be treated as a faithful vLLM/SGLang scheduler or a token-level continuous-batching implementation. Production queueing, prefill/decode overlap and fairness remain future work.

## Paged KV cache and memory pressure

KV usage is estimated in fixed-size blocks from prompt plus output token capacity. Admission control can reject requests when the configured block pool cannot fit them. This is block accounting, not a real PagedAttention allocator. Fragmentation, page tables, copy-on-write, block reuse and preemption/resumption are not implemented in the UI.

## Multi-GPU

Tensor parallelism shards matrix operations across devices and introduces collective communication/synchronization. The current lab provides a conceptual explanation only. It does not simulate topology, links, collective algorithms, pipeline bubbles or cross-GPU KV transfer.

## Assumptions and limitations

Rates are user-provided teaching assumptions. No CUDA kernels, network, engine or GPU is invoked. The simulator omits real kernel launch behavior, token-level scheduler policies, network contention, model-specific shapes, sampling and cancellation. Outputs are simulated educational estimates, never measured benchmark results.

## Verification

Core helper tests are in `packages/simulation-core/tests/serving.test.ts`.
