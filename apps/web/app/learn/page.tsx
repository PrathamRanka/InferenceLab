import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Clock3 } from "lucide-react";
import { llmLabs, learningPaths } from "@/lib/llm-labs";

export const metadata = {
  title: "LLM foundations | InferenceLab",
  description: "An interactive learning path through tokenization, embeddings, transformers, attention, sampling and KV cache.",
};

export default function LearnPage() {
  return <main className="module-layout">
    <header className="module-header">
      <Link className="brand" href="/"><span className="brand-mark"><BookOpen size={16} /></span><span>inference<span className="brand-light">lab</span></span></Link>
      <Link className="back-link" href="/"><ArrowLeft size={14} /> Overview</Link>
    </header>
    <section className="module-content learn-page">
      <div className="eyebrow">LEARNING PATH / LLM FUNDAMENTALS</div>
      <div className="module-title-row"><span>PHASE 01</span><h1>Understand the model before the serving stack.</h1></div>
      <p className="module-lead">A hands-on route from raw text to generated tokens. Each lesson includes a working experiment, the intuition behind it and a small challenge. The visualizations use transparent toy data where a trained model is not available.</p>
      <div className="learning-path-grid">
        {learningPaths.map((path, index) => <article className="learning-path-card" key={path.id}>
          <span className="learning-path-index">PATH 0{index + 1}</span><h2>{path.title}</h2><p>{path.description}</p>
          <span className="learning-path-count">{path.labs.length} lessons</span>
        </article>)}
      </div>
      <div className="learn-list-heading"><div><span className="section-kicker">THE CURRICULUM</span><h2>10 interactive lessons</h2></div><span>FOLLOW IN ORDER OR JUMP IN</span></div>
      <div className="learn-catalogue">
        {llmLabs.map((lab, index) => <Link className="learn-card" href={`/learn/${lab.slug}`} key={lab.id}>
          <span className="learn-card-index">{String(index + 1).padStart(2, "0")}</span>
          <div className="learn-card-copy"><span>{lab.id} · {lab.fidelity.toUpperCase()}</span><h3>{lab.title}</h3><p>{lab.summary}</p><small><Clock3 size={12} /> {lab.duration} <span>·</span> {lab.prerequisites.length ? `Requires ${lab.prerequisites.map((slug) => llmLabs.find((item) => item.slug === slug)?.title).join(", ")}` : "No prerequisites"}</small></div>
          <ArrowRight size={17} />
        </Link>)}
      </div>
      <div className="learn-footnote">No account or GPU required. Learning progress is not currently stored between visits.</div>
    </section>
  </main>;
}
