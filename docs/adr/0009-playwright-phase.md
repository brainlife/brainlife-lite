# 0009 — Playwright as its own phase

Status: Accepted · 2026-12-07

## Context

Playwright tests depend on mock mode, but nothing depends on Playwright, so it is an independent seam. Today CI runs a demo test against playwright.dev on three browsers: minutes spent, nothing tested.

## Decision

-   Phase 3 (#389) is Playwright. Its setup issue depends only on Phase 0 (#386) and starts immediately: Chromium only, delete `e2e/example.spec.ts`, move `e2e/niivue.spec.mjs` into `tests/`, add `verify:e2e` and its CI job.
-   Smoke tests and screenshot tests wait for mock mode (Phase 2, #388).
-   Smoke flows: landing/login redirect, projects list, project page, dataset/archive browse, app/process launch, ezBIDS import. The niivue viewer comes later (WebGL is flaky headless).
-   Screenshot tests on ~5 pages in mock mode. Baselines are generated on Linux (CI or Docker) because macOS font rendering differs; updated deliberately with `npm run e2e:update-snapshots`.
-   Firefox/WebKit return later, possibly nightly.

## Consequences

-   Test quality (Phase 4, #390) is changed-line coverage and mutation testing only.
