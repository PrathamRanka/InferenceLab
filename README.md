# InferenceLab

An interactive, browser-first playground for understanding LLM inference systems. Explore transformer fundamentals, GPU memory, kernels, scheduling and production serving through small, reproducible experiments.

## Start here

- Product and engineering source of truth: [docs/README.md](docs/README.md)
- Product vision: [docs/product/vision.md](docs/product/vision.md)
- Product requirements: [docs/product/prd.md](docs/product/prd.md)
- Full lab catalogue: [docs/labs/catalog.md](docs/labs/catalog.md)
- Roadmap: [docs/product/roadmap.md](docs/product/roadmap.md)

## Project status

Early development. The initial UI foundation, GPU weight/KV memory estimator and a first simplified serving simulation core exist. The open playground currently exposes the implemented memory experiments. Most labs in the catalogue are planned. Read the status and fidelity labels before relying on any result.

## Development

Requirements: Node.js 24 and pnpm.

```bash
pnpm install
pnpm dev
```

Useful checks:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Workspace

- `apps/web` — Next.js application and lab UI
- `packages/simulation-core` — framework-independent calculations and simulation
- `docs` — product, UX, engineering and lab source of truth

## Principles

- Browser-first; foundational labs need no local GPU.
- Keep domain logic independent from UI.
- Reuse mature library functionality.
- Label estimates, simulations and measurements accurately.
- Never invent hardware facts or benchmark results.

## License

MIT
