# Contributing

Thanks for helping build InferenceLab.

## Start here

Read [AGENTS.md](AGENTS.md) and [docs/README.md](docs/README.md) first. The docs define product direction, scope, requirements, feature status, roadmap, lab contracts and engineering rules. Treat them as the source of truth.

## Before implementation

- Identify the relevant requirement ID, priority and roadmap phase.
- Read the existing implementation and tests before changing code.
- State the user problem and acceptance criteria.
- Keep the task focused. Do not add unrelated features or speculative infrastructure.
- If the task changes product scope or direction, get explicit product-owner approval and update the docs.

## Principles

- Keep changes focused and explain the engineering reason.
- Keep formulas and simulation logic inside domain packages such as `packages/simulation-core`.
- Reuse established libraries for UI primitives, graphs, charts and validation.
- Do not present analytical estimates as measured benchmarks.
- Document assumptions, limitations, units and provenance.
- Update the feature inventory, roadmap, lab catalogue and relevant specs with material behavior changes.
- Do not mark planned labs as implemented based on static UI.
- Every visible control must perform its advertised action.

## Community lab contributions

Community lab metadata must validate against `@inferencelab/lab-sdk`. Include stable IDs, semantic version, prerequisites, control defaults, formula, assumptions, limitations, tests and fidelity. Executable runtime code must be reviewed and bundled as trusted application code. Do not submit JavaScript in JSON or ask the browser to execute remote code. Benchmark claims require measured provenance and the metadata described in [the benchmark policy](docs/ecosystem/benchmark-data.md).

## Pull requests

Include summary, requirement/phase, rationale, validation commands and actual results, known limitations, and screenshots for material UI changes. Never state checks passed unless they were run. Keep the agreed base branch unchanged; PRs target `main`.

## Local development

Requirements: Node.js 24 and pnpm.

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```
