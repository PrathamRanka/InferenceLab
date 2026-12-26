"use client";

import { useEffect, useState } from "react";
import { llmLabs } from "@/lib/llm-labs";

const STORAGE_KEY = "inferencelab:completed-lessons:v1";

function readCompletedLessons() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (slug): slug is string =>
        typeof slug === "string" && llmLabs.some((lab) => lab.slug === slug),
    );
  } catch {
    return [];
  }
}

export function LessonProgress({
  slug,
  challenge,
  hint,
  expectedObservation,
}: {
  slug: string;
  challenge: string;
  hint: string;
  expectedObservation: string;
}) {
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setCompleted(readCompletedLessons().includes(slug));
  }, [slug]);

  function toggleCompletion() {
    const current = readCompletedLessons();
    const next = current.includes(slug)
      ? current.filter((item) => item !== slug)
      : [...current, slug];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setCompleted(next.includes(slug));
    } catch {
      setCompleted(next.includes(slug));
    }
  }

  return (
    <div className="lab-challenge">
      <span>GUIDED CHALLENGE</span>
      <p>{challenge}</p>
      <details>
        <summary>Reveal a hint</summary>
        <p>{hint}</p>
      </details>
      <details>
        <summary>Expected observation</summary>
        <p>{expectedObservation}</p>
      </details>
      <button
        type="button"
        className="reset-button"
        aria-pressed={completed}
        onClick={toggleCompletion}
      >
        {completed ? "Mark lesson incomplete" : "Mark lesson complete"}
      </button>
      <p className="lesson-progress-status" aria-live="polite">
        {completed
          ? "Lesson completion saved in this browser."
          : "Lesson not marked complete yet."}
      </p>
    </div>
  );
}
