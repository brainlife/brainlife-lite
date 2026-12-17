# 0004 — CI feedback loop, local-only AI

Status: Accepted · 2026-12-07

## Context

The brainlife org's GitHub plan has no branch protection on private repos, and AI in CI is out of scope for now (an `ANTHROPIC_API_KEY` secret costs per run). Agents should still learn from failed CI and keep going until green.

## Decision

-   No required checks for now; people are disciplined about not merging red PRs.
-   CI failures reach agents through the Claude desktop app's PR Auto-fix or `/steward`, running in a local session.
-   All AI review runs locally (see [0005](0005-labels-and-review-flow.md)).
-   Backlog, for later: CI-side AI review, and an unattended CI-fix Action capped at 3 attempts before tagging the maintainer. Branch protection when the org's plan allows it.

## Consequences

-   The loop only runs while a local session is open; nothing is fixed overnight.
-   Moving to CI-side AI later is additive: same gate, same labels.

## Since then (2026-12-17)

-   The repo is now public, and `main` has a ruleset that requires one approving review, which organization admins can bypass. It still requires no CI checks. The review deadline rules in `AGENTS.md` (Labels and review) say when a PR may merge.
