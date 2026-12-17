# 0003 — Opus orchestrates, cheaper models implement

Status: Accepted · 2026-12-07

## Context

Implementation is cheap with smaller models; judgment and verification are not. Smaller models also tend to make checks pass the wrong way (disables, skipped tests, weakened assertions, editing config).

## Decision

-   Roles: Opus writes issue specs, does design-heavy issues, and reviews every PR. Sonnet implements. Haiku does mechanical work. Workers are defined in `.claude/agents/` with the model set in frontmatter.
-   Unit of work: one GitHub issue labeled `ready-for-agent` with scope, files, acceptance criteria, verify command, and what not to touch. One parent issue per phase.
-   One PR per issue, from a fresh worktree off `main` at `../worktrees/<issue>-<branch>` next to the main checkout. Stack only for true dependencies, max depth 2.
-   For this repo, agents may push branches and open PRs for `ready-for-agent` issues; humans merge. Recorded in AGENTS.md.
-   Anti-gaming guardrails:
    -   CI check failing on added `.skip`/`.only`, `@ts-ignore`, and `eslint-disable`/`@ts-expect-error` without a description.
    -   Worker hook blocking edits to `.eslintrc.cjs`, `.github/workflows/**`, `vite.config.ts`, `playwright.config.ts`, `tsconfig*.json` unless the issue names them.
    -   Stop hook running `verify`.
-   The orchestrator re-runs the gate and reviews the diff itself; a worker's summary is not evidence.

## Consequences

-   Spec quality becomes the main lever on worker output.
-   Phase 0 (#386) doubles as a trial of the loop before larger phases rely on it.
