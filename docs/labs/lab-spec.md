# Standard lab specification

Every lab must use this contract. The detailed settings and shared playground behavior are defined in lab-settings-and-playground.md.

## Metadata

- ID (stable, never reused)
- Title and category
- Status: Planned / Partial / Implemented / Research
- Difficulty and estimated time
- Prerequisites
- Fidelity: Formula / Conceptual / Discrete-event / Measured benchmark
- Owner or tracking issue
- Related real system or engine, including version where applicable

## Learning objective

State what the learner should explain or predict after the experiment.

## Primer

Explain the mechanism in plain language. Define symbols, units and equations.

## Experiment contract

| Field           | Required detail                          |
| --------------- | ---------------------------------------- |
| Inputs          | Types, units, defaults, allowed bounds   |
| Presets         | Named and documented configurations      |
| Outputs         | Values, units and interpretation         |
| Formula/model   | Exact formula or simulation rules        |
| Assumptions     | Conditions under which results hold      |
| Exclusions      | Factors not represented                  |
| Reproducibility | Seed, version and deterministic behavior |

## Settings parity

For every meaningful real-system setting, classify it as:

- Core control: visible and adjustable.
- Advanced control: adjustable in an advanced section.
- Fixed assumption: used by the model but not adjustable.
- Unsupported: not represented, with a reason.

Only expose controls that actually affect the experiment. If a control is visible, changing it must update the result or simulation state. Never imply full parity with a real engine when the model is simplified.

## Canvas and outputs

Specify what the visual canvas represents, which parts update when each input changes, and how outputs are calculated. Include metric definitions, units, chart axes and textual interpretation. A canvas must visualize actual experiment state, not static decoration.

## Interaction

Document initial state, input changes, run, reset, compare, validation, empty/error states, stale-result handling and keyboard behavior.

## Explanation and challenges

Explain why outputs change. Include a guided baseline, a one-variable change, a trade-off challenge and optional open exploration.

## Verification

Unit tests for formulas and boundaries; integration test for input-to-output wiring; deterministic simulation tests where relevant; responsive and accessibility checks; sources for external facts; manual fidelity-label review.

A lab is not complete if it has only a static illustration, hardcoded result, dead control or unexplained number.
