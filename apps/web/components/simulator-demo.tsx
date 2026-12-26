"use client";
import {
  ArrowDown,
  Check,
  Circle,
  Cpu,
  Database,
  GitBranch,
  Play,
  Server,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
type Stage = "request" | "prefill" | "cache" | "decode";
const stageDetails: Record<Stage, { title: string; detail: string; metric: string }> = {
  request: {
    title: "Request intake",
    detail: "A prompt enters the serving system and waits for scheduling.",
    metric: "1 request queued",
  },
  prefill: {
    title: "Prefill",
    detail: "Prompt tokens are processed to build the attention state.",
    metric: "Prompt: 1,024 tokens",
  },
  cache: {
    title: "KV cache",
    detail: "Key and value states are retained for autoregressive decoding.",
    metric: "Cache allocated",
  },
  decode: {
    title: "Decode",
    detail: "The model generates output tokens using the cached context.",
    metric: "Output: 128 tokens",
  },
};
const stages: { id: Stage; icon: typeof Server; label: string }[] = [
  { id: "request", icon: Server, label: "Request" },
  { id: "prefill", icon: Cpu, label: "Prefill" },
  { id: "cache", icon: Database, label: "KV cache" },
  { id: "decode", icon: GitBranch, label: "Decode" },
];
export function SimulatorDemo() {
  const [active, setActive] = useState<Stage>("request");
  const [step, setStep] = useState(0);
  const activeIndex = stages.findIndex((stage) => stage.id === active);
  const details = stageDetails[active];
  const progress = useMemo(
    () => Math.round((activeIndex / (stages.length - 1)) * 100),
    [activeIndex],
  );
  function advanceStage() {
    setActive(stages[(activeIndex + 1) % stages.length].id);
    setStep((current) => current + 1);
  }
  return (
    <div className="sim-preview">
      <div className="sim-toolbar">
        <div>
          <span className="tiny-dot" /> <span>Basic serving path</span>
        </div>
        <button className="run-button" onClick={advanceStage}>
          <Play size={12} fill="currentColor" /> Step
        </button>
      </div>
      <div className="sim-flow">
        {stages.map((stage, index) => {
          const Icon = stage.icon;
          const isActive = stage.id === active;
          const isDone = index < activeIndex;
          return (
            <div className="flow-stage-wrap" key={stage.id}>
              <button
                className={`flow-stage ${isActive ? "is-active" : ""} ${isDone ? "is-done" : ""}`}
                onClick={() => setActive(stage.id)}
              >
                <span className="flow-stage-icon">
                  <Icon size={16} strokeWidth={1.7} />
                </span>
                <span>{stage.label}</span>
                {isDone ? <Check size={12} className="stage-check" /> : null}
              </button>
              {index !== stages.length - 1 ? (
                <ArrowDown className="flow-connector" size={13} />
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="sim-inspector">
        <div className="sim-inspector-heading">
          <div>
            <span className="eyebrow">SELECTED STAGE</span>
            <h3>{details.title}</h3>
          </div>
          <span className="step-count">STEP {String(step).padStart(2, "0")}</span>
        </div>
        <p>{details.detail}</p>
        <div className="stage-metric">
          <span>
            <Circle size={7} fill="currentColor" /> {details.metric}
          </span>
          <span>{progress}%</span>
        </div>
        <div className="progress-track">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="sim-preview-footer">
        <span>
          <SlidersHorizontal size={12} /> Interactive walkthrough
        </span>
        <span>ESTIMATED MODEL</span>
      </div>
    </div>
  );
}
