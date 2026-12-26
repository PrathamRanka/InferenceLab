# Lab catalogue

This is the canonical learning inventory. Status reflects the implementation on this branch, not roadmap ambition.

Status: Implemented / Partial / Planned / Research. Fidelity: Formula / Conceptual / Analytical / Simulated / Measured.

## A. LLM foundations

| ID     | Lab                           | Core question                                                 | Fidelity                | Status      |
| ------ | ----------------------------- | ------------------------------------------------------------- | ----------------------- | ----------- |
| LLM-01 | Tokens and tokenization       | How does text become token IDs?                               | Conceptual              | Implemented |
| LLM-02 | Embeddings                    | How do token IDs map to vectors?                              | Conceptual              | Implemented |
| LLM-03 | Transformer block             | What happens inside a layer?                                  | Conceptual              | Implemented |
| LLM-04 | Self-attention                | How are Q, K and V combined?                                  | Analytical / conceptual | Implemented |
| LLM-05 | Causal masking                | Why are future positions masked?                              | Analytical / conceptual | Implemented |
| LLM-06 | Positional information / RoPE | How is token order represented?                               | Analytical / conceptual | Implemented |
| LLM-07 | Logits and probabilities      | How do raw scores become a probability distribution?          | Analytical              | Implemented |
| LLM-08 | Sampling                      | How do greedy, temperature, top-k and top-p change selection? | Analytical              | Implemented |
| LLM-09 | Prefill vs decode             | Why do prompt processing and token generation differ?         | Analytical / conceptual | Implemented |
| LLM-10 | Context and KV cache          | How do context length and concurrency change KV memory?       | Analytical              | Implemented |

## B. GPU and memory

| ID     | Lab                              | Core question                                           | Fidelity                | Status      |
| ------ | -------------------------------- | ------------------------------------------------------- | ----------------------- | ----------- |
| GPU-01 | Weight memory                    | How many bytes do weights occupy at a precision?        | Formula                 | Implemented |
| GPU-02 | KV cache memory                  | How do length and concurrency change KV memory?         | Formula                 | Implemented |
| GPU-03 | Precision formats                | What changes across FP32, FP16, BF16, INT8 and INT4?    | Formula                 | Implemented |
| GPU-04 | Memory bandwidth                 | Why can decode be bandwidth-bound?                      | Formula / conceptual    | Partial     |
| GPU-05 | Compute throughput               | What do FLOPs and utilization mean?                     | Formula                 | Partial     |
| GPU-06 | Roofline explorer                | Is an operation compute or bandwidth bound?             | Analytical              | Implemented |
| GPU-07 | Memory hierarchy                 | How do registers, shared memory and HBM differ?         | Conceptual              | Implemented |
| GPU-08 | Occupancy                        | How do resource limits affect active warps?             | Analytical / conceptual | Implemented |
| GPU-09 | Tiled matrix multiplication      | How do tiles reuse operands?                            | Analytical / conceptual | Implemented |
| GPU-10 | Memory coalescing                | How do lane strides affect memory transactions?         | Analytical              | Implemented |
| GPU-11 | FlashAttention and kernel fusion | How do IO-aware tiling and fusion reduce data movement? | Conceptual              | Partial     |

## C. Inference execution and serving

| ID     | Lab                              | Core question                                           | Fidelity                | Status      |
| ------ | -------------------------------- | ------------------------------------------------------- | ----------------------- | ----------- |
| INF-01 | Request lifecycle                | What happens from prompt to output?                     | Simulated               | Implemented |
| INF-02 | Prefill vs decode                | Why do phases have different bottlenecks?               | Analytical / conceptual | Implemented |
| INF-03 | KV cache lifecycle               | When is cache allocated, read and released?             | Conceptual / simulated  | Partial     |
| INF-04 | Batch formation                  | How does batching affect utilization and waiting?       | Analytical / simulated  | Partial     |
| INF-05 | Continuous batching              | How do requests join and leave batches?                 | Analytical / simulated  | Partial     |
| INF-06 | Queueing and latency             | How do arrival and service rates affect waiting?        | Simulated               | Implemented |
| INF-07 | TTFT / TPOT / ITL                | What do latency metrics measure?                        | Formula / simulation    | Partial     |
| INF-08 | Paged KV cache                   | How do blocks reduce allocation waste?                  | Conceptual / simulated  | Partial     |
| INF-09 | Admission and preemption         | How does a server react to memory pressure?             | Simulated               | Partial     |
| INF-10 | Request traces and timeline      | What happened to each request and when?                 | Simulated               | Implemented |
| INF-11 | Tensor parallelism and multi-GPU | How do sharding and communication affect serving?       | Analytical              | Implemented |
| INF-12 | Interactive trace playback       | How do request states change as scheduler events occur? | Simulated               | Implemented |

## D. Kernels and optimization

| ID     | Lab                     | Core question                                                         | Fidelity                | Status      |
| ------ | ----------------------- | --------------------------------------------------------------------- | ----------------------- | ----------- |
| KRN-01 | Matrix multiplication   | How do tiles reuse data?                                              | Analytical / conceptual | Implemented |
| KRN-02 | Attention kernels       | What work does attention perform?                                     | Conceptual              | Planned     |
| KRN-03 | FlashAttention          | Why does IO-aware tiling reduce HBM traffic?                          | Conceptual              | Partial     |
| KRN-04 | Kernel fusion           | When does fusion reduce overhead?                                     | Analytical / conceptual | Partial     |
| KRN-05 | Memory coalescing       | How do access patterns affect transactions?                           | Analytical              | Implemented |
| KRN-06 | Weight quantization     | How do bit width and scales affect storage?                           | Analytical              | Implemented |
| KRN-07 | Speculative decoding    | When can draft-and-verify improve speed?                              | Analytical              | Implemented |
| KRN-08 | Prefix caching          | When can repeated prefixes reuse work?                                | Analytical              | Implemented |
| KRN-09 | Activation quantization | How do activation precision and scale metadata affect memory traffic? | Analytical              | Implemented |

## E. Production inference optimization

| ID     | Lab                           | Core question                                                                         | Fidelity    | Status      |
| ------ | ----------------------------- | ------------------------------------------------------------------------------------- | ----------- | ----------- |
| OPS-01 | Throughput vs latency         | What trade-offs appear under load?                                                    | Simulated   | Partial     |
| OPS-02 | Load balancing                | How do routing policies affect tail latency?                                          | Simulated   | Planned     |
| OPS-03 | LoRA-aware routing            | What changes when adapters are loaded on workers?                                     | Analytical  | Implemented |
| OPS-04 | Tensor parallelism            | When does sharding help or lose to communication?                                     | Analytical  | Implemented |
| OPS-05 | Prefill/decode disaggregation | Why split prompt processing from generation?                                          | Analytical  | Implemented |
| OPS-06 | Benchmark design              | How do warmup, concurrency and workload affect results?                               | Methodology | Planned     |
| OPS-07 | Mixture-of-Experts routing    | How does expert load skew affect capacity?                                            | Analytical  | Implemented |
| OPS-08 | Batching policy comparison    | How do simplified static and continuous assumptions compare?                          | Analytical  | Implemented |
| OPS-09 | Inference cost and throughput | How do GPU price and sustained throughput affect unit cost?                           | Analytical  | Implemented |
| OPS-10 | Pipeline parallelism          | How do microbatches, fill/drain bubbles and inter-stage communication affect scaling? | Analytical  | Implemented |

## F. Shared playground learning tools

| Capability                                   | Status      | Fidelity / persistence | Notes                                                                                                            |
| -------------------------------------------- | ----------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Searchable experiment registry               | Implemented | Browser-local          | Typed registry with categories and tags                                                                          |
| Schema-driven controls, presets and reset    | Implemented | Validated inputs       | Each experiment has explicit control bounds and defaults                                                         |
| Run history and scenario comparison          | Implemented | Browser-local          | Compares recorded metrics; metric labels and units remain visible                                                |
| Versioned JSON import/export and share links | Implemented | Schema v1              | Versionless legacy configs migrate; unknown future versions and unknown keys are rejected                        |
| JSON and CSV result export                   | Implemented | Local download         | Exports the recorded result metrics                                                                              |
| Accessible relative metric chart             | Implemented | Text alternative       | Chart exposes an accessible summary and a separate textual metric list; unlike units are not directly comparable |
| Challenge hints and expected observations    | Implemented | Per experiment         | Hints are learner-revealed; completion is self-reported                                                          |
| Challenge completion progress                | Implemented | Browser-local          | Completion state remains on the current device and is not an assessment                                          |
| Saved experiment configurations              | Implemented | Browser-local          | No account or cross-device synchronization                                                                       |

## Next simulator milestones

| Milestone                | Status  | Scope                                                                                                                  |
| ------------------------ | ------- | ---------------------------------------------------------------------------------------------------------------------- |
| Graph editing            | Partial | Drag/drop node palette, repositioning, click-to-connect and remove; validation and saved configurations remain planned |
| Discrete-event execution | Planned | Virtual-time event queue, deterministic event scheduling, stepping, pause/resume and cancellation                      |

The serving UI now includes a local interactive graph editor for adding, moving, connecting and removing topology nodes. The graph is not yet validated, persisted or connected to the serving trace runner. Trace playback still uses a precomputed deterministic trace, not a discrete-event engine.

## Truth about current implementation

The repository contains ten LLM fundamentals lessons, a GPU architecture explorer, analytical memory and optimization experiments, a shared experiment workbench, and a deterministic educational serving workload lab. The activation quantization, tensor-parallel, batching and cost experiments are analytical models with user-supplied assumptions. They are not real GPU kernel executions or production serving-engine benchmarks.

FlashAttention and kernel fusion remain explanatory models. The serving scheduler is simplified: it does not reproduce production token-level continuous batching, true PagedAttention allocation, network topology or preemption/resumption. The new batching experiment compares explicit assumptions and does not change that limitation.

## Adding a lab

Use [lab-spec.md](lab-spec.md). Assign a permanent ID. Document prerequisites, fidelity, inputs, units, formulas, assumptions, limitations, tests and references.
