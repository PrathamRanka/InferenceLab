import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

const hookPath = ".githooks/pre-commit";

if (!existsSync(hookPath)) {
  console.error(`Git hook not found: ${hookPath}`);
  process.exit(1);
}

execFileSync("git", ["config", "core.hooksPath", ".githooks"], {
  stdio: "inherit",
});

console.log("Git hooks installed. Pre-commit will format and check the repository.");
