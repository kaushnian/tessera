/**
 * PreToolUse hook for Edit|Write. Runs before the edit and can block it (exit 2: stderr goes to Claude).
 *
 * 1. Blocks hand edits to generated files (`packages/<pkg>/src/generated/`).
 * 2. Blocks raw values in component code (see `raw-values.ts`), checking only the new text,
 *    so old code doesn't block an unrelated edit.
 *
 * Fails open: if the input can't be read or this script crashes, the edit goes ahead with a
 * warning. CI runs the same checker, so nothing slips through for good.
 */
import { field, projectDir, readHookInput, toProjectPath } from "./project.ts";
import { findViolations, formatViolations, isCheckedFile } from "./raw-values.ts";
import { loadTheme } from "./theme.ts";

const GENERATED = /^packages\/[^/]+\/src\/generated\//;

function blockMessage(input: Record<string, unknown>): string | undefined {
  const filePath = field(input, "tool_input", "file_path");
  if (filePath === undefined) return undefined;
  const path = toProjectPath(filePath, projectDir());
  if (path === undefined) return undefined;

  if (GENERATED.test(path)) {
    return [
      `${path} is generated. Don't edit it by hand.`,
      "Change the DTCG sources in packages/tokens/tokens/*.json and rebuild, following the add-token skill.",
    ].join("\n");
  }

  if (!isCheckedFile(path)) return undefined;
  const newText = field(input, "tool_input", "content") ?? field(input, "tool_input", "new_string");
  if (newText === undefined) return undefined;
  const violations = findViolations(newText, path, loadTheme());
  if (violations.length === 0) return undefined;
  return formatViolations(violations, (line) =>
    input.tool_name === "Edit" ? `${path} (line ${line} of the new text)` : `${path}:${line}`,
  );
}

try {
  const message = blockMessage(readHookInput());
  if (message !== undefined) {
    process.stderr.write(`Blocked by the Tessera pre-edit hook.\n${message}\n`);
    process.exitCode = 2;
  }
} catch (error) {
  process.stderr.write(`Tessera pre-edit hook skipped: ${String(error)}\n`);
}
