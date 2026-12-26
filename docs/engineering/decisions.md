# Engineering decisions

Add one dated ADR for each significant decision under engineering/adr.

- Browser-first learning: foundational labs require no GPU or API key.
- Domain/UI separation: formulas and simulation live in framework-independent packages.
- Fidelity labels: estimates, conceptual visuals, simulations and measurements are separate.
- Hardware profiles: device specifications require source metadata.
- Worker cancellation: message cancellation requires cooperative yielding; otherwise terminate and recreate.
- Docs as source of truth: update product and lab docs in the same PR as material feature changes.

## ADR template

Date and status; context and problem; decision; alternatives; consequences and follow-up.
