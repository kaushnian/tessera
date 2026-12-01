import { type CxOptions, cx } from "class-variance-authority";

/**
 * Joins class names and resolves conflicts between Tessera utilities: the last one wins
 * (`cn("p-md", "p-lg")` → `p-lg`). Use it to merge a component's classes with `className`.
 */
export function cn(...inputs: CxOptions): string {
  // Stub: joins without resolving conflicts. The implementation lands in the next commit.
  return cx(...inputs);
}
