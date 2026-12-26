"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Cpu, Info, MemoryStick } from "lucide-react";
import {
  estimateModelMemory,
  estimateKvCacheMemory,
  formatBytes,
} from "@inferencelab/simulation-core";

const precisionOptions = [
  { label: "FP32", bits: 32 },
  { label: "FP16", bits: 16 },
  { label: "BF16", bits: 16 },
  { label: "INT8", bits: 8 },
  { label: "INT4", bits: 4 },
];

export default function MemoryPage() {
  const [parametersB, setParametersB] = useState(8);
  const [weightBits, setWeightBits] = useState(16);
  const [layers, setLayers] = useState(32);
  const [kvHeads, setKvHeads] = useState(8);
  const [headDimension, setHeadDimension] = useState(128);
  const [sequences, setSequences] = useState(8);
  const [context, setContext] = useState(2048);
  const [kvBits, setKvBits] = useState(16);
  const modelBytes = useMemo(
    () => estimateModelMemory(parametersB * 1e9, weightBits),
    [parametersB, weightBits],
  );
  const kvBytes = useMemo(
    () =>
      estimateKvCacheMemory({
        layers,
        sequences,
        contextLength: context,
        kvHeads,
        headDimension,
        bitsPerElement: kvBits,
      }),
    [layers, sequences, context, kvHeads, headDimension, kvBits],
  );
  const totalBytes = modelBytes + kvBytes;
  return (
    <main className="module-layout">
      <header className="module-header">
        <Link className="brand" href="/">
          <span className="brand-mark">
            <Cpu size={16} />
          </span>
          <span>
            inference<span className="brand-light">lab</span>
          </span>
        </Link>
        <Link className="back-link" href="/gpu">
          <ArrowLeft size={14} /> GPU lab
        </Link>
      </header>
      <section className="module-content memory-page">
        <div className="eyebrow">GPU FUNDAMENTALS / MEMORY LAB</div>
        <div className="module-title-row">
          <span>01.01</span>
          <h1>Where does the memory go?</h1>
        </div>
        <p className="module-lead">
          Estimate raw memory used by model weights and the KV cache. Change the model
          and workload to see how each allocation scales.
        </p>
        <div className="memory-layout">
          <div className="memory-controls">
            <div className="control-section">
              <div className="control-heading">
                <span>MODEL WEIGHTS</span>
                <span>01</span>
              </div>
              <label className="field-label" htmlFor="params">
                Parameters <strong>{parametersB}B</strong>
              </label>
              <input
                id="params"
                type="range"
                min="1"
                max="70"
                value={parametersB}
                onChange={(event) => setParametersB(Number(event.target.value))}
              />
              <div className="range-labels">
                <span>1B</span>
                <span>70B</span>
              </div>
              <label className="field-label" htmlFor="weight-precision">
                Weight precision
              </label>
              <select
                id="weight-precision"
                value={weightBits}
                onChange={(event) => setWeightBits(Number(event.target.value))}
              >
                {precisionOptions.map((option) => (
                  <option key={option.label} value={option.bits}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="control-section">
              <div className="control-heading">
                <span>KV CACHE</span>
                <span>02</span>
              </div>
              <label className="field-label" htmlFor="layers">
                Transformer layers <strong>{layers}</strong>
              </label>
              <input
                id="layers"
                type="range"
                min="8"
                max="96"
                step="4"
                value={layers}
                onChange={(event) => setLayers(Number(event.target.value))}
              />
              <label className="field-label" htmlFor="kv-heads">
                KV heads <strong>{kvHeads}</strong>
              </label>
              <input
                id="kv-heads"
                type="range"
                min="1"
                max="32"
                value={kvHeads}
                onChange={(event) => setKvHeads(Number(event.target.value))}
              />
              <label className="field-label" htmlFor="head-dim">
                Head dimension <strong>{headDimension}</strong>
              </label>
              <select
                id="head-dim"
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
              <label className="field-label" htmlFor="sequences">
                Active sequences <strong>{sequences}</strong>
              </label>
              <input
                id="sequences"
                type="range"
                min="1"
                max="128"
                value={sequences}
                onChange={(event) => setSequences(Number(event.target.value))}
              />
              <label className="field-label" htmlFor="context">
                Context length <strong>{context.toLocaleString("en-US")}</strong>
              </label>
              <input
                id="context"
                type="range"
                min="256"
                max="32768"
                step="256"
                value={context}
                onChange={(event) => setContext(Number(event.target.value))}
              />
              <label className="field-label" htmlFor="kv-precision">
                KV cache precision
              </label>
              <select
                id="kv-precision"
                value={kvBits}
                onChange={(event) => setKvBits(Number(event.target.value))}
              >
                {precisionOptions.map((option) => (
                  <option key={option.label} value={option.bits}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="memory-results">
            <div className="result-total">
              <span>ESTIMATED RAW ALLOCATION</span>
              <strong>{formatBytes(totalBytes)}</strong>
              <small>Weights + KV cache. Runtime overhead is excluded.</small>
            </div>
            <div className="memory-breakdown">
              <div className="breakdown-row">
                <div>
                  <span className="legend-dot weights" />
                  <span>Model weights</span>
                </div>
                <strong>{formatBytes(modelBytes)}</strong>
              </div>
              <div className="breakdown-track">
                <span
                  className="weights-bar"
                  style={{ width: `${(modelBytes / Math.max(totalBytes, 1)) * 100}%` }}
                />
              </div>
              <div className="breakdown-row">
                <div>
                  <span className="legend-dot cache" />
                  <span>KV cache</span>
                </div>
                <strong>{formatBytes(kvBytes)}</strong>
              </div>
              <div className="breakdown-track">
                <span
                  className="cache-bar"
                  style={{ width: `${(kvBytes / Math.max(totalBytes, 1)) * 100}%` }}
                />
              </div>
            </div>
            <div className="result-insight">
              <Info size={16} />
              <p>
                KV cache grows with the number of active sequences and their context
                length. Long-running, high-concurrency workloads can use more memory for
                cache than expected.
              </p>
            </div>
            <div className="result-formula">
              <span>KV CACHE MODEL</span>
              <code>
                2 × layers × sequences × context × KV heads × head dim × bytes
              </code>
            </div>
          </div>
        </div>
        <div className="memory-disclaimer">
          <MemoryStick size={15} />
          <span>
            This is a raw storage estimate for a dense decoder model. It excludes
            allocator overhead, padding, quantization scales, temporary activations and
            framework allocations.
          </span>
        </div>
      </section>
    </main>
  );
}
