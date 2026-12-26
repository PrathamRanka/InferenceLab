"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, FlaskConical, RotateCcw } from "lucide-react";
import { estimateKvCacheMemory, estimateModelMemory, formatBytes } from "@inferencelab/simulation-core";

type Experiment = "weights" | "kv-cache";
const defaults = { parameters: 8, weightBits: 16, layers: 32, sequences: 8, context: 2048, kvHeads: 8, headDimension: 128, kvBits: 16 };

export default function PlaygroundPage() {
  const [experiment, setExperiment] = useState<Experiment>("weights");
  const [parameters, setParameters] = useState(defaults.parameters);
  const [weightBits, setWeightBits] = useState(defaults.weightBits);
  const [layers, setLayers] = useState(defaults.layers);
  const [sequences, setSequences] = useState(defaults.sequences);
  const [context, setContext] = useState(defaults.context);
  const [kvHeads, setKvHeads] = useState(defaults.kvHeads);
  const [headDimension, setHeadDimension] = useState(defaults.headDimension);
  const [kvBits, setKvBits] = useState(defaults.kvBits);

  const result = useMemo(() => experiment === "weights"
    ? estimateModelMemory(parameters * 1e9, weightBits)
    : estimateKvCacheMemory({ layers, sequences, contextLength: context, kvHeads, headDimension, bitsPerElement: kvBits }),
  [experiment, parameters, weightBits, layers, sequences, context, kvHeads, headDimension, kvBits]);

  function reset() {
    setParameters(defaults.parameters); setWeightBits(defaults.weightBits);
    setLayers(defaults.layers); setSequences(defaults.sequences); setContext(defaults.context);
    setKvHeads(defaults.kvHeads); setHeadDimension(defaults.headDimension); setKvBits(defaults.kvBits);
  }

  return <main className="module-layout">
    <header className="module-header"><Link className="brand" href="/"><span className="brand-mark"><FlaskConical size={16} /></span><span>inference<span className="brand-light">lab</span></span></Link><Link className="back-link" href="/"><ArrowLeft size={14} /> Overview</Link></header>
    <section className="module-content playground-page">
      <div className="eyebrow">OPEN PLAYGROUND / EXPERIMENT WORKSPACE</div>
      <div className="module-title-row"><span>LAB 00</span><h1>Pick a concept. Change the system.</h1></div>
      <p className="module-lead">A small open workspace for running the currently available memory experiments. More labs will appear here as their models and tests are implemented.</p>
      <div className="playground-toolbar">
        <label htmlFor="experiment-select">CHOOSE AN EXPERIMENT</label>
        <select id="experiment-select" value={experiment} onChange={(event) => setExperiment(event.target.value as Experiment)}>
          <option value="weights">Model weight memory</option>
          <option value="kv-cache">KV cache memory</option>
        </select>
        <button type="button" className="reset-button" onClick={reset}><RotateCcw size={14} /> Reset inputs</button>
      </div>
      <div className="playground-workspace">
        <section className="playground-panel">
          <div className="control-heading"><span>EXPERIMENT INPUTS</span><span>EDITABLE</span></div>
          {experiment === "weights" ? <>
            <label className="field-label" htmlFor="play-params">Model parameters <strong>{parameters}B</strong></label>
            <input id="play-params" type="range" min="1" max="70" value={parameters} onChange={(event) => setParameters(Number(event.target.value))} />
            <div className="range-labels"><span>1B</span><span>70B</span></div>
            <label className="field-label" htmlFor="play-weight-bits">Weight precision</label>
            <select id="play-weight-bits" value={weightBits} onChange={(event) => setWeightBits(Number(event.target.value))}><option value="32">FP32 · 32 bit</option><option value="16">FP16/BF16 · 16 bit</option><option value="8">INT8 · 8 bit</option><option value="4">INT4 · 4 bit</option></select>
          </> : <>
            <label className="field-label" htmlFor="play-layers">Transformer layers <strong>{layers}</strong></label><input id="play-layers" type="range" min="8" max="96" step="4" value={layers} onChange={(event) => setLayers(Number(event.target.value))} />
            <label className="field-label" htmlFor="play-sequences">Active sequences <strong>{sequences}</strong></label><input id="play-sequences" type="range" min="1" max="128" value={sequences} onChange={(event) => setSequences(Number(event.target.value))} />
            <label className="field-label" htmlFor="play-context">Context length <strong>{context.toLocaleString("en-US")}</strong></label><input id="play-context" type="range" min="256" max="32768" step="256" value={context} onChange={(event) => setContext(Number(event.target.value))} />
            <label className="field-label" htmlFor="play-heads">KV heads <strong>{kvHeads}</strong></label><input id="play-heads" type="range" min="1" max="32" value={kvHeads} onChange={(event) => setKvHeads(Number(event.target.value))} />
            <label className="field-label" htmlFor="play-dim">Head dimension</label><select id="play-dim" value={headDimension} onChange={(event) => setHeadDimension(Number(event.target.value))}><option value="64">64</option><option value="80">80</option><option value="96">96</option><option value="128">128</option><option value="192">192</option><option value="256">256</option></select>
            <label className="field-label" htmlFor="play-kv-bits">KV precision</label><select id="play-kv-bits" value={kvBits} onChange={(event) => setKvBits(Number(event.target.value))}><option value="32">FP32 · 32 bit</option><option value="16">FP16/BF16 · 16 bit</option><option value="8">INT8 · 8 bit</option></select>
          </>}
        </section>
        <section className="playground-panel playground-output">
          <div className="control-heading"><span>CALCULATED RESULT</span><span>ANALYTICAL ESTIMATE</span></div>
          <div className="playground-result"><span>{experiment === "weights" ? "RAW MODEL WEIGHT STORAGE" : "DENSE DECODER KV CACHE"}</span><strong>{formatBytes(result)}</strong><small>{(result / 1024 ** 3).toFixed(3)} GiB</small></div>
          <div className="playground-explain"><h2>What this tells you</h2><p>{experiment === "weights" ? "Weight storage scales linearly with parameter count and bit width. This is raw storage only. Quantization metadata and runtime allocations are not included." : "KV cache grows linearly with layers, active sequences, context length, KV heads, head dimension and bytes per element. This estimate assumes dense allocation for keys and values."}</p></div>
          <div className="playground-formula"><span>FORMULA</span><code>{experiment === "weights" ? "parameters × bits per parameter ÷ 8" : "2 × layers × sequences × context × KV heads × head dimension × bits ÷ 8"}</code></div>
        </section>
      </div>
      <div className="playground-footnote">No GPU is used. This result is calculated locally from the inputs above and is not a measured benchmark.</div>
      <Link className="text-link" href="/gpu/memory">Open the full GPU memory lab <ArrowRight size={14} /></Link>
    </section>
  </main>;
}
