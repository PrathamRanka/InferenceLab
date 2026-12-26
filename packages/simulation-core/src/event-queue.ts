import type { WorkloadEvent } from "./types";

/** Binary min-heap ordered by event timestamp, then insertion id. */
export class EventQueue {
  private readonly heap: WorkloadEvent[] = [];
  get size(): number {
    return this.heap.length;
  }

  push(event: WorkloadEvent): void {
    this.heap.push(event);
    this.bubbleUp(this.heap.length - 1);
  }

  pop(): WorkloadEvent | undefined {
    if (this.heap.length === 0) return undefined;
    const first = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0 && last) {
      this.heap[0] = last;
      this.sinkDown(0);
    }
    return first;
  }

  private isEarlier(left: WorkloadEvent, right: WorkloadEvent): boolean {
    return left.atMs < right.atMs || (left.atMs === right.atMs && left.id < right.id);
  }

  private bubbleUp(index: number): void {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (!this.isEarlier(this.heap[index], this.heap[parent])) break;
      [this.heap[index], this.heap[parent]] = [this.heap[parent], this.heap[index]];
      index = parent;
    }
  }

  private sinkDown(index: number): void {
    while (true) {
      const left = index * 2 + 1;
      const right = left + 1;
      let earliest = index;
      if (
        left < this.heap.length &&
        this.isEarlier(this.heap[left], this.heap[earliest])
      )
        earliest = left;
      if (
        right < this.heap.length &&
        this.isEarlier(this.heap[right], this.heap[earliest])
      )
        earliest = right;
      if (earliest === index) return;
      [this.heap[index], this.heap[earliest]] = [this.heap[earliest], this.heap[index]];
      index = earliest;
    }
  }
}
