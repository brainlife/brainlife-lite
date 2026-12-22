# Architecture decision records

Each file records one decision: why it was made, what was decided, and what follows from it. Read the ones that touch the area you are changing. A decision that is replaced keeps its file and points at the one that replaced it.

| ADR                                             | Title                                                             | Status                                 |
| ----------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------- |
| [0001](0001-single-verification-gate.md)        | One verification gate: `npm run verify`                           | Accepted                               |
| [0002](0002-grandfather-existing-violations.md) | Grandfather existing structural violations                        | Accepted                               |
| [0003](0003-orchestrator-and-workers.md)        | Opus orchestrates, cheaper models implement                       | Accepted                               |
| [0004](0004-ci-feedback-and-local-ai.md)        | CI feedback loop, local-only AI                                   | Accepted                               |
| [0005](0005-labels-and-review-flow.md)          | Labels and the review flow                                        | Accepted                               |
| [0006](0006-mock-mode.md)                       | Mock mode with MSW and scrubbed fixtures                          | Accepted                               |
| [0007](0007-ci-minutes-budget.md)               | CI minutes are a budget                                           | Accepted                               |
| [0008](0008-risk-tiers.md)                      | Risk tiers decide the label                                       | Accepted (paths draft, #422)           |
| [0009](0009-playwright-phase.md)                | Playwright as its own phase                                       | Accepted                               |
| [0010](0010-features-and-shared-layout.md)      | Split src into features and shared, with lint-enforced boundaries | Superseded by 0011                     |
| [0011](0011-domain-layout.md)                   | Organize src into app, features, composites, domains, ui and lib  | Accepted, done (#466), amended by 0012 |
| [0012](0012-feature-sections.md)                | Section folders inside features                                   | Accepted                               |
