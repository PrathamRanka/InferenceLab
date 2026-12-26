import Link from "next/link";
import { ArrowLeft, ArrowRight, Cpu } from "lucide-react";
import { KernelExplorer } from "@/components/kernel-explorer";

export const metadata = {
  title: "GPU kernel explorer",
  description: "Explore CUDA-style grids, blocks, threads and memory access patterns.",
};

export default function KernelsPage() {
  return (
    <main className="module-layout kernel-page">
      <section className="module-content">
        <nav className="page-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">
            <ArrowLeft size={13} /> Overview
          </Link>
          <span aria-hidden="true">/</span>
          <span>Kernels</span>
        </nav>
        <header className="module-hero">
          <div className="eyebrow">
            <span className="eyebrow-line" /> GPU EXECUTION / KERNEL PLAYGROUND
          </div>
          <div className="module-title-row">
            <span>04</span>
            <h1>Follow the data.</h1>
          </div>
          <p className="module-lead">
            See how GPU work is divided across grids, blocks and threads. Change memory
            access patterns and understand why coalescing matters.
          </p>
        </header>
        <KernelExplorer />
        <aside className="module-note">
          <Cpu size={16} />
          <span>
            These visual models are designed to build intuition. They do not execute
            CUDA kernels or measure your GPU.
          </span>
        </aside>
        <Link className="module-next-link" href="/optimization">
          Next: optimization lab <ArrowRight size={15} />
        </Link>
      </section>
    </main>
  );
}
