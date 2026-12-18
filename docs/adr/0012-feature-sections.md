# 0012 — Section folders inside features

Status: Accepted · 2026-12-17 · Amends [0011](0011-domain-layout.md) (the feature shape and the 30-file cap). Issue #643.

## Context

ADR 0011 keeps a feature flat apart from `components/`, `hooks/` and `contexts/`, caps it at 30 non-spec files, and bans feature-to-feature imports. When one screen embeds a big sub-screen, none of that gives it a home:

-   `PublicationPage` renders the Pub2 page and had 35 files.
-   `ValidationEngine` sat at exactly 30, with submission, leaderboard and activity files mixed in one folder.
-   A sibling feature does not fit: the sub-screen is only ever rendered by its parent and shares its helpers.

## Decision

A feature may hold sections, one level deep:

```text
src/features/<Feature>/<Section>/<File>
```

-   A section is a PascalCase folder directly inside a feature (the glob `src/features/*/[A-Z]*`). `components/`, `hooks/` and `contexts/` stay the feature's own folders.
-   A section is flat: no `components/`, `hooks/`, `contexts/` or nested sections. A section holds at most 30 files, so subfolders add little, and with them there was no clear rule for which files go at the root. A context shares state across a whole screen, so it stays in the parent feature.
-   A section may import its own files, its parent feature's own (non-section) files, and what a feature may import (`app` except `main`, `App` and `AppRoutes`, `composites`, `domains`, `ui`, `lib`, `assets`, mock fixtures).
-   The parent feature may import its sections. Sections do not import each other, and no other feature or section may import a section. Shared code moves up into the parent feature or down a layer.
-   The 30-file cap counts each section on its own. A feature's count leaves its sections out.
-   Make a section only when one screen embeds a sub-screen big enough to push the feature past the cap and a sibling feature will not do.

`.eslintrc.cjs` enforces this with a `section` element type in `eslint-plugin-boundaries`, dependency policies that name the fix, and the folder-shape override. The cap itself is still a review item.

## Consequences

-   `features/PublicationPage` drops to 23 files and gets `Pub2/` (12). `features/ValidationEngine` drops to 9 and gets `Submission/` (9), `Leaderboard/` (9) and `Evaluations/` (3).
-   `Leaderboard/` holds the benchmark charts as well, because the leaderboard renders them and sections may not import each other.
-   `Submission/` holds the evaluation activity files too, because the submission modal renders them.
-   Files that two sections both need stay in the parent feature (for example the image review drawer and `ScoringModeHelp` in `ValidationEngine`).
-   Moves into sections are file moves with import updates and no logic changes.
