export interface LlmLab {
  slug: string;
  id: string;
  title: string;
  question: string;
  summary: string;
  objective: string;
  prerequisites: string[];
  duration: string;
  fidelity: "Conceptual" | "Analytical";
  concepts: string[];
  explanation: string[];
  challenge: string;
  challengeHint: string;
  expectedObservation: string;
  next: string;
}

export const llmLabs: LlmLab[] = [
  {
    slug: "tokenization",
    id: "LLM-01",
    title: "Tokens and tokenization",
    question: "How does text become token IDs?",
    summary:
      "Split text into token pieces, inspect IDs and understand why token counts differ from word counts.",
    objective: "Trace a short prompt from characters to token pieces and integer IDs.",
    prerequisites: [],
    duration: "8 min",
    fidelity: "Conceptual",
    concepts: ["Vocabulary", "Token ID", "Subword", "Token boundary"],
    explanation: [
      "A tokenizer maps text to integer IDs from a vocabulary. The model consumes IDs, not raw strings.",
      "Modern language models commonly use subword tokenization. A word can become one token or several, and punctuation or whitespace can affect boundaries.",
      "This lab uses a transparent word-and-punctuation splitter so you can inspect offsets. It is not a production BPE tokenizer and its IDs are local to the current input.",
    ],
    challenge:
      "Try a compound word, punctuation and a number. Compare the token count with the number of words.",
    challengeHint: "Try the same word with and without punctuation or a leading space.",
    expectedObservation: "The illustrative splitter can create extra pieces for punctuation and whitespace, so piece count does not equal word count.",
    next: "embeddings",
  },
  {
    slug: "embeddings",
    id: "LLM-02",
    title: "Token embeddings",
    question: "How do token IDs become vectors?",
    summary:
      "Explore a token embedding as a vector and see how vector dimension changes the representation size.",
    objective:
      "Inspect a token's vector representation and connect dimensions to model width.",
    prerequisites: ["tokenization"],
    duration: "7 min",
    fidelity: "Conceptual",
    concepts: ["Embedding table", "Vector", "Hidden dimension", "Lookup"],
    explanation: [
      "An embedding table stores one learned vector per vocabulary entry. A token ID selects one row from that table.",
      "The vector has a fixed hidden dimension. It is not a human-readable definition of the token. Its values are learned during training.",
      "The values shown here are deterministic toy numbers, not trained model weights. They exist to make the shape and lookup operation visible.",
    ],
    challenge:
      "Change the token and vector dimension. Notice that the representation length changes, not the token's text.",
    challengeHint: "Keep the token fixed and change the vector dimension first.",
    expectedObservation: "Changing dimension changes vector length; changing token changes the generated toy values.",
    next: "transformer",
  },
  {
    slug: "transformer",
    id: "LLM-03",
    title: "Inside a transformer block",
    question: "What happens inside one transformer layer?",
    summary:
      "Walk through normalization, attention, residual paths and the feed-forward network.",
    objective: "Understand the data flow through a decoder-style transformer block.",
    prerequisites: ["embeddings"],
    duration: "10 min",
    fidelity: "Conceptual",
    concepts: ["Residual connection", "Layer normalization", "Attention", "MLP"],
    explanation: [
      "A decoder transformer block receives one hidden vector per token position. The hidden states carry contextual information through the network.",
      "A common pre-norm block applies normalization, self-attention and a residual addition, then normalization, an MLP and another residual addition.",
      "Implementations differ in normalization, bias, activation, attention layout and parallel residual details. This walkthrough shows a common conceptual pattern, not a specific model implementation.",
    ],
    challenge:
      "Follow the residual paths. Ask what information can flow around each sub-layer.",
    challengeHint: "Trace the skip path around attention and then around the MLP.",
    expectedObservation: "Each residual addition gives information a path around its sub-layer instead of forcing all information through it.",
    next: "self-attention",
  },
  {
    slug: "self-attention",
    id: "LLM-04",
    title: "Self-attention: Q, K and V",
    question: "How does each token gather context?",
    summary:
      "Inspect scaled dot-product attention scores and the normalized weights used to combine values.",
    objective: "Connect query-key similarity to attention weights and value mixing.",
    prerequisites: ["transformer"],
    duration: "12 min",
    fidelity: "Analytical",
    concepts: ["Query", "Key", "Value", "Dot product", "Softmax"],
    explanation: [
      "The hidden states are projected into queries (Q), keys (K) and values (V). A query is compared with keys to produce attention scores.",
      "Scaled dot-product attention computes softmax(QKᵀ / √dₖ) V. Scaling helps control score magnitude as key dimension grows.",
      "The lab computes a small deterministic single-head example. Real models use learned projection matrices and often multiple heads.",
    ],
    challenge:
      "Change the number of token positions and compare how each query distributes its attention across keys.",
    challengeHint: "Select one query row and compare its weights before and after increasing sequence length.",
    expectedObservation: "Each query distributes its probability across the visible keys, and the row sums to one.",
    next: "causal-masking",
  },
  {
    slug: "causal-masking",
    id: "LLM-05",
    title: "Causal masking",
    question: "Why can't a token look at the future?",
    summary: "Toggle causal masking and inspect which attention positions are blocked.",
    objective:
      "Understand the lower-triangular attention pattern used for autoregressive generation.",
    prerequisites: ["self-attention"],
    duration: "6 min",
    fidelity: "Analytical",
    concepts: ["Autoregressive", "Future token", "Mask", "Triangular matrix"],
    explanation: [
      "During next-token training, a position must not use information from later positions. Otherwise it could see the answer it is meant to predict.",
      "A causal mask removes attention to future positions before softmax. Those positions receive zero probability.",
      "The mask is a visibility rule, not a statement that future tokens do not exist in the training sequence.",
    ],
    challenge:
      "Turn the mask off and inspect the first query row. It can now attend to every position in this toy example.",
    challengeHint: "Compare the first query row with causal masking enabled and disabled.",
    expectedObservation: "With the causal mask enabled, future positions receive zero probability; disabling it makes those positions visible.",
    next: "positional-encoding",
  },
  {
    slug: "positional-encoding",
    id: "LLM-06",
    title: "Position and RoPE",
    question: "How does attention know token order?",
    summary:
      "Rotate vector pairs by position and inspect how relative offsets affect the representation.",
    objective:
      "See how rotary position embedding applies position-dependent rotations to query and key dimensions.",
    prerequisites: ["self-attention"],
    duration: "9 min",
    fidelity: "Analytical",
    concepts: ["Position", "Frequency", "Rotation", "Relative position"],
    explanation: [
      "Self-attention alone does not encode sequence order. Positional information gives the model a way to distinguish positions.",
      "RoPE rotates pairs of query/key dimensions by angles that depend on token position and dimension-specific frequencies.",
      "This lab applies the rotation to a toy vector. It demonstrates the operation, not the exact scaling or configuration used by a particular model.",
    ],
    challenge:
      "Keep the vector fixed and change the position. Each pair rotates by a frequency determined by its pair index.",
    challengeHint: "Move the token position while leaving the vector values unchanged.",
    expectedObservation: "The vector pair values rotate with position, and different pairs use different frequencies.",
    next: "logits",
  },
  {
    slug: "logits",
    id: "LLM-07",
    title: "Logits and probabilities",
    question: "How does a model score the next token?",
    summary: "Turn raw vocabulary scores into a probability distribution with softmax.",
    objective:
      "Understand why logits are unnormalized scores and probabilities sum to one.",
    prerequisites: ["transformer"],
    duration: "7 min",
    fidelity: "Analytical",
    concepts: ["Logit", "Softmax", "Vocabulary", "Probability"],
    explanation: [
      "The final hidden state is projected into one logit per vocabulary token. A logit is a raw score, not a probability.",
      "Softmax exponentiates shifted scores and normalizes them so probabilities sum to one.",
      "The chart uses a tiny illustrative vocabulary and fixed logits. It does not represent a trained model's next-token output.",
    ],
    challenge:
      "Compare the largest logit with its probability. Then continue to sampling to see how decoding changes the candidate set.",
    challengeHint: "Compare the raw logit with the normalized probability for the same candidate.",
    expectedObservation: "The highest logit has the highest probability, but probability is normalized across all vocabulary candidates.",
    next: "sampling",
  },
  {
    slug: "sampling",
    id: "LLM-08",
    title: "Temperature, top-k and top-p",
    question: "How is the next token selected?",
    summary:
      "Change decoding settings and inspect which candidates remain eligible and their probabilities.",
    objective:
      "Compare greedy selection with temperature scaling, top-k and nucleus filtering.",
    prerequisites: ["logits"],
    duration: "12 min",
    fidelity: "Analytical",
    concepts: ["Greedy", "Temperature", "Top-k", "Top-p", "Nucleus sampling"],
    explanation: [
      "Greedy decoding selects the highest-logit token. Sampling draws from a probability distribution instead.",
      "Temperature divides logits before softmax. Lower values sharpen the distribution; higher values flatten it.",
      "Top-k keeps the k highest-scoring candidates. Top-p keeps the smallest highest-probability set whose cumulative probability reaches p. This lab applies top-k first, then top-p.",
    ],
    challenge:
      "Compare a low and high temperature, then reduce top-k and top-p. Observe how many candidates remain.",
    challengeHint: "Change one decoding setting at a time so you can attribute the candidate changes.",
    expectedObservation: "Temperature changes distribution sharpness; top-k and top-p filter which candidates remain eligible.",
    next: "prefill-decode",
  },
  {
    slug: "prefill-decode",
    id: "LLM-09",
    title: "Prefill versus decode",
    question: "Why are prompt processing and generation different?",
    summary:
      "Estimate the two stages separately and compare their contribution to request latency.",
    objective: "Distinguish prompt prefill from autoregressive token-by-token decode.",
    prerequisites: ["self-attention", "kv-cache"],
    duration: "10 min",
    fidelity: "Analytical",
    concepts: ["Prefill", "Decode", "TTFT", "TPOT"],
    explanation: [
      "Prefill processes the prompt and creates the initial key/value states. It is commonly parallelized across prompt positions.",
      "Decode generates new tokens autoregressively. Each step depends on the previous token and reads the accumulated KV cache.",
      "The rates in this lab are hypothetical inputs for arithmetic exploration, not measured throughput from a GPU or serving engine.",
    ],
    challenge:
      "Increase prompt length while keeping output length fixed, then reverse the experiment. Compare which stage dominates.",
    challengeHint: "Double prompt tokens, then restore them and double output tokens.",
    expectedObservation: "Prefill latency follows prompt length and prefill rate; decode latency follows output length and decode rate.",
    next: "kv-cache",
  },
  {
    slug: "kv-cache",
    id: "LLM-10",
    title: "Context length and KV cache",
    question: "Why does longer context need more memory?",
    summary:
      "Change context and concurrency to estimate dense key/value storage for active sequences.",
    objective: "Connect context length and active sequences to KV cache capacity.",
    prerequisites: ["self-attention"],
    duration: "9 min",
    fidelity: "Analytical",
    concepts: ["Key cache", "Value cache", "Context length", "Concurrency", "GQA"],
    explanation: [
      "For each layer, the runtime stores keys and values for tokens that may be needed by future decode steps.",
      "A dense decoder estimate is 2 × layers × sequences × context × KV heads × head dimension × bytes per element.",
      "This model assumes all sequences use the full context allocation. It excludes paging, allocator overhead, padding and runtime-specific layouts.",
    ],
    challenge:
      "Double active sequences, then double context length. Each change doubles the dense cache estimate.",
    challengeHint: "Change only active sequences first, then reset and change only context length.",
    expectedObservation: "Dense KV memory scales linearly with both active sequence count and context length.",
    next: "",
  },
];

export const learningPaths = [
  {
    id: "first-principles",
    title: "LLM first principles",
    description: "Start with text, vectors and the transformer computation.",
    labs: [
      "tokenization",
      "embeddings",
      "transformer",
      "self-attention",
      "causal-masking",
      "positional-encoding",
    ],
  },
  {
    id: "generation",
    title: "How text gets generated",
    description: "Follow scores through sampling, prefill and decode.",
    labs: ["logits", "sampling", "prefill-decode", "kv-cache"],
  },
];
