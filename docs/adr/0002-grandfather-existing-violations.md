# 0002 — Grandfather existing structural violations

Status: Accepted · 2026-12-07

## Context

Turning AGENTS.md rules into lint rules exposes old code that breaks them: 9 files over 600 lines and 12 components importing axios directly. AGENTS.md says not to refactor files you are not already changing. The repo is on ESLint 8, which has no built-in suppressions file.

## Decision

-   Fix the 63 current lint errors outright (cheap, mostly auto-fixable).
-   New structural rules apply everywhere, with explicit per-file overrides in `.eslintrc.cjs` for files that already violate them.
-   The override list only shrinks. Adding an entry is a guardrail failure. The maintainer removes entries in stacked cleanup PRs.
-   ESLint 9 with a suppressions file is optional backlog, not a dependency.

## Consequences

-   Rules take effect immediately for new code without a big-bang refactor.
-   The override list doubles as the cleanup backlog.
