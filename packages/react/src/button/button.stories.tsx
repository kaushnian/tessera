import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stack } from "../stack/stack.tsx";
import { SideBySideThemes } from "../stories/themes.tsx";
import { Button, type ButtonVariant } from "./button.tsx";

// Explicit `Meta<…>` rather than `satisfies`: isolatedDeclarations needs typed exports.
const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  args: { children: "Save changes" },
};

export default meta;
type Story = StoryObj<typeof Button>;

const VARIANTS: ButtonVariant[] = ["primary", "secondary", "ghost", "danger"];

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-lg" fill="none">
      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** The one main action of a view. Use at most one per view. */
export const Primary: Story = { args: { variant: "primary" } };

/** The default: most actions. */
export const Secondary: Story = { args: { variant: "secondary" } };

/** Low emphasis: toolbars and table rows. */
export const Ghost: Story = { args: { variant: "ghost", children: "Export" } };

/** Destructive actions, usually inside a confirmation dialog. */
export const Danger: Story = { args: { variant: "danger", children: "Cancel subscription" } };

export const Sizes: Story = {
  render: () => (
    <Stack direction="row" gap="sm" align="center">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
    </Stack>
  ),
};

/** Busy, still focusable, keeps its label; clicks are ignored. */
export const Loading: Story = { args: { variant: "primary", loading: true } };

export const Disabled: Story = { args: { disabled: true } };

/** No visible text, so `aria-label` is required (a type error without it). */
export const IconOnly: Story = {
  args: { variant: "ghost", "aria-label": "Close", children: undefined },
  render: (args) => (
    <Button {...args} aria-label="Close">
      <CloseIcon />
    </Button>
  ),
};

/** `asChild` renders the child element, e.g. a router link, with Button styles. */
export const AsLink: Story = {
  render: () => (
    <Button asChild variant="primary">
      <a href="#invoices">View invoices</a>
    </Button>
  ),
};

/** Every variant in light and dark, for review and visual regression (#10). */
export const Themes: Story = {
  render: () => (
    <SideBySideThemes>
      <Stack gap="md">
        {VARIANTS.map((variant) => (
          <Stack key={variant} direction="row" gap="sm" align="center">
            <Button variant={variant}>{variant}</Button>
            <Button variant={variant} loading>
              {variant}
            </Button>
            <Button variant={variant} disabled>
              {variant}
            </Button>
          </Stack>
        ))}
      </Stack>
    </SideBySideThemes>
  ),
};
