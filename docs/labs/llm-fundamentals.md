# LLM fundamentals labs

This document records the implemented Phase 1 browser learning lessons and their fidelity boundaries.

## Implemented lessons

| ID     | Route                      | Experiment                                                 | Fidelity   | Important boundary                                                             |
| ------ | -------------------------- | ---------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------ |
| LLM-01 | /learn/tokenization        | Character offsets, illustrative token pieces and local IDs | Conceptual | Not BPE, SentencePiece or a model vocabulary                                   |
| LLM-02 | /learn/embeddings          | Deterministic toy vector lookup and dimension control      | Conceptual | Not trained embeddings or semantic similarity                                  |
| LLM-03 | /learn/transformer         | Decoder block data-flow walkthrough                        | Conceptual | Common pre-norm pattern; not an exact model architecture                       |
| LLM-04 | /learn/self-attention      | Scaled dot-product attention probability matrix            | Analytical | Deterministic toy Q/K/V; not trained projections                               |
| LLM-05 | /learn/causal-masking      | Toggle future-position mask                                | Analytical | Small single-head attention example                                            |
| LLM-06 | /learn/positional-encoding | Rotary pair transform by position                          | Analytical | Core RoPE rotation; no model-specific scaling variant                          |
| LLM-07 | /learn/logits              | Softmax over fixed illustrative logits                     | Analytical | Tiny fixed vocabulary, no model inference                                      |
| LLM-08 | /learn/sampling            | Greedy, temperature, top-k and top-p filtering             | Analytical | Deterministic probability view; no random token draw                           |
| LLM-09 | /learn/prefill-decode      | Separate prompt and output latency estimate                | Analytical | Hypothetical rates; excludes queueing, network and hardware effects            |
| LLM-10 | /learn/kv-cache            | Dense key/value memory estimate                            | Analytical | Assumes all sequences use full context; excludes paging and allocator overhead |

## Learning journey

- **LLM first principles:** tokenization → embeddings → transformer → self-attention → causal masking → position/RoPE.
- **How text gets generated:** logits → sampling → prefill/decode → KV cache.

Each lesson includes prerequisites, an objective, a working experiment, a short explanation, key concepts, a challenge and a next-lesson link. The /learn catalogue supports text search and learning-path filtering.

## Domain contracts

Reusable calculations live in packages/simulation-core/src/llm-fundamentals.ts and are exported from the package entry point.

- tokenizeIllustratively preserves source offsets and assigns IDs local to the current input.
- createToyEmbedding is deterministic and validates dimensions.
- calculateToyAttention computes scaled dot-product scores and softmax, with optional causal masking.
- applyRope rotates adjacent vector pairs and preserves each pair's Euclidean norm.
- calculateSampling applies greedy selection or temperature, top-k and top-p filtering. The implemented order is top-k then top-p.
- estimatePrefillDecode computes separate stage estimates from positive hypothetical rates.

The numerical functions have deterministic unit tests for expected outputs, normalization, masking, vector norm preservation and invalid inputs.

## Deliberate exclusions

The browser lessons do not load a real tokenizer vocabulary, trained model weights or model runtime. They do not claim to reproduce any vendor model's exact architecture or decoding implementation. No GPU benchmark or real model inference is performed. These are teaching experiments that expose the underlying operation with toy inputs and transparent formulas.

## Follow-up work

- Dynamic generation of controls from lab-specific parameter schemas.
- Move the lessons into the shared open playground registry.
- Add guided checkpoints and progress persistence (local-only if approved).
- Expand KV cache from a dense size estimate into an allocation and release lifecycle model alongside the Phase 3 serving labs.
