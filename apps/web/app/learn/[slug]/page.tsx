import { LlmLabClient } from "@/components/llm-lab-client";
import { llmLabs } from "@/lib/llm-labs";
import { ArrowLeft, ArrowRight, BookOpen, Clock3 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return llmLabs.map((lab) => ({ slug: lab.slug }));
}

export default async function LlmLabPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lab = llmLabs.find((item) => item.slug === slug);
  if (!lab) notFound();
  const next = llmLabs.find((item) => item.slug === lab.next);
  const currentIndex = llmLabs.findIndex((item) => item.slug === slug);
  return (
    <main className="module-layout lesson-page">
      <section className="module-content">
        <nav className="page-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/learn">
            <ArrowLeft size={13} /> Learning path
          </Link>
          <span aria-hidden="true">/</span>
          <span>{lab.id}</span>
        </nav>
        <header className="lesson-hero">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            {lab.id} / LLM FUNDAMENTALS / {lab.fidelity.toUpperCase()}
          </div>
          <div className="lesson-title-row">
            <span className="lesson-number">
              {String(currentIndex + 1).padStart(2, "0")}
            </span>
            <h1>{lab.title}</h1>
          </div>
          <p className="module-lead">{lab.summary}</p>
          <div className="lesson-meta">
            <span>
              <Clock3 size={14} /> {lab.duration}
            </span>
            <span>
              <BookOpen size={14} /> {lab.concepts.length} key concepts
            </span>
            <span>{lab.fidelity} model</span>
          </div>
        </header>
        <section className="lab-objective" aria-labelledby="lesson-objective-title">
          <span>LEARNING OBJECTIVE</span>
          <p id="lesson-objective-title">{lab.objective}</p>
        </section>
        <div className="llm-lab-layout">
          <section
            className="llm-experiment"
            aria-label="Interactive lesson experiment"
          >
            <LlmLabClient slug={lab.slug} />
          </section>
          <aside className="llm-explanation">
            <div className="control-heading">
              <span>THE IDEA</span>
              <span>{lab.duration}</span>
            </div>
            {lab.explanation.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
            <div className="llm-concepts">
              <span>KEY CONCEPTS</span>
              <div>
                {lab.concepts.map((concept) => (
                  <span key={concept}>{concept}</span>
                ))}
              </div>
            </div>
          </aside>
        </div>
        <div className="lab-challenge">
          <span>TRY THIS</span>
          <p>{lab.challenge}</p>
        </div>
        {next ? (
          <Link className="next-lesson" href={`/learn/${next.slug}`}>
            <span>
              <small>NEXT LESSON · {next.id}</small>
              <strong>{next.title}</strong>
            </span>
            <ArrowRight size={18} />
          </Link>
        ) : (
          <Link className="next-lesson" href="/learn">
            <span>
              <small>PATH COMPLETE</small>
              <strong>Back to the learning path</strong>
            </span>
            <ArrowRight size={18} />
          </Link>
        )}
      </section>
    </main>
  );
}
