import { describe, expect, it } from "vitest";
import { cn } from "./cn.ts";

describe("cn", () => {
  it.each([
    ["spacing", ["p-md", "p-lg"], "p-lg"],
    ["gap", ["gap-md", "gap-2xl"], "gap-2xl"],
    ["component spacing token", ["h-md", "h-control"], "h-control"],
    ["background color", ["bg-surface", "bg-accent"], "bg-accent"],
    ["text color", ["text-fg", "text-fg-muted"], "text-fg-muted"],
    ["font size", ["text-sm", "text-lg"], "text-lg"],
    ["radius", ["rounded-md", "rounded-control"], "rounded-control"],
    ["shadow", ["shadow-sm", "shadow-lg"], "shadow-lg"],
    ["font weight", ["font-medium", "font-semibold"], "font-semibold"],
  ])("last %s wins", (_name, inputs, expected) => {
    expect(cn(...inputs)).toBe(expected);
  });

  it("keeps a font size and a text color together (both are text-*)", () => {
    expect(cn("text-sm", "text-fg")).toBe("text-sm text-fg");
  });

  it("drops falsy values and reads conditional objects", () => {
    expect(cn("p-md", false, undefined, null, "", { "bg-accent": true, "bg-danger": false })).toBe(
      "p-md bg-accent",
    );
  });
});
