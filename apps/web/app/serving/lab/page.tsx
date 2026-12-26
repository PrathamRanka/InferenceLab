"use client";

import {
  simulateServing,
  type BatchingPolicy,
  type ServingResult,
  type ServingTraceEvent,
} from "@inferencelab/simulation-core";
import {
  Activity,
  ArrowLeft,
  CircleDot,
  Clock3,
  Cpu,
  Gauge,
  Layers3,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ServingGraphEditor from "./graph-editor";

const REQUEST_COUNT = 12;
const REQUESTS = Array.from({ length: REQUEST_COUNT }, (_, index) => ({
  id: `req-${String(index + 1).padStart(2, "0")}`,
  arrivalMs: index * 45,
  promptTokens: 256 + (index % 3) * 128,
  outputTokens: 16 + (index % 4) * 8,
}));

type RunState = "idle" | "running" | "paused" | "complete";

function formatMs(value: number | null) {
  return value === null ? "—" : `${value.toFixed(1)} ms`;
}

function stageTone(stage: ServingTraceEvent["stage"]) {
  if (stage === "completed") return "complete";
  if (stage === "rejected" || stage === "preempted") return "danger";
  if (stage === "prefill" || stage === "decode") return "compute";
  if (stage === "admitted") return "active";
  return "muted";
}

export default function ServingLabPage() {
  const [policy, setPolicy] = useState<BatchingPolicy>("continuous");
  const [batch, setBatch] = useState(4);
  const [prefillRate, setPrefillRate] = useState(120);
  const [decodeRate, setDecodeRate] = useState(2);
  const [capacity, setCapacity] = useState(128);
  const [admission, setAdmission] = useState(true);
  const [result, setResult] = useState<ServingResult | null>(null);
  const [cursor, setCursor] = useState(0);
  const [runState, setRunState] = useState<RunState>("idle");
  const [speed, setSpeed] = useState(1);

  const visibleEvents = result?.events.slice(0, cursor + 1) ?? [];
  const currentEvent = visibleEvents.at(-1) ?? null;
  // Completion is a property of the trace position, not a second independent state.
  const traceComplete = Boolean(
    result && result.events.length > 0 && cursor >= result.events.length - 1,
  );

  const live = useMemo(() => {
    const active = new Set<string>();
    const queued = new Set<string>();
    let completed = 0;
    let rejected = 0;
    for (const event of visibleEvents) {
      if (event.stage === "queued") queued.add(event.requestId);
      if (event.stage === "admitted") {
        queued.delete(event.requestId);
        active.add(event.requestId);
      }
      if (event.stage === "completed") {
        active.delete(event.requestId);
        queued.delete(event.requestId);
        completed++;
      }
      if (event.stage === "rejected") {
        active.delete(event.requestId);
        queued.delete(event.requestId);
        rejected++;
      }
      if (event.stage === "preempted") active.delete(event.requestId);
    }
    return { active: active.size, queued: queued.size, completed, rejected };
  }, [visibleEvents]);

  useEffect(() => {
    if (runState !== "running" || !result) return;

    // Complete on the same transition that reveals the final trace event.
    // A separate timer tick left the UI in a completed-but-not-finalized state.
    if (cursor >= result.events.length - 1) {
      setRunState("complete");
      return;
    }

    const timer = window.setTimeout(
      () => {
        const nextCursor = cursor + 1;
        setCursor(nextCursor);
        if (nextCursor >= result.events.length - 1) {
          setRunState("complete");
        }
      },
      Math.max(18, 105 / speed),
    );

    return () => window.clearTimeout(timer);
  }, [runState, result, speed, cursor]);

  function resetRun() {
    setRunState("idle");
    setResult(null);
    setCursor(0);
  }

  function runSimulation() {
    const next = simulateServing(REQUESTS, {
      policy,
      maxBatchSize: batch,
      prefillTokensPerMs: prefillRate,
      decodeTokensPerMs: decodeRate,
      maxActiveSequences: 8,
      kvCapacityBlocks: capacity,
      blockTokens: 64,
      admissionControl: admission,
      preemptOnPressure: false,
    });
    setResult(next);
    setCursor(0);
    setRunState("running");
  }

  function updateConfig(update: () => void) {
    update();
    resetRun();
  }

  const eventProgress = result
    ? Math.min(100, ((cursor + 1) / result.events.length) * 100)
    : 0;
  const latestByRequest = new Map<string, ServingTraceEvent>();
  for (const event of visibleEvents) latestByRequest.set(event.requestId, event);

  return (
    <main className="serving-shell">
      <nav className="serving-topbar page-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">
          <ArrowLeft size={13} /> Overview
        </Link>
        <span aria-hidden="true">/</span>
        <span>Serving Lab</span>
        <span className="serving-topbar-meta">
          <span className="serving-build-dot" />
          EDUCATIONAL SCHEDULER
        </span>
      </nav>

      <div className="serving-workspace">
        <section className="serving-heading">
          <div>
            <div className="serving-kicker">
              PHASE 03 <span>/</span> INFERENCE SERVING SYSTEMS
            </div>
            <h1>
              Watch requests move
              <br />
              through the serving stack.
            </h1>
            <p>
              Configure a workload, start the trace, then watch requests queue, get
              admitted, prefill, decode and complete.
            </p>
          </div>
          <div className={`serving-run-status ${runState}`}>
            <span />
            {runState === "idle" && "NO SIMULATION RUNNING"}
            {runState === "running" && "SIMULATION PLAYING"}
            {runState === "paused" && "SIMULATION PAUSED"}
            {traceComplete && "TRACE COMPLETE"}
          </div>
        </section>

        <section className="serving-layout">
          <aside className="serving-controls">
            <div className="serving-panel-title">
              <div>
                <span className="serving-panel-index">01</span>
                <h2>Workload config</h2>
              </div>
              <button
                type="button"
                className="serving-reset-link"
                onClick={() => {
                  setPolicy("continuous");
                  setBatch(4);
                  setPrefillRate(120);
                  setDecodeRate(2);
                  setCapacity(128);
                  setAdmission(true);
                  resetRun();
                }}
              >
                <RotateCcw size={12} /> Reset
              </button>
            </div>
            <div className="serving-control-group">
              <label htmlFor="batch-policy">Scheduling policy</label>
              <select
                id="batch-policy"
                value={policy}
                onChange={(event) =>
                  updateConfig(() => setPolicy(event.target.value as BatchingPolicy))
                }
              >
                <option value="static">Static batching</option>
                <option value="continuous">Continuous · sequence admission</option>
              </select>
              <p>
                Continuous mode is simplified sequence-level admission, not token-level
                interleaving.
              </p>
            </div>
            <div className="serving-control-group">
              <label htmlFor="batch-size">
                <span>Maximum batch size</span>
                <strong>{batch}</strong>
              </label>
              <input
                id="batch-size"
                type="range"
                min="1"
                max="8"
                value={batch}
                onChange={(event) =>
                  updateConfig(() => setBatch(Number(event.target.value)))
                }
              />
              <div className="serving-range-labels">
                <span>1 request</span>
                <span>8 requests</span>
              </div>
            </div>
            <div className="serving-control-group">
              <label htmlFor="prefill-rate">
                <span>Prefill throughput</span>
                <strong>{prefillRate} tok/ms</strong>
              </label>
              <input
                id="prefill-rate"
                type="range"
                min="20"
                max="500"
                step="10"
                value={prefillRate}
                onChange={(event) =>
                  updateConfig(() => setPrefillRate(Number(event.target.value)))
                }
              />
              <div className="serving-range-labels">
                <span>20 tok/ms</span>
                <span>500 tok/ms</span>
              </div>
            </div>
            <div className="serving-control-group">
              <label htmlFor="decode-rate">
                <span>Decode throughput</span>
                <strong>{decodeRate} tok/ms</strong>
              </label>
              <input
                id="decode-rate"
                type="range"
                min="0.5"
                max="10"
                step="0.5"
                value={decodeRate}
                onChange={(event) =>
                  updateConfig(() => setDecodeRate(Number(event.target.value)))
                }
              />
              <div className="serving-range-labels">
                <span>0.5 tok/ms</span>
                <span>10 tok/ms</span>
              </div>
            </div>
            <div className="serving-control-group">
              <label htmlFor="kv-capacity">
                <span>KV block capacity</span>
                <strong>{capacity} blocks</strong>
              </label>
              <input
                id="kv-capacity"
                type="range"
                min="8"
                max="512"
                step="8"
                value={capacity}
                onChange={(event) =>
                  updateConfig(() => setCapacity(Number(event.target.value)))
                }
              />
              <div className="serving-range-labels">
                <span>8 blocks</span>
                <span>512 blocks</span>
              </div>
            </div>
            <label className="serving-checkbox">
              <input
                type="checkbox"
                checked={admission}
                onChange={(event) =>
                  updateConfig(() => setAdmission(event.target.checked))
                }
              />
              <span>
                <strong>Admission control</strong>
                <small>Reject requests when KV capacity is exhausted.</small>
              </span>
            </label>
            <div className="serving-config-summary">
              <span>WORKLOAD</span>
              <strong>{REQUEST_COUNT} requests</strong>
              <span>MODEL</span>
              <strong>Shared prefill + decode worker</strong>
              <span>KV BLOCK SIZE</span>
              <strong>64 tokens</strong>
            </div>
          </aside>

          <div className="serving-main-column">
            <section className="serving-panel serving-console">
              <div className="serving-console-head">
                <div>
                  <span className="serving-panel-index">02</span>
                  <h2>Live execution</h2>
                </div>
                <span className="serving-console-tag">
                  DETERMINISTIC TRACE PLAYBACK
                </span>
              </div>

              {runState === "idle" ? (
                <div className="serving-empty-state">
                  <div className="serving-empty-icon">
                    <Activity size={23} />
                  </div>
                  <span className="serving-empty-eyebrow">READY WHEN YOU ARE</span>
                  <h3>No simulation running</h3>
                  <p>
                    Set the scheduler parameters on the left, then run the workload to
                    see each request move through the system.
                  </p>
                  <button
                    type="button"
                    className="serving-primary-button"
                    onClick={runSimulation}
                  >
                    <Play size={14} fill="currentColor" /> Run simulation
                  </button>
                  <span className="serving-empty-footnote">
                    12 synthetic requests · no GPU required
                  </span>
                </div>
              ) : (
                <>
                  <div className="serving-playback-bar">
                    <div className="serving-playback-actions">
                      {runState === "running" ? (
                        <button
                          type="button"
                          className="serving-primary-button"
                          onClick={() => setRunState("paused")}
                        >
                          <Pause size={13} /> Pause
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="serving-primary-button"
                          onClick={() => {
                            if (runState === "complete") setCursor(0);
                            setRunState("running");
                          }}
                        >
                          <Play size={13} fill="currentColor" />{" "}
                          {runState === "complete" ? "Replay" : "Resume"}
                        </button>
                      )}
                      <button
                        type="button"
                        className="serving-icon-button"
                        aria-label="Step one event"
                        title="Step one event"
                        onClick={() => {
                          const next = Math.min(
                            cursor + 1,
                            (result?.events.length ?? 1) - 1,
                          );
                          setCursor(next);
                          setRunState(
                            next >= (result?.events.length ?? 1) - 1
                              ? "complete"
                              : "paused",
                          );
                        }}
                      >
                        <SkipForward size={14} />
                      </button>
                      <button
                        type="button"
                        className="serving-icon-button"
                        aria-label="Reset playback"
                        title="Reset playback"
                        onClick={resetRun}
                      >
                        <RotateCcw size={14} />
                      </button>
                    </div>
                    <label className="serving-speed-control">
                      PLAYBACK
                      <select
                        aria-label="Playback speed"
                        value={speed}
                        onChange={(event) => setSpeed(Number(event.target.value))}
                      >
                        <option value="0.5">0.5×</option>
                        <option value="1">1×</option>
                        <option value="2">2×</option>
                        <option value="4">4×</option>
                      </select>
                    </label>
                  </div>
                  <div className="serving-progress-track">
                    <span style={{ width: `${eventProgress}%` }} />
                  </div>
                  <div className="serving-clock-row">
                    <span>
                      EVENT {Math.min(cursor + 1, result?.events.length ?? 0)} /{" "}
                      {result?.events.length ?? 0}
                    </span>
                    <strong>
                      <Clock3 size={12} /> T+ {currentEvent?.atMs.toFixed(1) ?? "0.0"}{" "}
                      ms
                    </strong>
                  </div>
                  <div className="serving-live-stats">
                    <div>
                      <span>IN FLIGHT</span>
                      <strong>{live.active.toString().padStart(2, "0")}</strong>
                    </div>
                    <div>
                      <span>QUEUED</span>
                      <strong>{live.queued.toString().padStart(2, "0")}</strong>
                    </div>
                    <div>
                      <span>COMPLETED</span>
                      <strong>{live.completed.toString().padStart(2, "0")}</strong>
                    </div>
                    <div>
                      <span>REJECTED</span>
                      <strong>{live.rejected.toString().padStart(2, "0")}</strong>
                    </div>
                  </div>
                  <div className="serving-request-grid">
                    {REQUESTS.map((request) => {
                      const event = latestByRequest.get(request.id);
                      const tone = event ? stageTone(event.stage) : "waiting";
                      return (
                        <div
                          className={`serving-request-chip ${tone}`}
                          key={request.id}
                        >
                          <span className="serving-request-led" />
                          <strong>{request.id}</strong>
                          <small>{event?.stage ?? "not arrived"}</small>
                        </div>
                      );
                    })}
                  </div>
                  <div className="serving-current-event" aria-live="polite">
                    <span className="serving-current-event-dot" />
                    <div>
                      <small>NOW HAPPENING</small>
                      <strong>
                        {currentEvent
                          ? `${currentEvent.requestId} · ${currentEvent.stage}`
                          : "Waiting for first event"}
                      </strong>
                      <p>{currentEvent?.detail ?? "The event stream is ready."}</p>
                    </div>
                  </div>
                </>
              )}
            </section>

            <section className="serving-panel serving-event-panel">
              <div className="serving-console-head">
                <div>
                  <span className="serving-panel-index">03</span>
                  <h2>Event stream</h2>
                </div>
                <span className="serving-console-tag">
                  {visibleEvents.length} / {result?.events.length ?? 0} EVENTS
                </span>
              </div>
              {visibleEvents.length === 0 ? (
                <div className="serving-stream-empty">
                  <CircleDot size={15} />
                  <span>Events will appear here when you start a simulation.</span>
                </div>
              ) : (
                <div className="serving-event-stream" aria-live="off">
                  {visibleEvents
                    .slice(-9)
                    .reverse()
                    .map((event, index) => (
                      <div
                        className={`serving-event-row ${index === 0 ? "latest" : ""}`}
                        key={`${event.requestId}-${event.stage}-${cursor - index}`}
                      >
                        <time>
                          {event.atMs.toFixed(1)}
                          <small>ms</small>
                        </time>
                        <span
                          className={`serving-event-mark ${stageTone(event.stage)}`}
                        />
                        <strong>{event.requestId}</strong>
                        <span className="serving-event-stage">{event.stage}</span>
                        <p>{event.detail}</p>
                      </div>
                    ))}
                </div>
              )}
            </section>

            <section className="serving-panel serving-metrics-panel">
              <div className="serving-console-head">
                <div>
                  <span className="serving-panel-index">04</span>
                  <h2>Run metrics</h2>
                </div>
                <span className="serving-console-tag">
                  {traceComplete ? "FINAL RESULT" : "AVAILABLE AFTER RUN"}
                </span>
              </div>
              {!traceComplete || !result ? (
                <div className="serving-metrics-placeholder">
                  <Gauge size={17} />
                  <span>
                    Final latency and throughput metrics appear when the trace
                    completes.
                  </span>
                </div>
              ) : (
                <div className="serving-final-metrics">
                  <div>
                    <span>THROUGHPUT</span>
                    <strong>
                      {result.throughputTokensPerSecond.toFixed(1)}
                      <small>tok/s</small>
                    </strong>
                  </div>
                  <div>
                    <span>P50 E2E</span>
                    <strong>{formatMs(result.p50E2eMs)}</strong>
                  </div>
                  <div>
                    <span>P95 E2E</span>
                    <strong>{formatMs(result.p95E2eMs)}</strong>
                  </div>
                  <div>
                    <span>PEAK ACTIVE</span>
                    <strong>
                      {result.peakActive}
                      <small>seq</small>
                    </strong>
                  </div>
                  <div>
                    <span>PEAK KV BLOCKS</span>
                    <strong>
                      {result.peakKvBlocks}
                      <small>blocks</small>
                    </strong>
                  </div>
                  <div>
                    <span>REJECTED</span>
                    <strong>{result.rejected}</strong>
                  </div>
                </div>
              )}
            </section>
          </div>
        </section>

        <ServingGraphEditor />

        <section className="serving-fidelity-note">
          <div>
            <Cpu size={15} />
            <strong>What is actually running?</strong>
          </div>
          <p>
            This page computes a deterministic educational schedule, then plays its
            event trace in the browser. It is not a real-time GPU simulation, does not
            launch CUDA kernels, and does not reproduce production token-level
            continuous batching or PagedAttention. Prefill/decode rates are
            user-supplied assumptions.
          </p>
        </section>
        <section className="serving-next-milestones">
          <div className="serving-panel-title">
            <div>
              <span className="serving-panel-index">NEXT</span>
              <h2>Simulator roadmap</h2>
            </div>
            <span>GRAPH EDITOR · INTERACTIVE / EXECUTION · PLANNED</span>
          </div>
          <div className="serving-milestone-grid">
            <article>
              <div>
                <Layers3 size={16} />
                <span>AVAILABLE NOW</span>
              </div>
              <h3>Graph editing</h3>
              <p>
                Build and edit a serving topology by connecting queues, schedulers,
                workers, KV pools and network links.
              </p>
              <small>AVAILABLE</small>
            </article>
            <article>
              <div>
                <Zap size={16} />
                <span>MILESTONE 02</span>
              </div>
              <h3>Discrete-event execution</h3>
              <p>
                Replace precomputed trace playback with a virtual-time event queue,
                event scheduling, stepping, pause/resume and cancellation.
              </p>
              <small>PLANNED</small>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
