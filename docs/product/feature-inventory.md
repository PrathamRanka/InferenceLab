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

| Feature | Status | Priority | Phase | Notes |
|---|---|---:|---:|---|
| Next.js application shell | Partial | P0 | 0 | Initial shell exists; production hardening and complete states remain. |
| Primary navigation | Partial | P0 | 0 | Initial routes exposed; full information architecture remains. |
| Responsive design system | Partial | P0 | 0 | Initial styling exists; systematic device/accessibility validation remains. |
| Product vision, PRD and scope | Partial | P0 | 0 | Initial source-of-truth docs exist and must evolve with product. |
| Requirements and acceptance criteria | Partial | P0 | 0 | P0-P3 register exists; keep synchronized with shipped behavior. |
| Full roadmap | Partial | P0 | 0 | Phases 0-7 and v1 exit criteria are defined. |
| Feature inventory | Implemented | P0 | 0 | This document is the status register; accuracy depends on maintenance. |
| Agent instructions and guardrails | Implemented | P0 | 0 | Root `AGENTS.md` defines direction and workflow. |
| Contribution/onboarding guide | Partial | P0 | 0 | Initial guide exists; validate against actual commands and CI. |
| CI quality gates | Partial | P0 | 0 | Workflow is configured; green status must be verified. |
| Error, loading and not-found experiences | Planned | P0 | 0 | Must cover app and experiment flows. |

## Learning platform

| Feature | Status | Priority | Phase | Notes |
|---|---|---:|---:|---|
| Learning home/dashboard | Implemented | P1 | 1 | `/learn` provides two guided paths and a searchable lesson catalogue. |
| Topic and lab catalogue | Implemented | P1 | 1 | Search, learning-path filter, prerequisites, duration and fidelity labels. |
| Guided learning paths | Implemented | P1 | 1 | Two ordered paths link into the lesson sequence. |
| Lab detail/workspace shell | Implemented | P1 | 1 | Shared responsive lesson workspace with objective, interactive experiment, explanation, concepts, challenge and next lesson. |
| Lab registry and typed schemas | Partial | P1 | 1 | Typed curriculum metadata registry; experiment controls currently use explicit per-lab renderers. |
| Lab explanations and glossary | Implemented | P1 | 1 | Every LLM lesson includes explanations and key concepts; formula details appear in analytical labs. |
| Guided challenges | Planned | P2 | 1/5 | Tasks, hints and expected observations. |
| Learning progress | Planned | P2 | 5 | Local-first progress before any account system. |
| Search and filtering | Implemented | P1 | 1/5 | `/learn` supports text search and learning-path filtering. |

## LLM fundamentals

| Feature / lab | Status | Priority | Phase | Fidelity target |
|---|---|---:|---:|---|
| Tokenization and token IDs | Implemented | P1 | 1 | Conceptual; transparent illustrative tokenizer, explicitly not model BPE. |
| Embeddings and vector dimensions | Implemented | P1 | 1 | Conceptual; deterministic toy vectors, not trained embeddings. |
| Transformer block walkthrough | Implemented | P1 | 1 | Conceptual decoder block data-flow walkthrough. |
| Self-attention Q/K/V | Implemented | P1 | 1 | Analytical toy scaled dot-product attention. |
| Causal masking | Implemented | P1 | 1 | Analytical causal attention mask with toggle. |
| Positional encoding and RoPE | Implemented | P1 | 1 | Analytical rotary pair transform. |
| Logits and next-token probabilities | Implemented | P1 | 1 | Analytical softmax probability distribution over fixed toy logits. |
| Greedy and sampling strategies | Implemented | P1 | 1 | Analytical greedy, temperature, top-k and top-p filters. |
| Temperature, top-k and top-p | Implemented | P1 | 1 | Analytical controls and normalized filtered probability output. |
| Prefill versus decode | Implemented | P1 | 1 | Analytical two-stage estimate with explicitly hypothetical rates. |
| KV cache lifecycle | Partial | P1 | 1/2 | Dense KV memory estimator and explanation; allocation/release lifecycle visualization remains for Phase 3. |
| Context length implications | Implemented | P1 | 1 | Dense KV memory estimate responds to context and concurrency. |
| Precision and quantization basics | Planned | P1 | 1/2 | Analytical |
| Prefill versus decode stages | Implemented | P1 | 1 | Analytical | Separate hypothetical stage-rate estimate with disclosed assumptions. |
| Context length and dense KV cache sizing | Implemented | P1 | 1 | Analytical | Adjustable dense allocation estimate; lifecycle remains Phase 3. |

## GPU, memory and kernels

| Feature / lab | Status | Priority | Phase | Fidelity target |
|---|---|---:|---:|---|
| Model weight memory estimator | Partial | P0 | 0/2 | Analytical |
| KV cache memory estimator | Partial | P0 | 0/2 | Analytical |
| GPU architecture explorer | Planned | P1 | 2 | Conceptual |
| GPU memory hierarchy | Planned | P1 | 2 | Conceptual |
| Memory capacity budgeting | Planned | P1 | 2 | Analytical |
| Bandwidth and arithmetic intensity | Planned | P1 | 2 | Analytical |
| FLOPs and compute throughput | Planned | P1 | 2 | Analytical |
| Roofline model | Planned | P1 | 2 | Analytical |
| Occupancy and resource constraints | Planned | P2 | 2 | Conceptual/analytical |
| Tensor layouts and coalescing | Planned | P2 | 2 | Conceptual |
| Matrix multiplication and tiled GEMM | Planned | P1 | 2 | Conceptual |
| Attention memory traffic | Planned | P1 | 2 | Analytical |
| FlashAttention IO-aware tiling | Planned | P2 | 2/4 | Conceptual |
| Kernel launch overhead | Planned | P2 | 2 | Analytical |
| Kernel fusion | Planned | P2 | 2/4 | Analytical |
| Shared-memory tiling | Planned | P2 | 2 | Conceptual |
| Quantization formats and error | Planned | P1 | 2/4 | Analytical |

## Inference serving and runtime

| Feature / lab | Status | Priority | Phase | Fidelity target |
|---|---|---:|---:|---|
| Request lifecycle | Partial | P1 | 3 | Simulated |
| Static batching | Partial | P1 | 3 | Simulated |
| Continuous batching | Partial | P1 | 3 | Simulated |
| Queueing and service rates | Partial | P1 | 3 | Simulated |
| TTFT, TPOT, ITL and E2E latency | Partial | P1 | 3 | Simulated |
| Throughput and tail latency | Partial | P1 | 3 | Simulated |
| KV allocation and fragmentation | Planned | P1 | 3 | Simulated |
| Paged KV cache | Planned | P1 | 3 | Conceptual/simulated |
| Admission control and overload | Planned | P1 | 3 | Simulated |
| Preemption and resumption | Planned | P2 | 3 | Simulated |
| Fair scheduling and tenant isolation | Planned | P2 | 3 | Simulated |
| Tensor and pipeline parallelism | Planned | P2 | 3 | Conceptual |
| Multi-GPU communication | Planned | P2 | 3/4 | Analytical |
| Request traces and event timeline | Planned | P1 | 3 | Simulated |
| Deterministic scenarios and seeds | Planned | P0 | 0/3 | Simulated |
| Real cancellation and progress | Planned | P0 | 0/3 | Simulated |

## Advanced optimization

| Feature / lab | Status | Priority | Phase | Notes |
|---|---|---:|---:|---|
| Weight-only quantization | Planned | P2 | 4 | Compare quality, memory and speed assumptions. |
| Activation quantization | Planned | P2 | 4 | Include calibration and error caveats. |
| Speculative decoding | Planned | P2 | 4 | Acceptance-rate trade-offs. |
| Prefix/prompt caching | Planned | P2 | 4 | Cache hit rate and reuse. |
| Chunked prefill | Planned | P2 | 4 | Scheduling and latency trade-offs. |
| LoRA adapter loading | Planned | P2 | 4 | Memory residency and load behavior. |
| Adapter-aware routing | Planned | P2 | 4 | Route to workers with resident adapters. |
| Disaggregated prefill/decode | Planned | P2 | 4 | Transfer and utilization trade-offs. |
| Mixture-of-Experts routing | Planned | P2 | 4 | Expert selection and load balance. |
| Cost/latency/throughput explorer | Planned | P2 | 4/5 | Comparable scenario analysis. |

## Open playground and experiment workflow

| Feature | Status | Priority | Phase | Notes |
|---|---|---:|---:|---|
| Open playground route | Partial | P1 | 5 | Exists with two memory experiments. |
| Model weight memory experiment | Partial | P0 | 0/5 | Uses existing simulation-core calculation. |
| KV cache memory experiment | Partial | P0 | 0/5 | Uses existing simulation-core calculation. |
| Dynamic experiment dropdown | Partial | P1 | 5 | Current selector is limited to two experiments, not registry-driven. |
| Schema-driven controls | Planned | P1 | 5 | Generate validated controls from experiment definitions. |
| Presets | Planned | P2 | 5 | Reproducible named configurations. |
| Reset controls | Partial | P1 | 5 | Present in current memory playground; test all future experiments. |
| Compare runs | Planned | P2 | 5 | Side-by-side input and output comparison. |
| Shareable configurations | Planned | P2 | 5 | Versioned URL/config representation. |
| Import/export JSON | Planned | P2 | 5 | Validate versions and untrusted inputs. |
| CSV/JSON result export | Planned | P2 | 5 | Only where result data supports it. |
| Accessible charts and traces | Planned | P1 | 5 | Include textual equivalents. |
| Local saved experiments | Planned | P2 | 5 | Clearly disclose browser-local persistence. |

## Quality, operations and ecosystem

| Feature | Status | Priority | Phase | Notes |
|---|---|---:|---:|---|
| Unit tests for core calculations | Partial | P0 | 0 | Expand edge cases and independent numerical checks. |
| Simulation invariant tests | Planned | P0 | 0/3 | Identity, ordering, accounting and determinism. |
| End-to-end learning flows | Planned | P0 | 6 | Catalogue-to-lab and playground. |
| Accessibility audit | Planned | P0 | 6 | Keyboard, screen reader, contrast and motion. |
| Cross-browser validation | Planned | P1 | 6 | Document supported browsers. |
| Performance budget | Planned | P1 | 6 | Bundle and interaction performance. |
| Privacy-conscious analytics | Research | P3 | 6/7 | Requires explicit product decision. |
| Error monitoring | Research | P2 | 6 | Decide whether external service is justified. |
| Deployment and rollback guide | Planned | P1 | 6 | Reproducible release process. |
| User accounts and cloud sync | Deferred | P3 | 7 | Not part of browser-first v1. |
| Community lab contributions | Planned | P3 | 7 | Requires review and versioning. |
| Instructor/cohort features | Planned | P3 | 7 | Only after core individual learning works. |
| Real benchmark dataset | Research | P2 | 6/7 | Requires provenance and repeatable methodology. |
| External engine integrations | Research | P3 | 7 | Must not make foundational labs dependent on services. |
| Public lab API/SDK | Planned | P3 | 7 | Stable schema and compatibility policy first. |

## Current release interpretation

The project is early development. The only currently exposed playground experiments are weight-memory and KV-cache estimates, and those remain partial until their complete lab experiences, tests and explanations meet the lab contract. Serving simulation foundations exist but must not be treated as production-accurate or fully verified.

A feature can move to **Implemented** only when:
1. It exists in the codebase on the branch being assessed.
2. Its advertised user journey works.
3. Its acceptance criteria are met.
4. Relevant tests and checks have actually passed.
5. Fidelity, assumptions and limitations are disclosed.
6. This inventory, roadmap and lab catalogue are synchronized.

## Change log

- Initial inventory created alongside the product roadmap and agent guardrails.
