# 0007 — CI minutes are a budget

Status: Accepted · 2026-12-07

## Context

The brainlife org has a limited monthly allowance of private-repo Actions minutes, shared across all its repos. A unit-test run already takes up to ~5 minutes and there are many runs a day. Agents open more PRs and push more often than people.

## Decision

-   One `verify` job so `npm ci` runs once; `concurrency: cancel-in-progress` per branch; cache npm and Playwright browsers.
-   Run on PRs and pushes to `main` only; skip when only `.md` files change.
-   Playwright on Chromium only ([0009](0009-playwright-phase.md)).
-   Mutation testing weekly, scoped to files changed in the last 7 days.
-   Review actual usage after the Playwright phase (#427).

## Consequences

-   Some checks (full mutation runs, extra browsers, fixture drift) run locally or not at all until there is budget.

## Since then (2026-12-17)

-   The repo is now public, so its runs on standard GitHub runners no longer use the org's private-repo minutes. The decisions above still keep CI fast.
