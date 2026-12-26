# InferenceLab documentation

Read this first when resuming work. This directory is the durable product and engineering source of truth. Repository-wide AI coding agent rules live in ../AGENTS.md.

## Product direction and scope

1. Product vision: product/vision.md
2. PRD and user journeys: product/prd.md
3. Scope and fidelity boundaries: product/scope.md
4. Requirements and acceptance criteria: product/requirements.md
5. Full feature inventory and current status: product/feature-inventory.md
6. Roadmap and phase exit criteria: product/roadmap.md

## Learning experience

7. Full learning map: labs/catalog.md
8. Implemented LLM fundamentals lessons and fidelity: labs/llm-fundamentals.md
9. Advanced inference optimization models and assumptions: labs/advanced-optimization.md
10. Standard lab contract: labs/lab-spec.md
11. Complete lab settings and open playground canvas: labs/lab-settings-and-playground.md
12. UI/UX rules: design/ui-ux.md

## Engineering and delivery

13. Architecture: engineering/architecture.md
14. Numerical and simulation policy: engineering/simulation-fidelity.md
15. Settings and configuration: engineering/configuration.md
16. Quality and release gates: engineering/quality.md
17. Readable code and frontend standards: engineering/code-and-frontend-standards.md
18. AI agent and contributor workflow: engineering/agent-workflow.md
19. Pull request playbook and suggested PR sequence: engineering/pull-request-playbook.md
20. Architecture decision records: engineering/decisions.md
21. Release and rollback runbook: engineering/release-and-rollback.md
22. Frontend performance policy: engineering/performance.md
23. Ecosystem overview: ecosystem/overview.md
24. Lab SDK contract: ecosystem/lab-sdk.md
25. Benchmark data policy: ecosystem/benchmark-data.md
26. Contribution workflow: ../CONTRIBUTING.md

## Status vocabulary

- Implemented: usable end to end, with real behavior and appropriate verification.
- Partial: meaningful implementation exists, but important behavior, states, tests or explanation are missing.
- Planned: agreed direction, not yet implemented.
- Research: needs evidence or validation before commitment.
- Deferred: intentionally moved out of current release scope.

Never promote a mock, static preview or placeholder to implemented. Update the feature inventory, roadmap and lab catalogue in the same PR as material behavior changes.
