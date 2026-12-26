import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Cpu,
  Database,
  FlaskConical,
  Gauge,
  Server,
  Workflow,
} from "lucide-react";
const components = [
  {
    name: "Request generator",
    detail: "Creates prompts with a configurable arrival pattern.",
    icon: Server,
  },
  {
    name: "Scheduler",
    detail: "Forms batches and decides which requests run next.",
    icon: Workflow,
  },
  {
    name: "Prefill engine",
    detail: "Processes input tokens and prepares attention state.",
    icon: Cpu,
  },
  {
    name: "KV cache",
    detail: "Tracks key/value memory allocated to active sequences.",
    icon: Database,
  },
  {
    name: "Decode engine",
    detail: "Models autoregressive output token generation.",
    icon: Gauge,
  },
];
export default function SimulatorPage() {
  return (
    <main className="module-layout">
      <header className="module-header">
        <Link className="brand" href="/">
          <span className="brand-mark">
            <Workflow size={16} />
          </span>
          <span>
            inference<span className="brand-light">lab</span>
          </span>
        </Link>
        <Link className="back-link" href="/">
          <ArrowLeft size={14} /> Overview
        </Link>
      </header>
      <section className="module-content simulator-page">
        <div className="eyebrow">INFERENCE SYSTEMS / ARCHITECTURE EXPLORER</div>
        <div className="module-title-row">
          <span>02</span>
          <h1>Build a serving path.</h1>
        </div>
        <p className="module-lead">
          Explore the components involved in a basic LLM inference request. This is a
          guided architecture overview. Open the Serving Lab to edit a topology and run an
          educational discrete-event simulation.
        </p>
        <div className="architecture-panel">
          <div className="architecture-panel-head">
            <span>COMPONENT LIBRARY</span>
            <span>5 COMPONENTS</span>
          </div>
          <div className="component-list">
            {components.map((component, index) => {
              const Icon = component.icon;
              return (
                <div className="component-row" key={component.name}>
                  <span className="component-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="component-icon">
                    <Icon size={16} />
                  </span>
                  <div>
                    <h2>{component.name}</h2>
                    <p>{component.detail}</p>
                  </div>
                  <span className="component-status">OVERVIEW</span>
                </div>
              );
            })}
          </div>
          <div className="architecture-empty">
            <Workflow size={22} />
            <p>
              This overview is static. The Serving Lab contains the editable topology model
              and request-level discrete-event simulation.
            </p>
            <span>NO SIMULATION RUNNING</span>
          </div>
        </div>
        <div className="simulator-action-panel">
          <div>
            <span className="section-kicker">INTERACTIVE NOW</span>
            <strong>Try the topology editor</strong>
            <p>
              Add nodes, connect components and arrange a serving path. The graph is
              currently an editable visual model, not an execution graph.
            </p>
          </div>
          <Link className="button button-primary" href="/serving/lab">
            Open Serving Lab <ArrowRight size={15} />
          </Link>
        </div>
        <Link className="text-link" href="/playground">
          <FlaskConical size={15} /> Open the experiment playground{" "}
          <ArrowRight size={14} />
        </Link>
      </section>
    </main>
  );
}
