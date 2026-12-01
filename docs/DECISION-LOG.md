# Decision & failure log

Your interview gold. Add one entry per task or whenever something surprising happens. Be honest: failures are more useful than successes.

Template:
```
## YYYY-MM-DD — <task>
- Delegated to agent: …
- What went wrong / surprised me: …
- How I verified the output: …
- Cost / context notes: …
- What I'd change in CLAUDE.md / skills / hooks: …
```

---

## 2026-11-16 — Project kickoff
- Delegated to agent: turning the brainstorm into a roadmap, ADR and CLAUDE.md.
- What went wrong: Claude couldn't read the claude.ai share link (the page is rendered client-side, and the API route was blocked by permission rules). I pasted the text by hand. Lesson: agents need content in the repo, not behind a browser.
- How I verified: read the roadmap and ADR myself; accepting ADR-0001 is my call.

## 2026-11-18 — Grill session → SPEC.md, ADR-0002, ADR-0003
- Delegated to agent: running `/grill-me` on the MVP scope, then writing the answers into `docs/SPEC.md` (§1–11) and ADR-0002.
- What went wrong / surprised me: the grill exposed that ADR-0001's "Biome for all linting" couldn't enforce AST-level usage rules ("one primary Button per view"), which led to ADR-0002. Later, re-reading the docs before the PR, Claude found SPEC §5 (`claude -p`, no API key) contradicted ADR-0001 ("Agent SDK for evals"), and recorded it as ADR-0003. Decisions made in conversation drift from accepted ADRs unless someone cross-checks them.
- How I verified the output: _owner to fill in_
- Cost / context notes: the grill spanned several sessions; the repo docs, not chat history, carried context between them.
- What I'd change in CLAUDE.md / skills / hooks: when SPEC changes, check it against `docs/adr/` (candidate for a review-subagent checklist item).

## 2026-11-23 — Phase 1 issues (#2–#10)
- Delegated to agent: drafting 9 issues with acceptance criteria in plan mode, from ROADMAP + SPEC.
- What went wrong / surprised me: Claude Code's auto-mode classifier blocked the agent from posting issues to the public repo, so Claude wrote a script and I ran it with `!`. While re-checking, Claude found the first version of the script used a bash 4 feature that macOS bash 3.2 doesn't have; it would have failed after creating some issues. Also, issues and PRs share one counter, so the plan's "#1–#9" became #2–#10.
- Plan changes vs. the roadmap: the contract doc (#9) moved before the parallel batch so the three subagents follow one contract; the batch became three issues (#6–#8), one per worktree. Decided: `*.rules.yaml` waits for Phase 2; Stylelint is dropped (ADR-0004 in #4).
- How I verified the output: _owner to fill in_
- What I'd change in CLAUDE.md / skills / hooks: scripts that make outward-facing changes should be safe to re-run (check whether things already exist before creating them).

## 2026-11-24 — #2 Monorepo scaffold (+ squash-only merges)
- Delegated to agent: planning in plan mode, then scaffolding pnpm workspaces + catalog, Turborepo, `@tessera/tsconfig`, Biome, Vitest, Changesets, empty `@tessera/tokens` and `@tessera/react`, CI, and the shared `.claude/settings.json` allowlist.
- Decisions: TypeScript 6.0.3 instead of 7.0.2 (ADR-0005), because TS 7 has no stable JS API and typescript-eslint supports TS below 6.1 only. The repo is now squash-merge only, with the PR title and description as the commit message and head branches deleted on merge (from the #11 merge). Publishing commands are on Claude's deny list, not just left off the allowlist.
- What went wrong / surprised me:
  - tsdown wrote `index.mjs`/`index.d.mts`, but `exports` pointed at `.js`/`.d.ts`. Build, typecheck and test all passed anyway, because nothing imports the packages yet. Fix: `platform: "neutral"` + `fixedExtension: false`, plus publint in the build (`failOnWarn`), which now fails the build on that mismatch (checked by breaking it on purpose).
  - pnpm 12 asked to approve "skills" for tsdown: the package ships an agent skill that tells the agent to fetch and follow instructions from GitHub at runtime, which the lockfile doesn't pin. Denied in `pnpm-workspace.yaml`. Dependencies can now ship instructions for agents, so they're part of the supply chain (input for the Phase 2 threat model).
  - Biome 2.6 formats Markdown and would have reformatted every doc (padded tables, `*x*` → `_x_`). Markdown formatting is off; Biome's `recommended` setting was migrated to `preset`.
  - The first draft of the tsconfig included `tsdown.config.ts`, which `isolatedDeclarations` rejects; the self-review hook caught it before anything ran.
- How I verified the output: _owner to fill in_ (Claude ran: all five commands in a fresh copy with no node_modules; a second run gave `FULL TURBO`, 9/9 cached; `any`, unchecked index access, bad formatting and wrong `exports` paths each fail.)
- Cost / context notes: Node 26 has no Corepack, so the owner installed Node 26 and pnpm by hand (`!` commands).
- What I'd change in CLAUDE.md / skills / hooks: every package build runs publint. For new dependencies, check `pnpm permissions list` before approving anything.

## 2026-11-24 — #3 Token pipeline + `add-token` skill
- Delegated to agent: planning in plan mode, then building DTCG tokens (primitive → semantic → component), a Style Dictionary build into committed `tokens.css` / `theme.css` / `tokens.ts`, 70 tests, and the `add-token` skill. Then using the skill to add `info` / `info-subtle` in a separate commit as proof.
- Decisions (owner): Ledgerly accent is deep teal with cool neutrals; spacing, radius and type use t-shirt names (`p-md`, `rounded-lg`, `text-sm`). Claude's calls: colors in oklch using the current DTCG object format; primitives nested under a `primitive` root; semantic values resolved at build time, so primitives never exist at runtime; generated files committed, with a drift test; `erasableSyntaxOnly` + `allowImportingTsExtensions` added to the shared base tsconfig so Node runs the `.ts` build script directly (affects every package); Tailwind defaults reset only in the namespaces Tessera owns (breakpoints and containers stay).
- What went wrong / surprised me:
  - The contrast test failed on its first run: teal 600 passed as a button background but was only 4.29:1 as link text on the page background. Light accent moved to teal 700. The test caught a design bug that looked fine by eye.
  - Primitives and semantics shared group names, so semantic `radius.full` referenced itself (`{radius.full}`), a circular reference. The fix was structural (the `primitive` root), not a rename.
  - Style Dictionary's default CSS color transform turns oklch into hex, so the pipeline uses a small custom transform.
  - The plan said to add a pointer to the skill in CLAUDE.md. Left out: the skill's description is already loaded in every session, so a CLAUDE.md line would only duplicate it.
- How I verified the output: skimmed the diff, ran `pnpm test`, merged on green CI. (Claude ran: a clean clone with all tasks green, and broke a dark value, the `@theme` output and a generated file on purpose to watch the right test fail.)
- What I'd change in CLAUDE.md / skills / hooks: #4's hook can block edits to `src/generated/` and point to the skill instead.

## 2026-12-01 — #4 Project hooks (+ ADR-0004)
- Delegated to agent: planning in plan mode, then building `@tessera/claude-hooks`: a PreToolUse hook (blocks raw values in `packages/react/src` and hand edits to `src/generated/`, naming the token fix), a PostToolUse hook (Biome `--write`, then typecheck of the edited package, as feedback), a Stop hook (typechecks changed packages, blocks ending the turn), a CLI that `@tessera/react`'s `lint` runs in CI, 56 tests, and ADR-0004 (drop Stylelint).
- Decisions (owner): typecheck both after each edit and at the end of the turn; no escape hatch (when no token fits, Claude asks or uses add-token); CI runs the same checker. Claude's calls: a private package instead of loose `.claude/` scripts, so Turborepo gives it typecheck/lint/test with no CI change; hooks fail open on their own errors (CI is the backstop); the Stop hook only warns when `stop_hook_active` is set, to avoid an endless loop.
- What went wrong / surprised me:
  - All 56 tests passed on the first run, which proves nothing. Breaking three behaviors on purpose (variant handling, post-edit reporting, the loop guard) turned each one red.
  - The first hex rule flagged any `#` + hex digits in a string, so `"Invoice #1234"` (likely in Ledgerly) would have been blocked. Hex in TS now only counts when the whole string is a color. `href="#add"` is still a false positive, documented by a test until the Phase 2 ESLint plugin.
  - The hook shell's `node` is v22 (nvm default) and `pnpm` isn't on its PATH, unlike the `.nvmrc` toolchain. Hooks call `node_modules/.bin` binaries directly and avoid Node 26-only APIs.
  - Claude Code loads hooks at session start, so the new hooks only ran after the owner reviewed them in `/hooks`.
  - The owner's global `self-review.sh` Stop hook and the project typecheck Stop hook blocked in the same turn. `stop_hook_active` is shared, so hooks from different sources share loop state: the typecheck hook gets one forced retry.
- How I verified the output: reviewed the hooks in `/hooks` and watched the live demo. (Live demo: `bg-[#fff]` blocked with the token list; an edit to `generated/theme.css` blocked, pointing to add-token; a type error came back as feedback, and the Stop hook refused to end the turn until it was fixed. Claude also ran the full CI task set with `--force`, a planted `bg-[#fff]` failing `@tessera/react` lint, and the hooks under Node 22.)
- What I'd change in CLAUDE.md / skills / hooks: Phase 2 swaps `findViolations` for `@tessera/eslint-plugin` behind the same hook and CI step. Phase 3 packages consumer-facing hooks in the plugin; these stay repo-only.
