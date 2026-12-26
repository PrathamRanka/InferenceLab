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
      <header className="module-header">
        <Link className="brand" href="/">
          <span className="brand-mark">
            <BookOpen size={16} />
          </span>
          <span>
            inference<span className="brand-light">lab</span>
          </span>
        </Link>
        <div className="learn-header-actions">
          <Link className="back-link" href="/community-labs">
            Contribute a lab
          </Link>
          <Link className="back-link" href="/">
            <ArrowLeft size={14} /> Overview
          </Link>
        </div>
      </header>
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
          No account or GPU required. Completed lessons are stored locally in this browser and do not sync across devices.
        </div>
      </section>
    </main>
  );
}
