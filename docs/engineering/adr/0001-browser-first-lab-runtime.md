# ADR 0001: Browser-first lab runtime

- Date: 2026-12-26
- Status: Accepted

## Context

InferenceLab should be accessible without a local GPU, model download, API key or account. Many foundational experiments can be expressed as analytical calculations or educational simulations.

## Decision

Run foundational formulas and lightweight simulations in the browser. Keep domain calculations in a framework-independent package. Use Web Workers for long-running simulation work when needed.

## Alternatives

Requiring a local GPU excludes many learners and adds setup friction. Routing every experiment to a hosted backend adds cost and unnecessary data transfer. Mixing formulas into UI components harms testability.

## Consequences

Label simplified models and avoid implying browser simulations are real GPU benchmarks. A future real-hardware integration is a separate execution target.
