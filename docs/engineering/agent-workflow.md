# Engineering workflow for contributors and AI agents

This document turns the product direction into a repeatable working process. Root `AGENTS.md` is mandatory repository policy; this document explains how to apply it.

## Before coding

1. Read root `AGENTS.md`.
2. Read the relevant product and engineering docs from `docs/README.md`.
3. Inspect the current branch, working tree, existing implementation and tests.
4. Find the feature in `docs/product/feature-inventory.md` and its requirement in `docs/product/requirements.md`.
5. Confirm phase, priority, dependencies and acceptance criteria.
6. Write a short implementation plan. If acceptance criteria or direction are missing, propose them before broad implementation.

## During implementation

- Work in small, reviewable increments.
- Prefer existing domain models and shared UI patterns.
- Keep formulas and simulation mechanics in domain packages.
- Add tests alongside domain behavior, not as a later cleanup.
- Make loading, empty, invalid and error states explicit.
- Do not invent data to make a screen look populated.
- Do not add speculative abstractions for hypothetical future features.
- Do not silently alter routes, package managers, Node versions, branch targets or deployment assumptions.
- For any scope change, update the requirement and roadmap first or in the same PR.

## Numerical and simulation review

For every formula or model, record:

- Variable names, units and valid ranges.
- Formula and source/reasoning.
- Assumptions and excluded overheads.
- Boundary behavior and numerical precision.
- Whether output is conceptual, analytical, simulated or measured.

For simulations, also record:

- State machine and event ordering.
- Randomness and seed behavior.
- Queue/resource invariants.
- Metric start/end definitions.
- Cancellation and cleanup semantics.
- Known simplifications versus real inference engines.

## Before opening or updating a PR

- Review the full diff for unrelated changes and generated churn.
- Run relevant tests and full checks when possible.
- Verify UI at relevant viewport sizes.
- Update feature inventory, roadmap, lab catalogue and docs as needed.
- Include screenshots for material UI changes.
- State exactly which checks were run and which were not.
- Preserve the agreed base branch. Never merge without explicit approval.

## Feature status updates

When a feature moves status:

1. Verify its implementation and acceptance criteria.
2. Update this inventory.
3. Update roadmap checkboxes and phase exit status.
4. Update lab catalogue and lab spec references.
5. Update README or docs index if the user journey or entry point changed.
6. Include evidence in the PR description.

## Definition of done

A task is done only when its stated acceptance criteria are met, tests are added or updated, relevant checks are reported truthfully, docs match behavior and no unrelated scope was introduced. If blocked, report the exact blocker and leave status as Partial or Planned.
