import { describe, expect, it } from "vitest";
import { EventQueue } from "../src/event-queue";

describe("EventQueue", () => {
  it("returns events in timestamp order", () => {
    const queue = new EventQueue();
    queue.push({ id: 2, atMs: 10, type: "arrival", requestId: "b" });
    queue.push({ id: 1, atMs: 5, type: "arrival", requestId: "a" });
    queue.push({ id: 3, atMs: 20, type: "arrival", requestId: "c" });
    expect([
      queue.pop()?.requestId,
      queue.pop()?.requestId,
      queue.pop()?.requestId,
    ]).toEqual(["a", "b", "c"]);
    expect(queue.pop()).toBeUndefined();
  });

  it("uses insertion id to break equal-timestamp ties", () => {
    const queue = new EventQueue();
    queue.push({ id: 8, atMs: 10, type: "arrival", requestId: "later" });
    queue.push({ id: 3, atMs: 10, type: "arrival", requestId: "earlier" });
    expect(queue.pop()?.requestId).toBe("earlier");
    expect(queue.pop()?.requestId).toBe("later");
  });

  it("preserves stable event order across mixed timestamps and insertion order", () => {
    const queue = new EventQueue();
    const events = [
      { id: 7, atMs: 4, type: "arrival" as const, requestId: "a" },
      { id: 2, atMs: 4, type: "prefill-complete" as const, requestId: "b" },
      { id: 9, atMs: 2, type: "decode-token" as const, requestId: "c" },
      { id: 1, atMs: 4, type: "arrival" as const, requestId: "d" },
    ];
    events.forEach((event) => queue.push(event));
    expect([
      queue.pop()?.requestId,
      queue.pop()?.requestId,
      queue.pop()?.requestId,
      queue.pop()?.requestId,
    ]).toEqual(["c", "d", "b", "a"]);
  });
});
