import { themeScales } from "@tessera/tokens";
import { type CxOptions, cx } from "class-variance-authority";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge only knows Tailwind's default scales. Tessera replaces them with its tokens
// (`p-md`, `rounded-control`, `text-fg-muted`), so the theme comes from @tessera/tokens:
// a new token is merged correctly without touching this file.
const twMerge = extendTailwindMerge({
  override: {
    theme: {
      color: [...themeScales.color],
      spacing: [...themeScales.spacing],
      radius: [...themeScales.radius],
      text: [...themeScales.text],
      shadow: [...themeScales.shadow],
      "font-weight": [...themeScales["font-weight"]],
      font: [...themeScales.font],
    },
  },
});

/**
 * Joins class names and resolves conflicts between Tessera utilities: the last one wins
 * (`cn("p-md", "p-lg")` → `p-lg`). Use it to merge a component's classes with `className`.
 */
export function cn(...inputs: CxOptions): string {
  return twMerge(cx(...inputs));
}
