#!/usr/bin/env node
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";

const generatedDirectories = [
  ".next",
  ".turbo",
  "coverage",
  "playwright-report",
  "test-results",
  "apps/web/.next",
  "packages/simulation-core/dist",
  "packages/lab-sdk/dist",
];

for (const relativePath of generatedDirectories) {
  const target = join(process.cwd(), relativePath);
  if (!existsSync(target)) continue;
  rmSync(target, { recursive: true, force: true });
  console.log(`Removed ${relativePath}`);
}

console.log(
  "Generated build and test artifacts cleaned. Source files were not touched.",
);
