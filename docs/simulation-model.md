# Simulation model

## Current fidelity

The initial GPU memory playground provides deterministic formula-based estimates. It is not a GPU benchmark and does not predict end-to-end inference latency.

## Model weights

`weight_bytes = parameter_count * bits_per_parameter / 8`

This is raw storage. Quantization metadata, alignment, temporary allocations and runtime overhead are not included.

## Dense decoder KV cache

`kv_bytes = 2 * layers * sequences * context_length * kv_heads * head_dimension * bits_per_element / 8`

The factor of two accounts for key and value tensors. This assumes every active sequence has the same cached context length. Paging, block rounding, prefix sharing, sliding-window attention and allocator overhead are not modelled yet.

## Future simulation layers

1. Analytical hardware ceilings (compute and bandwidth).
2. Workload and request arrival generation.
3. Discrete-event scheduling and GPU resource contention.
4. Calibration against documented real hardware measurements.

Every result must expose its fidelity and assumptions.
