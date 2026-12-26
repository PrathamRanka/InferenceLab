import { runServingSimulation } from "@inferencelab/simulation-core";
import type { SimulationProgress, SimulationRequest } from "@inferencelab/simulation-core";

type WorkerCommand =
  | { type: "RUN"; id: string; config: SimulationRequest }
  | { type: "CANCEL"; id: string };

type WorkerReply =
  | { type: "PROGRESS"; id: string; progress: SimulationProgress }
  | { type: "COMPLETE"; id: string; result: ReturnType<typeof runServingSimulation> }
  | { type: "ERROR"; id: string; message: string }
  | { type: "CANCELLED"; id: string };

const cancelledRuns = new Set<string>();

self.onmessage = (message: MessageEvent<WorkerCommand>) => {
  const command = message.data;
  if (command.type === "CANCEL") {
    cancelledRuns.add(command.id);
    return;
  }

  cancelledRuns.delete(command.id);
  try {
    const result = runServingSimulation(command.config, {
      progressEveryEvents: 100,
      onProgress(progress) {
        if (cancelledRuns.has(command.id)) return;
        self.postMessage({ type: "PROGRESS", id: command.id, progress } satisfies WorkerReply);
      },
    });
    if (cancelledRuns.has(command.id)) {
      self.postMessage({ type: "CANCELLED", id: command.id } satisfies WorkerReply);
      cancelledRuns.delete(command.id);
      return;
    }
    self.postMessage({ type: "COMPLETE", id: command.id, result } satisfies WorkerReply);
  } catch (error) {
    self.postMessage({
      type: "ERROR",
      id: command.id,
      message: error instanceof Error ? error.message : "Simulation failed.",
    } satisfies WorkerReply);
  }
};

export {};
