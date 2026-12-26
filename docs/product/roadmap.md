# Product roadmap and completion plan

This roadmap defines the work required to take InferenceLab from its current early-development state to a complete, dependable v1 product. It is capability-based, not a calendar promise. A phase is complete only when its exit criteria are met, the relevant tests pass and the documentation reflects the shipped behavior.

## How to read priorities

Priorities apply across phases and help sequence individual requirements:

- **P0 — Critical foundation:** without this, the product is unsafe, misleading, unusable or impossible to maintain. Must ship for v1.
- **P1 — Core product:** required for the product's primary learning and experimentation promise. Must ship for complete v1 unless explicitly descoped with a documented decision.
- **P2 — Important enhancement:** materially improves depth, usability, learning quality or operational confidence. Target after the core path is stable.
- **P3 — Advanced / ecosystem:** advanced capabilities, integrations and community features. Not required to call the first complete v1, but part of the longer-term product roadmap.

Priority is not a delivery date. Phase dependencies take precedence. A P0 item in a later phase still blocks that phase's release.

## Current baseline

**Overall status: early development. Not a complete product.**

Existing foundation:

- [x] Next.js application shell and initial visual foundation.
- [x] Initial weight and KV-cache memory estimator.
- [x] Initial framework-independent simulation-core package.
- [x] Product documentation and lab catalogue started.
- [x] First open playground route for the two existing memory calculations.
- [ ] CI verified green on the current PR.
- [ ] Serving simulation correctness, metric definitions and cancellation behavior verified.
- [ ] Full learning path, catalogue experience and complete lab runtime implemented.

---

## Phase 0 — Product foundation and engineering reliability

**Priority:** P0  
**Goal:** establish a reliable foundation that contributors can understand, test and extend.

### Product and documentation

- [ ] Product vision, PRD, scope, requirements and roadmap reviewed and internally consistent.
- [ ] All lab IDs, statuses, prerequisites, fidelity levels and acceptance criteria documented.
- [ ] UI/UX system, navigation map, user journeys and interaction states documented.
- [ ] Architecture, data flow, domain boundaries and ADR process documented.
- [ ] Configuration, environment variables, defaults and settings documented.
- [ ] Contribution guide explains setup, scripts, testing, branching and PR expectations.
- [ ] Docs explain how an AI coding agent or new engineer should resume work without chat history.

### Engineering foundation

- [ ] Clean install works from the committed lockfile.
- [ ] CI runs lint, typecheck, unit tests and production build on PRs.
- [ ] Fix all known simulation-core correctness issues, including request identity uniqueness, event ordering, queue invariants, drain behavior and metric accounting.
- [ ] Define worker cancellation semantics correctly and test them.
- [ ] Add structured errors and validation at domain boundaries.
- [ ] Establish supported Node/pnpm versions and reproducible scripts.
- [ ] Add baseline unit and integration test coverage.
- [ ] Add accessible app shell, route not-found and error states.

### Phase exit criteria

A new contributor can clone the repo, follow the docs, install from lockfile, run the app and pass CI. Core calculations and simulation behavior have documented contracts and tests. No critical known correctness issue remains.

---

## Phase 1 — Complete learning experience and LLM fundamentals

**Priority:** P0 / P1  
**Goal:** deliver the complete beginner-to-intermediate learning path and a reusable lab experience.

### Learning platform

- [x] Learning home and topic catalogue with search, filters, difficulty and prerequisites.
- [x] Clear learning paths and prerequisite navigation.
- [x] Consistent lab workspace: objective, primer, interactive controls, result, explanation, formula, assumptions and challenge.
- [x] Typed curriculum registry implemented; per-lab control schemas remain explicit and are not yet dynamically generated.
- [ ] Playground selector dynamically loads available labs and their parameter schemas.
- [ ] Presets, reset, validation and meaningful empty/loading/error states.
- [ ] Responsive and accessible controls, charts and diagrams.
- [ ] All links, buttons and controls perform their advertised actions.

### LLM fundamentals labs

- [x] Tokenization and token IDs.
- [x] Embeddings and vector dimensions.
- [x] Transformer block walkthrough.
- [x] Self-attention with Q, K and V.
- [x] Causal masking.
- [x] Positional encoding / RoPE concepts.
- [x] Logits and next-token probability distribution.
- [x] Sampling: greedy, temperature, top-k and top-p.
- [x] Prefill versus decode.
- [x] KV cache fundamentals and dense memory implications; lifecycle allocation/release remains in Phase 3.
- [x] Context length and memory implications.
- [ ] Precision formats and quantization basics.

### Phase exit criteria

A learner can follow a coherent foundations path, run every Phase 1 lab, change inputs, understand the outputs and complete guided challenges. All labs meet the standard lab specification and pass unit, UI and accessibility checks.

---

## Phase 2 — GPU architecture, memory and kernel fundamentals

**Priority:** P1  
**Goal:** teach the hardware and numerical mechanics that shape inference performance.

### GPU and memory labs

- [x] GPU execution hierarchy: SMs, warps and thread blocks (conceptual; CUDA/Tensor Core architecture details remain conceptual).
- [x] GPU memory hierarchy: registers, shared memory, L1/L2 and HBM (conceptual).
- [x] Weight memory calculator across FP32, FP16, BF16, INT8 and INT4 raw storage.
- [x] KV cache calculator with configurable KV precision and KV-head count for GQA/MQA shapes.
- [ ] Memory overhead and capacity budgeting, with explicit exclusions.
- [x] Memory bandwidth and arithmetic intensity roofline model (user-supplied assumptions).
- [x] Compute throughput, FLOPs and utilization ceiling (analytical).
- [x] Roofline model explorer.
- [x] Illustrative occupancy and resource constraints calculator.
- [x] Simplified lane-stride memory coalescing explorer.

### Kernel labs

- [x] Tiled GEMM tile-count and operand-reuse model.
- [ ] Attention operation and memory traffic.
- [x] FlashAttention IO-aware tiling explanation (conceptual only).
- [ ] Kernel launch overhead.
- [x] Kernel fusion and intermediate tensor traffic explanation (conceptual only).
- [ ] Shared-memory tiling and data reuse.
- [ ] Quantization formats, scales, zero points and error trade-offs.

### Phase exit criteria

Each lab explains the hardware mechanism, exposes meaningful inputs, provides tested analytical or conceptual outputs and clearly labels anything that is not measured. Any hardware preset has sourced specifications and provenance.

---

## Phase 3 — Inference serving, scheduling and runtime systems

**Priority:** P1  
**Goal:** make request serving and runtime trade-offs explorable with a validated educational simulator.

### Serving and runtime labs

- [x] Request lifecycle trace from arrival through completion/rejection (simplified simulator).
- [ ] Static batching versus production-faithful continuous batching (basic policy selector exists; token-level continuous scheduling remains).
- [x] Synthetic request arrivals, FIFO queue and configurable service-rate assumptions (simplified).
- [x] Prefill and decode stages in the simplified simulator.
- [x] TTFT, average TPOT/ITL proxy and end-to-end latency; full ITL distribution remains.
- [x] Throughput, active concurrency and P50/P95 latency in the synthetic workload.
- [ ] KV cache fragmentation and production paging (fixed-size KV block accounting exists; allocator behavior remains).
- [x] Admission control and KV-capacity rejection in the educational simulator.
- [ ] Preemption and request resumption (not implemented in the UI).
- [ ] Fair scheduling and tenant isolation.
- [x] Tensor parallelism concept explanation; pipeline parallelism remains planned.
- [ ] Multi-GPU communication overhead simulation (conceptual explanation only).

### Simulator product requirements

- [ ] Typed workload and model configuration.
- [ ] Deterministic seed and reproducible scenarios.
- [ ] Progress and cancellation that actually work.
- [x] Event timeline and request-level trace with explicit run, pause, step, replay and reset controls (browser playback of a precomputed deterministic trace).
- [x] Live request-state, queue and event-stream visualization during trace playback.
- [ ] Queue, batch and KV cache visualizations beyond the current request-state view and peak block metrics.
- [ ] Metric definitions and aggregation rules visible in the UI.
- [ ] Compare scenarios and explain trade-offs.
- [ ] Model limitations and simplifications documented.
- [ ] Reference scenarios and invariants tested.

### Next simulator milestones

The serving page now has explicit idle, running, paused and completed states, plus playback controls for the deterministic trace. This is trace playback, not a discrete-event simulation engine.

- [ ] **Graph editing:** extend the interactive drag-and-drop editor with typed node configuration, connection validation, persistence and shareable graph configurations. The first editor slice now supports adding nodes from a palette, repositioning nodes, connecting nodes and removing nodes. It is local UI state and is not yet wired into execution.
- [ ] **Discrete-event execution:** replace the current precomputed trace with a virtual-time event queue and typed events. Support deterministic stepping, pause/resume, cancellation, seeded arrivals, event inspection and invariant tests.
- [ ] **Graph-to-runtime mapping:** execute supported graph topologies in the discrete-event engine and surface queue, worker, KV and link utilization from the same event state.
- [ ] **Live resource views:** render queue depth, batch formation, KV allocation and worker utilization from runtime events rather than static summary cards.

Acceptance boundary: the first graph editor interaction slice is implemented, but topology validation, persistence and graph-to-runtime execution remain planned. The current trace runner still plays back the deterministic trace generated by `simulateServing`; it does not execute the edited graph or a virtual-time event queue.

### Phase exit criteria

A learner can configure a workload, run a deterministic simulation, inspect request traces and understand how scheduling and resource constraints affect metrics. Results are clearly labelled as simulated, not hardware benchmark measurements.

---

## Phase 4 — Advanced inference optimization

**Priority:** P2  
**Goal:** cover the optimization techniques used in modern inference stacks.

### Labs

- [x] Weight-only and activation quantization trade-offs (analytical storage, metadata and normalized error proxy).
- [x] Quantization-aware memory and throughput models (user-supplied bandwidth and overhead assumptions).
- [x] Speculative decoding and acceptance rate.
- [x] Prefix caching and prompt caching.
- [x] Chunked prefill.
- [x] LoRA adapter loading and adapter-aware routing.
- [x] Disaggregated prefill and decode.
- [x] Expert routing and MoE serving concepts.
- [x] Tensor and pipeline parallelism strategy models, including collective communication and pipeline fill/drain estimates (analytical).
- [x] Static and continuous batching assumption comparison (analytical, not token-level scheduling).
- [x] Cost, throughput and latency trade-off explorer (user-supplied rates and GPU-hour price).

### Phase exit criteria

Each optimization has a clear baseline, adjustable variables, explanation of trade-offs and a fidelity label. No performance claim is made without a documented measurement or explicitly identified analytical model.

---

## Phase 5 — Complete open playground and learning tools

**Priority:** P1 / P2  
**Goal:** turn the catalogue into a cohesive experimentation environment rather than disconnected demos.

- [x] Searchable experiment registry with tags and categories.
- [x] Dynamic controls generated from typed experiment schemas.
- [x] Experiment presets and reset.
- [x] Compare two or more runs.
- [x] Shareable, versioned experiment configurations.
- [x] Export/import experiment JSON with validation.
- [x] Download results as CSV or JSON where appropriate.
- [x] Relative metric chart with accessible name and equivalent textual metric list; serving event timeline is exposed as a labelled semantic list.
- [x] Browser-local challenge completion progress (learner-marked, not graded).
- [x] Guided challenge, revealable hint and expected-observation guidance for every experiment.
- [x] Saved local experiments with clear browser-local persistence disclosure.
- [x] Deep links to a lab and encoded experiment configuration.
- [x] Versionless legacy configuration migration and clear rejection of unknown keys/future schema versions.

### Phase exit criteria

A learner can discover, launch, customize, compare, reset, save locally and share supported experiments without needing to understand internal routes or code. Every experiment provides a guided challenge and accessible result summary; completion state is clearly browser-local and self-reported.

---

## Phase 6 — Validation, real-world evidence and release readiness

**Priority:** P0 / P1  
**Goal:** ensure the complete product is trustworthy, accessible and maintainable.

- [ ] Cross-browser and responsive validation.
- [ ] Keyboard-only and screen-reader checks for key flows.
- [ ] Reduced-motion and color-contrast checks.
- [ ] End-to-end tests for catalogue-to-lab and playground flows.
- [ ] Performance budget and bundle review.
- [ ] Error monitoring and privacy-conscious analytics decision.
- [ ] Security review of inputs, URL configs and any future import/export.
- [ ] Verify all documentation links and catalogue statuses.
- [ ] Validate numerical examples independently.
- [ ] Optional measured benchmark ingestion with environment metadata.
- [x] Deployment and rollback runbook documented; production deployment and rollback drill remain unverified.
- [ ] Public product documentation and getting-started guide.
- [ ] Final v1 acceptance review against the PRD.

### Complete v1 definition

InferenceLab may be considered a **complete v1 product** only when:

1. Phases 0, 1, 2, 3 and 6 have met their exit criteria.
2. The core LLM fundamentals, GPU/memory and serving labs promised for v1 are implemented, not merely listed.
3. The open playground can discover and run all v1 experiments with working controls.
4. Every v1 lab has a complete specification, tested domain logic, explanation and fidelity label.
5. Main user journeys work on mobile and desktop and meet accessibility requirements.
6. CI is green, production build succeeds and there are no known P0 defects.
7. Documentation matches the actual product and a new contributor can onboard without private chat context.

Phase 4 and Phase 5 advanced capabilities may continue after v1 unless the product owner promotes selected items to P1 release scope.

---

## Phase 7 — Ecosystem and advanced platform capabilities

**Priority:** P3  
**Goal:** grow beyond a single-user browser learning tool.

- [ ] Optional accounts and cross-device progress sync. Deferred pending an explicit identity, privacy, retention, deletion and security decision.
- [ ] Community-contributed labs with review and versioning. Versioned metadata validation and a trusted-runtime contribution policy are in place; a hosted submission/review workflow remains.
- [ ] Instructor/course paths and cohort progress. A course-path metadata schema exists; instructor dashboards, cohort membership and progress reporting remain.
- [ ] Real hardware benchmark dataset and reproducible run uploads. A measured-run schema and provenance policy exist; no measured dataset or upload workflow is bundled.
- [ ] Integrations with selected inference engines and profiling tools. A typed engine-adapter contract exists; no engine adapter is implemented.
- [ ] Advanced multi-GPU and distributed serving labs.
- [ ] Collaboration and shared experiment sessions.
- [ ] Public API or SDK for third-party lab definitions. The versioned lab SDK package and validation schemas exist; a hosted public API and publishing process remain.
- [ ] Localization and additional learning formats.

### Phase exit criteria

Community and integration features have security, privacy, moderation, compatibility and maintenance plans. These capabilities are additive and must not compromise the core browser-first learning experience.

---

## Release gates and change control

- A checkbox is marked complete only after implementation, tests and documentation are verified.
- Keep a feature's status synchronized across the roadmap, catalogue and UI.
- New work must state its phase, priority, dependencies and acceptance criteria.
- If scope is moved out of v1, record the reason and update the PRD.
- Hardware and benchmark claims require provenance and reproducible methodology.
- Do not use a visually complete mock as evidence that a lab is implemented.
