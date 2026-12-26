"use client";

import { useMemo, useState } from "react";
import { Activity, Info, Layers3, MemoryStick, Zap } from "lucide-react";

const bits = [
  { label: "FP32", bits: 32 },
  { label: "FP16", bits: 16 },
  { label: "BF16", bits: 16 },
  { label: "INT8", bits: 8 },
  { label: "INT4", bits: 4 },
];

export function OptimizationLab() {
  const [parameters, setParameters] = useState(8);
  const [precision, setPrecision] = useState(16);
  const [batch, setBatch] = useState(8);
  const [arrival, setArrival] = useState(30);
  const [policy, setPolicy] = useState<"static" | "continuous">("continuous");
  const weightGb = useMemo(
    () => (parameters * 1e9 * precision) / 8 / 1e9,
    [parameters, precision],
  );
  const baselineGb = parameters * 4;
  const saving = Math.max(0, Math.round((1 - weightGb / baselineGb) * 100));
  const fillWait = policy === "static" ? (batch - 1) * arrival : 0;
  return (
    <section className="optimization-lab">
      <div className="optimization-lab-heading">
        <div>
          <span className="section-kicker">INTERACTIVE LAB / 02</span>
          <h2>Explore the trade-offs</h2>
          <p>
            Adjust precision and request batching to understand the direction of change.
            These are analytical estimates, not measured throughput.
          </p>
        </div>
        <span className="optimization-model-tag">
          <Activity size={14} /> ANALYTICAL MODEL
        </span>
      </div>
      <div className="optimization-grid">
        <article className="optimization-card">
          <div className="optimization-card-title">
            <MemoryStick size={17} />
            <div>
              <strong>Weight quantization</strong>
              <span>Raw model storage estimate</span>
            </div>
          </div>
          <label className="optimization-field">
            <span>
              Model size <strong>{parameters}B parameters</strong>
            </span>
            <input
              type="range"
              min="1"
              max="70"
              value={parameters}
              onChange={(e) => setParameters(Number(e.target.value))}
            />
          </label>
          <label className="optimization-field">
            <span>Weight precision</span>
            <select
              value={precision}
              onChange={(e) => setPrecision(Number(e.target.value))}
            >
              {bits.map((x) => (
                <option key={x.label} value={x.bits}>
                  {x.label}
                </option>
              ))}
            </select>
          </label>
          <div className="optimization-metrics">
            <div>
              <span>ESTIMATED WEIGHTS</span>
              <strong>{weightGb.toFixed(1)} GB</strong>
            </div>
            <div>
              <span>VS FP32 STORAGE</span>
              <strong>{saving}% less</strong>
            </div>
          </div>
          <div className="optimization-bar">
            <i style={{ width: `${Math.max(2, (weightGb / baselineGb) * 100)}%` }} />
          </div>
          <small className="optimization-caption">
            Excludes scales, zero-points, padding, metadata and runtime allocations.
          </small>
        </article>
        <article className="optimization-card">
          <div className="optimization-card-title">
            <Layers3 size={17} />
            <div>
              <strong>Batching policy</strong>
              <span>Conceptual scheduling comparison</span>
            </div>
          </div>
          <div
            className="optimization-toggle"
            role="group"
            aria-label="Batching policy"
          >
            <button
              type="button"
              aria-pressed={policy === "static"}
              onClick={() => setPolicy("static")}
            >
              Static
            </button>
            <button
              type="button"
              aria-pressed={policy === "continuous"}
              onClick={() => setPolicy("continuous")}
            >
              Continuous
            </button>
          </div>
          <label className="optimization-field">
            <span>
              Maximum batch size <strong>{batch}</strong>
            </span>
            <input
              type="range"
              min="1"
              max="32"
              value={batch}
              onChange={(e) => setBatch(Number(e.target.value))}
            />
          </label>
          <label className="optimization-field">
            <span>
              Mean request arrival gap <strong>{arrival} ms</strong>
            </span>
            <input
              type="range"
              min="5"
              max="200"
              step="5"
              value={arrival}
              onChange={(e) => setArrival(Number(e.target.value))}
            />
          </label>
          <div className="optimization-metrics">
            <div>
              <span>CONFIGURED BATCH SIZE</span>
              <strong>{batch} req</strong>
            </div>
            <div>
              <span>ILLUSTRATIVE FILL WAIT</span>
              <strong>{fillWait} ms</strong>
            </div>
          </div>
          <div className="optimization-bar">
            <i
              style={{
                width: `${policy === "static" ? Math.min(100, ((batch - 1) * 100) / 31) : 100}%`,
              }}
            />
          </div>
          <small className="optimization-caption">
            {policy === "static"
              ? "Static batching may wait for requests to fill a batch. This simple estimate assumes evenly spaced arrivals and no timeout."
              : "Continuous batching can admit new requests as slots free up instead of waiting for a full batch. This illustration does not predict throughput."}
          </small>
        </article>
      </div>
      <p className="optimization-disclaimer">
        <Info size={14} /> Quantization changes storage and may affect quality and
        compute. Batching changes scheduling and utilization, but can also affect
        latency. The results here are directional teaching aids.
      </p>
    </section>
  );
}
