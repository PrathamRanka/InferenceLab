"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Network } from "lucide-react";
import { simulateServing } from "@inferencelab/simulation-core";
import type { BatchingPolicy } from "@inferencelab/simulation-core";
export default function ServingLabPage() {
  const [policy, setPolicy] = useState<BatchingPolicy>("continuous"),
    [batch, setBatch] = useState(4),
    [rate, setRate] = useState(120),
    [decode, setDecode] = useState(2),
    [capacity, setCapacity] = useState(128),
    [admission, setAdmission] = useState(true);
  const requests = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        id: `req-${String(i + 1).padStart(2, "0")}`,
        arrivalMs: i * 45,
        promptTokens: 256 + (i % 3) * 128,
        outputTokens: 16 + (i % 4) * 8,
      })),
    [],
  );
  const result = useMemo(
    () =>
      simulateServing(requests, {
        policy,
        maxBatchSize: batch,
        prefillTokensPerMs: rate,
        decodeTokensPerMs: decode,
        maxActiveSequences: 8,
        kvCapacityBlocks: capacity,
        blockTokens: 64,
        admissionControl: admission,
        preemptOnPressure: false,
      }),
    [requests, policy, batch, rate, decode, capacity, admission],
  );
  return (
    <main className="module-layout">
      <header className="module-header">
        <Link className="brand" href="/">
          <span className="brand-mark">
            <Network size={16} />
          </span>
          <span>
            inference<span className="brand-light">lab</span>
          </span>
        </Link>
        <Link className="back-link" href="/">
          <ArrowLeft size={14} /> Overview
        </Link>
      </header>
      <section className="module-content memory-page">
        <div className="eyebrow">PHASE 3 / INFERENCE SERVING SYSTEMS</div>
        <div className="module-title-row">
          <span>INF-01 → 12</span>
          <h1>See the serving system under load.</h1>
        </div>
        <p className="module-lead">
          Run a deterministic workload through a simplified request scheduler. Inspect
          queueing, prefill, decode, KV block reservation, rejection and request-level
          latency.
        </p>
        <div className="architecture-panel">
          <div className="architecture-panel-head">
            <span>WORKLOAD AND SCHEDULER</span>
            <span>12 SYNTHETIC REQUESTS</span>
          </div>
          <label className="experiment-control">
            Batch size<strong>{batch}</strong>
            <input
              type="range"
              min="1"
              max="8"
              value={batch}
              onChange={(e) => setBatch(+e.target.value)}
            />
          </label>
          <label className="experiment-control">
            Prefill throughput assumption (tokens/ms)<strong>{rate}</strong>
            <input
              type="range"
              min="20"
              max="500"
              step="10"
              value={rate}
              onChange={(e) => setRate(+e.target.value)}
            />
          </label>
          <label className="experiment-control">
            Decode throughput assumption (tokens/ms)<strong>{decode}</strong>
            <input
              type="range"
              min=".5"
              max="10"
              step=".5"
              value={decode}
              onChange={(e) => setDecode(+e.target.value)}
            />
          </label>
          <label className="experiment-control">
            KV block capacity<strong>{capacity}</strong>
            <input
              type="range"
              min="8"
              max="512"
              step="8"
              value={capacity}
              onChange={(e) => setCapacity(+e.target.value)}
            />
          </label>
          <label className="experiment-control">
            Batching policy
            <select
              value={policy}
              onChange={(e) => setPolicy(e.target.value as BatchingPolicy)}
            >
              <option value="static">Static batching</option>
              <option value="continuous">
                Continuous batching (sequence admission)
              </option>
            </select>
          </label>
          <label className="llm-toggle">
            <input
              type="checkbox"
              checked={admission}
              onChange={(e) => setAdmission(e.target.checked)}
            />{" "}
            Enable admission control
          </label>
        </div>
        <div className="experiment-metrics">
          <div className="experiment-metric">
            <span>COMPLETED / REJECTED</span>
            <strong>
              {result.metrics.filter((m) => m.status === "completed").length} /{" "}
              {result.rejected}
            </strong>
          </div>
          <div className="experiment-metric">
            <span>THROUGHPUT</span>
            <strong>{result.throughputTokensPerSecond.toFixed(1)} tok/s</strong>
          </div>
          <div className="experiment-metric">
            <span>P50 END-TO-END</span>
            <strong>{result.p50E2eMs?.toFixed(1) ?? "—"} ms</strong>
          </div>
          <div className="experiment-metric">
            <span>P95 END-TO-END</span>
            <strong>{result.p95E2eMs?.toFixed(1) ?? "—"} ms</strong>
          </div>
          <div className="experiment-metric">
            <span>PEAK KV BLOCKS</span>
            <strong>{result.peakKvBlocks}</strong>
          </div>
          <div className="experiment-metric">
            <span>PEAK ACTIVE</span>
            <strong>{result.peakActive}</strong>
          </div>
        </div>
        <div className="architecture-panel">
          <div className="architecture-panel-head">
            <span>REQUEST TRACE / EVENT TIMELINE</span>
            <span>{result.events.length} EVENTS</span>
          </div>
          <div
            className="component-list"
            role="list"
            aria-label={`Request event timeline, showing first ${Math.min(result.events.length, 80)} of ${result.events.length} events`}
          >
            {result.events.slice(0, 80).map((e, i) => (
              <div className="component-row" role="listitem" key={i}>
                <span className="component-index">{e.atMs.toFixed(0)}ms</span>
                <div>
                  <h2>
                    {e.requestId} · {e.stage}
                  </h2>
                  <p>{e.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="llm-disclosure">
            Timeline is truncated to the first 80 events for readability. Request metric
            table below includes all 12 requests.
          </p>
        </div>
        <div className="architecture-panel">
          <div className="architecture-panel-head">
            <span>REQUEST-LEVEL METRICS</span>
            <span>SIMULATED</span>
          </div>
          <div className="compare-table">
            <div className="compare-row compare-head">
              <strong>Request</strong>
              <strong>TTFT</strong>
              <strong>TPOT</strong>
              <strong>E2E</strong>
              <strong>Queue</strong>
            </div>
            {result.metrics.map((m) => (
              <div className="compare-row" key={m.id}>
                <span>
                  {m.id} · {m.status}
                </span>
                <span>{m.ttftMs?.toFixed(1) ?? "—"}</span>
                <span>{m.tpotMs?.toFixed(1) ?? "—"}</span>
                <span>{m.e2eMs?.toFixed(1) ?? "—"}</span>
                <span>{m.queueMs.toFixed(1)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="architecture-panel">
          <div className="architecture-panel-head">
            <span>WHAT THIS MODEL DOES NOT CLAIM</span>
            <span>FIDELITY</span>
          </div>
          {result.notes.map((n) => (
            <p className="llm-disclosure" key={n}>
              {n}
            </p>
          ))}
          <p className="llm-disclosure">
            Paged KV is represented as fixed-size block accounting, not a real
            PagedAttention implementation. Preemption is an API-level model only and is
            not enabled in this UI. Tensor parallelism and multi-GPU communication are
            covered conceptually in the guide below, not simulated here.
          </p>
          <div className="component-list">
            <div className="component-row">
              <div>
                <h2>Tensor parallelism</h2>
                <p>
                  Splits matrix operations across devices. Layers exchange partial
                  results, so communication and synchronization can limit scaling.
                </p>
              </div>
            </div>
            <div className="component-row">
              <div>
                <h2>Multi-GPU serving</h2>
                <p>
                  Model placement, interconnect bandwidth, topology and per-GPU KV
                  capacity all affect throughput and latency. This page does not emulate
                  a network topology.
                </p>
              </div>
            </div>
            <div className="component-row">
              <div>
                <h2>TTFT, TPOT, ITL</h2>
                <p>
                  TTFT measures arrival to first token. TPOT is average time per
                  subsequent output token. ITL is the per-token interval distribution.
                  The current table reports average TPOT/ITL proxy, not the full
                  distribution.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
