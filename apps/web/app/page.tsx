import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChartNoAxesCombined,
  ChevronRight,
  Cpu,
  Gauge,
  MemoryStick,
  Radio,
  Workflow,
} from "lucide-react";

const modules = [
  {
    number: "01",
    title: "LLM foundations",
    description:
      "Follow text through tokenization, embeddings, attention and next-token sampling.",
    icon: BookOpen,
    href: "/learn",
    meta: "10 lessons",
  },
  {
    number: "02",
    title: "GPU fundamentals",
    description:
      "Memory, bandwidth, compute and the hardware limits behind every token.",
    icon: Cpu,
    href: "/gpu/architecture",
    meta: "Interactive explorer",
  },
  {
    number: "03",
    title: "Inference systems",
    description: "Follow a request through scheduling, prefill, KV cache and decode.",
    icon: Workflow,
    href: "/serving/lab",
    meta: "Serving simulator",
  },
  {
    number: "04",
    title: "Optimization lab",
    description: "Explore batching, quantization, caching and serving trade-offs.",
    icon: Gauge,
    href: "/optimization",
    meta: "10 experiments",
  },
  {
    number: "05",
    title: "Kernel playground",
    description: "See how threads move data and execute the work underneath inference.",
    icon: Cpu,
    href: "/kernels",
    meta: "8 experiments",
  },
];
const stages = [
  {
    name: "Request",
    detail: "Prompt · 1,024 tokens",
    state: "complete",
    time: "0.0 ms",
  },
  { name: "Prefill", detail: "Process input tokens", state: "active", time: "42.8 ms" },
  { name: "KV cache", detail: "Store attention states", state: "waiting", time: "—" },
  { name: "Decode", detail: "Generate output tokens", state: "waiting", time: "—" },
];

export default function HomePage() {
  return (
    <main>
      <header className="site-header">
        <Link href="/" className="brand" aria-label="InferenceLab home">
          <span className="brand-mark">
            <span />
          </span>
          <span>
            inference<span className="brand-light">lab</span>
          </span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link href="/learn">Learn</Link>
          <Link href="/gpu/architecture">GPU</Link>
          <Link href="/serving/lab">Serving lab</Link>
          <Link href="/community-labs">Community labs</Link>
          <Link href="/playground">Playground</Link>
          <Link href="/simulator">Simulator</Link>
          <Link href="#modules">Explore</Link>
          <Link href="#method">How it works</Link>
        </nav>
        <div className="header-actions">
          <span className="availability">
            <span /> Free, in your browser
          </span>
          <Link href="/playground" className="button button-small button-light">
            Open playground <ArrowUpRight size={14} />
          </Link>
        </div>
      </header>
      <section className="hero page-wrap">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-line" /> AN INTERACTIVE INFERENCE PLAYGROUND
          </div>
          <h1>
            Understand what
            <br />
            happens <em>inside</em> an LLM.
          </h1>
          <p className="hero-description">
            Build inference systems. Experiment with GPUs. Find the bottleneck. Learn
            how modern AI actually runs, one experiment at a time.
          </p>
          <div className="hero-actions">
            <Link href="/playground" className="button button-primary">
              Start experimenting <ArrowRight size={16} />
            </Link>
            <Link href="#modules" className="text-link">
              Explore the labs <ArrowDownRight size={16} />
            </Link>
          </div>
          <div className="hero-footnote">
            <span className="tiny-check">✓</span> No account. No API key. No GPU
            required.
          </div>
        </div>
        <div
          className="hero-visual"
          aria-label="Preview of an inference request lifecycle"
        >
          <div className="visual-topline">
            <div className="window-dots">
              <i />
              <i />
              <i />
            </div>
            <span>REQUEST TRACE / 0001</span>
            <span className="trace-live">
              <i /> SIMULATED
            </span>
          </div>
          <div className="trace-heading">
            <div>
              <span className="micro-label">MODEL</span>
              <strong>Llama 3 · 8B</strong>
            </div>
            <div>
              <span className="micro-label">DEVICE</span>
              <strong>A100 · 80 GB</strong>
            </div>
            <div>
              <span className="micro-label">PROMPT</span>
              <strong>1,024 tokens</strong>
            </div>
          </div>
          <div className="trace-body">
            <div className="trace-axis">
              <span>0 ms</span>
              <span>50 ms</span>
              <span>100 ms</span>
              <span>150 ms</span>
            </div>
            {stages.map((stage, index) => (
              <div className={`trace-row trace-${stage.state}`} key={stage.name}>
                <div className="trace-stage">
                  <span className="trace-index">0{index + 1}</span>
                  <div>
                    <strong>{stage.name}</strong>
                    <small>{stage.detail}</small>
                  </div>
                </div>
                <div className="trace-track">
                  <span
                    className="trace-bar"
                    style={{ width: `${[13, 31, 18, 25][index]}%` }}
                  />
                </div>
                <span className="trace-time">{stage.time}</span>
              </div>
            ))}
          </div>
          <div className="trace-footer">
            <span>
              <span className="legend-dot legend-green" /> Complete
            </span>
            <span>
              <span className="legend-dot legend-blue" /> Running
            </span>
            <span>
              <span className="legend-dot legend-muted" /> Waiting
            </span>
            <span className="trace-id">TRACE_7F2A</span>
          </div>
          <div className="visual-caption">
            <span>FIG. 01</span> A request, from prompt to generated token.
          </div>
        </div>
      </section>
      <section className="principles page-wrap" id="method">
        <div className="principle-intro">
          <span className="section-kicker">THE IDEA</span>
          <h2>
            Less watching.
            <br />
            <span>More understanding.</span>
          </h2>
        </div>
        <div className="principle-grid">
          <article>
            <span className="principle-number">01 / BUILD</span>
            <Workflow size={19} strokeWidth={1.6} />
            <h3>Make the system</h3>
            <p>
              Connect the pieces of an inference stack and see how a request moves
              through it.
            </p>
          </article>
          <article>
            <span className="principle-number">02 / RUN</span>
            <Radio size={19} strokeWidth={1.6} />
            <h3>Put it under load</h3>
            <p>Change traffic, context length and hardware. Watch resources compete.</p>
          </article>
          <article>
            <span className="principle-number">03 / LEARN</span>
            <ChartNoAxesCombined size={19} strokeWidth={1.6} />
            <h3>Find the why</h3>
            <p>
              Inspect latency, memory and throughput. Understand the trade-off, not just
              the number.
            </p>
          </article>
        </div>
      </section>
      <section className="modules-section" id="modules">
        <div className="page-wrap">
          <div className="section-heading">
            <div>
              <span className="section-kicker">THE PLAYGROUND</span>
              <h2>
                Explore the systems
                <br />
                behind the tokens.
              </h2>
            </div>
            <p>
              Start with the fundamentals or jump straight into a system. Every lab is
              designed to be explored, changed and run again.
            </p>
          </div>
          <div className="module-grid">
            {modules.map((module) => {
              const Icon = module.icon;
              return (
                <Link href={module.href} className="module-card" key={module.number}>
                  <div className="module-card-top">
                    <span>{module.number}</span>
                    <Icon size={19} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3>{module.title}</h3>
                    <p>{module.description}</p>
                  </div>
                  <div className="module-card-bottom">
                    <span>{module.meta}</span>
                    <span className="module-arrow">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <section className="featured-section page-wrap">
        <div className="featured-copy">
          <span className="section-kicker">START HERE / EXPERIMENT 001</span>
          <h2>
            Will your model
            <br />
            fit on this GPU?
          </h2>
          <p>
            Choose a model size, precision and device. See where the memory goes before
            you ever load a weight.
          </p>
          <Link href="/gpu/memory" className="button button-primary">
            Try the memory lab <ArrowRight size={16} />
          </Link>
          <div className="featured-note">
            <MemoryStick size={15} /> Weight memory · KV cache · Runtime headroom
          </div>
        </div>
        <div className="memory-preview">
          <div className="memory-preview-header">
            <span>MEMORY ALLOCATION</span>
            <span>ILLUSTRATIVE CONFIG</span>
          </div>
          <div className="memory-total">
            <strong>
              16.0 <small>GB</small>
            </strong>
            <span>Model weights · FP16</span>
          </div>
          <div className="memory-bar">
            <span className="memory-weight" />
            <span className="memory-cache" />
            <span className="memory-runtime" />
          </div>
          <div className="memory-legend">
            <div>
              <i className="memory-weight-dot" />
              <span>Weights</span>
              <strong>16.0 GB</strong>
            </div>
            <div>
              <i className="memory-cache-dot" />
              <span>KV cache</span>
              <strong>—</strong>
            </div>
            <div>
              <i className="memory-runtime-dot" />
              <span>Runtime</span>
              <strong>—</strong>
            </div>
          </div>
          <div className="memory-device">
            <div>
              <span className="micro-label">SELECTED DEVICE</span>
              <strong>NVIDIA A100</strong>
            </div>
            <div>
              <span className="micro-label">TOTAL MEMORY</span>
              <strong>80 GB</strong>
            </div>
            <ChevronRight size={16} />
          </div>
          <p className="preview-disclaimer">
            A preview of the calculator. Actual estimates depend on model architecture
            and runtime configuration.
          </p>
        </div>
      </section>
      <section className="closing-band">
        <div className="page-wrap closing-inner">
          <div>
            <span className="section-kicker">OPEN THE PLAYGROUND</span>
            <h2>
              Good systems intuition
              <br />
              comes from <em>experiments.</em>
            </h2>
          </div>
          <Link href="/simulator" className="button button-light">
            Build your first system <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
      <footer className="site-footer page-wrap">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <span />
          </span>
          <span>
            inference<span className="brand-light">lab</span>
          </span>
        </Link>
        <span>Built for people who want to understand the machine.</span>
        <div>
          <Link href="/simulator">Simulator</Link>
          <Link href="#modules">Explore</Link>
          <a
            href="https://github.com/PrathamRanka/InferenceLab"
            target="_blank"
            rel="noreferrer"
          >
            GitHub <ArrowUpRight size={12} />
          </a>
        </div>
      </footer>
    </main>
  );
}
