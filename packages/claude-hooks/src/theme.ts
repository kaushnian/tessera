/**
 * The utilities Tessera's Tailwind theme actually has, read from the generated `theme.css`.
 * Block messages use them to name the token-based fix (`bg-[#fff]` → `bg-surface`, …).
 *
 * The file is read from the tokens source, not `dist`, so the hooks work before a build.
 * (`@tessera/tokens` is a devDependency only so Turborepo reruns these tests when tokens change.)
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { repoRoot } from "./project.ts";

export type Namespace = "color" | "spacing" | "radius" | "text" | "shadow" | "font-weight";

/** Token names per theme namespace, e.g. `{ color: ["bg", "surface", …], spacing: ["2xs", …] }`. */
export type Theme = Readonly<Record<Namespace, readonly string[]>>;

export const themeCssPath: string = join(repoRoot, "packages/tokens/src/generated/theme.css");

// `--color-surface:` → color/surface. Skips `--color-*: initial` and `--text-sm--line-height:`.
const THEME_VAR = /--(color|spacing|radius|text|shadow|font-weight)-([a-z0-9]+(?:-[a-z0-9]+)*):/g;

export function parseTheme(css: string): Theme {
  const theme: Record<Namespace, string[]> = {
    color: [],
    spacing: [],
    radius: [],
    text: [],
    shadow: [],
    "font-weight": [],
  };
  for (const [, namespace, name] of css.matchAll(THEME_VAR)) {
    const names = theme[namespace as Namespace];
    if (name !== undefined && !names.includes(name)) names.push(name);
  }
  return theme;
}

/** Loads the theme. A missing file gives an empty theme: messages get less specific, nothing breaks. */
export function loadTheme(path: string = themeCssPath): Theme {
  return parseTheme(existsSync(path) ? readFileSync(path, "utf8") : "");
}
