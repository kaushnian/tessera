import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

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
  /** Renders the child element (e.g. a router link) with Button's styles instead of a `<button>`. */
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
export function Button(_props: ButtonProps): ReactNode {
  // Stub: renders nothing. The implementation lands in the next commit.
  return null;
}
