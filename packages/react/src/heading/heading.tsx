import type { HTMLAttributes, ReactNode, Ref } from "react";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /**
   * Document outline level: renders `h1`–`h6`. Required, and chosen by structure, not looks:
   * don't skip levels (an `h2` section contains `h3`s). Change the look with `size`.
   */
  level: HeadingLevel;
  /** Visual size (typography token), independent of `level`. Default follows the level: 1 → `3xl` … 6 → `sm`. */
  size?: HeadingSize;
  /** Color. Default `default`; `muted` for de-emphasized section titles. */
  tone?: "default" | "muted";
  /** Ref to the heading element. */
  ref?: Ref<HTMLHeadingElement>;
  children?: ReactNode;
}

/** A section heading. `level` sets the document outline; `size` sets the look. */
export function Heading(_props: HeadingProps): ReactNode {
  // Stub: renders nothing. The implementation lands in the next commit.
  return null;
}
