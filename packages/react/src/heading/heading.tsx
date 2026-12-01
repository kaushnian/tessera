import { cva } from "class-variance-authority";
import { createElement, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../lib/cn.ts";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

const DEFAULT_SIZE: Record<HeadingLevel, HeadingSize> = {
  1: "3xl",
  2: "2xl",
  3: "xl",
  4: "lg",
  5: "md",
  6: "sm",
};

const heading = cva("font-semibold", {
  variants: {
    size: {
      sm: "text-sm",
      md: "text-md",
      lg: "text-lg",
      xl: "text-xl",
      "2xl": "text-2xl",
      "3xl": "text-3xl",
    },
    tone: { default: "text-fg", muted: "text-fg-muted" },
  },
});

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
export function Heading({
  level,
  size = DEFAULT_SIZE[level],
  tone = "default",
  className,
  ...props
}: HeadingProps): ReactNode {
  return createElement(`h${level}`, {
    ...props,
    className: cn(heading({ size, tone }), className),
  });
}
