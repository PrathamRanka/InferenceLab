"use client";

import { useMemo, useState } from "react";
import { Cpu, Grid3X3, Info, MemoryStick } from "lucide-react";

export function KernelExplorer() {
  const [threadsPerBlock, setThreadsPerBlock] = useState(128);
  const [elements, setElements] = useState(1024);
  const [stride, setStride] = useState(1);
  const [bytesPerElement, setBytesPerElement] = useState(4);

  const blocks = Math.ceil(elements / threadsPerBlock);
  const activeThreads = elements % threadsPerBlock || threadsPerBlock;
  const { transactions, efficiency } = useMemo(() => {
    const lanes = Math.min(32, threadsPerBlock);
    const idealTransactions = Math.ceil((lanes * bytesPerElement) / 128);
    const actualTransactions = Math.ceil(
      ((lanes - 1) * stride * bytesPerElement + bytesPerElement) / 128,
    );
    return {
      transactions: actualTransactions,
      efficiency: Math.min(
        100,
        Math.round((idealTransactions / actualTransactions) * 100),
      ),
    };
  }, [threadsPerBlock, stride, bytesPerElement]);

  return (
    <section className="kernel-lab" aria-labelledby="kernel-lab-title">
      <div className="kernel-lab-heading">
        <div>
          <span className="section-kicker">INTERACTIVE LAB / 01</span>
          <h2 id="kernel-lab-title">Map work onto a GPU</h2>
          <p>
            Change the workload and see how CUDA-style blocks and warps cover it. This
            is a teaching model, not a hardware benchmark.
          </p>
        </div>
        <span className="kernel-model-tag">
          <Cpu size={14} /> EXECUTION MODEL
        </span>
      </div>
      <div className="kernel-controls">
        <label>
          <span>
            Elements to process <strong>{elements.toLocaleString()}</strong>
          </span>
          <input
            type="range"
            min="128"
            max="8192"
            step="128"
            value={elements}
            onChange={(e) => setElements(Number(e.target.value))}
          />
          <small>
            128 <span>8,192</span>
          </small>
        </label>
        <label>
          <span>
            Threads per block <strong>{threadsPerBlock}</strong>
          </span>
          <select
            value={threadsPerBlock}
            onChange={(e) => setThreadsPerBlock(Number(e.target.value))}
          >
            {[32, 64, 128, 256, 512, 1024].map((v) => (
              <option key={v} value={v}>
                {v} threads
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>
            Memory access stride <strong>{stride}×</strong>
          </span>
          <input
            type="range"
            min="1"
            max="16"
            value={stride}
            onChange={(e) => setStride(Number(e.target.value))}
          />
          <small>
            Contiguous <span>Strided</span>
          </small>
        </label>
        <label>
          <span>Element size</span>
          <select
            value={bytesPerElement}
            onChange={(e) => setBytesPerElement(Number(e.target.value))}
          >
            <option value="2">2 bytes · FP16</option>
            <option value="4">4 bytes · FP32</option>
            <option value="8">8 bytes · FP64</option>
          </select>
        </label>
      </div>
      <div className="kernel-results">
        <div>
          <span>BLOCKS REQUIRED</span>
          <strong>{blocks}</strong>
          <small>{threadsPerBlock} threads each</small>
        </div>
        <div>
          <span>THREADS LAUNCHED</span>
          <strong>{blocks * threadsPerBlock}</strong>
          <small>
            {Math.max(0, blocks * threadsPerBlock - elements)} idle lanes in final
            block(s)
          </small>
        </div>
        <div>
          <span>FINAL BLOCK ACTIVE</span>
          <strong>
            {activeThreads}/{threadsPerBlock}
          </strong>
          <small>Useful threads in final block</small>
        </div>
      </div>
      <div
        className="kernel-visual"
        aria-label={`Block layout: ${blocks} blocks, ${threadsPerBlock} threads per block`}
      >
        <div className="kernel-visual-top">
          <strong>GRID LAYOUT</strong>
          <span>{elements.toLocaleString()} logical elements</span>
        </div>
        <div className="kernel-blocks">
          {Array.from({ length: Math.min(blocks, 12) }, (_, i) => (
            <div className="kernel-block" key={i}>
              <span>BLOCK {i}</span>
              <div>
                {Array.from({ length: Math.min(threadsPerBlock, 64) }, (_, j) => (
                  <i
                    key={j}
                    className={i === blocks - 1 && j >= activeThreads ? "is-idle" : ""}
                  />
                ))}
              </div>
            </div>
          ))}
          {blocks > 12 && (
            <span className="kernel-more">+ {blocks - 12} more blocks</span>
          )}
        </div>
      </div>
      <div className="kernel-coalescing">
        <div className="kernel-coalescing-copy">
          <MemoryStick size={17} />
          <div>
            <strong>Memory access pattern</strong>
            <p>
              With a stride of {stride}, adjacent lanes access addresses{" "}
              {stride === 1 ? "next to each other" : `${stride} elements apart`}. The
              simplified transaction estimate below illustrates why contiguous access is
              usually more efficient.
            </p>
          </div>
        </div>
        <div className="kernel-efficiency">
          <strong>{efficiency}%</strong>
          <span>
            ESTIMATED TRANSACTION EFFICIENCY · {transactions} TRANSACTIONS / WARP
          </span>
          <div>
            <i style={{ width: `${efficiency}%` }} />
          </div>
        </div>
      </div>
      <p className="kernel-footnote">
        <Info size={14} /> Simplified 32-lane warp model with 128-byte transaction
        assumptions. Real transaction behavior depends on architecture, cache lines,
        alignment and compiler-generated instructions.
      </p>
    </section>
  );
}
