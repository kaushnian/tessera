import { withThemeByDataAttribute } from "@storybook/addon-themes";
import type { Preview } from "@storybook/react-vite";
import "./tailwind.css";

const preview: Preview = {
  tags: ["autodocs"],
  decorators: [
    // Toolbar switch: sets data-theme on <html>, which tokens.css reads.
    withThemeByDataAttribute({
      themes: { light: "light", dark: "dark" },
      defaultTheme: "light",
      attributeName: "data-theme",
    }),
  ],
  parameters: {
    // Fail the a11y panel's checks loudly instead of only listing them.
    a11y: { test: "error" },
  },
};

export default preview;
