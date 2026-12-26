"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, FileCheck2, ShieldAlert } from "lucide-react";
import { validateLabDefinition } from "@inferencelab/lab-sdk";
import type { LabDefinition } from "@inferencelab/lab-sdk";

const example = {
  schemaVersion: 1,
  id: "my-first-lab",
  version: "1.0.0",
  title: "My first lab",
  category: "LLM foundations",
  summary: "A short description of the concept this lab teaches.",
  objective: "Explain what a learner should understand after completing this lab.",
  fidelity: "analytical",
  prerequisites: [],
  controls: [
    {
      key: "sequenceLength",
      label: "Sequence length",
      type: "number",
      min: 1,
      max: 16,
      step: 1,
    },
  ],
  defaults: { sequenceLength: 4 },
  formula: "Describe the formula or model used by the lab.",
  assumptions: ["List assumptions that affect the output."],
  limitations: ["List what this lab does not model."],
};

export default function CommunityLabsPage() {
  const [source, setSource] = useState(JSON.stringify(example, null, 2));
  const [definition, setDefinition] = useState<LabDefinition | null>(null);
  const [issues, setIssues] = useState<string[]>([]);
  const [status, setStatus] = useState("");

  function validate() {
    try {
      const parsed: unknown = JSON.parse(source);
      const result = validateLabDefinition(parsed);
      if (!result.success) {
        setDefinition(null);
        setIssues(
          result.error.issues.map(
            (issue) => `${issue.path.join(".") || "definition"}: ${issue.message}`,
          ),
        );
        setStatus("This definition needs changes before it can be reviewed.");
        return;
      }
      setDefinition(result.data);
      setIssues([]);
      setStatus("Definition is valid against Lab SDK schema v1.");
    } catch {
      setDefinition(null);
      setIssues(["The editor content is not valid JSON."]);
      setStatus("Could not parse JSON.");
    }
  }

  return (
    <main className="module-layout">
      <header className="module-header">
        <Link className="brand" href="/">
          <span className="brand-mark">
            <FileCheck2 size={16} />
          </span>
          <span>
            inference<span className="brand-light">lab</span>
          </span>
        </Link>
        <Link className="back-link" href="/learn">
          <ArrowLeft size={14} /> Learning paths
        </Link>
      </header>
      <section className="module-content community-labs-page">
        <div className="eyebrow">ECOSYSTEM / COMMUNITY LABS</div>
        <div className="module-title-row">
          <span>SDK V1</span>
          <h1>Validate a community lab definition.</h1>
        </div>
        <p className="module-lead">
          Use the versioned Lab SDK schema to check lab metadata before opening a
          contribution. This validates data only. It does not run submitted JavaScript
          or publish a lab.
        </p>
        <div className="community-editor">
          <div className="control-heading">
            <span>LAB DEFINITION JSON</span>
            <span>SCHEMA VERSION 1</span>
          </div>
          <label className="sr-only" htmlFor="community-lab-json">
            Community lab definition JSON
          </label>
          <textarea
            id="community-lab-json"
            spellCheck={false}
            value={source}
            onChange={(event) => {
              setSource(event.target.value);
              setDefinition(null);
              setIssues([]);
              setStatus("");
            }}
          />
          <button type="button" className="button button-primary" onClick={validate}>
            Validate definition
          </button>
        </div>
        {status && (
          <div
            className={`community-validation ${definition ? "is-valid" : "has-issues"}`}
            role="status"
          >
            {definition ? <CheckCircle2 size={16} /> : <ShieldAlert size={16} />}
            <strong>{status}</strong>
          </div>
        )}
        {issues.length > 0 && (
          <ul className="community-issues">
            {issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        )}
        {definition && (
          <section className="community-preview">
            <span className="section-kicker">VALIDATED METADATA PREVIEW</span>
            <h2>{definition.title}</h2>
            <p>{definition.summary}</p>
            <dl>
              <div>
                <dt>Stable ID</dt>
                <dd>{definition.id}</dd>
              </div>
              <div>
                <dt>Version</dt>
                <dd>{definition.version}</dd>
              </div>
              <div>
                <dt>Fidelity</dt>
                <dd>{definition.fidelity}</dd>
              </div>
              <div>
                <dt>Controls</dt>
                <dd>{definition.controls.length}</dd>
              </div>
              <div>
                <dt>Prerequisites</dt>
                <dd>
                  {definition.prerequisites.length
                    ? definition.prerequisites.join(", ")
                    : "None"}
                </dd>
              </div>
            </dl>
            <h3>Assumptions</h3>
            <ul>
              {definition.assumptions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>Limitations</h3>
            <ul>
              {definition.limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}
        <div className="community-safety-note">
          <strong>Runtime safety boundary</strong>
          <p>
            Lab metadata is treated as untrusted input. A runnable implementation must
            be reviewed and bundled as trusted local code. Remote scripts and executable
            code inside JSON are not accepted.
          </p>
          <Link
            href="https://github.com/PrathamRanka/InferenceLab/blob/main/docs/ecosystem/lab-sdk.md"
            target="_blank"
          >
            Read the Lab SDK contribution contract
          </Link>
        </div>
      </section>
    </main>
  );
}
