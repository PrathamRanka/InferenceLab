import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  AudioWaveform,
  Blocks,
  BrainCircuit,
  ChevronRight,
  CircleDot,
  Cpu,
  Gauge,
  GitBranch,
  MemoryStick,
  RadioTower,
  Workflow,
  Zap,
} from "lucide-react";
import Link from "next/link";

const labs = [
  {
    number: "01",
    title: "LLM foundations",
    description: "Tokens, embeddings, attention and the path to the next token.",
    meta: "10 interactive lessons",
    href: "/learn",
    icon: BrainCircuit,
    tone: "violet",
    size: "wide",
  },
  {
    number: "02",
    title: "GPU architecture",
    description: "Understand compute, memory hierarchy and bandwidth.",
    meta: "Hardware explorer",
    href: "/gpu/architecture",
    icon: Cpu,
    tone: "cyan",
    size: "normal",
  },
  {
    number: "03",
    title: "Inference serving",
    description: "Trace scheduling, prefill, KV cache and decode.",
    meta: "Serving simulator",
    href: "/serving/lab",
    icon: Workflow,
    tone: "orange",
    size: "normal",
  },
  {
    number: "04",
    title: "Kernel playground",
    description: "Map threads, inspect memory access and reason about GPU work.",
    meta: "Kernel explorer",
    href: "/kernels",
    icon: Blocks,
    tone: "green",
    size: "normal",
  },
  {
    number: "05",
    title: "Optimization lab",
    description: "Experiment with batching, quantization and cache trade-offs.",
    meta: "Interactive experiments",
    href: "/optimization",
    icon: Gauge,
    tone: "blue",
    size: "normal",
  },
];

const stages = [
  {
    name: "REQUEST",
    detail: "1,024 input tokens",
    time: "0.0 ms",
    state: "done",
    width: "18%",
  },
  {
    name: "PREFILL",
    detail: "Parallel prompt processing",
    time: "42.8 ms",
    state: "active",
    width: "49%",
  },
  {
    name: "KV CACHE",
    detail: "Attention state stored",
    time: "12.4 GB",
    state: "queued",
    width: "32%",
  },
  {
    name: "DECODE",
    detail: "Token-by-token generation",
    time: "—",
    state: "queued",
    width: "23%",
  },
];

const signals = [
  { label: "TIME TO FIRST TOKEN", value: "42.8", unit: "ms", tone: "cyan" },
  { label: "KV CACHE", value: "12.4", unit: "GB", tone: "violet" },
  { label: "THROUGHPUT", value: "—", unit: "tok/s", tone: "muted" },
];

export default function HomePage() {
  return (
    <main className="home-dark">
      <section className="home-hero page-wrap">
        <div className="home-hero-copy">
          <div className="home-eyebrow">
            <span className="home-live-dot" />
            THE OPEN INFERENCE WORKBENCH
            <span className="home-eyebrow-divider">/</span>
            BUILT FOR BUILDERS
          </div>
          <h1>
            Get under the hood
            <br />
            of <span>every token.</span>
          </h1>
          <p className="home-lede">
            Learn how modern AI systems actually run. Pull apart the GPU, trace a
            request, tune the bottlenecks and build the intuition to ship faster
            inference.
          </p>
          <div className="home-actions">
            <Link href="/playground" className="home-button home-button-primary">
              Open the playground <ArrowUpRight size={16} />
            </Link>
            <Link href="#labs" className="home-button home-button-quiet">
              Explore the labs <ArrowRight size={15} />
            </Link>
          </div>
          <div className="home-proofline">
            <span>
              <CircleDot size={13} /> Browser-first
            </span>
            <i />
            <span>No API key needed</span>
            <i />
            <span>Learn by experimenting</span>
          </div>
        </div>

        <div
          className="home-console-wrap"
          aria-label="Illustrative inference request trace"
        >
          <div className="home-console-glow" />
          <div className="home-console">
            <div className="home-console-top">
              <div className="home-console-brand">
                <span className="home-console-mark">
                  <Activity size={13} />
                </span>{" "}
                INFERENCELAB <span className="home-console-slash">/</span> TRACE VIEWER
              </div>
              <div className="home-console-live">
                <span /> LIVE PREVIEW
              </div>
            </div>
            <div className="home-console-model">
              <div>
                <span>MODEL</span>
                <strong>
                  Llama 3.1 <b>·</b> 8B
                </strong>
              </div>
              <div>
                <span>ACCELERATOR</span>
                <strong>NVIDIA A100</strong>
              </div>
              <div>
                <span>INPUT</span>
                <strong>1,024 tokens</strong>
              </div>
            </div>
            <div className="home-pipeline-heading">
              <span>REQUEST LIFECYCLE</span>
              <span>
                TRACE_7F2A <GitBranch size={11} />
              </span>
            </div>
            <div className="home-pipeline">
              {stages.map((stage, index) => (
                <div className={`home-stage is-${stage.state}`} key={stage.name}>
                  <div className="home-stage-marker">
                    {stage.state === "done" ? <span>✓</span> : <i />}
                  </div>
                  <div className="home-stage-content">
                    <div className="home-stage-label">
                      <strong>{stage.name}</strong>
                      <span>{stage.time}</span>
                    </div>
                    <p>{stage.detail}</p>
                    <div className="home-stage-track">
                      <i style={{ width: stage.width }} />
                    </div>
                  </div>
                  {index < stages.length - 1 && (
                    <div className="home-stage-connector" />
                  )}
                </div>
              ))}
            </div>
            <div className="home-console-metrics">
              {signals.map((signal) => (
                <div className={`home-signal signal-${signal.tone}`} key={signal.label}>
                  <span>{signal.label}</span>
                  <strong>
                    {signal.value}
                    <small>{signal.unit}</small>
                  </strong>
                </div>
              ))}
            </div>
            <div className="home-console-bottom">
              <span>
                <span className="home-mini-pulse" /> SIMULATION ENVIRONMENT
              </span>
              <span>NOT A HARDWARE BENCHMARK</span>
            </div>
          </div>
          <div className="home-float-chip chip-top">
            <Zap size={13} /> PREFILL → DECODE
          </div>
          <div className="home-float-chip chip-bottom">
            <MemoryStick size={13} /> MEMORY IS THE BOTTLENECK
          </div>
        </div>
      </section>

      <section className="home-signal-rail" aria-label="Inference topics">
        <div className="page-wrap home-signal-rail-inner">
          <span>EXPLORE THE STACK</span>
          <div>
            <Cpu size={14} /> GPU SYSTEMS
          </div>
          <div>
            <MemoryStick size={14} /> MEMORY
          </div>
          <div>
            <AudioWaveform size={14} /> KERNELS
          </div>
          <div>
            <RadioTower size={14} /> SERVING
          </div>
          <div>
            <Gauge size={14} /> OPTIMIZATION
          </div>
        </div>
      </section>

      <section className="home-labs page-wrap" id="labs">
        <div className="home-section-heading">
          <div>
            <span className="home-section-kicker">01 / THE WORKBENCH</span>
            <h2>
              Pick a layer.
              <br />
              <span>Pull it apart.</span>
            </h2>
          </div>
          <p>
            Five connected areas. Start with the fundamentals, jump into a simulator, or
            follow a bottleneck all the way down to the hardware.
          </p>
        </div>
        <div className="home-lab-grid">
          {labs.map((lab) => {
            const Icon = lab.icon;
            return (
              <Link
                href={lab.href}
                className={`home-lab-card tone-${lab.tone} card-${lab.size}`}
                key={lab.number}
              >
                <div className="home-lab-card-top">
                  <span>
                    {lab.number} <i /> MODULE
                  </span>
                  <span className="home-lab-icon">
                    <Icon size={19} strokeWidth={1.7} />
                  </span>
                </div>
                <div className="home-lab-card-copy">
                  <h3>{lab.title}</h3>
                  <p>{lab.description}</p>
                </div>
                <div className="home-lab-card-bottom">
                  <span>{lab.meta}</span>
                  <span className="home-lab-arrow">
                    <ArrowUpRight size={16} />
                  </span>
                </div>
                <div className="home-lab-card-orb" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="home-method page-wrap">
        <div className="home-method-copy">
          <span className="home-section-kicker">02 / THE METHOD</span>
          <h2>
            Don&apos;t just read
            <br />
            about inference.
            <br />
            <span>Run the system.</span>
          </h2>
          <p>
            Change the workload. Watch the resources move. Inspect the result. Every
            experiment is built to explain the why behind the number.
          </p>
          <Link href="/simulator" className="home-inline-link">
            Build your first system <ChevronRight size={16} />
          </Link>
        </div>
        <div className="home-method-steps">
          <article>
            <span>01</span>
            <div>
              <strong>Build</strong>
              <p>Connect the pieces of an inference stack and see how requests flow.</p>
            </div>
            <Workflow size={19} />
          </article>
          <article>
            <span>02</span>
            <div>
              <strong>Stress</strong>
              <p>
                Change traffic, context length and hardware. Find what gets saturated.
              </p>
            </div>
            <Activity size={19} />
          </article>
          <article>
            <span>03</span>
            <div>
              <strong>Understand</strong>
              <p>Inspect latency, memory and throughput. Learn the trade-offs.</p>
            </div>
            <Zap size={19} />
          </article>
        </div>
      </section>

      <section className="home-final-cta page-wrap">
        <div className="home-final-grid" aria-hidden="true" />
        <div className="home-final-copy">
          <span className="home-section-kicker">03 / START EXPERIMENTING</span>
          <h2>
            The fastest way to learn
            <br />
            is to <span>make it run.</span>
          </h2>
          <p>
            No account. No API key. Just systems, experiments and better engineering
            intuition.
          </p>
        </div>
        <Link href="/playground" className="home-button home-button-primary">
          Launch playground <ArrowUpRight size={16} />
        </Link>
      </section>
    </main>
  );
}
