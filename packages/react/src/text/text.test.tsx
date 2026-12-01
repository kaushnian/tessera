import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { Text, type TextTone } from "./text.tsx";

describe("Text", () => {
  it("renders a paragraph in the default size, tone and weight", () => {
    render(<Text>Your plan renews on 1 January.</Text>);
    const text = screen.getByText("Your plan renews on 1 January.");
    expect(text.tagName).toBe("P");
    expect(text).toHaveClass("text-md", "text-fg", "font-regular");
  });

  it("renders the element named by `as`", () => {
    render(
      <Text as="span" data-testid="text">
        inline
      </Text>,
    );
    expect(screen.getByTestId("text").tagName).toBe("SPAN");
  });

  it.each<[TextTone, string]>([
    ["default", "text-fg"],
    ["muted", "text-fg-muted"],
    ["accent", "text-accent"],
    ["danger", "text-danger"],
    ["success", "text-success"],
    ["warning", "text-warning"],
    ["info", "text-info"],
  ])("tone %s uses %s", (tone, className) => {
    render(<Text tone={tone}>Text</Text>);
    expect(screen.getByText("Text")).toHaveClass(className);
  });

  it("maps size and weight to typography tokens", () => {
    render(
      <Text size="sm" weight="semibold">
        Total
      </Text>,
    );
    const text = screen.getByText("Total");
    expect(text).toHaveClass("text-sm", "font-semibold");
    expect(text).not.toHaveClass("text-md", "font-regular");
  });

  it("keeps a className color next to the size (text-* utilities of different kinds)", () => {
    render(<Text className="text-fg-muted">Hint</Text>);
    const text = screen.getByText("Hint");
    expect(text).toHaveClass("text-md", "text-fg-muted");
    expect(text).not.toHaveClass("text-fg");
  });

  it("passes the ref and attributes through", () => {
    const ref = createRef<HTMLElement>();
    render(
      <Text as="strong" ref={ref} id="total">
        $120.00
      </Text>,
    );
    expect(ref.current).toBe(screen.getByText("$120.00"));
    expect(ref.current?.tagName).toBe("STRONG");
    expect(ref.current).toHaveAttribute("id", "total");
  });
});
