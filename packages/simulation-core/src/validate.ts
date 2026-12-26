import type { SimulationRequest } from "./types";

function assertPositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0)
    throw new RangeError(`${name} must be a finite positive number.`);
}
function assertPositiveInteger(value: number, name: string): void {
  if (!Number.isSafeInteger(value) || value < 1)
    throw new RangeError(`${name} must be a positive safe integer.`);
}
export function validateSimulationRequest(input: SimulationRequest): void {
  if (!Number.isSafeInteger(input.seed))
    throw new RangeError("seed must be a safe integer.");
  assertPositive(input.durationMs, "durationMs");
  assertPositive(input.requestRate, "requestRate");
  assertPositiveInteger(input.promptLength, "promptLength");
  assertPositiveInteger(input.outputLength, "outputLength");
  assertPositiveInteger(input.maxBatchSize, "maxBatchSize");
  assertPositive(input.prefillTokensPerMs, "prefillTokensPerMs");
  assertPositive(input.decodeTokensPerMs, "decodeTokensPerMs");
  assertPositiveInteger(input.maxConcurrentRequests, "maxConcurrentRequests");
}
