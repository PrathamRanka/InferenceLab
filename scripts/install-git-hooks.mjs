import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

if (!existsSync(".git")) {
  console.log("Skipping Git hook installation outside a Git working tree.");
  process.exit(0);
}

const hookPath = ".githooks/pre-commit";

if (!existsSync(hookPath)) {
  console.error(`Git hook not found: ${hookPath}`);
  process.exit(1);
}

execFileSync("git", ["config", "core.hooksPath", ".githooks"], {
  stdio: "inherit",
});

console.log("Git hooks installed. Staged files are formatted before every commit.");
