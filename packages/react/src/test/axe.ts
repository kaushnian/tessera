/**
 * Runs axe-core on rendered output and fails the test with a readable list of violations.
 * Used instead of `vitest-axe`, whose last release (0.1.0) types its matcher for Vitest 0.x.
 */
import axe from "axe-core";
import { expect } from "vitest";

export async function expectNoAxeViolations(container: Element): Promise<void> {
  // An empty container has no violations; that pass would be meaningless.
  expect(container.childElementCount, "nothing rendered to check").toBeGreaterThan(0);
  const { violations } = await axe.run(container, {
    // jsdom has no layout, so axe can't compute contrast. Token tests enforce contrast pairs.
    rules: { "color-contrast": { enabled: false } },
  });
  const report = violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`,
  );
  expect(report, `axe violations:\n${report.join("\n")}`).toEqual([]);
}
