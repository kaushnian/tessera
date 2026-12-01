import type { HTMLAttributes, ReactNode, Ref } from "react";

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
export function Stack(_props: StackProps): ReactNode {
  // Stub: renders nothing. The implementation lands in the next commit.
  return null;
}
