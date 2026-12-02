import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "./axe.ts";

describe("expectNoAxeViolations", () => {
  it("passes accessible markup", async () => {
    const { container } = render(<button type="button">Save</button>);
    await expectNoAxeViolations(container);
  });

  it("fails a button without an accessible name, naming the rule", async () => {
    const { container } = render(<button type="button" />);
    await expect(expectNoAxeViolations(container)).rejects.toThrow(/button-name/);
  });

  it("fails when nothing rendered, instead of passing vacuously", async () => {
    const { container } = render(null);
    await expect(expectNoAxeViolations(container)).rejects.toThrow(/nothing rendered/);
  });
});
