"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Download,
  FlaskConical,
  Link2,
  Play,
  RotateCcw,
  Save,
  Upload,
} from "lucide-react";
import {
  calculateExperiment,
  experimentRegistry,
  formatMetric,
  getChallengeGuidance,
  getExperiment,
  normalizeExperimentConfig,
} from "@/lib/experiment-registry";
import type {
  ExperimentValues,
  OptimizationResult,
} from "@inferencelab/simulation-core";

interface SavedConfiguration {
  name: string;
  experimentId: string;
  values: ExperimentValues;
}
interface RunRecord {
  id: string;
  experimentId: string;
  experimentTitle: string;
  values: ExperimentValues;
  result: OptimizationResult;
  createdAt: string;
}
interface ConfigFile {
  schemaVersion: 1;
  experimentId: string;
  values: ExperimentValues;
}

function downloadText(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function PlaygroundPage() {
  const [experimentId, setExperimentId] = useState("weights");
  const [values, setValues] = useState<ExperimentValues>(
    experimentRegistry[0].defaults,
  );
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [resultValues, setResultValues] = useState<ExperimentValues | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [preset, setPreset] = useState("");
  const [saveName, setSaveName] = useState("");
  const [saved, setSaved] = useState<SavedConfiguration[]>([]);
  const [history, setHistory] = useState<RunRecord[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const experiment = getExperiment(experimentId);
  const isStale =
    result !== null && JSON.stringify(values) !== JSON.stringify(resultValues);
  const categories = ["All", "Memory", "Optimization", "Serving"];
  const challengeGuidance = getChallengeGuidance(experimentId);
  const chartMaximum = result
    ? Math.max(1, ...result.metrics.map((metric) => Math.abs(metric.value)))
    : 1;
  const filtered = useMemo(
    () =>
      experimentRegistry.filter(
        (item) =>
          (category === "All" || item.category === category) &&
          `${item.title} ${item.description} ${item.tags.join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [category, query],
  );
  const selectOptions = filtered.some((item) => item.id === experimentId)
    ? filtered
    : [experiment, ...filtered];

  useEffect(() => {
    try {
      const storedSaved = localStorage.getItem("inferencelab:saved-experiments:v1");
      const storedHistory = localStorage.getItem("inferencelab:run-history:v1");
      const storedCompleted = localStorage.getItem(
        "inferencelab:completed-experiments:v1",
      );

      if (storedSaved) {
        const parsedSaved = JSON.parse(storedSaved) as unknown;
        if (Array.isArray(parsedSaved)) {
          const validSaved = parsedSaved.flatMap((item) => {
            if (!item || typeof item !== "object") return [];
            const candidate = item as Record<string, unknown>;
            if (typeof candidate.name !== "string") return [];
            try {
              const normalized = normalizeExperimentConfig({
                experimentId: candidate.experimentId,
                values: candidate.values,
              });
              return [
                {
                  name: candidate.name,
                  experimentId: normalized.experimentId,
                  values: normalized.values,
                },
              ];
            } catch {
              return [];
            }
          });
          setSaved(validSaved);
        }
      }

      if (storedHistory) {
        const parsedHistory = JSON.parse(storedHistory) as unknown;
        if (Array.isArray(parsedHistory)) {
          setHistory(
            parsedHistory.filter((item): item is RunRecord =>
              Boolean(
                item &&
                typeof item === "object" &&
                typeof (item as RunRecord).id === "string" &&
                typeof (item as RunRecord).experimentId === "string" &&
                experimentRegistry.some(
                  (definition) => definition.id === (item as RunRecord).experimentId,
                ) &&
                Array.isArray((item as RunRecord).result?.metrics),
              ),
            ),
          );
        }
      }

      if (storedCompleted) {
        const parsedCompleted = JSON.parse(storedCompleted) as unknown;
        if (Array.isArray(parsedCompleted)) {
          setCompletedIds(
            parsedCompleted.filter(
              (id): id is string =>
                typeof id === "string" &&
                experimentRegistry.some((definition) => definition.id === id),
            ),
          );
        }
      }

      const params = new URLSearchParams(window.location.search);
      const sharedId = params.get("experiment");
      const sharedValues = params.get("config");
      if (sharedId && sharedValues) {
        const normalized = normalizeExperimentConfig({
          schemaVersion: Number(params.get("schema") ?? 0),
          experimentId: sharedId,
          values: JSON.parse(sharedValues),
        });
        setExperimentId(normalized.experimentId);
        setValues(normalized.values);
        if (normalized.migrated) {
          setError(
            "Loaded a legacy share link and upgraded its settings to the current schema.",
          );
        }
      }
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "A saved or shared configuration could not be loaded. The default experiment is still available.",
      );
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("inferencelab:saved-experiments:v1", JSON.stringify(saved));
  }, [saved, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(
      "inferencelab:run-history:v1",
      JSON.stringify(history.slice(0, 30)),
    );
  }, [history, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(
      "inferencelab:completed-experiments:v1",
      JSON.stringify(completedIds),
    );
  }, [completedIds, ready]);

  function selectExperiment(id: string) {
    const next = getExperiment(id);
    setExperimentId(id);
    setValues({ ...next.defaults });
    setPreset("");
    setResult(null);
    setResultValues(null);
    setError("");
    setNotice("");
  }

  function updateValue(key: string, value: number) {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
    setNotice("");
  }

  function runExperiment() {
    try {
      const nextResult = calculateExperiment(experimentId, values);
      setResult(nextResult);
      setResultValues({ ...values });
      setError("");
      setNotice("");
      const record: RunRecord = {
        id: `run-${Date.now()}-${history.length}`,
        experimentId,
        experimentTitle: experiment.title,
        values: { ...values },
        result: nextResult,
        createdAt: new Date().toISOString(),
      };
      setHistory((current) => [record, ...current].slice(0, 30));
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The experiment could not run with these settings.",
      );
      setResult(null);
      setResultValues(null);
    }
  }

  function resetExperiment() {
    setValues({ ...experiment.defaults });
    setPreset("");
    setResult(null);
    setResultValues(null);
    setError("");
    setNotice("");
  }

  function applyPreset(name: string) {
    const selected = experiment.presets.find((item) => item.name === name);
    if (!selected) return;
    setValues({ ...experiment.defaults, ...selected.values });
    setPreset(name);
    setResult(null);
    setResultValues(null);
    setError("");
    setNotice("");
  }

  function exportConfiguration() {
    const config: ConfigFile = { schemaVersion: 1, experimentId, values };
    downloadText(
      `inferencelab-${experimentId}-config.json`,
      JSON.stringify(config, null, 2),
      "application/json",
    );
    setError("");
    setNotice("Configuration exported.");
  }

  function importConfiguration(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const normalized = normalizeExperimentConfig(
          JSON.parse(String(reader.result)) as unknown,
        );
        setExperimentId(normalized.experimentId);
        setValues(normalized.values);
        setPreset("");
        setResult(null);
        setResultValues(null);
        setError("");
        setNotice(
          normalized.migrated
            ? "Imported a legacy configuration and upgraded it to schema v1."
            : "Configuration imported and validated.",
        );
      } catch (caught) {
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not import this configuration.",
        );
      }
    };
    reader.onerror = () => setError("Could not read the selected configuration file.");
    reader.readAsText(file);
  }

  async function shareConfiguration() {
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("experiment", experimentId);
    url.searchParams.set("schema", "1");
    url.searchParams.set("config", JSON.stringify(values));
    try {
      await navigator.clipboard.writeText(url.toString());
      setError("");
      setNotice("Shareable configuration link copied.");
    } catch {
      setNotice("");
      setError("Clipboard access was blocked. Export the JSON configuration instead.");
    }
  }

  function saveConfiguration() {
    const name = saveName.trim();
    if (!name) {
      setNotice("");
      setError("Give this configuration a name before saving.");
      return;
    }
    setSaved((current) =>
      [
        { name, experimentId, values: { ...values } },
        ...current.filter((item) => item.name !== name),
      ].slice(0, 30),
    );
    setSaveName("");
    setError("");
    setNotice("Configuration saved on this device.");
  }

  function exportRun(record: RunRecord, format: "json" | "csv") {
    if (format === "json") {
      downloadText(
        `${record.id}.json`,
        JSON.stringify(record, null, 2),
        "application/json",
      );
      return;
    }
    const rows = [
      ["metric", "value", "unit"],
      ...record.result.metrics.map((metric) => [
        metric.label,
        String(metric.value),
        metric.unit,
      ]),
    ];
    const csv = rows
      .map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(","))
      .join("\n");
    downloadText(`${record.id}.csv`, csv, "text/csv");
  }

  const comparedRuns = history.filter((record) => compareIds.includes(record.id));

  if (!ready) {
    return (
      <main className="module-layout">
        <section
          className="module-content playground-loading"
          aria-busy="true"
          aria-live="polite"
        >
          <span className="eyebrow">OPEN PLAYGROUND / WORKSPACE</span>
          <div className="loading-title-line" />
          <div className="loading-copy-line" />
          <div className="loading-grid">
            <div className="loading-card">
              <i />
              <i />
              <i />
            </div>
            <div className="loading-card">
              <i />
              <i />
              <i />
            </div>
          </div>
          <span className="sr-only">Restoring saved experiments</span>
        </section>
      </main>
    );
  }

  return (
    <main className="module-layout">
      <header className="module-header">
        <Link className="brand" href="/">
          <span className="brand-mark">
            <FlaskConical size={16} />
          </span>
          <span>
            inference<span className="brand-light">lab</span>
          </span>
        </Link>
        <Link className="back-link" href="/">
          <ArrowLeft size={14} /> Overview
        </Link>
      </header>
      <section className="module-content open-playground">
        <div className="eyebrow">OPEN PLAYGROUND / EXPERIMENT WORKSPACE</div>
        <div className="module-title-row">
          <span>LAB 00</span>
          <h1>Pick a concept. Change the system.</h1>
        </div>
        <p className="module-lead">
          One workbench for memory, quantization, speculative decoding, caching, adapter
          routing and serving trade-offs. Each experiment exposes its assumptions and
          runs locally in your browser.
        </p>

        <section
          className="learning-progress"
          aria-labelledby="learning-progress-title"
        >
          <div>
            <span className="section-kicker">YOUR BROWSER-LOCAL PROGRESS</span>
            <h2 id="learning-progress-title">Experiment challenges</h2>
            <p>
              {completedIds.length} of {experimentRegistry.length} challenges completed
              on this device.
            </p>
          </div>
          <progress
            aria-label="Experiment challenge completion"
            value={completedIds.length}
            max={experimentRegistry.length}
          />
        </section>

        <div className="experiment-discovery">
          <label className="experiment-search">
            <span className="sr-only">Search experiments</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search experiments or concepts..."
            />
          </label>
          <label className="sr-only" htmlFor="experiment-category">
            Filter experiment category
          </label>
          <select
            id="experiment-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <label className="sr-only" htmlFor="experiment-select">
            Choose experiment
          </label>
          <select
            id="experiment-select"
            value={experimentId}
            onChange={(event) => selectExperiment(event.target.value)}
          >
            {selectOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.category} · {item.title}
              </option>
            ))}
          </select>
        </div>
        <div className="experiment-tags">
          {experiment.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
          <span className="experiment-fidelity">{experiment.fidelity}</span>
        </div>
        <div className="experiment-workspace">
          <section className="playground-panel experiment-controls">
            <div className="control-heading">
              <span>CONFIGURATION</span>
              <span>EDITABLE INPUTS</span>
            </div>
            <h2>{experiment.title}</h2>
            <p className="experiment-description">{experiment.description}</p>
            {experiment.controls.map((control) => (
              <label className="experiment-control" key={control.key}>
                <span>
                  {control.label}
                  <strong>
                    {values[control.key]?.toLocaleString("en-US")}
                    {control.unit ? ` ${control.unit}` : ""}
                  </strong>
                </span>
                {control.type === "range" ? (
                  <input
                    type="range"
                    min={control.min}
                    max={control.max}
                    step={control.step ?? 1}
                    value={values[control.key]}
                    onChange={(event) =>
                      updateValue(control.key, Number(event.target.value))
                    }
                  />
                ) : (
                  <select
                    value={values[control.key]}
                    onChange={(event) =>
                      updateValue(control.key, Number(event.target.value))
                    }
                  >
                    {control.options?.map((option) => (
                      <option value={option.value} key={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                )}
              </label>
            ))}
            <div className="experiment-preset-row">
              <label htmlFor="experiment-preset">PRESET</label>
              <select
                id="experiment-preset"
                value={preset}
                onChange={(event) => applyPreset(event.target.value)}
              >
                <option value="">Choose a preset</option>
                {experiment.presets.map((item) => (
                  <option value={item.name} key={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="experiment-actions">
              <button
                className="button button-primary"
                type="button"
                onClick={runExperiment}
              >
                <Play size={14} /> Run experiment
              </button>
              <button className="reset-button" type="button" onClick={resetExperiment}>
                <RotateCcw size={13} /> Reset
              </button>
            </div>
            <div className="config-actions">
              <button type="button" onClick={exportConfiguration}>
                <Download size={13} /> Export config
              </button>
              <label>
                <Upload size={13} /> Import config
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={(event) => importConfiguration(event.target.files?.[0])}
                />
              </label>
              <button type="button" onClick={shareConfiguration}>
                <Link2 size={13} /> Copy share link
              </button>
            </div>
          </section>

          <section className="playground-panel experiment-results" aria-live="polite">
            <div className="control-heading">
              <span>EXPERIMENT OUTPUT</span>
              <span>{experiment.fidelity.toUpperCase()}</span>
            </div>
            <div className="experiment-objective">
              <span>OBJECTIVE</span>
              <p>{experiment.objective}</p>
            </div>
            {error && (
              <p className="experiment-message" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="experiment-success" role="status">
                {notice}
              </p>
            )}
            {!result && (
              <div className="experiment-empty">
                <FlaskConical size={22} />
                <strong>Ready when you are.</strong>
                <p>Change the inputs and run the experiment to calculate results.</p>
              </div>
            )}
            {result && (
              <>
                {isStale && (
                  <p className="experiment-stale" role="status">
                    Inputs changed. Run again to update these results.
                  </p>
                )}
                <div className="experiment-metrics">
                  {result.metrics.map((metric) => (
                    <div className="experiment-metric" key={metric.label}>
                      <span>{metric.label}</span>
                      <strong>{formatMetric(metric)}</strong>
                    </div>
                  ))}
                </div>
                <section className="metric-chart" aria-labelledby="metric-chart-title">
                  <h3 id="metric-chart-title">Relative metric view</h3>
                  <div
                    className="metric-chart-bars"
                    role="img"
                    aria-label={result.metrics
                      .map((metric) => `${metric.label}: ${formatMetric(metric)}`)
                      .join(". ")}
                  >
                    {result.metrics.map((metric) => (
                      <div className="metric-chart-row" key={metric.label}>
                        <span>{metric.label}</span>
                        <div className="metric-chart-track" aria-hidden="true">
                          <div
                            className="metric-chart-fill"
                            style={{
                              width: `${Math.max(2, (Math.abs(metric.value) / chartMaximum) * 100)}%`,
                            }}
                          />
                        </div>
                        <strong>{formatMetric(metric)}</strong>
                      </div>
                    ))}
                  </div>
                  <ul className="sr-only" aria-label="Metric chart textual data">
                    {result.metrics.map((metric) => (
                      <li key={metric.label}>
                        {metric.label}: {formatMetric(metric)}
                      </li>
                    ))}
                  </ul>
                  <p className="playground-footnote">
                    Bars compare relative magnitudes only. Units differ between metrics,
                    so use the labelled values rather than comparing unlike units.
                  </p>
                </section>
                <div className="experiment-explanation">
                  <h3>Why this matters</h3>
                  <p>{result.explanation}</p>
                </div>
                <div className="experiment-formula">
                  <span>MODEL / FORMULA</span>
                  <code>{result.formula}</code>
                </div>
              </>
            )}
            <div className="experiment-challenge">
              <span>GUIDED CHALLENGE</span>
              <p>{experiment.challenge}</p>
              <details>
                <summary>Reveal a hint</summary>
                <p>{challengeGuidance.hint}</p>
              </details>
              <details>
                <summary>What should I observe?</summary>
                <p>{challengeGuidance.expectedObservation}</p>
              </details>
              <button
                type="button"
                className="reset-button"
                aria-pressed={completedIds.includes(experimentId)}
                onClick={() =>
                  setCompletedIds((current) =>
                    current.includes(experimentId)
                      ? current.filter((id) => id !== experimentId)
                      : [...current, experimentId],
                  )
                }
              >
                {completedIds.includes(experimentId)
                  ? "Mark challenge as incomplete"
                  : "Mark challenge complete"}
              </button>
            </div>
          </section>
        </div>

        <section className="experiment-saved-section">
          <div className="experiment-section-heading">
            <div>
              <span className="section-kicker">BROWSER-LOCAL</span>
              <h2>Save a configuration</h2>
            </div>
            <span>STAYS ON THIS DEVICE</span>
          </div>
          <div className="save-config-row">
            <label className="sr-only" htmlFor="save-config-name">
              Configuration name
            </label>
            <input
              id="save-config-name"
              value={saveName}
              onChange={(event) => setSaveName(event.target.value)}
              placeholder="Name this experiment"
            />
            <button type="button" className="reset-button" onClick={saveConfiguration}>
              <Save size={13} /> Save current inputs
            </button>
          </div>
          {saved.length === 0 && (
            <div className="saved-empty-state">
              <Save size={18} />
              <strong>No saved configurations yet</strong>
              <p>
                Name your current inputs and save them here to reuse later on this
                device.
              </p>
            </div>
          )}
          {saved.length > 0 && (
            <div className="saved-config-list">
              {saved.map((item) => (
                <div key={item.name}>
                  <button
                    type="button"
                    onClick={() => {
                      selectExperiment(item.experimentId);
                      setValues(item.values);
                    }}
                  >
                    {item.name}
                    <small>{getExperiment(item.experimentId).title}</small>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete saved configuration ${item.name}`}
                    onClick={() =>
                      setSaved((current) =>
                        current.filter((savedItem) => savedItem.name !== item.name),
                      )
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
          <p className="playground-footnote">
            Saved configurations and run history stay in local storage on this device.
            They are not uploaded or synced.
          </p>
        </section>

        <section className="experiment-saved-section">
          <div className="experiment-section-heading">
            <div>
              <span className="section-kicker">REPRODUCIBILITY</span>
              <h2>Run history</h2>
            </div>
            <span>{history.length} / 30 RECENT RUNS</span>
          </div>
          {history.length === 0 && (
            <p className="experiment-empty-inline">
              Run an experiment to create a history entry.
            </p>
          )}
          {history.length > 0 && (
            <div className="run-history-list">
              {history.map((record) => (
                <div className="run-history-row" key={record.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={compareIds.includes(record.id)}
                      onChange={(event) =>
                        setCompareIds((current) =>
                          event.target.checked
                            ? [...current, record.id]
                            : current.filter((id) => id !== record.id),
                        )
                      }
                    />
                    <span>
                      <strong>{record.experimentTitle}</strong>
                      <small>{new Date(record.createdAt).toLocaleString()}</small>
                    </span>
                  </label>
                  <div>
                    <button type="button" onClick={() => exportRun(record, "json")}>
                      JSON
                    </button>
                    <button type="button" onClick={() => exportRun(record, "csv")}>
                      CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        selectExperiment(record.experimentId);
                        setValues(record.values);
                        setResult(record.result);
                        setResultValues(record.values);
                      }}
                    >
                      Load
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {comparedRuns.length > 1 && (
            <div className="run-compare">
              <h3>Compare selected runs</h3>
              <div className="compare-table">
                <div
                  className="compare-row compare-head"
                  style={{
                    gridTemplateColumns: `minmax(120px, 1fr) repeat(${comparedRuns.length}, minmax(100px, 1fr))`,
                  }}
                >
                  <span>RUN</span>
                  {comparedRuns.map((record) => (
                    <strong key={record.id}>{record.experimentTitle}</strong>
                  ))}
                </div>
                {Array.from(
                  new Set(
                    comparedRuns.flatMap((record) =>
                      record.result.metrics.map((metric) => metric.label),
                    ),
                  ),
                ).map((metricLabel) => (
                  <div
                    className="compare-row"
                    key={metricLabel}
                    style={{
                      gridTemplateColumns: `minmax(120px, 1fr) repeat(${comparedRuns.length}, minmax(100px, 1fr))`,
                    }}
                  >
                    <span>{metricLabel}</span>
                    {comparedRuns.map((record) => {
                      const metric = record.result.metrics.find(
                        (item) => item.label === metricLabel,
                      );
                      return (
                        <strong key={record.id}>
                          {metric ? formatMetric(metric) : "—"}
                        </strong>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}
          <button
            type="button"
            className="reset-button clear-history"
            onClick={() => {
              setHistory([]);
              setCompareIds([]);
            }}
          >
            Clear run history
          </button>
        </section>
        <div className="playground-footnote">
          All results are analytical teaching estimates. No GPU kernels or inference
          engine are executed, and no performance claim is a measured benchmark.
        </div>
      </section>
    </main>
  );
}
