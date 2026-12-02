import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import type { ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import { cn } from "../lib/cn.ts";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const button = cva(
  [
    "inline-flex items-center justify-center gap-xs whitespace-nowrap rounded-control font-medium transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
    "disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed",
  ],
  {
    variants: {
      variant: {
        primary: "bg-accent text-fg-on-accent hover:bg-accent-hover",
        secondary: "border border-border-strong bg-surface text-fg hover:bg-surface-sunken",
        ghost: "text-fg hover:bg-surface-sunken",
        danger: "bg-danger text-fg-on-danger hover:bg-danger-hover",
      },
      size: {
        sm: "h-control-sm px-md text-sm",
        md: "h-control px-lg text-md",
      },
    },
  },
);

const spinner = cva(
  "animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none",
  { variants: { size: { sm: "size-md", md: "size-lg" } } },
);

/**
 * A Button must have an accessible name: visible `children`, or `aria-label` / `aria-labelledby`
 * when there's no visible text. `<Button />` with none of them is a type error. An icon passed as
 * `children` is not a name: icon-only buttons need `aria-label`.
 */
export type ButtonNameProps =
  | {
      /** The visible label, e.g. "Save changes". With `asChild`, the element to render instead. */
      children: ReactNode;
      "aria-label"?: string;
      "aria-labelledby"?: string;
    }
  | {
      children?: never;
      /** Accessible name when there's no visible text. */
      "aria-label": string;
      "aria-labelledby"?: string;
    }
  | {
      children?: never;
      "aria-label"?: string;
      /** Id of the element that names this button, when there's no visible text. */
      "aria-labelledby": string;
    };

export interface ButtonOwnProps {
  /**
   * Visual weight. `secondary` (default) for most actions; `primary` for the one main action of
   * a view; `ghost` for low-emphasis actions in toolbars and table rows; `danger` for destructive
   * actions, usually inside a confirmation dialog.
   */
  variant?: ButtonVariant;
  /** Height. `md` (default, `h-control`) lines up with Input and Select; `sm` for dense UI. */
  size?: "sm" | "md";
  /**
   * Shows a spinner and blocks activation while an action runs. The button stays focusable and
   * keeps its label, and announces itself as busy (`aria-busy`).
   */
  loading?: boolean;
  /**
   * Renders the child element (e.g. a router link) with Button's styles instead of a `<button>`.
   * `loading` still sets `aria-busy` and blocks clicks, but shows no spinner (the child is rendered as is).
   */
  asChild?: boolean;
  /** Ref to the rendered element. */
  ref?: Ref<HTMLButtonElement>;
}

export type ButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "aria-label" | "aria-labelledby"
> &
  ButtonOwnProps &
  ButtonNameProps;

/** Triggers an action. Defaults to `type="button"`, so it never submits a form by accident. */
export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  asChild = false,
  type = "button",
  className,
  onClick,
  children,
  ref,
  ...props
}: ButtonProps): ReactNode {
  const shared = {
    ...props,
    className: cn(button({ variant, size }), className),
    // aria-disabled, not disabled: a loading button keeps focus and stays in the tab order.
    "aria-busy": loading || undefined,
    "aria-disabled": loading || props["aria-disabled"],
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      if (loading) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    },
  };

  if (asChild) {
    return (
      <Slot {...shared} ref={ref}>
        {children}
      </Slot>
    );
  }
  return (
    <button {...shared} ref={ref} type={type}>
      {loading && <span aria-hidden="true" className={spinner({ size })} />}
      {children}
    </button>
  );
}
