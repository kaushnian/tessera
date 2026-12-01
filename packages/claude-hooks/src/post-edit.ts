/**
 * PostToolUse hook for Edit|Write. The edit has already happened, so this can't undo it;
 * exit 2 sends stderr to Claude as feedback to act on.
 *
 * 1. Biome `check --write`: applies formatting and safe fixes, reports what's left.
 * 2. For TypeScript files: typechecks the package the file belongs to.
 */
import { existsSync } from "node:fs";
import {
  clip,
  field,
  findTsProject,
  projectDir,
  readHookInput,
  runBin,
  toProjectPath,
  typecheck,
} from "./project.ts";

function problems(input: Record<string, unknown>): string[] {
  const filePath = field(input, "tool_input", "file_path");
  const root = projectDir();
  if (filePath === undefined || toProjectPath(filePath, root) === undefined) return [];
  if (!existsSync(filePath)) return [];

  const found: string[] = [];
  const biome = runBin(
    "biome",
    ["check", "--write", "--no-errors-on-unmatched", "--files-ignore-unknown=true", filePath],
    root,
  );
  if (!biome.ok) found.push(`Biome found problems it can't fix safely:\n${clip(biome.output)}`);

  if (/\.[cm]?tsx?$/.test(filePath)) {
    const tsProject = findTsProject(filePath, root);
    if (tsProject !== undefined) {
      const result = typecheck(tsProject, root);
      const name = toProjectPath(tsProject, root) ?? tsProject;
      if (!result.ok) found.push(`Typecheck of ${name} failed:\n${clip(result.output)}`);
    }
  }
  return found;
}

try {
  const found = problems(readHookInput());
  if (found.length > 0) {
    process.stderr.write(`${found.join("\n\n")}\n`);
    process.exitCode = 2;
  }
} catch (error) {
  process.stderr.write(`Tessera post-edit hook skipped: ${String(error)}\n`);
}
