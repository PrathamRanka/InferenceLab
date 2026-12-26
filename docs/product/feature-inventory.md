# InferenceLab feature inventory

This is the canonical, feature-by-feature register for the product. It complements the requirements (acceptance criteria) and roadmap (sequence and phase exits). Keep it updated whenever a feature is added, changed, shipped, deferred or removed.

**Status is assessed against the repository state represented by this documentation change.** A route, placeholder, mock or roadmap item is not evidence of a working feature.

## Status definitions

- **Implemented**: usable end to end, with real behavior and appropriate verification.
- **Partial**: meaningful implementation exists, but important behavior, states, tests or explanation are missing.
- **Planned**: agreed product direction, not yet implemented.
- **Research**: needs technical or product validation before commitment.
- **Deferred**: intentionally moved out of the current release scope.

Fidelity labels:

- **Conceptual**: visual or explanatory model, not a physical system prediction.
- **Analytical**: formula-based estimate with explicit assumptions.
- **Simulated**: software model of system behavior with documented simplifications.
- **Measured**: captured from a real system with environment and methodology recorded.

## Product foundation and navigation

| Feature                                  | Status      | Priority | Phase | Notes                                                                                                       |
| ---------------------------------------- | ----------- | -------: | ----: | ----------------------------------------------------------------------------------------------------------- |
| Next.js application shell                | Partial     |       P0 |     0 | Initial shell exists; production hardening and complete states remain.                                      |
| Primary navigation                       | Partial     |       P0 |     0 | Initial routes exposed; full information architecture remains.                                              |
| Responsive design system                 | Partial     |       P0 |     0 | Responsive layouts and a mobile overflow smoke test exist; manual device review remains.                    |
| Product vision, PRD and scope            | Partial     |       P0 |     0 | Initial source-of-truth docs exist and must evolve with product.                                            |
| Requirements and acceptance criteria     | Partial     |       P0 |     0 | P0-P3 register exists; keep synchronized with shipped behavior.                                             |
| Full roadmap                             | Partial     |       P0 |     0 | Phases 0-7 and v1 exit criteria are defined.                                                                |
| Feature inventory                        | Implemented |       P0 |     0 | This document is the status register; accuracy depends on maintenance.                                      |
| Agent instructions and guardrails        | Implemented |       P0 |     0 | Root `AGENTS.md` defines direction and workflow.                                                            |
| Contribution/onboarding guide            | Partial     |       P0 |     0 | Initial guide exists; validate against actual commands and CI.                                              |
| CI quality gates                         | Partial     |       P0 |     0 | Lint, typecheck, unit tests and build are required; cross-browser E2E job is added and awaits verification. |
| Error, loading and not-found experiences | Partial     |       P0 |     0 | Root and route-level loading/error/404 states exist; experiment-specific error coverage remains.            |

## Learning platform

| Feature                        | Status      | Priority | Phase | Notes                                                                                                                        |
| ------------------------------ | ----------- | -------: | ----: | ---------------------------------------------------------------------------------------------------------------------------- |
| Learning home/dashboard        | Implemented |       P1 |     1 | `/learn` provides two guided paths and a searchable lesson catalogue.                                                        |
| Topic and lab catalogue        | Implemented |       P1 |     1 | Search, learning-path filter, prerequisites, duration and fidelity labels.                                                   |
| Guided learning paths          | Implemented |       P1 |     1 | Two ordered paths link into the lesson sequence.                                                                             |
| Lab detail/workspace shell     | Implemented |       P1 |     1 | Shared responsive lesson workspace with objective, interactive experiment, explanation, concepts, challenge and next lesson. |
| Lab registry and typed schemas | Partial     |       P1 |     1 | Typed curriculum metadata registry; experiment controls currently use explicit per-lab renderers.                            |
| Lab explanations and glossary  | Implemented |       P1 |     1 | Every LLM lesson includes explanations and key concepts; formula details appear in analytical labs.                          |
| Guided challenges              | Partial     |       P2 |   1/5 | Every playground experiment has a challenge, hint and expected observation; per-lesson completion tracking remains.          |
| Learning progress              | Partial     |       P2 |     5 | Playground challenge completion is browser-local; lesson/course progress is not tracked.                                     |
| Search and filtering           | Implemented |       P1 |   1/5 | `/learn` supports text search and learning-path filtering.                                                                   |

## LLM fundamentals

| Feature / lab                            | Status      | Priority | Phase | Fidelity target                                                                                            |
| ---------------------------------------- | ----------- | -------: | ----: | ---------------------------------------------------------------------------------------------------------- |
| Tokenization and token IDs               | Implemented |       P1 |     1 | Conceptual; transparent illustrative tokenizer, explicitly not model BPE.                                  |
| Embeddings and vector dimensions         | Implemented |       P1 |     1 | Conceptual; deterministic toy vectors, not trained embeddings.                                             |
| Transformer block walkthrough            | Implemented |       P1 |     1 | Conceptual decoder block data-flow walkthrough.                                                            |
| Self-attention Q/K/V                     | Implemented |       P1 |     1 | Analytical toy scaled dot-product attention.                                                               |
| Causal masking                           | Implemented |       P1 |     1 | Analytical causal attention mask with toggle.                                                              |
| Positional encoding and RoPE             | Implemented |       P1 |     1 | Analytical rotary pair transform.                                                                          |
| Logits and next-token probabilities      | Implemented |       P1 |     1 | Analytical softmax probability distribution over fixed toy logits.                                         |
| Greedy and sampling strategies           | Implemented |       P1 |     1 | Analytical greedy, temperature, top-k and top-p filters.                                                   |
| Temperature, top-k and top-p             | Implemented |       P1 |     1 | Analytical controls and normalized filtered probability output.                                            |
| Prefill versus decode                    | Implemented |       P1 |     1 | Analytical two-stage estimate with explicitly hypothetical rates.                                          |
| KV cache lifecycle                       | Partial     |       P1 |   1/2 | Dense KV memory estimator and explanation; allocation/release lifecycle visualization remains for Phase 3. |
| Context length implications              | Implemented |       P1 |     1 | Dense KV memory estimate responds to context and concurrency.                                              |
| Precision and quantization basics        | Planned     |       P1 |   1/2 | Analytical                                                                                                 |
| Prefill versus decode stages             | Implemented |       P1 |     1 | Analytical                                                                                                 | Separate hypothetical stage-rate estimate with disclosed assumptions. |
| Context length and dense KV cache sizing | Implemented |       P1 |     1 | Analytical                                                                                                 | Adjustable dense allocation estimate; lifecycle remains Phase 3.      |

## GPU, memory and kernels

| Feature / lab                        | Status      | Priority | Phase | Fidelity target       |
| ------------------------------------ | ----------- | -------: | ----: | --------------------- |
| Model weight memory estimator        | Partial     |       P0 |   0/2 | Analytical            |
| KV cache memory estimator            | Partial     |       P0 |   0/2 | Analytical            |
| GPU architecture explorer            | Implemented |       P1 |     2 | Conceptual            |
| GPU memory hierarchy                 | Implemented |       P1 |     2 | Conceptual            |
| Memory capacity budgeting            | Partial     |       P1 |     2 | Analytical            |
| Bandwidth and arithmetic intensity   | Implemented |       P1 |     2 | Analytical            |
| FLOPs and compute throughput         | Implemented |       P1 |     2 | Analytical            |
| Roofline model                       | Implemented |       P1 |     2 | Analytical            |
| Occupancy and resource constraints   | Implemented |       P2 |     2 | Conceptual/analytical |
| Tensor layouts and coalescing        | Partial     |       P2 |     2 | Conceptual            |
| Matrix multiplication and tiled GEMM | Implemented |       P1 |     2 | Conceptual            |
| Attention memory traffic             | Partial     |       P1 |     2 | Analytical            |
| FlashAttention IO-aware tiling       | Partial     |       P2 |   2/4 | Conceptual            |
| Kernel launch overhead               | Planned     |       P2 |     2 | Analytical            |
| Kernel fusion                        | Partial     |       P2 |   2/4 | Analytical            |
| Shared-memory tiling                 | Partial     |       P2 |     2 | Conceptual            |
| Quantization formats and error       | Partial     |       P1 |   2/4 | Analytical            |

## Inference serving and runtime

| Feature / lab                        | Status      | Priority | Phase | Fidelity target                                                                                                                                                        |
| ------------------------------------ | ----------- | -------: | ----: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Request lifecycle                    | Implemented |       P1 |     3 | Simulated                                                                                                                                                              |
| Static batching                      | Partial     |       P1 |     3 | Simulated                                                                                                                                                              |
| Continuous batching                  | Partial     |       P1 |     3 | Simulated                                                                                                                                                              |
| Queueing and service rates           | Implemented |       P1 |     3 | Simulated                                                                                                                                                              |
| TTFT, TPOT, ITL and E2E latency      | Partial     |       P1 |     3 | Simulated                                                                                                                                                              |
| Throughput and tail latency          | Implemented |       P1 |     3 | Simulated                                                                                                                                                              |
| KV allocation and fragmentation      | Partial     |       P1 |     3 | Simulated                                                                                                                                                              |
| Paged KV cache                       | Partial     |       P1 |     3 | Conceptual/simulated                                                                                                                                                   |
| Admission control and overload       | Implemented |       P1 |     3 | Simulated                                                                                                                                                              |
| Preemption and resumption            | Planned     |       P2 |     3 | Simulated                                                                                                                                                              |
| Fair scheduling and tenant isolation | Planned     |       P2 |     3 | Simulated                                                                                                                                                              |
| Tensor and pipeline parallelism      | Partial     |       P2 |     3 | Conceptual                                                                                                                                                             |
| Multi-GPU communication              | Planned     |       P2 |   3/4 | Analytical                                                                                                                                                             |
| Request traces and event timeline    | Implemented |       P1 |     3 | Simulated                                                                                                                                                              |
| Interactive serving trace playback   | Implemented |       P1 |     3 | Browser playback of precomputed deterministic events; not discrete-event execution.                                                                                    |
| Serving graph editor                 | Partial     |       P2 |     3 | Drag-and-drop palette, node repositioning, click-to-connect and node removal work locally; typed configuration, topology validation, persistence and execution remain. |
| Discrete-event execution engine      | Planned     |       P1 |     3 | Virtual-time event queue, stepping, cancellation and event-driven state are not implemented.                                                                           |
| Deterministic scenarios and seeds    | Planned     |       P0 |   0/3 | Simulated                                                                                                                                                              |
| Real cancellation and progress       | Planned     |       P0 |   0/3 | Simulated                                                                                                                                                              |

## Advanced optimization

| Feature / lab                    | Status      | Priority | Phase | Notes                                                                                                                                                          |
| -------------------------------- | ----------- | -------: | ----: | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Weight-only quantization         | Implemented |       P2 |     4 | Analytical storage and scale metadata model; quality and speed are not modeled.                                                                                |
| Activation quantization          | Implemented |       P2 |     4 | Analytical storage, scale metadata, bandwidth-time estimate and normalized uniform-quantizer error proxy. Calibration and model-quality loss are not measured. |
| Speculative decoding             | Implemented |       P2 |     4 | Analytical draft acceptance and round-cost estimate.                                                                                                           |
| Prefix/prompt caching            | Implemented |       P2 |     4 | Analytical reuse estimate based on hit rate and capacity.                                                                                                      |
| Chunked prefill                  | Implemented |       P2 |     4 | Analytical chunk count and largest chunk service time.                                                                                                         |
| LoRA adapter loading             | Implemented |       P2 |     4 | Analytical adapter residency and load overhead.                                                                                                                |
| Adapter-aware routing            | Implemented |       P2 |     4 | Capacity-only locality model; no queue-aware routing.                                                                                                          |
| Disaggregated prefill/decode     | Implemented |       P2 |     4 | Analytical stage and KV transfer estimates.                                                                                                                    |
| Mixture-of-Experts routing       | Implemented |       P2 |     4 | Analytical expert capacity and skew overflow estimate.                                                                                                         |
| Tensor parallelism trade-offs    | Implemented |       P2 |   3/4 | Analytical sharded compute plus per-layer collective communication estimate; no topology or measured scaling.                                                  |
| Pipeline parallelism trade-offs  | Implemented |       P2 |     4 | Simplified GPipe-style microbatch fill/drain and inter-stage communication estimate; no 1F1B or activation-memory model.                                       |
| Batching policy comparison       | Implemented |       P2 |     4 | Analytical static fill-wait vs explicit continuous scheduler join-interval and efficiency assumptions; not production scheduling.                              |
| Cost/latency/throughput explorer | Implemented |       P2 |   4/5 | Analytical GPU-hour cost, output capacity, utilization and unit cost from user-supplied prices and separate prefill/decode rates.                              |

## Open playground and experiment workflow

| Feature                        | Status      | Priority | Phase | Notes                                                                                                                                                                           |
| ------------------------------ | ----------- | -------: | ----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open playground route          | Implemented |       P1 |     5 | Shared workbench discovers memory and advanced optimization experiments from a typed registry.                                                                                  |
| Model weight memory experiment | Implemented |       P0 |   0/5 | Uses tested simulation-core calculation and schema-driven controls.                                                                                                             |
| KV cache memory experiment     | Implemented |       P0 |   0/5 | Uses tested simulation-core calculation and schema-driven controls.                                                                                                             |
| Dynamic experiment dropdown    | Implemented |       P1 |     5 | Searchable category-filtered selector backed by the typed registry.                                                                                                             |
| Schema-driven controls         | Implemented |       P1 |     5 | Range and select controls render from typed definitions with boundary validation.                                                                                               |
| Presets                        | Implemented |       P2 |     5 | Named per-experiment presets restore documented input values.                                                                                                                   |
| Reset controls                 | Implemented |       P1 |     5 | Reset restores selected experiment defaults.                                                                                                                                    |
| Compare runs                   | Implemented |       P2 |     5 | Select history entries and compare output metrics side by side.                                                                                                                 |
| Shareable configurations       | Implemented |       P2 |     5 | Share link encodes experiment ID and configuration values in the URL.                                                                                                           |
| Import/export JSON             | Implemented |       P2 |     5 | Versioned JSON config import validates schema and control bounds.                                                                                                               |
| CSV/JSON result export         | Implemented |       P2 |     5 | Export run metrics as JSON or CSV.                                                                                                                                              |
| Accessible charts and traces   | Implemented |       P1 |     5 | Relative metric bars expose an accessible name and equivalent textual metric values; serving event trace is a labelled semantic list; unlike units are not directly comparable. |
| Local saved experiments        | Implemented |       P2 |     5 | Named configurations and run history stored in browser local storage only.                                                                                                      |
| Guided experiment challenges   | Implemented |       P2 |     5 | Every playground experiment has a prompt, revealable hint and expected observation.                                                                                             |
| Experiment completion progress | Implemented |       P2 |     5 | Learner-marked challenge completion persists locally; it is not graded or synced.                                                                                               |
| Configuration compatibility    | Implemented |       P2 |     5 | Versionless legacy configs migrate to schema v1; unknown keys and unsupported future versions are rejected.                                                                     |

## Quality, operations and ecosystem

| Feature                          | Status   | Priority | Phase | Notes                                                                                                                                |
| -------------------------------- | -------- | -------: | ----: | ------------------------------------------------------------------------------------------------------------------------------------ |
| Unit tests for core calculations | Partial  |       P0 |     0 | Expand edge cases and independent numerical checks.                                                                                  |
| Simulation invariant tests       | Planned  |       P0 |   0/3 | Identity, ordering, accounting and determinism.                                                                                      |
| End-to-end learning flows        | Partial  |       P0 |     6 | Playwright smoke tests cover catalogue-to-lesson and playground run journeys; cross-browser CI result pending.                       |
| Accessibility audit              | Partial  |       P0 |     6 | Axe WCAG 2.1 A/AA automated check added for the learning catalogue; full keyboard, screen-reader and manual contrast review remains. |
| Cross-browser validation         | Partial  |       P1 |     6 | Playwright Chromium, Firefox and WebKit projects added; CI verification pending.                                                     |
| Performance budget               | Planned  |       P1 |     6 | Bundle and interaction performance.                                                                                                  |
| Privacy-conscious analytics      | Research |       P3 |   6/7 | Requires explicit product decision.                                                                                                  |
| Error monitoring                 | Research |       P2 |     6 | Decide whether external service is justified.                                                                                        |
| Deployment and rollback guide    | Partial  |       P1 |     6 | Vercel deployment and rollback runbook documented; production deployment and rollback drill not performed.                           |
| User accounts and cloud sync     | Deferred |       P3 |     7 | Requires explicit identity, privacy, retention, deletion and security decisions; local-first use remains available.                  |
| Community lab contributions      | Partial  |       P3 |     7 | Versioned lab metadata schema, trusted-runtime policy and local JSON validator/preview exist; no hosted submission/review portal.    |
| Instructor/cohort features       | Partial  |       P3 |     7 | Versioned course-path metadata schema exists; no instructor dashboard, cohorts or learner reporting.                                 |
| Real benchmark dataset           | Partial  |       P2 |   6/7 | Measured-run dataset schema and provenance policy exist; no public measured dataset is bundled.                                      |
| External engine integrations     | Partial  |       P3 |     7 | Typed adapter contract exists; no vLLM, SGLang or TensorRT-LLM adapter is implemented.                                               |
| Public lab API/SDK               | Partial  |       P3 |     7 | Publishable @inferencelab/lab-sdk package has versioned schemas and validation; public hosted API and release process remain.        |

## Current release interpretation

The project is early development. The open playground currently includes weight/KV memory and advanced analytical optimization experiments. Separate GPU architecture and serving labs are also exposed. GPU models are analytical/conceptual; the serving workload is simplified and does not yet model production-faithful continuous batching, true PagedAttention or multi-GPU communication.

A feature can move to **Implemented** only when:

1. It exists in the codebase on the branch being assessed.
2. Its advertised user journey works.
3. Its acceptance criteria are met.
4. Relevant tests and checks have actually passed.
5. Fidelity, assumptions and limitations are disclosed.
6. This inventory, roadmap and lab catalogue are synchronized.

## Change log

- Initial inventory created alongside the product roadmap and agent guardrails.
