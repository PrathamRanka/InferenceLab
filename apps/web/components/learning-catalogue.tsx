"use client";

import { learningPaths, llmLabs } from "@/lib/llm-labs";
import { ArrowRight, Clock3, Search, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export function LearningCatalogue() {
  const [query, setQuery] = useState("");
  const [pathFilter, setPathFilter] = useState("all");
  const visibleLabs = useMemo(
    () =>
      llmLabs.filter((lab) => {
        const matchesQuery = `${lab.title} ${lab.summary} ${lab.concepts.join(" ")}`
          .toLowerCase()
          .includes(query.trim().toLowerCase());
        const path = learningPaths.find((item) => item.id === pathFilter);
        return matchesQuery && (!path || path.labs.includes(lab.slug));
      }),
    [query, pathFilter],
  );

  return (
    <>
      <section className="learning-path-section" aria-labelledby="learning-paths-title">
        <div className="module-section-heading">
          <div>
            <span className="section-kicker">CHOOSE YOUR ROUTE</span>
            <h2 id="learning-paths-title">Two ways into the model</h2>
          </div>
          <span>{learningPaths.length} CURATED PATHS</span>
        </div>
        <div className="learning-path-grid">
          {learningPaths.map((path, index) => (
            <Link
              className="learning-path-card"
              href={`/learn/${path.labs[0]}`}
              key={path.id}
            >
              <span className="learning-path-index">PATH 0{index + 1}</span>
              <h3>{path.title}</h3>
              <p>{path.description}</p>
              <span className="learning-path-count">
                {path.labs.length} lessons · Start path <ArrowRight size={13} />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="learn-curriculum-section" aria-labelledby="curriculum-title">
        <div className="module-section-heading">
          <div>
            <span className="section-kicker">THE CURRICULUM</span>
            <h2 id="curriculum-title">{visibleLabs.length} interactive lessons</h2>
          </div>
          <span>FOLLOW IN ORDER OR JUMP IN</span>
        </div>
        <div className="learn-filters">
          <label className="learn-search">
            <Search size={16} />
            <span className="sr-only">Search lessons</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search concepts, lessons..."
            />
            {query && (
              <button
                type="button"
                aria-label="Clear lesson search"
                onClick={() => setQuery("")}
              >
                <X size={14} />
              </button>
            )}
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
        <p className="learn-result-count" aria-live="polite">
          Showing {visibleLabs.length} of {llmLabs.length} lessons
        </p>
        <div className="learn-catalogue">
          {visibleLabs.map((lab) => (
            <Link className="learn-card" href={`/learn/${lab.slug}`} key={lab.id}>
              <span className="learn-card-index">
                {String(llmLabs.indexOf(lab) + 1).padStart(2, "0")}
              </span>
              <div className="learn-card-copy">
                <span>
                  {lab.id} · {lab.fidelity.toUpperCase()}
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
              <span className="learn-card-arrow">
                <ArrowRight size={16} />
              </span>
            </Link>
          ))}
          {visibleLabs.length === 0 && (
            <div className="learn-empty" role="status">
              <Search size={20} />
              <h3>No lessons found</h3>
              <p>Try another keyword or clear the learning-path filter.</p>
              <button
                type="button"
                className="reset-button"
                onClick={() => {
                  setQuery("");
                  setPathFilter("all");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
