#!/usr/bin/env node
/**
 * `tessera-check-raw-values <dir…>`: the pre-edit hook's raw-value check, for CI.
 * Hooks only see Claude's edits; this catches raw values from anyone. Exit 1 on violations.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { repoRoot, toProjectPath } from "./project.ts";
import { findViolations, formatViolations, isCheckedFile } from "./raw-values.ts";
import { loadTheme } from "./theme.ts";

const dirs = process.argv.slice(2);
if (dirs.length === 0) {
  process.stderr.write("Usage: tessera-check-raw-values <dir…>\n");
  process.exit(2);
}

const theme = loadTheme();
const reports: string[] = [];
let checked = 0;

for (const dir of dirs) {
  const absoluteDir = resolve(dir);
  for (const entry of readdirSync(absoluteDir, { recursive: true, encoding: "utf8" })) {
    const file = join(absoluteDir, entry);
    const path = toProjectPath(file, repoRoot);
    if (path === undefined || !isCheckedFile(path)) continue;
    checked++;
    const violations = findViolations(readFileSync(file, "utf8"), path, theme);
    if (violations.length > 0)
      reports.push(formatViolations(violations, (line) => `${path}:${line}`));
  }
}

if (reports.length > 0) {
  process.stderr.write(`${reports.join("\n\n")}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`No raw values in ${checked} file(s).\n`);
}
