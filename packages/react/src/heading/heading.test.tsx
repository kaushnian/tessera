import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { Heading, type HeadingLevel, type HeadingSize } from "./heading.tsx";

describe("Heading", () => {
  it.each<[HeadingLevel, HeadingSize]>([
    [1, "3xl"],
    [2, "2xl"],
    [3, "xl"],
    [4, "lg"],
    [5, "md"],
    [6, "sm"],
  ])("level %i renders an h%i-level heading, size %s by default", (level, size) => {
    render(<Heading level={level}>Billing</Heading>);
    const heading = screen.getByRole("heading", { level, name: "Billing" });
    expect(heading.tagName).toBe(`H${level}`);
    expect(heading).toHaveClass(`text-${size}`, "font-semibold", "text-fg");
  });

  it("keeps size independent of level", () => {
    render(
      <Heading level={2} size="lg">
        Payment methods
      </Heading>,
    );
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveClass("text-lg");
    expect(heading).not.toHaveClass("text-2xl");
  });

  it("supports a muted tone", () => {
    render(
      <Heading level={3} tone="muted">
        Archived
      </Heading>,
    );
    const heading = screen.getByRole("heading", { level: 3 });
    expect(heading).toHaveClass("text-fg-muted");
    expect(heading).not.toHaveClass("text-fg");
  });

  it("passes the ref and attributes through", () => {
    const ref = createRef<HTMLHeadingElement>();
    render(
      <Heading level={1} ref={ref} id="page-title">
        Customers
      </Heading>,
    );
    expect(ref.current).toBe(screen.getByRole("heading", { level: 1 }));
    expect(ref.current).toHaveAttribute("id", "page-title");
  });

  it("requires a level (checked by tsc, not at runtime)", () => {
    // @ts-expect-error: level is required, so the outline is always a deliberate choice.
    const element = <Heading>Untitled</Heading>;
    expect(element.props).not.toHaveProperty("level");
  });
});
