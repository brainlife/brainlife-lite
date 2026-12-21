# 0006 — Mock mode with MSW and scrubbed fixtures

Status: Accepted · 2026-12-07

## Context

Running the app needs the brainlife API and a login, so agents cannot see or click through what they change. Auth is a JWT in localStorage (`axios.config.ts`), which can be faked. Websockets are used in 4 files. Real responses contain user names, emails and possibly private project metadata.

## Decision

-   MSW (Mock Service Worker) handlers shared by Vitest, Playwright and `npm run dev:mock`.
-   Fixtures are recorded as HAR files by a Playwright script using the maintainer's login (only the maintainer can run it), then converted into handlers.
-   A scrub step (fake names/emails, strip tokens) is required before any fixture is committed.
-   Drift detection: `npm run fixtures:check`, a script under `scripts/` that re-records and compares response shapes, never values. Run monthly as a local scheduled task. Nothing in CI (no service-account secret, no minutes).

## Consequences

-   Agents can run and screenshot the app with no credentials.
-   Fixtures go stale between drift checks; the monthly check bounds how long.
