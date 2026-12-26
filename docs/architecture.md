# Architecture

InferenceLab is a browser-first learning environment for LLM inference engineering.

## Application boundaries

- `apps/web` owns routing, presentation, user interaction and browser persistence.
- `packages/simulation-core` owns framework-independent calculations and, later, discrete-event simulation.
- `content/` will hold lessons and guided experiments.

## Rules

1. Simulation logic must not import React, Next.js or browser UI modules.
2. UI components configure and visualize domain models; they do not own performance formulas.
3. Domain helpers should be narrow and named after the inference concept they implement.
4. Prefer mature libraries for graph editing, charting, schema validation and state management. Do not recreate their primitives.
5. Avoid generic helper collections. Add a helper only when it represents a concrete domain operation and has a real caller.
6. Distinguish formulas, analytical estimates and measured benchmarks in both types and UI copy.

## Browser execution

Heavy simulations will run in Web Workers. The main thread owns UI state; the worker owns simulation state. Simulation time is independent from playback time.

## Current implementation

The first vertical slice contains the public landing page, simulator overview, module pages and a GPU memory playground for raw model weight and dense decoder KV cache estimates.
