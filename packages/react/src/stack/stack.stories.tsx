import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Stack } from "./stack.tsx";

const meta: Meta<typeof Stack> = {
  title: "Layout/Stack",
  component: Stack,
};

export default meta;
type Story = StoryObj<typeof Stack>;

function Box({ children }: { children: ReactNode }) {
  return <div className="rounded-md bg-accent-subtle px-md py-sm text-sm text-fg">{children}</div>;
}

const boxes = [<Box key="1">Plan</Box>, <Box key="2">Seats</Box>, <Box key="3">Billing cycle</Box>];

/** Vertical, `gap="md"`: the default. */
export const Column: Story = { args: { children: boxes } };

export const Row: Story = { args: { direction: "row", gap: "sm", children: boxes } };

/** Each gap step from the spacing tokens. */
export const Gaps: Story = {
  render: () => (
    <Stack gap="lg">
      {(["2xs", "xs", "sm", "md", "lg", "xl"] as const).map((gap) => (
        <Stack key={gap} direction="row" gap={gap} align="center">
          <span className="w-2xl text-xs text-fg-muted">{gap}</span>
          {boxes}
        </Stack>
      ))}
    </Stack>
  ),
};

/** A toolbar: title on the left, actions on the right. */
export const SpaceBetween: Story = {
  args: {
    direction: "row",
    justify: "between",
    align: "center",
    children: [<Box key="title">Customers</Box>, <Box key="action">Add customer</Box>],
  },
};

/** `as="ul"` for real lists; children are `li`. */
export const AsList: Story = {
  render: () => (
    <Stack as="ul" gap="xs" aria-label="Invoices">
      <li className="text-fg">INV-1001 · $120.00</li>
      <li className="text-fg">INV-1002 · $80.00</li>
    </Stack>
  ),
};
