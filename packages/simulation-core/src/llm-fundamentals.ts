export interface TokenPiece {
  text: string;
  id: number;
  start: number;
  end: number;
}

/**
 * A deliberately simple illustrative tokenizer. It splits words, numbers and
 * punctuation; it is not a BPE tokenizer and does not reproduce any model vocab.
 */
export function tokenizeIllustratively(text: string): TokenPiece[] {
  const pieces: TokenPiece[] = [];
  const pattern = /[A-Za-z]+|\d+|[^\sA-Za-z\d]/g;
  for (const match of text.matchAll(pattern)) {
    const value = match[0];
    const start = match.index ?? 0;
    pieces.push({ text: value, id: pieces.length, start, end: start + value.length });
  }
  return pieces;
}

/** A small deterministic toy embedding, useful for explaining vector dimensions only. */
export function createToyEmbedding(token: string, dimensions = 8): number[] {
  if (!Number.isSafeInteger(dimensions) || dimensions < 2 || dimensions > 64) {
    throw new RangeError("dimensions must be an integer between 2 and 64.");
  }
  if (token.length === 0) throw new RangeError("token must not be empty.");
  return Array.from({ length: dimensions }, (_, index) => {
    let hash = 0;
    for (let position = 0; position < token.length; position += 1) {
      hash = (hash * 31 + token.charCodeAt(position) * (index + 1)) % 997;
    }
    return Number((Math.sin(hash + index * 0.73) * 0.5).toFixed(4));
  });
}

function softmax(values: number[]): number[] {
  const max = Math.max(...values);
  const exps = values.map((value) =>
    Number.isFinite(value) ? Math.exp(value - max) : 0,
  );
  const sum = exps.reduce((total, value) => total + value, 0);
  if (sum === 0) return values.map(() => 0);
  return exps.map((value) => value / sum);
}

export interface AttentionResult {
  scores: number[][];
  probabilities: number[][];
  mask: boolean[][];
}

/** Deterministic toy single-head scaled dot-product attention. */
export function calculateToyAttention(
  sequenceLength: number,
  causal: boolean,
): AttentionResult {
  if (
    !Number.isSafeInteger(sequenceLength) ||
    sequenceLength < 1 ||
    sequenceLength > 12
  ) {
    throw new RangeError("sequenceLength must be an integer between 1 and 12.");
  }
  const dimension = 4;
  const queries = Array.from({ length: sequenceLength }, (_, position) =>
    Array.from({ length: dimension }, (_, axis) =>
      Math.sin((position + 1) * (axis + 1) * 0.61),
    ),
  );
  const keys = Array.from({ length: sequenceLength }, (_, position) =>
    Array.from({ length: dimension }, (_, axis) =>
      Math.cos((position + 1) * (axis + 1) * 0.47),
    ),
  );
  const scores = queries.map((query, queryPosition) =>
    keys.map((key, keyPosition) => {
      if (causal && keyPosition > queryPosition) return Number.NEGATIVE_INFINITY;
      const dot = query.reduce((sum, value, axis) => sum + value * key[axis], 0);
      return dot / Math.sqrt(dimension);
    }),
  );
  const probabilities = scores.map((row) => softmax(row));
  const mask = scores.map((row) => row.map((score) => !Number.isFinite(score)));
  return { scores, probabilities, mask };
}

/** Apply the rotary position embedding rotation to adjacent vector pairs. */
export function applyRope(vector: number[], position: number, base = 10_000): number[] {
  if (vector.length < 2 || vector.length % 2 !== 0)
    throw new RangeError("vector length must be positive and even.");
  if (!Number.isSafeInteger(position) || position < 0)
    throw new RangeError("position must be a non-negative integer.");
  if (!Number.isFinite(base) || base <= 1)
    throw new RangeError("base must be greater than 1.");
  const result = [...vector];
  for (let pair = 0; pair < vector.length / 2; pair += 1) {
    const frequency = 1 / base ** ((2 * pair) / vector.length);
    const angle = position * frequency;
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    const x = vector[pair * 2];
    const y = vector[pair * 2 + 1];
    result[pair * 2] = x * cosine - y * sine;
    result[pair * 2 + 1] = x * sine + y * cosine;
  }
  return result;
}

export interface SamplingInput {
  logits: number[];
  temperature: number;
  topK: number;
  topP: number;
  strategy: "greedy" | "sample";
}

export interface TokenProbability {
  index: number;
  logit: number;
  probability: number;
  kept: boolean;
}

/** Apply temperature, top-k and nucleus filtering to a supplied logit vector. */
export function calculateSampling(input: SamplingInput): TokenProbability[] {
  const { logits, temperature, topK, topP, strategy } = input;
  if (logits.length < 2 || logits.some((value) => !Number.isFinite(value)))
    throw new RangeError("logits must contain at least two finite values.");
  if (!Number.isFinite(temperature) || temperature <= 0)
    throw new RangeError("temperature must be greater than zero.");
  if (!Number.isSafeInteger(topK) || topK < 1 || topK > logits.length)
    throw new RangeError("topK must be within the vocabulary size.");
  if (!Number.isFinite(topP) || topP <= 0 || topP > 1)
    throw new RangeError("topP must be in (0, 1].");

  if (strategy === "greedy") {
    const best = logits.reduce(
      (bestIndex, value, index) => (value > logits[bestIndex] ? index : bestIndex),
      0,
    );
    return logits.map((logit, index) => ({
      index,
      logit,
      probability: index === best ? 1 : 0,
      kept: index === best,
    }));
  }

  const ranked = logits
    .map((logit, index) => ({ index, logit, scaled: logit / temperature }))
    .sort((a, b) => b.scaled - a.scaled);
  const topKSet = new Set(ranked.slice(0, topK).map((item) => item.index));
  const topKValues = ranked.map((item) =>
    topKSet.has(item.index) ? item.scaled : Number.NEGATIVE_INFINITY,
  );
  const topKProbabilities = softmax(topKValues);
  let cumulative = 0;
  const nucleus = new Set<number>();
  for (const item of ranked) {
    if (!topKSet.has(item.index)) continue;
    nucleus.add(item.index);
    cumulative += topKProbabilities[item.index];
    if (cumulative >= topP) break;
  }
  const finalValues = logits.map((logit, index) =>
    nucleus.has(index) ? logit / temperature : Number.NEGATIVE_INFINITY,
  );
  const probabilities = softmax(finalValues);
  return logits.map((logit, index) => ({
    index,
    logit,
    probability: probabilities[index],
    kept: nucleus.has(index),
  }));
}

export interface PrefillDecodeEstimate {
  prefillMs: number;
  decodeMs: number;
  totalMs: number;
  timePerOutputTokenMs: number;
}

/** Simple teaching estimate; rates are hypothetical user inputs, not device measurements. */
export function estimatePrefillDecode(input: {
  promptTokens: number;
  outputTokens: number;
  prefillTokensPerMs: number;
  decodeTokensPerMs: number;
}): PrefillDecodeEstimate {
  for (const [name, value] of Object.entries(input)) {
    if (!Number.isFinite(value) || value <= 0)
      throw new RangeError(`${name} must be greater than zero.`);
  }
  const prefillMs = input.promptTokens / input.prefillTokensPerMs;
  const decodeMs = input.outputTokens / input.decodeTokensPerMs;
  return {
    prefillMs,
    decodeMs,
    totalMs: prefillMs + decodeMs,
    timePerOutputTokenMs: 1000 / input.decodeTokensPerMs,
  };
}
