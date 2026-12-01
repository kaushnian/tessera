import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { repoRoot } from "./project.ts";
import { runHook } from "./run-hook.test-helper.ts";

const inRepo = (path: string) => join(repoRoot, path);
const write = (path: string, content: string) => ({
  tool_name: "Write",
  tool_input: { file_path: path, content },
});
const edit = (path: string, newString: string) => ({
  tool_name: "Edit",
  tool_input: { file_path: path, old_string: "x", new_string: newString },
});

describe("pre-edit hook", () => {
  it("blocks a Write with an arbitrary value and names the token fix", () => {
    const run = runHook(
      "pre-edit.ts",
      write(
        inRepo("packages/react/src/box.tsx"),
        `export const Box = () => <div className="bg-[#fff]" />;\n`,
      ),
    );
    expect(run.status).toBe(2);
    expect(run.stderr).toContain("packages/react/src/box.tsx:1");
    expect(run.stderr).toContain("bg-[#fff]");
    expect(run.stderr).toContain("bg-surface");
    expect(run.stderr).toContain("add-token");
  });

  it("blocks an Edit and locates the problem in the new text", () => {
    const run = runHook(
      "pre-edit.ts",
      edit(inRepo("packages/react/src/box.tsx"), `\n<div style={{ gap: 4 }} />`),
    );
    expect(run.status).toBe(2);
    expect(run.stderr).toContain("line 2 of the new text");
  });

  it("allows a clean edit", () => {
    const run = runHook(
      "pre-edit.ts",
      edit(inRepo("packages/react/src/box.tsx"), `"bg-surface p-md"`),
    );
    expect(run).toMatchObject({ status: 0, stderr: "" });
  });

  it("blocks hand edits to generated files and points to the add-token skill", () => {
    const run = runHook(
      "pre-edit.ts",
      edit(inRepo("packages/tokens/src/generated/theme.css"), "--color-x: red;"),
    );
    expect(run.status).toBe(2);
    expect(run.stderr).toContain("generated");
    expect(run.stderr).toContain("add-token");
  });

  it.each([
    ["outside the component source", inRepo("packages/tokens/scripts/x.ts")],
    ["a test file", inRepo("packages/react/src/box.test.tsx")],
    ["outside the project", "/tmp/elsewhere/box.tsx"],
  ])("ignores files %s", (_name, path) => {
    expect(runHook("pre-edit.ts", write(path, `"bg-[#fff]"`))).toMatchObject({ status: 0 });
  });

  it("fails open on input it can't read", () => {
    const run = runHook("pre-edit.ts", "not json");
    expect(run.status).toBe(0);
    expect(run.stderr).toContain("skipped");
  });
});
