# Product scope and boundaries

## In scope

- LLM and transformer fundamentals.
- Interactive calculations for memory, precision, bandwidth and arithmetic intensity.
- Educational simulations for scheduling, batching, prefill and decode.
- Visual explanations of KV cache, attention, quantization and kernels.
- Open playground with selectable experiments and adjustable parameters.
- Transparent assumptions, citations and reproducible inputs.

## Out of scope unless separately approved

- Hosting or serving user models.
- Uploading weights or datasets.
- Arbitrary code execution or notebook hosting.
- Production SLO or capacity guarantees.
- Claims that simplified simulations reproduce a named inference engine.
- Live GPU telemetry without a real integration.
- Accounts, billing or team workspaces.

## Fidelity levels

1. Analytical estimate: deterministic equation from user inputs and documented assumptions.
2. Conceptual visualization: explains a mechanism but does not predict performance.
3. Discrete-event simulation: simplified event and scheduling model, not a hardware benchmark.
4. Measured benchmark: named hardware/software and reproducible methodology.

Only level 4 may be called a benchmark.

## Definition of done

A lab needs a learning objective, prerequisites, inputs, units, formula/model, output interpretation, limitations, tests, responsive UI and accessibility behavior. A static diagram alone is not a completed interactive lab.
