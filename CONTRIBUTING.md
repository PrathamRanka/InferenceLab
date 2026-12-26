# Contributing

Thanks for your interest in InferenceLab.

## Principles

- Keep changes focused and explain the engineering reason.
- Prefer small, domain-specific helpers over generic utility functions.
- Reuse established libraries for UI primitives, graph editing, charts and validation.
- Keep inference calculations inside `packages/simulation-core`.
- Do not present analytical estimates as real benchmark measurements.
- Include tests for new formulas and simulation behaviour.
- Document model assumptions and limitations.

## Pull requests

Please include what changed, how to verify it, relevant assumptions and screenshots for UI changes where useful.

## Local development

```bash
pnpm install
pnpm dev
pnpm test
pnpm typecheck
```
