"use client";

import {
  applyRope,
  calculateSampling,
  calculateToyAttention,
  createToyEmbedding,
  estimatePrefillDecode,
  tokenizeIllustratively,
} from "@inferencelab/simulation-core";
import { Fragment, useMemo, useState } from "react";

const sampleLogits = [2.4, 1.7, 0.9, 0.2, -0.4];
const sampleTokens = ["the", "a", "model", "inference", "GPU"];

function NumberControl({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="llm-control">
      <span>
        {label}
        <strong>{value.toLocaleString("en-US")}</strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function LlmLabClient({ slug }: { slug: string }) {
  const [text, setText] = useState("Inference makes language models useful.");
  const [token, setToken] = useState("inference");
  const [dimensions, setDimensions] = useState(8);
  const [sequenceLength, setSequenceLength] = useState(5);
  const [causal, setCausal] = useState(true);
  const [position, setPosition] = useState(3);
  const [temperature, setTemperature] = useState(0.8);
  const [topK, setTopK] = useState(5);
  const [topP, setTopP] = useState(1);
  const [strategy, setStrategy] = useState<"greedy" | "sample">("sample");
  const [promptTokens, setPromptTokens] = useState(2048);
  const [outputTokens, setOutputTokens] = useState(128);
  const [prefillRate, setPrefillRate] = useState(32);
  const [decodeRate, setDecodeRate] = useState(2);
  const [layers, setLayers] = useState(32);
  const [sequences, setSequences] = useState(8);
  const [context, setContext] = useState(4096);
  const [kvHeads, setKvHeads] = useState(8);
  const [headDimension, setHeadDimension] = useState(128);
  const [kvBits, setKvBits] = useState(16);

  const tokens = useMemo(() => tokenizeIllustratively(text), [text]);
  const embedding = useMemo(
    () => createToyEmbedding(token || "token", dimensions),
    [token, dimensions],
  );
  const attention = useMemo(
    () =>
      calculateToyAttention(sequenceLength, slug === "causal-masking" ? causal : true),
    [sequenceLength, causal, slug],
  );
  const ropeVector = useMemo(
    () => applyRope([0.8, -0.2, 0.4, 0.9, -0.6, 0.3, 0.1, -0.7], position),
    [position],
  );
  const sampling = useMemo(
    () =>
      calculateSampling({ logits: sampleLogits, temperature, topK, topP, strategy }),
    [temperature, topK, topP, strategy],
  );
  const timing = useMemo(
    () =>
      estimatePrefillDecode({
        promptTokens,
        outputTokens,
        prefillTokensPerMs: prefillRate,
        decodeTokensPerMs: decodeRate,
      }),
    [promptTokens, outputTokens, prefillRate, decodeRate],
  );
  const kvBytes =
    2 * layers * sequences * context * kvHeads * headDimension * (kvBits / 8);

  if (slug === "tokenization")
    return (
      <div className="llm-lab-interactive">
        <div className="control-heading">
          <span>INPUT TEXT</span>
          <span>ILLUSTRATIVE SPLITTER</span>
        </div>
        <label className="llm-control llm-text-control">
          Prompt
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={3}
            maxLength={240}
          />
        </label>
        <div className="llm-stat-row">
          <strong>{tokens.length}</strong>
          <span>pieces · {text.length} characters</span>
        </div>
        <div className="token-strip" aria-label="Token pieces">
          {tokens.length ? (
            tokens.map((piece) => (
              <span key={piece.id}>
                <strong>{piece.text === " " ? "space" : piece.text}</strong>
                <small>ID {piece.id}</small>
              </span>
            ))
          ) : (
            <p>Enter some text to see token pieces.</p>
          )}
        </div>
        <div className="llm-data-table">
          <div className="llm-data-row llm-data-head">
            <span>PIECE</span>
            <span>LOCAL ID</span>
            <span>CHAR RANGE</span>
          </div>
          {tokens.map((piece) => (
            <div className="llm-data-row" key={piece.id}>
              <code>{piece.text}</code>
              <span>{piece.id}</span>
              <span>
                {piece.start}–{piece.end}
              </span>
            </div>
          ))}
        </div>
        <p className="llm-disclosure">
          These are local display IDs, not IDs from a real model vocabulary. The
          splitter is not BPE or SentencePiece.
        </p>
      </div>
    );

  if (slug === "embeddings")
    return (
      <div className="llm-lab-interactive">
        <div className="control-heading">
          <span>EMBEDDING LOOKUP</span>
          <span>TOY VECTOR</span>
        </div>
        <label className="llm-control llm-text-control">
          Token text
          <input
            value={token}
            maxLength={24}
            onChange={(event) => setToken(event.target.value)}
          />
        </label>
        <NumberControl
          label="Vector dimensions"
          value={dimensions}
          min={2}
          max={16}
          step={2}
          onChange={setDimensions}
        />
        <div className="vector-grid" aria-label="Toy embedding vector">
          {embedding.map((value, index) => (
            <div className="vector-cell" key={index}>
              <span>d{index}</span>
              <strong>{value.toFixed(3)}</strong>
              <i style={{ height: `${Math.max(5, Math.abs(value) * 100)}%` }} />
            </div>
          ))}
        </div>
        <p className="llm-disclosure">
          Illustrative deterministic values only. Real embeddings are learned
          parameters; these toy values are generated from characters only to make vector
          shape visible.
        </p>
      </div>
    );

  if (slug === "transformer")
    return (
      <div className="llm-lab-interactive">
        <div className="control-heading">
          <span>DECODER BLOCK DATA FLOW</span>
          <span>CONCEPTUAL</span>
        </div>
        <div className="transformer-flow">
          {[
            "Input hidden states",
            "RMSNorm / LayerNorm",
            "Masked self-attention",
            "Residual addition",
            "RMSNorm / LayerNorm",
            "Feed-forward network (MLP)",
            "Residual addition",
            "Output hidden states",
          ].map((step, index) => (
            <div className="transformer-step" key={step}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{step}</strong>
              {index < 7 && <i aria-hidden="true">↓</i>}
            </div>
          ))}
        </div>
        <div className="transformer-branches">
          <div>
            <strong>Attention sub-layer</strong>
            <p>Mixes information across visible token positions.</p>
          </div>
          <div>
            <strong>MLP sub-layer</strong>
            <p>Transforms features independently at each position.</p>
          </div>
        </div>
        <p className="llm-disclosure">
          A common pre-norm decoder block is shown. Specific models may use different
          normalization, activation, bias and residual layouts.
        </p>
      </div>
    );

  if (slug === "self-attention" || slug === "causal-masking")
    return (
      <div className="llm-lab-interactive">
        <div className="control-heading">
          <span>ATTENTION WEIGHTS</span>
          <span>TOY SINGLE HEAD</span>
        </div>
        <NumberControl
          label="Token positions"
          value={sequenceLength}
          min={2}
          max={8}
          onChange={setSequenceLength}
        />
        {slug === "causal-masking" && (
          <label className="llm-toggle">
            <input
              type="checkbox"
              checked={causal}
              onChange={(event) => setCausal(event.target.checked)}
            />{" "}
            Apply causal mask{" "}
            <span>{causal ? "Future positions blocked" : "All positions visible"}</span>
          </label>
        )}
        <div
          className="attention-matrix"
          style={{
            gridTemplateColumns: `58px repeat(${sequenceLength}, minmax(0, 1fr))`,
          }}
          role="img"
          aria-label={`Attention probability matrix with ${sequenceLength} token positions. Dark cells are masked.`}
        >
          <div className="attention-corner">Q ↓ / K →</div>
          {Array.from({ length: sequenceLength }, (_, index) => (
            <div className="attention-axis" key={index}>
              K{index}
            </div>
          ))}
          {attention.probabilities.map((row, rowIndex) => (
            <Fragment key={rowIndex}>
              <div className="attention-axis">Q{rowIndex}</div>
              {row.map((value, columnIndex) => (
                <div
                  className={`attention-cell ${attention.mask[rowIndex][columnIndex] ? "is-masked" : ""}`}
                  key={columnIndex}
                  title={
                    attention.mask[rowIndex][columnIndex]
                      ? "Masked future position"
                      : `Probability ${value.toFixed(3)}`
                  }
                >
                  <strong>
                    {attention.mask[rowIndex][columnIndex] ? "×" : value.toFixed(2)}
                  </strong>
                </div>
              ))}
            </Fragment>
          ))}
        </div>
        <div className="llm-legend">
          <span>
            <i className="legend-visible" /> Visible probability
          </span>
          <span>
            <i className="legend-masked" /> Masked position
          </span>
        </div>
        <div className="qkv-explainer">
          <div>
            <strong>Q · Query</strong>
            <p>What this position is looking for.</p>
          </div>
          <div>
            <strong>K · Key</strong>
            <p>What each position offers for matching.</p>
          </div>
          <div>
            <strong>V · Value</strong>
            <p>Information mixed using attention weights.</p>
          </div>
        </div>
        <p className="llm-disclosure">
          Scores come from deterministic toy Q/K vectors. Values are not learned model
          parameters.
        </p>
      </div>
    );

  if (slug === "positional-encoding")
    return (
      <div className="llm-lab-interactive">
        <div className="control-heading">
          <span>ROTARY POSITION EMBEDDING</span>
          <span>8-DIM TOY VECTOR</span>
        </div>
        <NumberControl
          label="Token position"
          value={position}
          min={0}
          max={64}
          onChange={setPosition}
        />
        <div className="rope-pairs">
          {Array.from({ length: 4 }, (_, pair) => (
            <div className="rope-pair" key={pair}>
              <span>PAIR {pair + 1}</span>
              <div>
                <strong>{ropeVector[pair * 2].toFixed(3)}</strong>
                <strong>{ropeVector[pair * 2 + 1].toFixed(3)}</strong>
              </div>
              <small>frequency {(1 / 10_000 ** ((2 * pair) / 8)).toFixed(4)}</small>
            </div>
          ))}
        </div>
        <p className="llm-disclosure">
          Each adjacent pair is rotated by position × its frequency. This illustrates
          the core RoPE rotation, not model-specific scaling variants.
        </p>
      </div>
    );

  if (slug === "logits" || slug === "sampling")
    return (
      <div className="llm-lab-interactive">
        <div className="control-heading">
          <span>NEXT TOKEN DISTRIBUTION</span>
          <span>5- TOKEN TOY VOCABULARY</span>
        </div>
        {slug === "sampling" && (
          <>
            <label className="llm-control">
              Decoding strategy
              <select
                value={strategy}
                onChange={(event) =>
                  setStrategy(event.target.value as "greedy" | "sample")
                }
              >
                <option value="sample">Sampling</option>
                <option value="greedy">Greedy</option>
              </select>
            </label>
            <NumberControl
              label="Temperature"
              value={temperature}
              min={0.2}
              max={2}
              step={0.1}
              onChange={setTemperature}
            />
            <NumberControl
              label="Top-k"
              value={topK}
              min={1}
              max={5}
              onChange={setTopK}
            />
            <NumberControl
              label="Top-p"
              value={topP}
              min={0.1}
              max={1}
              step={0.05}
              onChange={setTopP}
            />
          </>
        )}
        <div className="probability-list">
          {sampling.map((item) => (
            <div
              className={`probability-row ${item.kept ? "" : "probability-filtered"}`}
              key={item.index}
            >
              <span className="probability-token">{sampleTokens[item.index]}</span>
              <small className="probability-logit">logit {item.logit.toFixed(1)}</small>
              <div className="probability-track">
                <i style={{ width: `${item.probability * 100}%` }} />
              </div>
              <strong>{(item.probability * 100).toFixed(1)}%</strong>
              <small>{item.kept ? "kept" : "filtered"}</small>
            </div>
          ))}
        </div>
        <div className="llm-stat-row">
          <strong>{sampling.filter((item) => item.kept).length}</strong>
          <span>eligible candidates after filtering</span>
        </div>
        <p className="llm-disclosure">
          Fixed illustrative logits are used here. The browser is not running a language
          model, and sampling does not randomly choose a token in this visualizer.
        </p>
      </div>
    );

  if (slug === "prefill-decode")
    return (
      <div className="llm-lab-interactive">
        <div className="control-heading">
          <span>STAGE LATENCY ESTIMATE</span>
          <span>HYPOTHETICAL RATES</span>
        </div>
        <NumberControl
          label="Prompt tokens"
          value={promptTokens}
          min={128}
          max={8192}
          step={128}
          onChange={setPromptTokens}
        />
        <NumberControl
          label="Output tokens"
          value={outputTokens}
          min={16}
          max={1024}
          step={16}
          onChange={setOutputTokens}
        />
        <NumberControl
          label="Prefill rate (tokens/ms)"
          value={prefillRate}
          min={1}
          max={128}
          onChange={setPrefillRate}
        />
        <NumberControl
          label="Decode rate (tokens/ms)"
          value={decodeRate}
          min={0.2}
          max={20}
          step={0.2}
          onChange={setDecodeRate}
        />
        <div className="stage-estimates">
          <div>
            <span>PREFILL</span>
            <strong>{timing.prefillMs.toFixed(1)} ms</strong>
            <small>Process prompt in parallel</small>
          </div>
          <div>
            <span>DECODE</span>
            <strong>{timing.decodeMs.toFixed(1)} ms</strong>
            <small>Generate output tokens</small>
          </div>
          <div>
            <span>TOTAL (MODEL)</span>
            <strong>{timing.totalMs.toFixed(1)} ms</strong>
            <small>Excludes queue/network overhead</small>
          </div>
        </div>
        <div className="stage-bar">
          <span style={{ width: `${(timing.prefillMs / timing.totalMs) * 100}%` }} />
          <span style={{ width: `${(timing.decodeMs / timing.totalMs) * 100}%` }} />
        </div>
        <p className="llm-disclosure">
          Simple arithmetic model only. The rates are hypothetical inputs, not GPU
          measurements. Decode TPOT estimate: {timing.timePerOutputTokenMs.toFixed(1)}{" "}
          ms/token.
        </p>
      </div>
    );

  return (
    <div className="llm-lab-interactive">
      <div className="control-heading">
        <span>DENSE KV CACHE ESTIMATE</span>
        <span>ANALYTICAL</span>
      </div>
      <NumberControl
        label="Transformer layers"
        value={layers}
        min={8}
        max={96}
        step={4}
        onChange={setLayers}
      />
      <NumberControl
        label="Active sequences"
        value={sequences}
        min={1}
        max={64}
        onChange={setSequences}
      />
      <NumberControl
        label="Context length"
        value={context}
        min={256}
        max={32768}
        step={256}
        onChange={setContext}
      />
      <NumberControl
        label="KV heads"
        value={kvHeads}
        min={1}
        max={32}
        onChange={setKvHeads}
      />
      <label className="llm-control">
        Head dimension
        <select
          value={headDimension}
          onChange={(event) => setHeadDimension(Number(event.target.value))}
        >
          <option value="64">64</option>
          <option value="80">80</option>
          <option value="96">96</option>
          <option value="128">128</option>
          <option value="192">192</option>
          <option value="256">256</option>
        </select>
      </label>
      <label className="llm-control">
        KV precision
        <select
          value={kvBits}
          onChange={(event) => setKvBits(Number(event.target.value))}
        >
          <option value="16">FP16 / BF16</option>
          <option value="8">8-bit</option>
          <option value="32">FP32</option>
        </select>
      </label>
      <div className="kv-result">
        <span>ESTIMATED KEY + VALUE STORAGE</span>
        <strong>{(kvBytes / 1024 ** 3).toFixed(3)} GiB</strong>
        <small>
          {(kvBytes / 1024 ** 2).toFixed(1)} MiB ·{" "}
          {kvBytes.toLocaleString("en-US", { maximumFractionDigits: 0 })} bytes
        </small>
      </div>
      <code className="llm-formula">
        2 × layers × sequences × context × KV heads × head dimension × bytes
      </code>
      <p className="llm-disclosure">
        Dense allocation assumes every sequence occupies the full context length.
        Paging, padding, allocator overhead and runtime-specific layouts are excluded.
      </p>
    </div>
  );
}
