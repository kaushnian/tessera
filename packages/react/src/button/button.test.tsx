import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, type ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../test/axe.ts";
import { Button, type ButtonVariant } from "./button.tsx";

const VARIANTS: [ButtonVariant, string][] = [
  ["primary", "bg-accent"],
  ["secondary", "bg-surface"],
  ["ghost", "hover:bg-surface-sunken"],
  ["danger", "bg-danger"],
];

describe("Button", () => {
  it("renders a secondary, md, type=button button by default", () => {
    render(<Button>Save changes</Button>);
    const button = screen.getByRole("button", { name: "Save changes" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass("bg-surface", "h-control", "rounded-control");
  });

  it.each(VARIANTS)("variant %s uses %s", (variant, className) => {
    render(<Button variant={variant}>Action</Button>);
    expect(screen.getByRole("button")).toHaveClass(className);
  });

  it("size sm uses the small control height", () => {
    render(<Button size="sm">Filter</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("h-control-sm");
    expect(button).not.toHaveClass("h-control");
  });

  it("keeps an explicit type, e.g. submit", () => {
    render(<Button type="submit">Save</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });

  it("is reachable with Tab and activated by Enter and Space", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await user.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("disabled: can't be activated", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("loading: busy, keeps its name, stays focusable, can't be activated", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("asChild: renders the child (a link) with Button styles and no button type", () => {
    render(
      <Button asChild variant="primary">
        <a href="/invoices">View invoices</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "View invoices" });
    expect(link).toHaveClass("bg-accent", "h-control");
    expect(link).not.toHaveAttribute("type");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("icon-only: aria-label is the accessible name", () => {
    render(<Button variant="ghost" aria-label="Close" />);
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("lets className override a default and passes the ref through", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} className="rounded-full">
        Save
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(ref.current).toBe(button);
    expect(button).toHaveClass("rounded-full");
    expect(button).not.toHaveClass("rounded-control");
  });

  it("requires an accessible name (checked by tsc, not at runtime)", () => {
    // @ts-expect-error: no children, aria-label or aria-labelledby.
    const unnamed = <Button variant="ghost" />;
    const labelled = <Button variant="ghost" aria-labelledby="dialog-title" />;
    expect([unnamed, labelled]).toHaveLength(2);
  });

  describe("axe", () => {
    it.each(VARIANTS)("variant %s has no violations", async (variant) => {
      const { container } = render(<Button variant={variant}>Action</Button>);
      await expectNoAxeViolations(container);
    });

    it.each<[string, () => ReactElement]>([
      ["loading", () => <Button loading>Save</Button>],
      ["disabled", () => <Button disabled>Save</Button>],
      ["icon-only", () => <Button aria-label="Close" />],
      [
        "asChild link",
        () => (
          <Button asChild>
            <a href="/invoices">View invoices</a>
          </Button>
        ),
      ],
    ])("%s has no violations", async (_name, renderButton) => {
      const { container } = render(renderButton());
      await expectNoAxeViolations(container);
    });
  });
});
