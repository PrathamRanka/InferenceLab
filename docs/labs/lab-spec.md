# Standard lab specification

Every lab must use this contract.

## Metadata
- ID (stable, never reused)
- Title and category
- Status: Planned / Partial / Implemented / Research
- Difficulty and estimated time
- Prerequisites
- Fidelity: Formula / Conceptual / Discrete-event / Measured benchmark
- Owner or tracking issue

## Learning objective
State what the learner should explain or predict after the experiment.

## Primer
Explain the mechanism in plain language. Define symbols, units and equations.

## Experiment contract
| Field | Required detail |
|---|---|
| Inputs | Types, units, defaults, allowed bounds |
| Presets | Named and documented configurations |
| Outputs | Values, units and interpretation |
| Formula/model | Exact formula or simulation rules |
| Assumptions | Conditions under which results hold |
| Exclusions | Factors not represented |
| Reproducibility | Seed, version and deterministic behavior |

## Interaction
Document initial state, input changes, run, reset, compare, validation, empty/error states and keyboard behavior.

## Explanation and challenges
Explain why outputs change. Include a guided baseline, a one-variable change, a trade-off challenge and optional open exploration.

## Verification
Unit tests for formulas and boundaries; integration test for input-to-output wiring; responsive and accessibility checks; sources for external facts; manual fidelity-label review.

A lab is not complete if it has only a static illustration, hardcoded result, dead control or unexplained number.
