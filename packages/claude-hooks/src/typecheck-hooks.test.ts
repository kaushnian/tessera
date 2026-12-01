/** post-edit and stop run real tools (Biome, tsc, git) against a throwaway project in a temp dir. */
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runHook } from "./run-hook.test-helper.ts";

const TIMEOUT = 30_000;
let project: string;

const TSCONFIG = JSON.stringify({
  compilerOptions: { strict: true, noEmit: true, types: [] },
  include: ["*.ts"],
});
const BROKEN = `export const total: number = "12";\n`;
const FINE = `export const total: number = 12;\n`;

async function addPackage(name: string, files: Record<string, string>): Promise<void> {
  const dir = join(project, "packages", name);
  await mkdir(dir, { recursive: true });
  writeFileSync(join(dir, "tsconfig.json"), TSCONFIG);
  for (const [file, content] of Object.entries(files)) writeFileSync(join(dir, file), content);
}

const git = (...args: string[]) =>
  spawnSync(
    "git",
    [
      "-c",
      "user.name=test",
      "-c",
      "user.email=test@example.com",
      "-c",
      "commit.gpgsign=false",
      ...args,
    ],
    {
      cwd: project,
    },
  );

beforeEach(() => {
  project = mkdtempSync(join(tmpdir(), "tessera-hooks-"));
});
afterEach(() => {
  rmSync(project, { recursive: true, force: true });
});

describe("post-edit hook", () => {
  const editOf = (file: string) => ({ tool_name: "Edit", tool_input: { file_path: file } });

  it(
    "sends a type error back to Claude as feedback",
    async () => {
      await addPackage("money", { "total.ts": BROKEN });
      const run = runHook(
        "post-edit.ts",
        editOf(join(project, "packages/money/total.ts")),
        project,
      );
      expect(run.status).toBe(2);
      expect(run.stderr).toContain("Typecheck of packages/money failed");
      expect(run.stderr).toContain("TS2322");
    },
    TIMEOUT,
  );

  it(
    "is quiet when the edited package typechecks",
    async () => {
      await addPackage("money", { "total.ts": FINE });
      const run = runHook(
        "post-edit.ts",
        editOf(join(project, "packages/money/total.ts")),
        project,
      );
      expect(run).toMatchObject({ status: 0, stderr: "" });
    },
    TIMEOUT,
  );

  it(
    "reports Biome problems it can't fix safely",
    async () => {
      await addPackage("money", { "total.ts": "export function f() {\n  debugger;\n}\n" });
      const run = runHook(
        "post-edit.ts",
        editOf(join(project, "packages/money/total.ts")),
        project,
      );
      expect(run.status).toBe(2);
      expect(run.stderr).toContain("noDebugger");
    },
    TIMEOUT,
  );

  it("ignores files outside the project", () => {
    expect(runHook("post-edit.ts", editOf("/tmp/elsewhere/x.ts"), project)).toMatchObject({
      status: 0,
    });
  });
});

describe("stop hook", () => {
  beforeEach(() => {
    writeFileSync(join(project, "README.md"), "test\n");
    git("init", "-q");
    git("add", ".");
    git("commit", "-q", "-m", "init");
  });

  it(
    "blocks ending the turn while a changed package fails to typecheck",
    async () => {
      await addPackage("money", { "total.ts": BROKEN });
      const run = runHook("stop.ts", { stop_hook_active: false }, project);
      expect(run.status).toBe(0);
      const output = JSON.parse(run.stdout) as { decision: string; reason: string };
      expect(output.decision).toBe("block");
      expect(output.reason).toContain("packages/money");
      expect(output.reason).toContain("TS2322");
    },
    TIMEOUT,
  );

  it(
    "lets the turn end with a warning when it already blocked once (loop guard)",
    async () => {
      await addPackage("money", { "total.ts": BROKEN });
      const run = runHook("stop.ts", { stop_hook_active: true }, project);
      const output = JSON.parse(run.stdout) as Record<string, string>;
      expect(output.decision).toBeUndefined();
      expect(output.systemMessage).toContain("packages/money");
    },
    TIMEOUT,
  );

  it(
    "is quiet when changed packages typecheck, and skips unchanged ones",
    async () => {
      await addPackage("money", { "total.ts": FINE });
      await addPackage("legacy", { "old.ts": BROKEN });
      git("add", "packages/legacy");
      git("commit", "-q", "-m", "legacy");
      const run = runHook("stop.ts", { stop_hook_active: false }, project);
      expect(run).toMatchObject({ status: 0, stdout: "" });
    },
    TIMEOUT,
  );
});
