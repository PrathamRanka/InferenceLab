# InferenceLab documentation

Read this first when resuming work. This directory is the durable product and engineering source of truth. The repository-wide rules for AI coding agents live in [../AGENTS.md](../AGENTS.md).

## Product direction and scope

1. Product vision: product/vision.md
2. PRD and user journeys: product/prd.md
3. Scope and fidelity boundaries: product/scope.md
4. Requirements and acceptance criteria: product/requirements.md
5. Full feature inventory and current status: product/feature-inventory.md
6. Roadmap and phase exit criteria: product/roadmap.md

## Learning experience

7. Full learning map: labs/catalog.md
8. Standard lab contract: labs/lab-spec.md
9. UI/UX rules: design/ui-ux.md

## Engineering

10. Architecture: engineering/architecture.md
11. Numerical and simulation policy: engineering/simulation-fidelity.md
12. Settings and configuration: engineering/configuration.md
13. Quality and release gates: engineering/quality.md
14. AI agent and contributor workflow: engineering/agent-workflow.md
15. Architecture decision records: engineering/decisions.md
16. Contribution workflow: ../CONTRIBUTING.md

## Status vocabulary

- Implemented: usable end to end, with real behavior and appropriate verification.
- Partial: meaningful implementation exists, but important behavior, states, tests or explanation are missing.
- Planned: agreed direction, not yet implemented.
- Research: needs evidence or validation before commitment.
- Deferred: intentionally moved out of current release scope.

Never promote a mock, static preview or placeholder to implemented. Update the feature inventory, roadmap and lab catalogue in the same PR as material behavior changes.
