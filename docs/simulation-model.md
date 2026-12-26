# Serving simulation model

## Fidelity

The initial serving engine is a deterministic discrete-event teaching model. It is not a GPU benchmark and does not predict a production server's exact latency.

## Workload

- Requests arrive using an exponential inter-arrival distribution (Poisson process).
- A fixed prompt length and output length are used for each request.
- A seeded PRNG makes runs reproducible.

## Service model

- FIFO request admission.
- A configurable maximum batch size and concurrency limit.
- A simplified shared prefill lane.
- Token-by-token decode at a configurable assumed token rate.

The configured prefill and decode rates are modelling assumptions, not measured hardware rates. The current version does not model continuous token-level batch rescheduling, KV cache capacity, preemption, network overhead, kernel launch overhead, multiple GPUs or hardware contention.

## Metrics

TTFT is measured from request arrival to first output token. TPOT is measured from first to final output token divided by the number of inter-token intervals. End-to-end latency is measured from arrival to completion. Aggregate throughput counts completed output tokens per simulated second.

A result should always be described as a simulation result with these assumptions visible.
