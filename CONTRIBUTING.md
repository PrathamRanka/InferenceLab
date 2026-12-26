# Contributing

Thanks for helping build InferenceLab.

## Start here
Read docs/README.md first. It links the product vision, PRD, scope, roadmap, lab catalogue, lab contract, UI/UX and engineering rules. Treat those files as the source of truth.

## Principles
- Keep changes focused and explain the engineering reason.
- Keep formulas and simulation logic inside packages/simulation-core.
- Reuse established libraries for UI primitives, graphs, charts and validation.
- Do not present analytical estimates as measured benchmarks.
- Document assumptions, limitations, units and provenance.
- Update product/lab docs in the same PR as material behavior changes.
- Do not mark planned labs as implemented based on static UI.

## Pull requests
Include summary, rationale, validation commands and actual results, known limitations, and screenshots for material UI changes. Never state checks passed unless they were run.

## Local development
Requirements: Node.js 24 and pnpm.

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```
