import { OptimizationLab } from "@/components/optimization-lab";
import { ArrowLeft, ArrowRight, Gauge } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Inference optimization lab",
  description:
    "Explore quantization and batching trade-offs with interactive analytical models.",
};

export default function OptimizationPage() {
  return (
    <main className="module-layout optimization-page">
      <section className="module-content">
        <nav className="page-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">
            <ArrowLeft size={13} /> Overview
          </Link>
          <span aria-hidden="true">/</span>
          <span>Optimization</span>
        </nav>
        <header className="module-hero">
          <div className="eyebrow">
            <span className="eyebrow-line" /> PERFORMANCE / OPTIMIZATION LAB
          </div>
          <div className="module-title-row">
            <span>03</span>
            <h1>Find the bottleneck.</h1>
          </div>
          <p className="module-lead">
            Explore the decisions that shape inference performance. Compare
            configurations and learn what each trade-off changes before reaching for a
            benchmark.
          </p>
        </header>
        <OptimizationLab />
        <aside className="module-note">
          <Gauge size={16} />
          <span>
            These analytical models show storage estimates and conceptual scheduling
            behavior, not measured latency or throughput.
          </span>
        </aside>
        <Link className="module-next-link" href="/serving/lab">
          Explore the serving stack <ArrowRight size={15} />
        </Link>
      </section>
    </main>
  );
}
