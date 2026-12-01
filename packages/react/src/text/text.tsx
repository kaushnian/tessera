import { cva } from "class-variance-authority";
import { createElement, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../lib/cn.ts";

const text = cva("", {
  variants: {
    size: { xs: "text-xs", sm: "text-sm", md: "text-md", lg: "text-lg" },
    tone: {
      default: "text-fg",
      muted: "text-fg-muted",
      accent: "text-accent",
      danger: "text-danger",
      success: "text-success",
      warning: "text-warning",
      info: "text-info",
    },
    weight: { regular: "font-regular", medium: "font-medium", semibold: "font-semibold" },
  },
});

/** Elements Text can render as. Headings use Heading; form labels use Field (it wires `htmlFor`). */
export type TextElement = "p" | "span" | "div" | "strong" | "em";

/** Text color by meaning. Each tone meets 4.5:1 contrast on `surface` in light and dark mode. */
export type TextTone = "default" | "muted" | "accent" | "danger" | "success" | "warning" | "info";

export interface TextProps extends HTMLAttributes<HTMLElement> {
  /** The element to render. Default `p`; use `span` inside other text. */
  as?: TextElement;
  /** Font size and line height (typography tokens). Default `md`. */
  size?: "xs" | "sm" | "md" | "lg";
  /** Color by meaning. Default `default`; `muted` for secondary text such as hints and metadata. */
  tone?: TextTone;
  /** Font weight. Default `regular`. */
  weight?: "regular" | "medium" | "semibold";
  /** Ref to the rendered element. */
  ref?: Ref<HTMLElement>;
  children?: ReactNode;
}

/** Body text: paragraphs, labels, hints and metadata, in token sizes and tones. */
export function Text({
  as: Element = "p",
  size = "md",
  tone = "default",
  weight = "regular",
  className,
  ...props
}: TextProps): ReactNode {
  return createElement(Element, {
    ...props,
    className: cn(text({ size, tone, weight }), className),
  });
}
