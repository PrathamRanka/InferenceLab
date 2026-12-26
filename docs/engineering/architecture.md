# System architecture

## Current repository

- apps/web: Next.js App Router experience.
- packages/simulation-core: framework-independent TypeScript calculations and discrete-event simulation.
- docs: product, design, lab and engineering source of truth.

## Boundaries

1. UI owns presentation and input interaction.
2. Domain modules own formulas, validation and simulation.
3. Workers isolate expensive simulation from the UI thread.
4. Documentation defines intended behavior; tests verify implementation.
5. External device facts and benchmark data require provenance.

## Proposed lab architecture

A route renders a catalogue or lab workspace. A typed lab definition provides stable ID, fidelity, input schema, defaults, presets, runner, output schema, assumptions and references. The workspace validates inputs, invokes the domain runner and renders typed results. Domain logic must not depend on React or browser APIs.

## Worker execution

A worker protocol defines request IDs, progress, result, error and cancellation. A synchronous worker cannot process a cancellation message while its event loop is blocked. Either yield cooperatively between chunks or cancel by terminating and recreating the worker. Never claim message-based cancellation works unless tested.

## State and persistence

Ephemeral form state belongs to the lab workspace. Shareable configs must be versioned and validated. Local persistence must be described as browser-local. Accounts and remote storage require a product decision.

## Architecture decisions

Add dated ADRs under engineering/adr with context, decision, alternatives and consequences.
