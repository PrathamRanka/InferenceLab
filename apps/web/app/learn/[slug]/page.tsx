import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { LlmLabClient } from "@/components/llm-lab-client";
import { LessonProgress } from "@/components/lesson-progress";
import { llmLabs } from "@/lib/llm-labs";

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
  return (
    <main className="module-layout">
      <header className="module-header">
        <Link className="brand" href="/learn">
          <span className="brand-mark">
            <BookOpen size={16} />
          </span>
          <span>
            inference<span className="brand-light">lab</span>
          </span>
        </Link>
        <Link className="back-link" href="/learn">
          <ArrowLeft size={14} /> All lessons
        </Link>
      </header>
      <section className="module-content llm-lab-page">
        <div className="eyebrow">
          {lab.id} / LLM FUNDAMENTALS / {lab.fidelity.toUpperCase()}
        </div>
        <div className="module-title-row">
          <span>{lab.id}</span>
          <h1>{lab.title}</h1>
        </div>
        <p className="module-lead">{lab.summary}</p>
        <div className="lab-objective">
          <span>LEARNING OBJECTIVE</span>
          <p>{lab.objective}</p>
        </div>
        <div className="llm-lab-layout">
          <section className="llm-experiment">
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
        <LessonProgress
          slug={lab.slug}
          challenge={lab.challenge}
          hint={lab.challengeHint}
          expectedObservation={lab.expectedObservation}
        />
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
