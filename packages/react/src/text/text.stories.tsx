import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stack } from "../stack/stack.tsx";
import { SideBySideThemes } from "../stories/themes.tsx";
import { Text, type TextTone } from "./text.tsx";

const meta: Meta<typeof Text> = {
  title: "Typography/Text",
  component: Text,
  args: { children: "Your plan renews on 1 January." },
};

export default meta;
type Story = StoryObj<typeof Text>;

const TONES: TextTone[] = ["default", "muted", "accent", "danger", "success", "warning", "info"];

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <Stack gap="sm">
      {(["xs", "sm", "md", "lg"] as const).map((size) => (
        <Text key={size} size={size}>
          {size}: Your plan renews on 1 January.
        </Text>
      ))}
    </Stack>
  ),
};

export const Weights: Story = {
  render: () => (
    <Stack gap="sm">
      {(["regular", "medium", "semibold"] as const).map((weight) => (
        <Text key={weight} weight={weight}>
          {weight}: $120.00 per month
        </Text>
      ))}
    </Stack>
  ),
};

/** Every tone in light and dark. Each meets 4.5:1 on `surface`. */
export const Themes: Story = {
  render: () => (
    <SideBySideThemes>
      <Stack gap="xs">
        {TONES.map((tone) => (
          <Text key={tone} tone={tone}>
            {tone}: Payment received
          </Text>
        ))}
      </Stack>
    </SideBySideThemes>
  ),
};
