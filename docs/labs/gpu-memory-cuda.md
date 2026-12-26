# GPU, memory and CUDA labs

## Scope and fidelity

The GPU explorer is a browser-side educational model. It does not query a local GPU, run CUDA kernels, or claim measured throughput. All hardware resource values are illustrative or user supplied.

## Weight memory and precision

Raw storage is parameters × bits per parameter ÷ 8. FP32 uses 4 bytes/parameter, FP16 and BF16 use 2, INT8 uses 1 and packed INT4 uses 0.5. FP16 and BF16 have the same nominal storage but different exponent/mantissa distributions. Integer formats need scale/zero-point metadata and may include padding, so the displayed raw storage is a lower-bound estimate.

## KV cache

Dense decoder KV storage is:
2 × layers × active sequences × context tokens × KV heads × head dimension × bytes per element.
The existing calculator supports configurable KV precision and grouped-query attention through the KV-head count. It excludes page tables, allocator fragmentation, alignment, temporary buffers and runtime reservations.

## Memory hierarchy

Registers are thread-local. Shared memory is explicitly managed within a thread block. L1 is local to an SM, L2 is shared across the device, and HBM is the large device-memory tier. The hierarchy explorer is conceptual and intentionally avoids fabricated latency/capacity values.

## Roofline

The explorer computes the ridge point as peak FLOP/s divided by memory bandwidth in bytes/s. The bandwidth ceiling is arithmetic intensity × bandwidth. The attainable upper bound is the minimum of the compute and bandwidth ceilings. Utilization, contention, launch overhead and instruction mix are not modeled.

## Occupancy

The illustrative occupancy calculator limits active warps by registers, shared memory, block count and warp count. Its default resource budget is a teaching example, not a named GPU architecture. Actual occupancy depends on architecture, compiler allocation and kernel launch configuration. Higher occupancy is not automatically faster.

## Matrix multiplication, tiling and coalescing

The tiled GEMM model estimates tile count and potential operand reuse for C = A × B. The coalescing model estimates transactions for a 32-lane warp with a configurable stride and transaction size. Both are analytical simplifications.

## FlashAttention and fusion

FlashAttention uses IO-aware tiling to avoid materializing the full attention score matrix in HBM. Kernel fusion can reduce launch overhead and intermediate tensor traffic, but can increase register pressure and reduce occupancy. These are conceptual explanations, not kernel implementations or performance measurements.

## Verification

Core math is unit tested in `packages/simulation-core/tests/gpu.test.ts`. The web explorer is at `/gpu/architecture`; the detailed weight/KV calculator remains at `/gpu/memory`.
