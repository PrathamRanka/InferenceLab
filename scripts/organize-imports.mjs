#!/usr/bin/env node
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import ts from "typescript";

const root = process.cwd();
const ignored = new Set([
  ".git",
  "node_modules",
  ".next",
  ".turbo",
  "dist",
  "coverage",
]);
const configFiles = [];
const checkOnly = process.argv.includes("--check");

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && !ignored.has(entry.name)) {
      walk(join(directory, entry.name));
    } else if (entry.isFile() && entry.name === "tsconfig.json") {
      configFiles.push(join(directory, entry.name));
    }
  }
}

walk(root);

const processed = new Set();
let changedFiles = 0;
let editsApplied = 0;

for (const configPath of configFiles) {
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  if (config.error) {
    console.warn(`Skipping ${configPath}: unable to read TypeScript config.`);
    continue;
  }

  const parsed = ts.parseJsonConfigFileContent(
    config.config,
    ts.sys,
    resolve(configPath, ".."),
    undefined,
    configPath,
  );
  const fileNames = parsed.fileNames.filter((fileName) =>
    /\.(?:ts|tsx)$/.test(fileName),
  );
  if (fileNames.length === 0) continue;

  const host = {
    getCompilationSettings: () => parsed.options,
    getScriptFileNames: () => fileNames,
    getScriptVersion: () => "1",
    getScriptSnapshot(fileName) {
      if (!ts.sys.fileExists(fileName)) return undefined;
      const source = ts.sys.readFile(fileName);
      return source === undefined ? undefined : ts.ScriptSnapshot.fromString(source);
    },
    getCurrentDirectory: () => root,
    getDefaultLibFileName: ts.getDefaultLibFilePath,
    fileExists: ts.sys.fileExists,
    readFile: ts.sys.readFile,
    readDirectory: ts.sys.readDirectory,
    directoryExists: ts.sys.directoryExists,
    getDirectories: ts.sys.getDirectories,
  };
  const service = ts.createLanguageService(host, ts.createDocumentRegistry());

  for (const fileName of fileNames) {
    const absolutePath = resolve(fileName);
    if (processed.has(absolutePath)) continue;
    processed.add(absolutePath);

    const changes = service.organizeImports(
      { type: "file", fileName: absolutePath },
      { convertTabsToSpaces: true, tabSize: 2, indentSize: 2, newLineCharacter: "\n" },
      {},
    );

    for (const change of changes) {
      if (!change.textChanges.length) continue;
      let source = readFileSync(change.fileName, "utf8");
      for (const edit of [...change.textChanges].sort(
        (a, b) => b.span.start - a.span.start,
      )) {
        source =
          source.slice(0, edit.span.start) +
          edit.newText +
          source.slice(edit.span.start + edit.span.length);
      }
      if (!checkOnly) writeFileSync(change.fileName, source);
      changedFiles += 1;
      editsApplied += change.textChanges.length;
    }
  }
  service.dispose();
}

console.log(
  `Import cleanup complete: ${checkOnly ? "would update" : "updated"} ${changedFiles} files across ${configFiles.length} TypeScript projects (${editsApplied} edits).`,
);

if (checkOnly && changedFiles > 0) {
  console.error(
    "Run `pnpm imports:fix` to organize imports and remove unused imports.",
  );
  process.exitCode = 1;
}
