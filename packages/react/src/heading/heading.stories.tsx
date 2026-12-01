import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stack } from "../stack/stack.tsx";
import { SideBySideThemes } from "../stories/themes.tsx";
import { Text } from "../text/text.tsx";
import { Heading, type HeadingLevel } from "./heading.tsx";

const meta: Meta<typeof Heading> = {
  title: "Typography/Heading",
  component: Heading,
  args: { level: 1, children: "Customers" },
};

export default meta;
type Story = StoryObj<typeof Heading>;

const LEVELS: HeadingLevel[] = [1, 2, 3, 4, 5, 6];

export const Default: Story = {};

/** Default size per level. */
export const Levels: Story = {
  render: () => (
    <Stack gap="sm">
      {LEVELS.map((level) => (
        <Heading key={level} level={level}>
          Level {level}
        </Heading>
      ))}
    </Stack>
  ),
};

/** `level` follows the outline, `size` follows the design: a small h2 for a card section. */
export const SizeIndependentOfLevel: Story = {
  render: () => (
    <Stack gap="xs">
      <Heading level={2} size="lg">
        Payment methods
      </Heading>
      <Text tone="muted" size="sm">
        An h2 in the outline, sized lg to fit inside a card.
      </Text>
    </Stack>
  ),
};

export const Themes: Story = {
  render: () => (
    <SideBySideThemes>
      <Stack gap="sm">
        <Heading level={2}>Billing</Heading>
        <Heading level={3} tone="muted">
          Archived plans
        </Heading>
      </Stack>
    </SideBySideThemes>
  ),
};
