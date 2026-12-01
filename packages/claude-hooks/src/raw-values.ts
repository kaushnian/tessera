/**
 * Finds raw values that CLAUDE.md bans in component code: arbitrary Tailwind values
 * (`bg-[#fff]`, `p-[13px]`, `bg-(--x)`), raw colors (`#fff`, `rgb(…)`, `oklch(…)`)
 * and inline `style={…}`.
 *
 * Text-level, not AST-level: it reads string literals and splits them into class tokens.
 * Phase 2's `@tessera/eslint-plugin` replaces it (ADR-0002, ADR-0004).
 */
import type { Namespace, Theme } from "./theme.ts";

export type Rule = "arbitrary-value" | "raw-color" | "inline-style";

export interface Violation {
  rule: Rule;
  /** 1-based line in the checked source. */
  line: number;
  /** The offending text, e.g. `bg-[#fff]`. */
  text: string;
  /** What's wrong and which token utilities to use instead. */
  message: string;
}

/** Component sources: `packages/react/src/**` `.ts`, `.tsx`, `.css`, except tests. */
export function isCheckedFile(projectPath: string): boolean {
  return (
    /^packages\/react\/src\/.+\.(?:tsx?|css)$/.test(projectPath) &&
    !/\.test\.[^/]+$/.test(projectPath)
  );
}

// Comments and string literals, in source order, so a quote inside a comment
// (or `//` inside a string) doesn't confuse the scan.
const TS_LEXEMES =
  /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g;
const CSS_COMMENTS = /\/\*[\s\S]*?\*\//g;

// `bg-[#fff]`, `p-[13px]`, `bg-(--x)`, `bg-accent/[0.5]` → prefix `bg`, `p`, `bg`, `bg-accent`.
const ARBITRARY_VALUE = /^([a-z][a-z0-9-]*?)(?:-|\/)(?:\[.+\]|\(.+\))$/;
// `[mask-type:alpha]`
const ARBITRARY_PROPERTY = /^\[[a-z-]+:.+\]$/;
const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![0-9a-z])/gi;
// In TS, only a literal that is nothing but a hex color: `"#333"` yes, `"Invoice #1234"` no.
const HEX_LITERAL = /^\s*#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\s*$/i;
const COLOR_FUNCTION = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([^)]*\)?/gi;
// JSX attribute only: Biome formats `const style = {` with spaces, so it doesn't match.
const INLINE_STYLE = /(?<![\w$.])style=\{/g;

const SPACING =
  /^(?:[pm][xytrblse]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|right|bottom|left|start|end|[wh]|size|(?:min|max)-[wh]|basis|indent|translate-[xy]|scroll-[pm][xytrblse]?)$/;
const COLOR =
  /^(?:bg|border(?:-[xytrblse])?|ring|ring-offset|outline|fill|stroke|divide|from|via|to|accent|caret|decoration|placeholder)$/;

function namespacesFor(prefix: string): Namespace[] {
  if (prefix === "text") return ["text", "color"];
  if (prefix.startsWith("rounded")) return ["radius"];
  if (prefix === "shadow") return ["shadow"];
  if (prefix === "font") return ["font-weight"];
  if (SPACING.test(prefix)) return ["spacing"];
  if (COLOR.test(prefix)) return ["color"];
  return [];
}

const NAMESPACE_LABEL: Record<Namespace, string> = {
  color: "color",
  spacing: "spacing",
  radius: "radius",
  text: "font size",
  shadow: "shadow",
  "font-weight": "font weight",
};

function arbitraryMessage(text: string, prefix: string | undefined, theme: Theme): string {
  const options =
    prefix === undefined
      ? []
      : namespacesFor(prefix)
          .filter((ns) => theme[ns].length > 0)
          .map(
            (ns) => `${NAMESPACE_LABEL[ns]}: ${theme[ns].map((n) => `${prefix}-${n}`).join(", ")}`,
          );
  const fix =
    options.length > 0
      ? `Use a token utility instead (${options.join("; ")}).`
      : "Use a token-backed utility instead (see packages/tokens/src/generated/theme.css).";
  return `\`${text}\` is an arbitrary value. ${fix}`;
}

function rawColorMessage(text: string, theme: Theme): string {
  const colors = theme.color.length > 0 ? ` Color tokens: ${theme.color.join(", ")}.` : "";
  return `\`${text}\` is a raw color. Use a semantic color utility such as \`bg-surface\`, \`text-fg\` or \`border-border\`.${colors}`;
}

const INLINE_STYLE_MESSAGE =
  "`style={…}` sets inline style values. Use token utilities in `className` (or a `cva` variant) instead.";

/** The utility part of a class token: drops variants (`hover:`, `data-[state=open]:`) and `!`/`-`. */
function utilityOf(token: string): string {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    const char = token[i];
    if (char === "[" || char === "(") depth++;
    else if (char === "]" || char === ")") depth--;
    else if (char === ":" && depth === 0) start = i + 1;
  }
  return token.slice(start).replace(/^!|!$/g, "").replace(/^-/, "");
}

const lineAt = (source: string, index: number): number => source.slice(0, index).split("\n").length;

/** Blanks a range but keeps its newlines, so line numbers in the rest stay right. */
const blank = (text: string): string => text.replace(/[^\n]/g, " ");

function checkClassString(
  content: string,
  offset: number,
  source: string,
  theme: Theme,
): Violation[] {
  const violations: Violation[] = [];
  const flagged: [number, number][] = [];

  for (const match of content.matchAll(/\S+/g)) {
    const token = match[0];
    const utility = utilityOf(token);
    const value = ARBITRARY_VALUE.exec(utility);
    if (value === null && !ARBITRARY_PROPERTY.test(utility)) continue;
    violations.push({
      rule: "arbitrary-value",
      line: lineAt(source, offset + match.index),
      text: token,
      message: arbitraryMessage(token, value?.[1], theme),
    });
    flagged.push([match.index, match.index + token.length]);
  }

  if (HEX_LITERAL.test(content)) {
    const text = content.trim();
    violations.push({
      rule: "raw-color",
      line: lineAt(source, offset + content.indexOf(text)),
      text,
      message: rawColorMessage(text, theme),
    });
  }
  // Skips colors inside tokens already reported as arbitrary values (`bg-[rgb(…)]` once, not twice).
  for (const match of content.matchAll(COLOR_FUNCTION)) {
    if (flagged.some(([from, to]) => match.index >= from && match.index < to)) continue;
    violations.push({
      rule: "raw-color",
      line: lineAt(source, offset + match.index),
      text: match[0],
      message: rawColorMessage(match[0], theme),
    });
  }
  return violations;
}

function checkCss(source: string, theme: Theme): Violation[] {
  const code = source.replace(CSS_COMMENTS, blank);
  const violations: Violation[] = [];
  for (const pattern of [HEX, COLOR_FUNCTION]) {
    for (const match of code.matchAll(pattern)) {
      violations.push({
        rule: "raw-color",
        line: lineAt(source, match.index),
        text: match[0],
        message: rawColorMessage(match[0], theme),
      });
    }
  }
  return violations;
}

function checkTs(source: string, theme: Theme): Violation[] {
  const violations: Violation[] = [];
  let code = "";
  let last = 0;

  for (const match of source.matchAll(TS_LEXEMES)) {
    const lexeme = match[0];
    code += source.slice(last, match.index) + blank(lexeme);
    last = match.index + lexeme.length;
    if (lexeme.startsWith("/")) continue; // a comment
    const content = lexeme.slice(1, -1);
    violations.push(...checkClassString(content, match.index + 1, source, theme));
  }
  code += source.slice(last);

  for (const match of code.matchAll(INLINE_STYLE)) {
    violations.push({
      rule: "inline-style",
      line: lineAt(source, match.index),
      text: "style={…}",
      message: INLINE_STYLE_MESSAGE,
    });
  }
  return violations.sort((a, b) => a.line - b.line);
}

/** Checks source text. `filePath` only decides how to read it (`.css` or TS/TSX). */
export function findViolations(source: string, filePath: string, theme: Theme): Violation[] {
  return filePath.endsWith(".css") ? checkCss(source, theme) : checkTs(source, theme);
}

/** The block/CI message for a list of violations. */
export function formatViolations(
  violations: readonly Violation[],
  locate: (line: number) => string,
): string {
  const lines = violations.map((v) => `- ${locate(v.line)}: ${v.message}`);
  return [
    ...lines,
    "",
    "Tessera allows token-backed Tailwind utilities only (CLAUDE.md, Code rules).",
    "If no token fits, stop and ask the owner, or add one with the add-token skill. Don't work around this check.",
  ].join("\n");
}
