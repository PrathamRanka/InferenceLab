"use client";

import {
  ArrowRight,
  Boxes,
  Cpu,
  Database,
  GitBranch,
  Network,
  Plus,
  Trash2,
  Workflow,
} from "lucide-react";
import { useMemo, useState, type DragEvent } from "react";

type NodeKind = "source" | "queue" | "scheduler" | "prefill" | "decode" | "kv";
type GraphNode = { id: string; kind: NodeKind; x: number; y: number };
type GraphEdge = { id: string; from: string; to: string };

const NODE_META: Record<
  NodeKind,
  { label: string; detail: string; icon: typeof Workflow }
> = {
  source: { label: "Request source", detail: "Incoming prompts", icon: Network },
  queue: { label: "Request queue", detail: "FIFO waiting line", icon: Boxes },
  scheduler: { label: "Scheduler", detail: "Batch + admission", icon: GitBranch },
  prefill: { label: "Prefill worker", detail: "Prompt processing", icon: Cpu },
  decode: { label: "Decode worker", detail: "Token generation", icon: Cpu },
  kv: { label: "KV pool", detail: "Block allocation", icon: Database },
};
const PALETTE: NodeKind[] = ["source", "queue", "scheduler", "prefill", "decode", "kv"];
const INITIAL_NODES: GraphNode[] = [
  { id: "source-1", kind: "source", x: 34, y: 72 },
  { id: "queue-1", kind: "queue", x: 230, y: 72 },
  { id: "scheduler-1", kind: "scheduler", x: 426, y: 72 },
  { id: "prefill-1", kind: "prefill", x: 622, y: 24 },
  { id: "decode-1", kind: "decode", x: 622, y: 148 },
  { id: "kv-1", kind: "kv", x: 426, y: 220 },
];
const INITIAL_EDGES: GraphEdge[] = [
  { id: "e1", from: "source-1", to: "queue-1" },
  { id: "e2", from: "queue-1", to: "scheduler-1" },
  { id: "e3", from: "scheduler-1", to: "prefill-1" },
  { id: "e4", from: "prefill-1", to: "decode-1" },
  { id: "e5", from: "scheduler-1", to: "kv-1" },
  { id: "e6", from: "kv-1", to: "decode-1" },
];

export default function ServingGraphEditor() {
  const [nodes, setNodes] = useState(INITIAL_NODES);
  const [edges, setEdges] = useState(INITIAL_EDGES);
  const [selected, setSelected] = useState<string | null>(null);
  const [connectFrom, setConnectFrom] = useState<string | null>(null);
  const [nextId, setNextId] = useState(2);
  const [dragging, setDragging] = useState<string | null>(null);

  const nodeMap = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);
  const addNode = (kind: NodeKind, x: number, y: number) => {
    const id = kind + "-" + nextId;
    setNextId((value) => value + 1);
    setNodes((current) => [
      ...current,
      { id, kind, x: Math.max(8, x - 80), y: Math.max(8, y - 30) },
    ]);
    setSelected(id);
  };
  const removeSelected = () => {
    if (!selected) return;
    setNodes((current) => current.filter((node) => node.id !== selected));
    setEdges((current) =>
      current.filter((edge) => edge.from !== selected && edge.to !== selected),
    );
    setSelected(null);
    setConnectFrom(null);
  };
  const handleNodeClick = (id: string) => {
    setSelected(id);
    if (!connectFrom) {
      setConnectFrom(id);
      return;
    }
    if (
      connectFrom !== id &&
      !edges.some((edge) => edge.from === connectFrom && edge.to === id)
    ) {
      setEdges((current) => [
        ...current,
        { id: "edge-" + Date.now(), from: connectFrom, to: id },
      ]);
    }
    setConnectFrom(null);
  };
  const moveNode = (id: string, event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const canvas = event.currentTarget.closest(
      ".serving-graph-canvas",
    ) as HTMLElement | null;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(8, Math.min(rect.width - 174, event.clientX - rect.left - 82));
    const y = Math.max(8, Math.min(rect.height - 74, event.clientY - rect.top - 34));
    setNodes((current) =>
      current.map((node) => (node.id === id ? { ...node, x, y } : node)),
    );
    setDragging(null);
  };

  return (
    <section className="serving-panel serving-graph-panel">
      <div className="serving-console-head">
        <div>
          <span className="serving-panel-index">GRAPH EDITOR</span>
          <h2>Build your serving topology</h2>
        </div>
        <span className="serving-console-tag">DRAG · DROP · CONNECT</span>
      </div>
      <p className="serving-graph-intro">
        Drag components from the palette onto the canvas. Move nodes to arrange the
        topology, then click two nodes in order to connect them.
      </p>
      <div className="serving-graph-workspace">
        <aside className="serving-graph-palette" aria-label="Node palette">
          <span className="serving-graph-label">COMPONENTS</span>
          {PALETTE.map((kind) => {
            const meta = NODE_META[kind];
            const Icon = meta.icon;
            return (
              <button
                key={kind}
                type="button"
                draggable
                onDragStart={(event) =>
                  event.dataTransfer.setData("application/inferencelab-node", kind)
                }
                onClick={() =>
                  addNode(
                    kind,
                    70 + (nodes.length % 3) * 185,
                    320 + (nodes.length % 2) * 82,
                  )
                }
              >
                <Icon size={15} />
                <span>
                  <strong>{meta.label}</strong>
                  <small>{meta.detail}</small>
                </span>
                <Plus size={13} />
              </button>
            );
          })}
          <div className="serving-graph-help">
            <strong>Connect nodes</strong>
            <span>
              Click a start node, then its destination. Repeat in reverse to create a
              return link. You can also focus a node and press Enter or Space.
            </span>
          </div>
        </aside>
        <div
          className="serving-graph-canvas"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const rect = event.currentTarget.getBoundingClientRect();
            const moving = event.dataTransfer.getData("application/inferencelab-move");
            if (moving) {
              const x = Math.max(
                8,
                Math.min(rect.width - 174, event.clientX - rect.left - 82),
              );
              const y = Math.max(
                8,
                Math.min(rect.height - 74, event.clientY - rect.top - 34),
              );
              setNodes((current) =>
                current.map((node) => (node.id === moving ? { ...node, x, y } : node)),
              );
              setDragging(null);
              return;
            }
            const kind = event.dataTransfer.getData(
              "application/inferencelab-node",
            ) as NodeKind;
            if (!PALETTE.includes(kind)) return;
            addNode(kind, event.clientX - rect.left, event.clientY - rect.top);
          }}
        >
          <div className="serving-graph-canvas-meta">
            <span>WORKSPACE / TOPOLOGY-01</span>
            <span>
              {nodes.length} NODES · {edges.length} LINKS
            </span>
          </div>
          <svg className="serving-graph-edges" aria-hidden="true">
            {edges.map((edge) => {
              const from = nodeMap.get(edge.from),
                to = nodeMap.get(edge.to);
              if (!from || !to) return null;
              const x1 = from.x + 82,
                y1 = from.y + 35,
                x2 = to.x + 82,
                y2 = to.y + 35;
              const bend = Math.max(35, Math.abs(x2 - x1) * 0.42);
              return (
                <g key={edge.id}>
                  <path
                    d={`M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`}
                  />
                  <path
                    className="serving-graph-arrow"
                    d={`M ${x2 - 7} ${y2 - 4} L ${x2} ${y2} L ${x2 - 7} ${y2 + 4}`}
                  />
                </g>
              );
            })}
          </svg>
          {nodes.map((node) => {
            const meta = NODE_META[node.kind],
              Icon = meta.icon;
            return (
              <div
                key={node.id}
                className={`serving-graph-node ${selected === node.id ? "selected" : ""} ${connectFrom === node.id ? "connecting" : ""}`}
                style={{ left: node.x, top: node.y }}
                draggable
                role="button"
                tabIndex={0}
                aria-pressed={selected === node.id}
                aria-label={`${meta.label}, ${node.id}`}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    handleNodeClick(node.id);
                  }
                }}
                onDragStart={(event) => {
                  event.dataTransfer.setData("application/inferencelab-move", node.id);
                  setDragging(node.id);
                }}
                onDragEnd={() => setDragging(null)}
                onClick={() => handleNodeClick(node.id)}
                onDrop={(event) => {
                  const moving = event.dataTransfer.getData(
                    "application/inferencelab-move",
                  );
                  if (moving) {
                    event.stopPropagation();
                    moveNode(moving, event);
                  }
                }}
              >
                <span className="serving-graph-node-icon">
                  <Icon size={15} />
                </span>
                <span>
                  <strong>{meta.label}</strong>
                  <small>{node.id}</small>
                </span>
                <span className="serving-graph-port" />
              </div>
            );
          })}
          {nodes.length === 0 && (
            <div className="serving-graph-canvas-empty">
              Drop a component here to start building.
            </div>
          )}
        </div>
      </div>
      <div className="serving-graph-footer">
        <span>
          {connectFrom
            ? "SELECT A DESTINATION NODE…"
            : selected
              ? "NODE SELECTED · CLICK ANOTHER TO CONNECT"
              : "SELECT A NODE TO CONNECT OR REMOVE IT"}
        </span>
        <button type="button" disabled={!selected} onClick={removeSelected}>
          <Trash2 size={13} /> Remove selected node
        </button>
        <button
          type="button"
          onClick={() => {
            setNodes(INITIAL_NODES);
            setEdges(INITIAL_EDGES);
            setSelected(null);
            setConnectFrom(null);
            setNextId(2);
          }}
        >
          <ArrowRight size={13} /> Reset topology
        </button>
      </div>
      {dragging && (
        <span className="sr-only" aria-live="polite">
          Moving node {dragging}
        </span>
      )}
      <p className="serving-graph-disclaimer">
        Graph editing is interactive and local to this page. The current trace runner
        still uses its fixed workload model. Executing arbitrary edited topologies is
        the next discrete-event engine milestone.
      </p>
    </section>
  );
}
