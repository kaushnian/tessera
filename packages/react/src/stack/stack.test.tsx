import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { Stack } from "./stack.tsx";

describe("Stack", () => {
  it("renders a vertical flex container with the md gap by default", () => {
    render(<Stack data-testid="stack">content</Stack>);
    const stack = screen.getByTestId("stack");
    expect(stack.tagName).toBe("DIV");
    expect(stack).toHaveClass("flex", "flex-col", "gap-md");
    expect(stack).toHaveTextContent("content");
  });

  it("renders the element named by `as`", () => {
    render(
      <Stack as="ul" aria-label="Invoices">
        <li>INV-1</li>
        <li>INV-2</li>
      </Stack>,
    );
    expect(screen.getByRole("list", { name: "Invoices" }).children).toHaveLength(2);
  });

  it("maps layout props to token utilities", () => {
    render(
      <Stack data-testid="stack" direction="row" gap="lg" align="center" justify="between" wrap>
        content
      </Stack>,
    );
    const stack = screen.getByTestId("stack");
    expect(stack).toHaveClass("flex-row", "gap-lg", "items-center", "justify-between", "flex-wrap");
    expect(stack).not.toHaveClass("flex-col", "gap-md");
  });

  it("adds no gap class for gap='none'", () => {
    render(<Stack data-testid="stack" gap="none" />);
    expect(screen.getByTestId("stack").className).not.toMatch(/gap-/);
  });

  it("lets className override a default (last utility wins)", () => {
    render(<Stack data-testid="stack" className="gap-xl" />);
    const stack = screen.getByTestId("stack");
    expect(stack).toHaveClass("gap-xl");
    expect(stack).not.toHaveClass("gap-md");
  });

  it("passes the ref and other attributes through", () => {
    const ref = createRef<HTMLElement>();
    render(<Stack ref={ref} as="nav" aria-label="Billing" />);
    expect(ref.current).toBe(screen.getByRole("navigation", { name: "Billing" }));
  });
});
