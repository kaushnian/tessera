import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { repoRoot } from "./project.ts";

export interface HookRun {
  status: number | null;
  stdout: string;
  stderr: string;
}

/** Runs a hook script the way Claude Code does: JSON on stdin, `CLAUDE_PROJECT_DIR` in the env. */
export function runHook(script: string, input: unknown, projectDir: string = repoRoot): HookRun {
  const result = spawnSync(
    process.execPath,
    [join(repoRoot, "packages/claude-hooks/src", script)],
    {
      input: typeof input === "string" ? input : JSON.stringify(input),
      env: { ...process.env, CLAUDE_PROJECT_DIR: projectDir },
      encoding: "utf8",
    },
  );
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}
