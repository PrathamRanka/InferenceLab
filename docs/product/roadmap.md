# Product roadmap

This is capability-based, not a promise of dates. Move an item only after acceptance criteria are met.

## Phase 0 — Foundation (partial / in progress)
- [x] Next.js application shell and visual foundation.
- [x] Initial GPU memory estimator.
- [x] Initial deterministic serving simulation package.
- [ ] Complete product and lab documentation.
- [ ] CI for lint, typecheck, tests and production build.
- [ ] Resolve simulation correctness and cancellation semantics.

## Phase 1 — LLM and inference fundamentals
Tokenization; embeddings; transformer block; attention and causal mask; positional information; sampling; prefill vs decode; KV cache; precision; memory capacity and bandwidth; arithmetic intensity.
Exit: each topic has a working lab, explanation and tests.

## Phase 2 — GPU and kernels
GPU architecture, SMs, warps, occupancy, memory hierarchy, GEMM, tiled matrix multiplication, attention, FlashAttention, fusion, tensor layouts, coalescing and shared memory.
Exit: visualizations explain mechanics; performance numbers remain theoretical unless measured.

## Phase 3 — Serving and runtime
Request lifecycle, scheduler, static and continuous batching, queueing, TTFT, TPOT, ITL, paged KV cache, admission, preemption, fairness and multi-GPU communication.
Exit: simulation assumptions and metrics are tested and compared with reference traces where possible.

## Phase 4 — Optimization and operations
Quantization, speculative decoding, prefix caching, LoRA-aware routing, disaggregated prefill/decode, throughput/latency/cost trade-offs and benchmark methodology.

## Phase 5 — Advanced playground
Composable experiments, comparison, versioned shareable configs, measured benchmark import, learning progress and reviewed community labs.

## Dependencies and gates
Do not build advanced serving labs on an untested engine. Do not publish hardware presets without authoritative specs and source metadata. A lab is not complete until its specification and tests pass.
