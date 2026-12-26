# Pull request playbook

This document defines how the roadmap is delivered through small, ordered PRs. The goal is to let an implementation agent execute the work without losing product direction or producing one enormous, risky PR.

## Rules for every PR

- Read root AGENTS.md and the relevant docs before editing.
- Keep the PR focused on one coherent deliverable or tightly coupled group of requirements.
- Target main. Never retarget the base branch unless the product owner explicitly asks.
- Do not merge, close, force-push or rewrite shared history without explicit authorization.
- Do not mix unrelated refactors, dependency upgrades, formatting churn or feature work.
- Include requirement IDs, roadmap phase, priority, dependencies and acceptance criteria in the PR body.
- Update feature inventory, roadmap, lab catalogue and relevant specs in the same PR.
- Add tests with implementation. Report only checks that actually ran.
- Include screenshots or short recordings for material UI changes.
- Keep a PR reviewable. Split work if the diff combines multiple independent product areas.
- A PR must not mark a feature Implemented unless its end-to-end acceptance criteria are met.

## Suggested delivery sequence

These are suggested PR boundaries, not permission to start all work at once. Each PR should be opened after its dependencies are merged or explicitly agreed.

### Foundation and reliability

| PR     | Scope                                                           | Requirements / priority | Exit condition                                                               |
| ------ | --------------------------------------------------------------- | ----------------------- | ---------------------------------------------------------------------------- |
| PR-001 | Repository setup, CI, contributor docs and agent guardrails     | P0, Phase 0             | Reproducible install and truthful CI gates                                   |
| PR-002 | Simulation-core correctness and invariant tests                 | P0, Phase 0             | Unique IDs, deterministic ordering, correct accounting and tested edge cases |
| PR-003 | Worker execution, progress and cancellation                     | P0, Phase 0/3           | Cancellation works under load and is covered by tests                        |
| PR-004 | App shell, error/loading/not-found and accessibility foundation | P0, Phase 0             | Main routes have complete, accessible states                                 |
| PR-005 | Shared lab workspace and typed experiment registry              | P0/P1, Phase 1          | One reusable shell can render a lab definition with validated controls       |

### LLM learning path

| PR     | Scope                                              | Requirements / priority | Exit condition                                              |
| ------ | -------------------------------------------------- | ----------------------- | ----------------------------------------------------------- |
| PR-006 | Tokenization and embeddings labs                   | P1, Phase 1             | Clear explanations, interactions and tests                  |
| PR-007 | Transformer, Q/K/V attention and causal masking    | P1, Phase 1             | Interactive attention walkthrough and verified calculations |
| PR-008 | Positional encoding, RoPE and logits               | P1, Phase 1             | Concepts and visualizations validated                       |
| PR-009 | Sampling lab: greedy, temperature, top-k and top-p | P1, Phase 1             | Reproducible distributions and correct selection behavior   |
| PR-010 | Prefill, decode, context and KV cache fundamentals | P1, Phase 1             | Learning path and memory relationship explained             |

### GPU, memory and kernels

| PR     | Scope                                               | Requirements / priority | Exit condition                                            |
| ------ | --------------------------------------------------- | ----------------------- | --------------------------------------------------------- |
| PR-011 | Complete weight and KV cache estimators             | P0/P1, Phase 2          | All supported settings, assumptions and boundary tests    |
| PR-012 | GPU architecture and memory hierarchy               | P1, Phase 2             | Interactive conceptual lab                                |
| PR-013 | Bandwidth, FLOPs, arithmetic intensity and roofline | P1, Phase 2             | Units and analytical model validated                      |
| PR-014 | GEMM, tiling and memory coalescing                  | P1/P2, Phase 2          | Clear tile/data movement experiments                      |
| PR-015 | Attention IO and FlashAttention                     | P2, Phase 2/4           | Explain IO savings without unsupported speed claims       |
| PR-016 | Quantization formats and numerical error            | P1/P2, Phase 2/4        | Supported formats, scales and error trade-offs documented |

### Inference serving and optimization

| PR     | Scope                                             | Requirements / priority | Exit condition                                      |
| ------ | ------------------------------------------------- | ----------------------- | --------------------------------------------------- |
| PR-017 | Request lifecycle and queueing model              | P1, Phase 3             | Deterministic request traces and metric definitions |
| PR-018 | Static and continuous batching                    | P1, Phase 3             | Reproducible scheduler comparison                   |
| PR-019 | TTFT, TPOT, ITL, throughput and tail latency      | P1, Phase 3             | Metric calculations independently verified          |
| PR-020 | KV blocks, paging and fragmentation               | P1, Phase 3             | Resource allocation invariants pass                 |
| PR-021 | Admission control, preemption and fairness        | P1/P2, Phase 3          | Overload scenarios and policy comparisons           |
| PR-022 | Multi-GPU and parallelism concepts                | P2, Phase 3/4           | Communication assumptions clearly disclosed         |
| PR-023 | Speculative decoding, caching and chunked prefill | P2, Phase 4             | Baseline comparison with explicit assumptions       |
| PR-024 | LoRA adapter residency and adapter-aware routing  | P2, Phase 4             | Routing and memory behavior explorable              |
| PR-025 | Disaggregated prefill/decode and MoE              | P2, Phase 4             | Conceptual/simulated behavior clearly labelled      |

### Playground, release and ecosystem

| PR      | Scope                                                  | Requirements / priority | Exit condition                                     |
| ------- | ------------------------------------------------------ | ----------------------- | -------------------------------------------------- |
| PR-026  | Dynamic playground registry and schema-driven controls | P1, Phase 5             | New labs register without hand-built page controls |
| PR-027  | Presets, reset and compare runs                        | P1/P2, Phase 5          | Reliable experiment lifecycle                      |
| PR-028  | Versioned config import/export and share links         | P2, Phase 5             | Invalid/old configs handled safely                 |
| PR-029  | Result export, saved local experiments and progress    | P2, Phase 5             | Persistence behavior and privacy disclosed         |
| PR-030  | E2E, accessibility, performance and release gates      | P0/P1, Phase 6          | Complete v1 acceptance review                      |
| PR-031+ | Community, SDK and integrations                        | P3, Phase 7             | Only after core v1 is stable                       |

The exact count and grouping may change after implementation discovery. Do not force unrelated features into one PR to match this table.

## PR body template

Use this structure:

```md
## Summary

What changed and the user problem it solves.

## Product mapping

- Requirement IDs:
- Roadmap phase:
- Priority:
- Dependencies:

## Scope

### Included

- ...

### Explicitly not included

- ...

## Acceptance criteria

- [ ] ...

## Implementation notes

Architecture, important trade-offs and compatibility impact.

## Validation

- [ ] pnpm lint
- [ ] pnpm typecheck
- [ ] pnpm test
- [ ] pnpm build
- [ ] Manual UI/accessibility checks

Record exact results. Remove checks that do not apply and state why.

## Screenshots

Before/after or key states for UI changes.

## Limitations and follow-up

Known gaps and next dependent PR.
```

## Review checklist

### Product

- Does the change solve a documented user problem?
- Is it in scope and in the right priority order?
- Does it preserve the learning-first browser-first direction?
- Are visible controls real and useful?

### Engineering

- Is the code straightforward and readable?
- Are abstractions justified by repeated use or domain complexity?
- Are calculations outside UI components?
- Are types, units, validation and errors clear?
- Are dependencies necessary?
- Are tests meaningful and deterministic?

### UI

- Is the layout consistent with the design system?
- Does it work at mobile and desktop sizes?
- Are controls labelled, keyboard accessible and responsive?
- Are charts understandable without relying on color alone?
- Are loading, empty and error states handled?

### Documentation and release

- Are inventory/catalogue/roadmap statuses accurate?
- Are assumptions and fidelity clear?
- Does CI pass?
- Is the PR limited to its stated scope?
- Is there any known P0 defect?

## Merge policy

A green CI run is necessary but not sufficient. Review the diff and user journey. Do not merge with known P0 defects, misleading metrics, dead controls or undocumented scope changes. The product owner decides when to merge.
