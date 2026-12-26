import type { SimulatedRequest } from "./types";

export interface BatchSelection {
  selected: SimulatedRequest[];
  deferred: SimulatedRequest[];
}

/** FIFO admission for the initial fixed-size batch model. */
export function selectFifoBatch(
  pending: readonly SimulatedRequest[],
  capacity: number,
): BatchSelection {
  if (!Number.isSafeInteger(capacity) || capacity < 1)
    throw new RangeError("capacity must be a positive safe integer.");
  return { selected: pending.slice(0, capacity), deferred: pending.slice(capacity) };
}
