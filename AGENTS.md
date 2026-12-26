# Instructions for AI coding agents

These rules apply to the entire repository. Read this file before changing code or documentation.

## 1. Product direction is not optional

InferenceLab is an interactive, browser-first learning and experimentation product for understanding LLM inference systems. It teaches concepts through clear explanations, reproducible experiments and honest models of system behavior.

Before starting work, read:

1. docs/README.md
2. docs/product/vision.md
3. docs/product/prd.md
4. docs/product/scope.md
5. docs/product/requirements.md
6. docs/product/roadmap.md
7. docs/product/feature-inventory.md
8. docs/labs/catalog.md, docs/labs/lab-spec.md and docs/labs/lab-settings-and-playground.md
9. Relevant engineering and design docs linked from docs/README.md

If a task conflicts with these documents, stop and explain the conflict. Do not silently redefine the product. The product owner must explicitly approve a direction or scope change, and the relevant docs must be updated in the same change.

## 2. Non-negotiable product principles

- Browser-first: foundational learning and experiments must work without a local GPU.
- Learning-first: every lab should teach a concept, not just display a number or chart.
- Honest fidelity: label conceptual illustrations, analytical estimates, simulations and measured benchmarks distinctly.
- Reproducibility: expose assumptions, units, inputs and deterministic settings where applicable.
- Correctness before polish: a beautiful interface does not compensate for incorrect models.
- Domain/UI separation: keep reusable calculations and simulation behavior out of React components.
- Progressive depth: explain the intuition first, then the equations, constraints and trade-offs.
- No fake functionality: every visible control must work. Never represent placeholders, mocked data or planned features as shipped.
- Evidence-based claims: never invent hardware specifications, benchmark results or performance improvements.

## 3. Scope and prioritization

Every meaningful feature or task must map to a requirement ID from docs/product/requirements.md, a roadmap phase and priority, a user problem, explicit acceptance criteria, dependencies and known limitations.

Do not add unrelated features, change the product audience, introduce accounts/cloud dependencies, or expand the stack without an approved requirement and documented decision. P0 and P1 define the core v1 direction. P2 and P3 must not displace unfinished P0/P1 work without explicit product-owner approval.

## 4. Implementation and code quality

- Inspect existing code and patterns before editing. Prefer extending existing abstractions over creating parallel systems.
- Keep simulation and numerical logic in packages/simulation-core (or a clearly justified domain package), not in page components.
- Keep UI components focused on presentation and interaction.
- Use typed inputs and outputs. Validate untrusted inputs at boundaries.
- Define units and document formulas, assumptions, edge cases and exclusions.
- Use deterministic seeds for stochastic simulations and tests.
- Handle empty inputs, invalid values, boundary values, large inputs and cancellation.
- Do not add dependencies when existing platform or repository functionality is sufficient.
- Do not introduce a backend, database, authentication, telemetry or external service unless the approved roadmap requires it.
- Preserve existing routes and public APIs unless a migration is explicitly part of the task.
- Keep accessibility, responsive behavior and reduced-motion preferences in mind.
- Write readable, direct code. Do not create unnecessary one-use helper functions, wrapper components, hooks or abstractions. Extract only when it improves reuse, domain clarity or complexity.
- Follow docs/engineering/code-and-frontend-standards.md for React, Next.js, styling, dependencies and frontend skills.
- When the execution harness offers a relevant skill, read and follow it before using the associated tool. Skills are environment capabilities, not application dependencies. Never assume they are available.

## 5. Lab definition of done

A lab is not complete merely because a page exists. It must have:

- A catalogue entry and stable ID.
- Objective, audience, prerequisites and learning outcomes.
- A clear explanation and required conceptual context.
- Typed, validated controls with sensible defaults and reset behavior.
- Working domain logic and meaningful outputs.
- Units, formula/model, assumptions and limitations.
- Correct fidelity label.
- Empty, invalid, loading, error and result states as applicable.
- Unit tests for domain behavior, including boundaries and invariants.
- UI/accessibility coverage appropriate to its complexity.
- Documentation matching actual behavior.

Follow docs/labs/lab-spec.md and docs/labs/lab-settings-and-playground.md. Include meaningful real-system settings that materially affect the experiment. Separate core controls, advanced settings, fixed assumptions and unsupported settings. Never show an inert control or claim exact parity with a serving engine unless verified.

## 6. Testing and verification

Run the narrowest relevant checks while iterating, then the full repository checks when practical:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Do not claim a check passed unless it was actually run and its result observed. If a command cannot run, report that plainly. Add or update tests with behavior changes. Test numerical formulas against independently calculated examples and invariants.

For simulation changes, verify request identity, event ordering, queue accounting, resource constraints, cancellation and deterministic repeatability where relevant.

## 7. Documentation is part of the implementation

Update documentation in the same PR when changing product behavior/scope, feature status/acceptance criteria, routes/user journeys, lab inputs/formulas/metrics/fidelity, architecture/dependencies/configuration/commands, or release readiness/known limitations.

Keep these sources synchronized:

- docs/product/requirements.md: what must be true.
- docs/product/roadmap.md: sequence and phase exits.
- docs/product/feature-inventory.md: complete feature list and status.
- docs/labs/catalog.md: lab-level status and fidelity.
- docs/labs/lab-settings-and-playground.md: settings and canvas contract.
- README.md and docs/README.md: contributor entry points.

## 8. Git and pull request discipline

- Follow docs/engineering/pull-request-playbook.md.
- Work on the branch explicitly requested or already designated for the task.
- Never change the base branch. Pull requests target main unless the product owner explicitly says otherwise.
- Never force-push, rebase shared work, merge or close a PR without explicit authorization.
- Do not overwrite unrelated user changes.
- Keep PRs focused and explain requirement IDs, phase, scope, acceptance criteria, tests actually run and limitations.
- Inspect the diff for accidental formatting churn, generated files and unrelated changes.

## 9. Required response at task completion

Summarize what changed and why, which requirement/phase it supports, files changed, tests and commands actually run with outcomes, and what remains incomplete or blocked.

Do not describe a task as finished if acceptance criteria or verification remain unmet.
