import { cva } from "class-variance-authority";
import { createElement, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../lib/cn.ts";

// Full class names, not `gap-${gap}`: Tailwind only generates classes it can find as text.
const stack = cva("flex", {
  variants: {
    direction: { row: "flex-row", column: "flex-col" },
    gap: {
      none: "",
      "2xs": "gap-2xs",
      xs: "gap-xs",
      sm: "gap-sm",
      md: "gap-md",
      lg: "gap-lg",
      xl: "gap-xl",
      "2xl": "gap-2xl",
      "3xl": "gap-3xl",
    },
    align: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      stretch: "items-stretch",
      baseline: "items-baseline",
    },
    justify: {
      start: "justify-start",
      center: "justify-center",
      end: "justify-end",
      between: "justify-between",
    },
    wrap: { true: "flex-wrap", false: "" },
  },
});

/** Elements a Stack can render as. Pick the one that matches the content's meaning. */
export type StackElement =
  | "div"
  | "section"
  | "ul"
  | "ol"
  | "li"
  | "nav"
  | "header"
  | "footer"
  | "main"
  | "aside"
  | "form";

/** Space between children, from the spacing tokens. `none` adds no gap. */
export type StackGap = "none" | "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

export interface StackProps extends HTMLAttributes<HTMLElement> {
  /** The element to render. Default `div`; use `ul`/`ol` for lists, `nav`, `section`, `form`… */
  as?: StackElement;
  /** Main axis. `column` stacks children vertically (default); `row` lays them out horizontally. */
  direction?: "row" | "column";
  /** Space between children (spacing token). Default `md`. Use this instead of margins on children. */
  gap?: StackGap;
  /** Cross-axis alignment of children. Default: stretch. */
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  /** Main-axis distribution of children. Default: start. */
  justify?: "start" | "center" | "end" | "between";
  /** Let children wrap onto new lines when they don't fit. Default `false`. */
  wrap?: boolean;
  /** Ref to the rendered element. */
  ref?: Ref<HTMLElement>;
  children?: ReactNode;
}

/** Lays out children in a row or column with token-based spacing. The building block for layout. */
export function Stack({
  as: Element = "div",
  direction = "column",
  gap = "md",
  align,
  justify,
  wrap = false,
  className,
  ...props
}: StackProps): ReactNode {
  // createElement, not <Element>: JSX on a union of tags demands a ref that fits every tag at once.
  return createElement(Element, {
    ...props,
    className: cn(stack({ direction, gap, align, justify, wrap }), className),
  });
}
