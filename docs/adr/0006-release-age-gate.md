# ADR-0006: Only install versions that have aged a day

- Status: Accepted (2026-12-01)
- Amends: ADR-0001 ("pin the latest stable releases" → the latest that passes the release-age gate)

## Context
pnpm 12 holds back versions published less than a day ago (`minimumReleaseAge`). Compromised npm releases are usually caught and pulled within hours, so a short delay blocks most of them. In its default, non-strict mode, pnpm doesn't stop the install: it adds the flagged version to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml` and carries on.

During #5 that happened twice without anyone deciding it: `tailwind-merge@3.7.2` (published the night before) was let through and committed, and Storybook 11.0.0 (published hours earlier, a new major) added seven more exclusions. Both were noticed only when reading the install output.

## Decision
- `minimumReleaseAgeStrict: true`: pnpm fails or asks instead of silently adding exclusions, and it verifies the lockfile against the policy on every install, including CI.
- No `minimumReleaseAgeExclude` entries by default. Adding one is an owner decision, recorded in the decision log with the reason.
- "Latest stable" in ADR-0001 means the latest version that passes the gate. Storybook is on 10.6.9, not 11.0.0; the upgrade to 11 is a follow-up once it has aged.

## Consequences
- New releases reach the repo a day late. For a design system that's fine; an urgent security fix can get a recorded exclusion.
- A lockfile that bypassed the policy fails `pnpm install`, so a teammate (or an agent) can't slip a fresh version in through the lockfile.
- Agents adding dependencies should check publish dates (`npm view <pkg> time`) and pick a version older than a day.
