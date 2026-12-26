import Link from "next/link";
import { ArrowLeft, ArrowRight, Cpu, Database, Gauge, Server, Workflow } from "lucide-react";
const components = [
  { name: "Request generator", detail: "Creates prompts with a configurable arrival pattern.", icon: Server },
  { name: "Scheduler", detail: "Forms batches and decides which requests run next.", icon: Workflow },
  { name: "Prefill engine", detail: "Processes input tokens and prepares attention state.", icon: Cpu },
  { name: "KV cache", detail: "Tracks key/value memory allocated to active sequences.", icon: Database },
  { name: "Decode engine", detail: "Models autoregressive output token generation.", icon: Gauge },
];
export default function SimulatorPage() {
  return <main className="module-layout">
    <header className="module-header"><Link className="brand" href="/"><span className="brand-mark"><Workflow size={16} /></span><span>inference<span className="brand-light">lab</span></span></Link><Link className="back-link" href="/"><ArrowLeft size={14} /> Overview</Link></header>
    <section className="module-content simulator-page">
      <div className="eyebrow">INFERENCE SYSTEMS / PLAYGROUND</div><div className="module-title-row"><span>02</span><h1>Build a serving path.</h1></div>
      <p className="module-lead">Explore the components involved in a basic LLM inference request. This first workspace is a guided architecture preview; request scheduling and timing simulation are being built separately.</p>
      <div className="architecture-panel"><div className="architecture-panel-head"><span>COMPONENT LIBRARY</span><span>5 COMPONENTS</span></div>
        <div className="component-list">{components.map((component, index) => { const Icon = component.icon; return <div className="component-row" key={component.name}><span className="component-index">{String(index + 1).padStart(2, "0")}</span><span className="component-icon"><Icon size={16} /></span><div><h2>{component.name}</h2><p>{component.detail}</p></div><span className="component-status">AVAILABLE</span></div>; })}</div>
        <div className="architecture-empty"><Workflow size={22} /><p>Graph editing and discrete-event execution are the next simulator milestones.</p><span>NO SIMULATION RUNNING</span></div>
      </div>
      <Link className="text-link" href="/gpu/memory">Start with GPU memory <ArrowRight size={14} /></Link>
    </section>
  </main>;
}
