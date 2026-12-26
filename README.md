# InferenceLab

An interactive, browser-first playground for understanding LLM inference systems. Build architectures, explore GPU memory, and learn through reproducible simulations.

## Project status

Early development. The initial UI foundation and GPU memory playground are being developed first. Simulation outputs will be clearly labelled as estimates until validated against real hardware.

## Development

Requirements: Node.js 24 and pnpm.

```bash
pnpm install
pnpm dev
```

## Workspace

- `apps/web` — Next.js application and simulator UI
- `packages/simulation-core` — framework-independent inference calculations
- `docs` — architecture and simulation notes

## Principles

- Browser-first; no account or GPU required for educational simulations.
- Keep simulation logic independent from the UI.
- Prefer small domain-specific helpers over generic utility abstractions.
- Reuse mature library functionality instead of reimplementing it.
- Label analytical estimates and their assumptions clearly.

## License

MIT
