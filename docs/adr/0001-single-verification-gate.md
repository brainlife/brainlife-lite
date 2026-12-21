# 0001 — One verification gate: `npm run verify`

Status: Accepted · 2026-12-07

## Context

Agents can only be trusted as far as automatic checks can judge their work. Today the type check runs only inside `npm run build`, which CI never runs; lint fails with 63 errors and is not in CI; unit tests (162 files, 1,615 tests) pass and run in CI. A gate that is already red teaches everyone to ignore it.

## Decision

-   `npm run verify` = `tsc --noEmit && npm run lint && vitest run && vite build`. The same command runs for workers (Stop hook), the orchestrator, and CI.
-   `npm run verify:e2e` runs Playwright separately; also required in CI, not in the fast local loop.
-   Fix the existing lint errors first so the gate starts green, then keep it green.
-   `scripts/build.sh` is unchanged: it runs on the production server and stays `build-no-check`.

## Consequences

-   Every later phase adds checks to this one command instead of inventing new entry points.
-   CI is the authority, but without branch protection a red PR can still be merged. Discipline covers that gap (see [0004](0004-ci-feedback-and-local-ai.md)).
