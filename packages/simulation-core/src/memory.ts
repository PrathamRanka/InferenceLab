export interface KvCacheInput {
  layers: number;
  sequences: number;
  contextLength: number;
  kvHeads: number;
  headDimension: number;
  bitsPerElement: number;
}
function assertPositiveFinite(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0)
    throw new RangeError(`${name} must be a finite non-negative number.`);
}
function assertPositiveInteger(value: number, name: string): void {
  if (!Number.isSafeInteger(value) || value < 1)
    throw new RangeError(`${name} must be a positive safe integer.`);
}
/** Raw model weight storage. Excludes quantization metadata and runtime overhead. */
export function estimateModelMemory(
  parameters: number,
  bitsPerParameter: number,
): number {
  assertPositiveFinite(parameters, "parameters");
  assertPositiveFinite(bitsPerParameter, "bitsPerParameter");
  if (bitsPerParameter === 0)
    throw new RangeError("bitsPerParameter must be greater than zero.");
  return (parameters * bitsPerParameter) / 8;
}
/** Dense decoder KV cache estimate for keys and values. Does not model paging, padding or allocator overhead. */
export function estimateKvCacheMemory(input: KvCacheInput): number {
  assertPositiveInteger(input.layers, "layers");
  assertPositiveInteger(input.sequences, "sequences");
  assertPositiveInteger(input.contextLength, "contextLength");
  assertPositiveInteger(input.kvHeads, "kvHeads");
  assertPositiveInteger(input.headDimension, "headDimension");
  assertPositiveInteger(input.bitsPerElement, "bitsPerElement");
  const elements =
    2 *
    input.layers *
    input.sequences *
    input.contextLength *
    input.kvHeads *
    input.headDimension;
  return (elements * input.bitsPerElement) / 8;
}
/** Formats a byte count using binary units (GiB, MiB, KiB). */
export function formatBytes(bytes: number): string {
  assertPositiveFinite(bytes, "bytes");
  if (bytes === 0) return "0 B";
  const units = ["B", "KiB", "MiB", "GiB", "TiB"];
  const unitIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** unitIndex;
  const digits = value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return `${value.toFixed(digits)} ${units[unitIndex]}`;
}
