import type { ReactNode } from "react";

/**
 * Story helper (not exported from the package): renders the same content in light and dark,
 * side by side. `[data-theme]` works on any element, so each panel picks its own theme.
 */
export function SideBySideThemes({ children }: { children: ReactNode }): ReactNode {
  return (
    <div className="grid grid-cols-2">
      {(["light", "dark"] as const).map((theme) => (
        <div key={theme} data-theme={theme} className="bg-bg p-xl text-fg">
          <p className="mb-md text-xs text-fg-muted">{theme}</p>
          {children}
        </div>
      ))}
    </div>
  );
}
