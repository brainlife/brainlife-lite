# 0005 — Labels and the review flow

Status: Accepted · 2026-12-07

## Context

Humans merge manually. Without branch protection, the signal that a PR is safe to merge has to be a convention everyone can see.

## Decision

-   Labels: `ready-for-agent`, `needs-triage`, `needs-info`, `ready-for-human`, `wontfix` (existing triage vocabulary) plus `ready-to-merge` and `agent-changes-requested`.
-   The orchestrator reviews locally with the `code-review` skill and posts findings as a PR comment, then applies one label:
    -   `ready-to-merge`: CI green, review clean, low risk.
    -   `ready-for-human`: clean but touches high-risk paths ([0008](0008-risk-tiers.md)), with notes on what to look at.
    -   `agent-changes-requested`: blocking findings; sent back to the worker.
-   A free workflow (no AI) removes `ready-to-merge` whenever new commits are pushed, so a stale approval cannot be merged.
-   Agent PRs are reviewed as part of the loop now. A local weekday scheduled sweep (Phase 5, #391) reviews open PRs without a review label; eventually every PR, human ones included.

## Consequences

-   The maintainer's merge decision reduces to reading the label and the comment.
-   The sweep only runs while the maintainer's machine is awake.
