# Product requirements and priority framework

## Priority definitions

- **P0 — Critical:** blocks safe, trustworthy or maintainable product operation. Required for v1.
- **P1 — Core:** required for the primary product promise and complete v1 learning experience.
- **P2 — Enhancement:** adds meaningful depth, usability or operational confidence after core v1.
- **P3 — Advanced:** ecosystem, integrations and scale capabilities beyond the first complete product.

See [roadmap.md](roadmap.md) for phase mapping, dependencies and exit criteria.

## P0 — Foundation and trust

| ID     | Requirement                    | Acceptance                                                                                 |
| ------ | ------------------------------ | ------------------------------------------------------------------------------------------ |
| P0-001 | Reproducible development setup | Clean install from lockfile and documented runtime versions                                |
| P0-002 | Automated quality gates        | CI runs lint, typecheck, tests and production build                                        |
| P0-003 | Domain correctness             | Core formulas and simulation invariants have tests                                         |
| P0-004 | Truthful fidelity              | Every output identifies estimate, conceptual, simulation or measured status                |
| P0-005 | Documented source of truth     | Vision, PRD, scope, requirements, roadmap, architecture and lab specs are current          |
| P0-006 | Accessible core UI             | Keyboard operation, labels, visible focus, reduced motion and contrast checks              |
| P0-007 | Error handling                 | Invalid inputs and runtime failures have useful user-facing states                         |
| P0-008 | No dead controls               | Every visible action works or is explicitly marked unavailable with an explanation         |
| P0-009 | Safe configuration             | Defaults, bounds, units and environment variables are documented; secrets stay server-side |
| P0-010 | Release discipline             | No known P0 defect and all required checks pass before release                             |

## P1 — Complete v1 learning product

| ID     | Requirement                   | Acceptance                                                                            |
| ------ | ----------------------------- | ------------------------------------------------------------------------------------- |
| P1-001 | Structured learning catalogue | Searchable topics with stable IDs, status, difficulty and prerequisites               |
| P1-002 | LLM fundamentals curriculum   | Core token, embedding, transformer, attention, sampling and KV cache labs implemented |
| P1-003 | GPU and memory curriculum     | Memory, bandwidth, compute, roofline and GPU architecture labs implemented            |
| P1-004 | Kernel fundamentals           | GEMM, attention, IO, fusion and quantization labs implemented                         |
| P1-005 | Serving curriculum            | Request lifecycle, batching, queueing, latency and cache labs implemented             |
| P1-006 | Reusable lab runtime          | Lab schema, dynamic controls, outputs, explanation, presets and reset                 |
| P1-007 | Open playground               | User can discover and run all available v1 experiments                                |
| P1-008 | Learning challenges           | Each core lab includes guided and exploratory tasks                                   |
| P1-009 | Responsive journeys           | Main catalogue and lab flows work on mobile and desktop                               |
| P1-010 | End-to-end verification       | Critical journeys have automated smoke coverage                                       |

## P2 — Advanced learning and productivity

| ID     | Requirement                       | Acceptance                                                                                                                                         |
| ------ | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| P2-001 | Scenario comparison               | Compare inputs and outputs across saved runs                                                                                                       |
| P2-002 | Versioned configurations          | Export/import validated experiment configurations                                                                                                  |
| P2-003 | Advanced optimization labs        | Weight/activation quantization, speculative decoding, prefix cache, LoRA routing, disaggregation, tensor parallelism, batching and cost trade-offs |
| P2-004 | Rich traces                       | Inspect request timelines, queues, batches and memory allocation                                                                                   |
| P2-005 | Learning progress                 | Track completed LLM lessons and experiment challenges with explicit browser-local persistence; do not imply cross-device sync or grading                           |
| P2-006 | Benchmark evidence                | Import measured results with full environment metadata                                                                                             |
| P2-007 | Performance/accessibility budgets | Accessible textual alternatives for charts and repeatable performance/accessibility checks                                                         |

## P3 — Ecosystem

| ID     | Requirement            | Acceptance                                                               |
| ------ | ---------------------- | ------------------------------------------------------------------------ |
| P3-001 | User accounts and sync | Privacy and security model approved; cross-device progress works         |
| P3-002 | Community labs         | Reviewed, versioned submissions with moderation and compatibility checks |
| P3-003 | Educator tools         | Curated courses, cohorts and progress reporting                          |
| P3-004 | External integrations  | Supported engine/profiler integrations with versioned contracts          |
| P3-005 | Public lab SDK/API     | Stable schema, documentation and compatibility policy                    |
| P3-006 | Collaboration          | Shared sessions with clear access and data controls                      |

## Cross-cutting acceptance

All requirements must satisfy:

- Documented user value and dependencies.
- Defined input types, units, defaults and validation.
- Clear output interpretation and fidelity.
- Tests appropriate to the behavior.
- Responsive and accessible interaction.
- Documentation and catalogue status updated in the same PR.
