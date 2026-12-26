"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Clock3, Search } from "lucide-react";
import { learningPaths, llmLabs } from "@/lib/llm-labs";

export function LearningCatalogue() {
  const [query, setQuery] = useState("");
  const [pathFilter, setPathFilter] = useState("all");
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("inferencelab:completed-lessons:v1");
      const parsed: unknown = stored ? JSON.parse(stored) : [];
      if (Array.isArray(parsed)) {
        setCompletedSlugs(
          parsed.filter(
            (slug): slug is string =>
              typeof slug === "string" && llmLabs.some((lab) => lab.slug === slug),
          ),
        );
      }
    } catch {
      setCompletedSlugs([]);
    }
  }, []);
  const visibleLabs = useMemo(
    () =>
      llmLabs.filter((lab) => {
        const matchesQuery = `${lab.title} ${lab.summary} ${lab.concepts.join(" ")}`
          .toLowerCase()
          .includes(query.toLowerCase());
        const path = learningPaths.find((item) => item.id === pathFilter);
        return matchesQuery && (!path || path.labs.includes(lab.slug));
      }),
    [query, pathFilter],
  );

  return (
    <>
      <section className="learning-progress" aria-labelledby="lesson-progress-title">
        <div>
          <span className="section-kicker">YOUR LEARNING PROGRESS</span>
          <h2 id="lesson-progress-title">LLM foundations</h2>
          <p>
            {completedSlugs.length} of {llmLabs.length} lessons completed on this device.
          </p>
        </div>
        <progress
          aria-label="LLM lesson completion"
          value={completedSlugs.length}
          max={llmLabs.length}
        />
      </section>
      <div className="learning-path-grid">
        {learningPaths.map((path, index) => (
          <Link
            className="learning-path-card"
            href={`/learn/${path.labs[0]}`}
            key={path.id}
          >
            <span className="learning-path-index">PATH 0{index + 1}</span>
            <h2>{path.title}</h2>
            <p>{path.description}</p>
            <span className="learning-path-count">
              {path.labs.length} lessons · Start path <ArrowRight size={12} />
            </span>
          </Link>
        ))}
      </div>
      <div className="learn-list-heading">
        <div>
          <span className="section-kicker">THE CURRICULUM</span>
          <h2>{visibleLabs.length} interactive lessons</h2>
        </div>
        <span>FOLLOW IN ORDER OR JUMP IN</span>
      </div>
      <div className="learn-filters">
        <label className="learn-search">
          <Search size={15} />
          <span className="sr-only">Search lessons</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search concepts, lessons..."
          />
        </label>
        <label className="sr-only" htmlFor="learning-path-filter">
          Filter by learning path
        </label>
        <select
          id="learning-path-filter"
          value={pathFilter}
          onChange={(event) => setPathFilter(event.target.value)}
        >
          <option value="all">All learning paths</option>
          {learningPaths.map((path) => (
            <option key={path.id} value={path.id}>
              {path.title}
            </option>
          ))}
        </select>
      </div>
      <div className="learn-catalogue">
        {visibleLabs.map((lab) => (
          <Link className="learn-card" href={`/learn/${lab.slug}`} key={lab.id}>
            <span className="learn-card-index">
              {String(llmLabs.indexOf(lab) + 1).padStart(2, "0")}
            </span>
            <div className="learn-card-copy">
              <span>
                {lab.id} · {lab.fidelity.toUpperCase()}
                {completedSlugs.includes(lab.slug) ? " · COMPLETED" : ""}
              </span>
              <h3>{lab.title}</h3>
              <p>{lab.summary}</p>
              <small>
                <Clock3 size={12} /> {lab.duration} <span>·</span>{" "}
                {lab.prerequisites.length
                  ? `Requires ${lab.prerequisites.map((slug) => llmLabs.find((item) => item.slug === slug)?.title).join(", ")}`
                  : "No prerequisites"}
              </small>
            </div>
            <ArrowRight size={17} />
          </Link>
        ))}
        {visibleLabs.length === 0 && (
          <p className="learn-empty">
            No lessons match that search. Try a different term or learning path.
          </p>
        )}
      </div>
    </>
  );
}
