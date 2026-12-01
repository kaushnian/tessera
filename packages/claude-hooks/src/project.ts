/** Paths and tools shared by the hooks. */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

/** This repository's root (this file is `packages/claude-hooks/src/project.ts`). */
export const repoRoot: string = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

/** The project Claude Code is running in. Claude Code sets `CLAUDE_PROJECT_DIR` for hooks. */
export const projectDir = (): string => process.env.CLAUDE_PROJECT_DIR ?? repoRoot;

/** `file` relative to `root` with forward slashes, or `undefined` when it is outside `root`. */
export function toProjectPath(file: string, root: string): string | undefined {
  const rel = relative(root, resolve(root, file));
  if (rel === "" || rel.startsWith("..") || isAbsolute(rel)) return undefined;
  return rel.split(sep).join("/");
}

/** The nearest directory at or above `file` that has a `tsconfig.json`, without leaving `root`. */
export function findTsProject(file: string, root: string): string | undefined {
  let dir = dirname(resolve(root, file));
  while (dir === root || toProjectPath(dir, root) !== undefined) {
    if (existsSync(join(dir, "tsconfig.json"))) return dir;
    if (dir === root) return undefined;
    dir = dirname(dir);
  }
  return undefined;
}

export interface ToolResult {
  ok: boolean;
  output: string;
}

/**
 * Runs a binary from this repo's `node_modules/.bin`. Hooks call binaries directly because
 * `pnpm` may not be on the PATH of the shell Claude Code runs hooks in.
 */
export function runBin(name: string, args: readonly string[], cwd: string): ToolResult {
  const result = spawnSync(join(repoRoot, "node_modules", ".bin", name), args, {
    cwd,
    encoding: "utf8",
  });
  if (result.error) {
    // A missing tool is a setup problem, not a problem with Claude's edit: don't block on it.
    return { ok: true, output: `${name} could not run: ${result.error.message}` };
  }
  return { ok: result.status === 0, output: `${result.stdout}${result.stderr}`.trim() };
}

/** Typechecks one TypeScript project (a directory with a `tsconfig.json`). */
export const typecheck = (tsProject: string, cwd: string): ToolResult =>
  runBin("tsc", ["--noEmit", "--pretty", "false", "-p", tsProject], cwd);

/** Keeps hook output short: it lands in Claude's context. */
export function clip(text: string, max = 4000): string {
  return text.length <= max
    ? text
    : `${text.slice(0, max)}\n… (${text.length - max} more characters)`;
}

/** Parses the JSON Claude Code sends a hook on stdin. */
export function readHookInput(): Record<string, unknown> {
  const parsed: unknown = JSON.parse(readFileSync(0, "utf8"));
  if (typeof parsed !== "object" || parsed === null) throw new Error("hook input is not an object");
  return parsed as Record<string, unknown>;
}

/** Reads a string field from a nested object, e.g. `field(input, "tool_input", "file_path")`. */
export function field(value: unknown, ...keys: readonly string[]): string | undefined {
  let current = value;
  for (const key of keys) {
    if (typeof current !== "object" || current === null) return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === "string" ? current : undefined;
}
