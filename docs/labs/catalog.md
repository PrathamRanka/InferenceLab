# Lab catalogue

This is the canonical learning inventory. Status reflects the default branch, not roadmap ambition.

Status: Implemented / Partial / Planned / Research. Fidelity: Formula / Conceptual / Discrete-event / Measured.

## A. LLM foundations
| ID | Lab | Core question | Fidelity | Status |
|---|---|---|---|---|
| LLM-01 | Tokens and tokenization | How does text become token IDs? | Conceptual | Implemented |
| LLM-02 | Embeddings | How do token IDs map to vectors? | Conceptual | Implemented |
| LLM-03 | Transformer block | What happens inside a layer? | Conceptual | Implemented |
| LLM-04 | Self-attention | How are Q, K and V combined? | Analytical / conceptual | Implemented |
| LLM-05 | Causal masking | Why are future positions masked? | Analytical / conceptual | Implemented |
| LLM-06 | Positional information / RoPE | How is token order represented? | Analytical / conceptual | Implemented |
| LLM-07 | Logits and probabilities | How do raw scores become a probability distribution? | Analytical | Implemented |
| LLM-08 | Sampling | How do greedy, temperature, top-k and top-p change selection? | Analytical | Implemented |
| LLM-09 | Prefill vs decode | Why do prompt processing and token generation differ? | Analytical / conceptual | Implemented |
| LLM-10 | Context and KV cache | How do context length and concurrency change KV memory? | Analytical | Implemented |

## B. GPU and memory
| ID | Lab | Core question | Fidelity | Status |
|---|---|---|---|---|
| GPU-01 | Weight memory | How many bytes do weights occupy at a precision? | Formula | Implemented |
| GPU-02 | KV cache memory | How do length and concurrency change KV memory? | Formula | Implemented |
| GPU-03 | Precision formats | What changes across FP32, FP16, BF16, INT8 and INT4? | Formula | Planned |
| GPU-04 | Memory bandwidth | Why can decode be bandwidth-bound? | Formula / conceptual | Planned |
| GPU-05 | Compute throughput | What do FLOPs and utilization mean? | Formula | Planned |
| GPU-06 | Roofline explorer | Is an operation compute or bandwidth bound? | Analytical | Planned |
| GPU-07 | Memory hierarchy | How do registers, shared memory and HBM differ? | Conceptual | Planned |
| GPU-08 | Occupancy | How do resource limits affect active warps? | Analytical / conceptual | Planned |

## C. Inference execution
| ID | Lab | Core question | Fidelity | Status |
|---|---|---|---|---|
| INF-01 | Request lifecycle | What happens from prompt to output? | Conceptual | Partial |
| INF-02 | Prefill vs decode | Why do phases have different bottlenecks? | Analytical / conceptual | Planned |
| INF-03 | KV cache lifecycle | When is cache allocated, read and released? | Conceptual | Planned |
| INF-04 | Batch formation | How does batching affect utilization and waiting? | Discrete-event | Planned |
| INF-05 | Continuous batching | How do requests join and leave batches? | Discrete-event | Planned |
| INF-06 | Queueing and latency | How do arrival and service rates affect waiting? | Discrete-event | Planned |
| INF-07 | TTFT / TPOT / ITL | What do latency metrics measure? | Formula / simulation | Planned |
| INF-08 | Paged KV cache | How do blocks reduce allocation waste? | Conceptual / simulation | Planned |
| INF-09 | Admission and preemption | How does a server react to memory pressure? | Discrete-event | Planned |

## D. Kernels and optimization
| ID | Lab | Core question | Fidelity | Status |
|---|---|---|---|---|
| KRN-01 | Matrix multiplication | How do tiles reuse data? | Conceptual | Planned |
| KRN-02 | Attention kernels | What work does attention perform? | Conceptual | Planned |
| KRN-03 | FlashAttention | Why does IO-aware tiling reduce HBM traffic? | Conceptual | Planned |
| KRN-04 | Kernel fusion | When does fusion reduce overhead? | Analytical / conceptual | Planned |
| KRN-05 | Memory coalescing | How do access patterns affect transactions? | Conceptual | Planned |
| KRN-06 | Weight quantization | How do bit width and scales affect storage? | Formula / analytical | Implemented |
| KRN-07 | Speculative decoding | When can draft-and-verify improve speed? | Analytical | Implemented |
| KRN-08 | Prefix caching | When can repeated prefixes reuse work? | Analytical | Implemented |

## E. Production inference
| ID | Lab | Core question | Fidelity | Status |
|---|---|---|---|---|
| OPS-01 | Throughput vs latency | What trade-offs appear under load? | Discrete-event | Planned |
| OPS-02 | Load balancing | How do routing policies affect tail latency? | Discrete-event | Planned |
| OPS-03 | LoRA-aware routing | What changes when adapters are loaded on workers? | Analytical | Implemented |
| OPS-04 | Tensor parallelism | Why communicate between GPUs? | Conceptual | Planned |
| OPS-05 | Prefill/decode disaggregation | Why split prompt processing from generation? | Analytical | Implemented |
| OPS-06 | Benchmark design | How do warmup, concurrency and workload affect results? | Methodology | Planned |
| OPS-07 | Mixture-of-Experts routing | How does expert load skew affect capacity? | Analytical | Implemented |

## Truth about current implementation
The repository contains a weight/KV memory estimator, LLM fundamentals lessons, analytical optimization experiments and an initial simplified serving simulation core. The request lifecycle page is a guided architecture preview, not an editable graph simulator. Most GPU architecture and serving catalogue entries remain planned. Keep them labelled planned until acceptance criteria pass.

## Adding a lab
Use lab-spec.md. Assign a permanent ID. Document prerequisites, fidelity, inputs, units, formulas, assumptions, limitations, tests and references.
