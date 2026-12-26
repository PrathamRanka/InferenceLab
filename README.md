# InferenceLab

An interactive, browser-first learning and experimentation product for understanding LLM inference systems. Explore transformer fundamentals, GPU memory, kernels, scheduling and production serving through small, reproducible experiments.

## Start here

- **AI coding agent rules:** [AGENTS.md](AGENTS.md)
- **Documentation index:** [docs/README.md](docs/README.md)
- **Product vision:** [docs/product/vision.md](docs/product/vision.md)
- **Product requirements:** [docs/product/prd.md](docs/product/prd.md)
- **Complete feature inventory and status:** [docs/product/feature-inventory.md](docs/product/feature-inventory.md)
- **Full roadmap:** [docs/product/roadmap.md](docs/product/roadmap.md)
- **Learning catalogue:** [docs/labs/catalog.md](docs/labs/catalog.md)

## Project status

Early development, not a complete product. The initial UI foundation, GPU weight/KV memory estimators and a first simplified serving simulation core exist. The learning area contains ten LLM fundamentals lessons. The open playground includes memory, weight/activation quantization, speculative decoding, prefix caching, chunked prefill, LoRA routing, MoE, tensor- and pipeline-parallel communication, batching and cost/capacity experiments. It supports versioned configurations, local run history, accessible metric summaries and browser-local challenge progress. Community lab metadata can be validated locally through the Lab SDK. A GPU architecture explorer and a deterministic educational serving workload lab are also available. These new optimization models use explicit analytical assumptions, not real GPU kernels or measured serving results. FlashAttention/fusion remain explanatory; production-faithful continuous batching, real paged attention, preemption and hardware measurements remain in development. Check the feature inventory and fidelity labels before relying on any result.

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
pnpm test:e2e
pnpm build
```

## Workspace

- `apps/web` — Next.js application and lab UI
- `packages/simulation-core` — framework-independent calculations and simulation
- `packages/lab-sdk` — versioned lab, course-path and benchmark evidence schemas
- `docs` — product, UX, engineering and lab source of truth

## Product principles

- Browser-first; foundational labs need no local GPU.
- Learning-first, with clear explanations and meaningful experiments.
- Keep domain logic independent from UI.
- Label estimates, simulations and measurements accurately.
- Never invent hardware facts or benchmark results.
- Do not expand scope or change direction without updating requirements and getting product-owner approval.

## License

MIT
