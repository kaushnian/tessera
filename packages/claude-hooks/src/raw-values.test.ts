import { describe, expect, it } from "vitest";
import { findViolations, isCheckedFile, type Rule } from "./raw-values.ts";
import { loadTheme, parseTheme } from "./theme.ts";

const theme = loadTheme();
const check = (source: string, file = "packages/react/src/box.tsx") =>
  findViolations(source, file, theme);

describe("findViolations: should fail", () => {
  it.each<[string, string, Rule, string]>([
    ["arbitrary color", `<div className="bg-[#fff]" />`, "arbitrary-value", "bg-[#fff]"],
    ["arbitrary spacing", `cn("p-[13px]")`, "arbitrary-value", "p-[13px]"],
    [
      "arbitrary value after a variant",
      `"hover:bg-[var(--tsr-color-bg)]"`,
      "arbitrary-value",
      "hover:bg-[var(--tsr-color-bg)]",
    ],
    ["CSS variable shorthand", `"bg-(--tsr-color-bg)"`, "arbitrary-value", "bg-(--tsr-color-bg)"],
    ["arbitrary opacity", `"bg-accent/[0.5]"`, "arbitrary-value", "bg-accent/[0.5]"],
    ["important + arbitrary", `"!mt-[2px]"`, "arbitrary-value", "!mt-[2px]"],
    ["arbitrary property", `"[mask-type:alpha]"`, "arbitrary-value", "[mask-type:alpha]"],
    [
      "arbitrary value in a template literal",
      // biome-ignore lint/suspicious/noTemplateCurlyInString: the fixture is TSX source containing a template literal
      "`flex ${gap} w-[320px]`",
      "arbitrary-value",
      "w-[320px]",
    ],
    ["hex color literal", `const brand = "#1a2b3c";`, "raw-color", "#1a2b3c"],
    ["hex color prop", `<path fill="#000" />`, "raw-color", "#000"],
    ["rgb()", `const shadow = "0 1px 2px rgb(0 0 0 / 0.5)";`, "raw-color", "rgb(0 0 0 / 0.5)"],
    ["oklch()", `"oklch(0.5 0.1 200)"`, "raw-color", "oklch(0.5 0.1 200)"],
    ["inline style", `<div style={{ padding: 4 }} />`, "inline-style", "style={…}"],
  ])("%s", (_name, source, rule, text) => {
    expect(check(source)).toEqual([expect.objectContaining({ rule, text })]);
  });

  it("checks CSS files for raw colors", () => {
    const css = ".x {\n  color: #fff;\n  background: hsl(0 0% 100%);\n}\n";
    expect(check(css, "packages/react/src/styles.css")).toMatchObject([
      { rule: "raw-color", text: "#fff", line: 2 },
      { rule: "raw-color", text: "hsl(0 0% 100%)", line: 3 },
    ]);
  });

  it("reports the right line", () => {
    const source = `export function Box() {\n  return (\n    <div className="p-md bg-[#fff]" />\n  );\n}\n`;
    expect(check(source)).toMatchObject([{ line: 3, text: "bg-[#fff]" }]);
  });

  it("reports a color inside an arbitrary value once", () => {
    expect(check(`"bg-[rgb(0,0,0)]"`)).toMatchObject([{ rule: "arbitrary-value" }]);
  });
});

describe("findViolations: should pass", () => {
  it.each([
    ["token utilities", `<div className="bg-surface p-md rounded-lg text-sm text-fg" />`],
    [
      "bracketed variants (Radix data and aria attributes)",
      `"data-[state=open]:bg-accent aria-[invalid=true]:border-danger group-data-[disabled]:opacity-50"`,
    ],
    ["array index and indexed type", `const first = items[0];\ntype Size = Props["size"];`],
    ["a variable named style", `const style = { gap: 1 };`],
    ["arbitrary values in comments", `// never bg-[#fff]\n/* or style={{}} */\nconst a = 1;`],
    ["a quote inside a comment", `// don't use arr[0]\nconst x = "p-md";`],
    ["text with brackets and parentheses", `"Call fn(x) or see [docs]"`],
    ["a number sign in text", `"Invoice #1234"`],
    ["conditional classes", `cn("p-md", isOpen && "bg-accent", { "text-fg-muted": disabled })`],
  ])("%s", (_name, source) => {
    expect(check(source)).toEqual([]);
  });
});

describe("findViolations: known false positives (fixed by the ESLint plugin in Phase 2)", () => {
  it("flags an anchor that happens to be valid hex", () => {
    expect(check(`<a href="#add">Add</a>`)).toMatchObject([{ rule: "raw-color", text: "#add" }]);
  });
});

describe("messages name the token-based fix", () => {
  const message = (source: string) => check(source)[0]?.message ?? "";

  it("color", () => {
    expect(message(`"bg-[#fff]"`)).toContain("bg-surface");
  });
  it("spacing", () => {
    expect(message(`"p-[13px]"`)).toContain("p-md");
  });
  it("radius", () => {
    expect(message(`"rounded-[6px]"`)).toContain("rounded-lg");
  });
  it("text: size or color", () => {
    expect(message(`"text-[14px]"`)).toMatch(/text-sm.*text-fg/);
  });
  it("raw color", () => {
    expect(message(`"#333"`)).toContain("bg-surface");
  });
  it("unknown utility", () => {
    expect(message(`"z-[999]"`)).toContain("theme.css");
  });
});

describe("isCheckedFile", () => {
  it.each([
    ["packages/react/src/button.tsx", true],
    ["packages/react/src/button/button.stories.tsx", true],
    ["packages/react/src/styles.css", true],
    ["packages/react/src/button.test.tsx", false],
    ["packages/tokens/src/index.ts", false],
    ["packages/react/package.json", false],
    ["docs/SPEC.md", false],
  ])("%s → %s", (path, expected) => {
    expect(isCheckedFile(path)).toBe(expected);
  });
});

describe("parseTheme", () => {
  it("reads utility names per namespace from the generated theme", () => {
    expect(theme.color).toContain("surface");
    expect(theme.spacing).toContain("md");
    expect(theme.radius).toContain("lg");
    expect(theme.text).toContain("sm");
  });

  it("skips resets and line-height companions", () => {
    const parsed = parseTheme(
      "--color-*: initial;\n--text-sm: 1rem;\n--text-sm--line-height: 1.5;",
    );
    expect(parsed.color).toEqual([]);
    expect(parsed.text).toEqual(["sm"]);
  });
});
