"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Cpu } from "lucide-react";
import {
  calculateRoofline,
  comparePrecision,
  estimateCoalescing,
  estimateOccupancy,
  estimateTiledMatmul,
  MEMORY_HIERARCHY,
} from "@inferencelab/simulation-core";

export default function GpuArchitecturePage() {
  const [params, setParams] = useState(8),
    [peak, setPeak] = useState(300),
    [bandwidth, setBandwidth] = useState(2000),
    [intensity, setIntensity] = useState(80);
  const [regs, setRegs] = useState(48),
    [shared, setShared] = useState(32),
    [tile, setTile] = useState(64),
    [stride, setStride] = useState(1);
  const formats = useMemo(() => comparePrecision(params * 1e9), [params]);
  const roof = useMemo(
    () =>
      calculateRoofline({
        peakFlops: peak * 1e12,
        bandwidthBytesPerSecond: bandwidth * 1e9,
        arithmeticIntensity: intensity,
      }),
    [peak, bandwidth, intensity],
  );
  const occ = useMemo(
    () =>
      estimateOccupancy({
        registersPerSm: 65536,
        sharedMemoryBytesPerSm: 100 * 1024,
        maxWarpsPerSm: 64,
        registersPerThread: regs,
        sharedMemoryBytesPerBlock: shared * 1024,
        threadsPerBlock: 256,
        maxBlocksPerSm: 16,
      }),
    [regs, shared],
  );
  const mm = useMemo(
    () =>
      estimateTiledMatmul({
        m: 4096,
        n: 4096,
        k: 4096,
        tileM: tile,
        tileN: tile,
        tileK: 32,
        elementBytes: 2,
      }),
    [tile],
  );
  const coal = useMemo(() => estimateCoalescing(32, 4, stride), [stride]);
  return (
    <main className="module-layout">
      <header className="module-header">
        <Link className="brand" href="/">
          <span className="brand-mark">
            <Cpu size={16} />
          </span>
          <span>
            inference<span className="brand-light">lab</span>
          </span>
        </Link>
        <Link className="back-link" href="/">
          <ArrowLeft size={14} /> Overview
        </Link>
      </header>
      <section className="module-content memory-page">
        <div className="eyebrow">PHASE 2 / GPU, MEMORY AND CUDA</div>
        <div className="module-title-row">
          <span>GPU-01 → 11</span>
          <h1>Understand the hardware bottleneck.</h1>
        </div>
        <p className="module-lead">
          Explore precision, memory hierarchy, bandwidth, compute ceilings,
          occupancy and tiled memory access. These are analytical teaching
          models, not measurements from your GPU.
        </p>
        <div className="architecture-panel">
          <div className="architecture-panel-head">
            <span>WEIGHT STORAGE BY PRECISION</span>
            <span>MODEL SIZE · {params}B</span>
          </div>
          <label className="field-label" htmlFor="gpu-params">
            Parameters <strong>{params}B</strong>
          </label>
          <input
            id="gpu-params"
            type="range"
            min="1"
            max="70"
            value={params}
            onChange={(e) => setParams(Number(e.target.value))}
          />
          <div className="memory-breakdown">
            {formats.map((f) => (
              <div className="breakdown-row" key={f.name}>
                <span>{f.name}</span>
                <strong>{f.gib.toFixed(2)} GiB</strong>
              </div>
            ))}
          </div>
          <p className="llm-disclosure">
            FP16 and BF16 have equal storage but different exponent/mantissa
            layouts. INT8/INT4 figures exclude scales, zero-points, packing
            padding and runtime buffers.
          </p>
        </div>
        <div className="architecture-panel">
          <div className="architecture-panel-head">
            <span>ROOFLINE MODEL</span>
            <span>USER-DEFINED PEAKS</span>
          </div>
          <div className="experiment-controls">
            <label className="experiment-control">
              Peak compute (TFLOP/s)<strong>{peak}</strong>
              <input
                type="range"
                min="10"
                max="2000"
                value={peak}
                onChange={(e) => setPeak(+e.target.value)}
              />
            </label>
            <label className="experiment-control">
              Memory bandwidth (GB/s)<strong>{bandwidth}</strong>
              <input
                type="range"
                min="100"
                max="8000"
                step="50"
                value={bandwidth}
                onChange={(e) => setBandwidth(+e.target.value)}
              />
            </label>
            <label className="experiment-control">
              Arithmetic intensity (FLOP/byte)<strong>{intensity}</strong>
              <input
                type="range"
                min="1"
                max="500"
                value={intensity}
                onChange={(e) => setIntensity(+e.target.value)}
              />
            </label>
          </div>
          <div className="experiment-metrics">
            <div className="experiment-metric">
              <span>BOTTLENECK</span>
              <strong>
                {roof.bound === "memory" ? "Memory-bound" : "Compute-bound"}
              </strong>
            </div>
            <div className="experiment-metric">
              <span>RIDGE POINT</span>
              <strong>{roof.ridgePointFlopsPerByte.toFixed(1)} FLOP/B</strong>
            </div>
            <div className="experiment-metric">
              <span>ATTAINABLE CEILING</span>
              <strong>
                {(roof.attainableFlops / 1e12).toFixed(2)} TFLOP/s
              </strong>
            </div>
          </div>
          <p className="llm-disclosure">
            Roofline upper bound = min(peak compute, bandwidth × arithmetic
            intensity). Values are supplied assumptions, not a device profile.
          </p>
        </div>
        <div className="architecture-panel">
          <div className="architecture-panel-head">
            <span>OCCUPANCY AND RESOURCE PRESSURE</span>
            <span>ONE ILLUSTRATIVE SM</span>
          </div>
          <label className="experiment-control">
            Registers per thread<strong>{regs}</strong>
            <input
              type="range"
              min="16"
              max="128"
              step="8"
              value={regs}
              onChange={(e) => setRegs(+e.target.value)}
            />
          </label>
          <label className="experiment-control">
            Shared memory per block (KiB)<strong>{shared}</strong>
            <input
              type="range"
              min="1"
              max="96"
              value={shared}
              onChange={(e) => setShared(+e.target.value)}
            />
          </label>
          <div className="experiment-metrics">
            <div className="experiment-metric">
              <span>ESTIMATED OCCUPANCY</span>
              <strong>{(occ.occupancy * 100).toFixed(0)}%</strong>
            </div>
            <div className="experiment-metric">
              <span>ACTIVE WARPS</span>
              <strong>{occ.activeWarps}</strong>
            </div>
            <div className="experiment-metric">
              <span>LIMITING RESOURCE</span>
              <strong>{occ.limitingResource}</strong>
            </div>
          </div>
          <p className="llm-disclosure">
            Uses an illustrative SM resource budget (65,536 registers, 100 KiB
            shared memory, 64 warps). Real architectures vary.
          </p>
        </div>
        <div className="architecture-panel">
          <div className="architecture-panel-head">
            <span>GEMM TILING AND COALESCING</span>
            <span>MEMORY REUSE</span>
          </div>
          <label className="experiment-control">
            Square tile edge<strong>{tile}</strong>
            <input
              type="range"
              min="16"
              max="128"
              step="16"
              value={tile}
              onChange={(e) => setTile(+e.target.value)}
            />
          </label>
          <div className="experiment-metrics">
            <div className="experiment-metric">
              <span>NUMBER OF TILES</span>
              <strong>{mm.totalTiles.toLocaleString()}</strong>
            </div>
            <div className="experiment-metric">
              <span>ESTIMATED REUSE FACTOR</span>
              <strong>{mm.reuseFactor.toFixed(1)}×</strong>
            </div>
          </div>
          <label className="experiment-control">
            Lane stride (elements)<strong>{stride}</strong>
            <input
              type="range"
              min="1"
              max="16"
              value={stride}
              onChange={(e) => setStride(+e.target.value)}
            />
          </label>
          <div className="experiment-metrics">
            <div className="experiment-metric">
              <span>COALESCING</span>
              <strong>{coal.coalesced ? "Contiguous" : "Strided"}</strong>
            </div>
            <div className="experiment-metric">
              <span>TRANSACTION UTILIZATION</span>
              <strong>{(coal.utilization * 100).toFixed(1)}%</strong>
            </div>
          </div>
          <p className="llm-disclosure">
            Tiling estimates reuse opportunity, not runtime. Coalescing is a
            simplified 32-lane, 128-byte transaction model.
          </p>
        </div>
        <div className="architecture-panel">
          <div className="architecture-panel-head">
            <span>GPU MEMORY HIERARCHY</span>
            <span>FAST → LARGE</span>
          </div>
          {MEMORY_HIERARCHY.map((m, i) => (
            <div className="component-row" key={m.name}>
              <span className="component-index">0{i + 1}</span>
              <div>
                <h2>{m.name}</h2>
                <p>
                  {m.role}. Capacity: {m.relativeCapacity}. Latency: {m.latency}
                  . Scope: {m.scope}.
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="architecture-panel">
          <div className="architecture-panel-head">
            <span>KERNEL CONCEPTS</span>
            <span>CONCEPTUAL GUIDES</span>
          </div>
          <div className="component-list">
            {[
              [
                "Matrix multiplication",
                "A tile computes a block of C = A × B. Reusing A and B tiles reduces repeated HBM reads.",
              ],
              [
                "Memory coalescing",
                "Adjacent lanes should access adjacent addresses so a warp can use fewer memory transactions.",
              ],
              [
                "FlashAttention",
                "Tiles Q, K and V through on-chip memory and avoids materializing the full attention matrix in HBM.",
              ],
              [
                "Kernel fusion",
                "Combines operations to reduce launches and intermediate tensor reads/writes. Fusion can increase register pressure.",
              ],
              [
                "CUDA execution",
                "Threads form warps, warps form thread blocks, and blocks are scheduled on streaming multiprocessors.",
              ],
            ].map(([name, desc]) => (
              <div className="component-row" key={name}>
                <div>
                  <h2>{name}</h2>
                  <p>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
