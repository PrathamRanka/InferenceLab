# Product requirements document

**Status:** Living specification. See the lab catalogue and roadmap for implementation status.

## Problem

Learners can read about inference but struggle to build intuition for how memory, compute, bandwidth, traffic and runtime decisions interact. Explanations often lack adjustable experiments and transparent assumptions.

## Goals

- Teach the path from transformer fundamentals to serving and optimization.
- Provide browser labs with clear inputs, outputs and explanations.
- Offer an open playground to select experiments and vary parameters.
- Make settings and assumptions visible and adjustable where meaningful.
- Preserve enough context that a new contributor can resume without chat history.

## Primary journey

1. Open the overview.
2. Browse the learning map or open the playground.
3. Select a lab or experiment.
4. Read its objective and assumptions.
5. Set validated parameters.
6. Run or recalculate.
7. Inspect outputs, formulas and interpretation.
8. Reset, change one variable and compare.
9. Complete a challenge and continue to a related concept.

## Core capabilities

### Catalogue

Organize labs by foundations, GPU systems, model execution, serving and optimization. Show status, difficulty, prerequisites and estimated effort. Every lab has a stable ID and specification.

### Lab runtime

Typed inputs with units and bounds; run/reset/preset actions; outputs with fidelity labels; visible assumptions and limitations; useful loading, invalid, empty and error states.

### Open playground

Search or select an experiment from a dropdown. Render controls for that experiment. Support presets and custom values. Show outputs, formulas and explanations. Support deterministic seeds for stochastic simulations. Do not present a fake run action for a pure calculation.

### Documentation

Maintain product, UX, engineering, labs, requirements, roadmap, scope and quality documents. Update them in the same PR as material behavior changes.

## Acceptance criteria

- Users can navigate overview, catalogue, playground and individual labs.
- Changing experiment selection changes controls and explanation.
- Inputs are labelled, unit-aware, validated and bounded.
- Reset restores documented defaults.
- Outputs come from calculation code, not hardcoded sample data.
- Every estimate shows assumptions and formula.
- Planned labs are clearly labelled and not mistaken for working tools.
- No visible control is inert.
- Keyboard focus and errors are understandable.

## Non-functional requirements

Responsive mobile-to-desktop; no hydration/runtime errors; reduced-motion support; deterministic calculations for deterministic inputs; domain logic outside React components; accessible semantic HTML.

## Initial non-goals

Real GPU execution in browser, production performance prediction, accounts/cloud save, arbitrary user code execution.
