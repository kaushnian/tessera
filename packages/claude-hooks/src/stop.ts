/**
 * Stop hook. Runs when Claude tries to end its turn: typechecks every package with uncommitted
 * changes, and refuses to stop (`{"decision":"block"}`) while one fails.
 *
 * Loop guard: when `stop_hook_active` is true, Claude is already continuing because a Stop hook
 * blocked it. Blocking again could loop forever, so it lets the turn end and warns the user.
 */
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import {
  clip,
  findTsProject,
  projectDir,
  readHookInput,
  toProjectPath,
  typecheck,
} from "./project.ts";

function changedFiles(root: string): string[] {
  const files: string[] = [];
  for (const args of [
    ["diff", "--name-only", "HEAD"],
    ["ls-files", "--others", "--exclude-standard"],
  ]) {
    const result = spawnSync("git", args, { cwd: root, encoding: "utf8" });
    if (result.status !== 0) return [];
    files.push(...result.stdout.split("\n").filter(Boolean));
  }
  return files;
}

try {
  const input = readHookInput();
  const root = projectDir();
  const tsProjects = new Set<string>();
  for (const file of changedFiles(root)) {
    const tsProject = findTsProject(join(root, file), root);
    if (tsProject !== undefined) tsProjects.add(tsProject);
  }

  const failures: { name: string; output: string }[] = [];
  for (const tsProject of tsProjects) {
    const result = typecheck(tsProject, root);
    const name = toProjectPath(tsProject, root) ?? tsProject;
    if (!result.ok) failures.push({ name, output: clip(result.output, 3000) });
  }

  if (failures.length > 0) {
    const names = failures.map((f) => f.name).join(", ");
    const output =
      input.stop_hook_active === true
        ? {
            systemMessage: `Typecheck still fails in ${names}. The turn ended anyway; check before committing.`,
          }
        : {
            decision: "block",
            reason: `Typecheck fails in ${names}. Fix it before ending the turn.\n\n${failures
              .map((f) => `${f.name}:\n${f.output}`)
              .join("\n\n")}`,
          };
    process.stdout.write(`${JSON.stringify(output)}\n`);
  }
} catch (error) {
  process.stderr.write(`Tessera stop hook skipped: ${String(error)}\n`);
}
