import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { LearningCatalogue } from "@/components/learning-catalogue";

export const metadata = {
  title: "LLM foundations | InferenceLab",
  description:
    "An interactive learning path through tokenization, embeddings, transformers, attention, sampling and KV cache.",
};

export default function LearnPage() {
  return (
    <main className="module-layout">
      <nav className="page-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">
          <ArrowLeft size={13} /> Overview
        </Link>
        <span aria-hidden="true">/</span>
        <span>Learning paths</span>
        <Link href="/community-labs" style={{ marginLeft: "auto" }}>
          Contribute a lab
        </Link>
      </nav>
      <section className="module-content learn-page">
        <div className="eyebrow">LEARNING PATH / LLM FUNDAMENTALS</div>
        <div className="module-title-row">
          <span>PHASE 01</span>
          <h1>Understand the model before the serving stack.</h1>
        </div>
        <p className="module-lead">
          A hands-on route from raw text to generated tokens. Each lesson includes a
          working experiment, the intuition behind it and a small challenge. The
          visualizations use transparent toy data where a trained model is not
          available.
        </p>
        <LearningCatalogue />
        <div className="learn-footnote">
          No account or GPU required. Learning progress is not currently stored between
          visits.
        </div>
      </section>
    </main>
  );
}
