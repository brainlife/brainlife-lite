# 0008 — Risk tiers decide the label

Status: Accepted · 2026-12-07 (path list to be finalized in #422)

## Context

Some changes are cheap to get wrong (a helper with tests); some can break login, every request, or the checks themselves. Merging is manual, so tiers only change which label the orchestrator applies.

## Decision

-   High-risk paths (draft): auth (`src/contexts/AuthContext*`), `src/axios.config.ts`, `src/guards/`, routing (`AppRoutes*`), env files (`.env*`), `.github/workflows/`, verification config (`.eslintrc.cjs`, `vite.config.ts`, `playwright.config.ts`, `tsconfig*.json`), `.claude/`, `scripts/build.sh`, `Dockerfile`.
-   A PR touching any high-risk path gets `ready-for-human` with notes, even when green and clean. Everything else that passes gets `ready-to-merge`.

## Consequences

-   The list is the seam for later autonomy: the low-risk tier is what the orchestrator could one day merge itself.

## Since then (2026-12-17)

-   ADR [0011](0011-domain-layout.md) moved these files. Auth, the axios client, the guards and the route table now live in `src/app/`. Read the paths above as their `src/app/` versions until #422 settles the list.
