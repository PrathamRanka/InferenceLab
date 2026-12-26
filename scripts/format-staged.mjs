import { execFileSync } from "node:child_process";

const stagedFiles = execFileSync(
  "git",
  ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"],
  { encoding: "utf8" },
)
  .split("\0")
  .filter(Boolean);

const supportedExtensions =
  /\.(?:[cm]?[jt]sx?|jsonc?|mdx?|ya?ml|css|scss|html|graphql|vue|svelte)$/i;

const files = stagedFiles.filter((file) => supportedExtensions.test(file));

if (files.length === 0) {
  console.log("No staged files need Prettier formatting.");
  process.exit(0);
}

execFileSync("pnpm", ["exec", "prettier", "--write", ...files], {
  stdio: "inherit",
});

execFileSync("git", ["add", "--", ...files], {
  stdio: "inherit",
});
