# 0011 — Organize src into app, features, composites, domains, ui and lib

Status: Accepted · 2026-12-10 · Done · 2026-12-15 (#466 closed) · Supersedes [0010](0010-features-and-shared-layout.md). Its grandfathering pattern and its 30-file split rule for features carry over. The placement rules below are expected to be relaxed or tightened as they meet real code.

## Context

ADR 0010 moved everything outside `src/features` into `src/shared`. That rename keeps the real problem:

-   106 hooks, 221 component files and 30 utils sit in flat folders that mix every backend resource.
-   About 140 feature files import other features.
-   The boundaries lint could only say "features don't import features". It could not tell an agent where a new file goes.

The codebase is in a quiet period with few active branches. That is the one chance to do a full reorg, not a partial one.

## Decision

### Layers

| Folder                | Holds                                                                                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `app/`                | The shell: entry files, routes, theme, axios client, auth, guards, Sidenav, CommandPalette, `ScopePage`, and cross-feature navigation (`ProjectProcessingNavigationContext`).                    |
| `features/<Feature>/` | Page areas: a route or a section of one. Unchanged shape: `components/`, `hooks/`, `contexts/`, plus top-level pages and helpers.                                                                |
| `composites/`         | UI that is about two or more entities at once and is used by two or more features. Multi-file composites are `composites/<Group>/`.                                                              |
| `domains/<entity>/`   | One flat, camelCase folder per backend resource. It holds the data layer (types, `queryOptions`, write hooks, pure entity helpers) and the UI about that entity that two or more features share. |
| `ui/`                 | UI that knows nothing about any entity, whatever its user count. Existing groups stay as `ui/<Group>/`.                                                                                          |
| `lib/`                | Pure generic utilities and generic hooks.                                                                                                                                                        |

### Import rules (lint)

| From           | May import                                                                                                             |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `app/`         | everything                                                                                                             |
| `features/<F>` | the same feature, `app/` (except its entry files `main`, `App`, `AppRoutes`), `composites/`, `domains/`, `ui/`, `lib/` |
| `composites/`  | `composites/` (no cycles), `domains/`, `ui/`, `lib/`                                                                   |
| `domains/<d>`  | its own domain; other domains' **non-UI** files; `ui/`; `lib/`; the axios client                                       |
| `ui/`          | `ui/`, `lib/`, the theme                                                                                               |
| `lib/`         | `lib/`                                                                                                                 |

More rules:

-   No feature imports another feature, with no exceptions. Processing's shared navigation context lives in `app/` instead.
-   All backend calls live in `domains/`.
-   In a domain, hooks, queries, helpers and models never render and never import UI.
-   Domains may call each other's write hooks. A hook lives in the domain of the entity it acts on (`useDeleteRuleById` → `rule`).

### Placement rules (review, not lint)

1. Used by one feature → that feature, counted transitively.
2. Entity-agnostic → `ui/`.
3. About one entity and shared by 2+ features → that entity's domain, even when it uses other domains' data or hooks to do its job. `VisualizeDatatypeButton` → `dataset`.
4. About two or more entities at once, and shared by 2+ features → `composites/`. That means it moves or links one entity into another (copy datasets _to a project_), or shows one through another (a dataset's status _shown as its task's status_). "If you can call it a {entity} thing, it belongs in that domain."
5. A hook that makes sense without the screen → a domain. A hook that shapes one screen's flow → the feature.

### Size

-   Domains and feature folders stay under 30 files and split sideways, never deeper. `task` already splits into `task`, `taskFile`, `taskDiagnostic` and `awsBatch` along the API's sub-resources.
-   `ui/` is exempt.

### The reorg

It runs as one stack under #466, with one sub-issue per phase and several PRs per phase. Pure-move PRs are generated by a committed script. Judgement work gets small PRs of its own. The phases, in order:

1. Delete 20 unused files.
2. Data layer → `domains/` and `lib/`, one PR per domain or small group of domains.
3. Prep fixes that would otherwise cross a boundary.
4. Shell → `app/`.
5. `src/components` → the new layers, following the reviewed mapping.
6. Feature work: three merges (`ProjectDashboard` → `ProjectOverview`, `CompatibleViewer` → `ProjectData`, `MuiPreview` → `Admin`), moving shared code down out of features, and splitting over-limit features.
7. Content cleanups: domain files that import features or notistack, misplaced types, and splitting `common.ts` and `helper.ts`.
8. Lint (`boundaries/dependencies`, file kinds), with no grandfathered boundary violations.

## Consequences

-   Every file has one home, and an agent can place a new one by asking what it is about and who uses it.
-   Placing a component in a domain or in `composites/` is a judgement call. The lint catches only the import rules, so reviewers check placement. Expect the rules to change after real use.
-   The stack conflicts with every open branch. Old branches merge `main` and rerun the move scripts, whose commands are in each PR description.
-   Pure-move PRs for the most widely imported domains touch 120–175 files. Each change is a one-line import path from the script.
-   The `@hooks/` and `@models/` aliases go away. Imports read `@/domains/<entity>/…`, `@/ui/…`, `@/composites/…`.
-   `import/no-cycle` is still in the backlog, so "no cycles" stays a written rule until it lands.

## Outcome (2026-12-15)

-   All eight phases merged into `main`, and #466 is closed. `src` now holds only `app`, `assets`, `composites`, `domains`, `features`, `lib` and `ui`.
-   The follow-up PRs #586, #587 and #589 emptied every boundary grandfather list: direct axios calls (#566), `useAuth` in composites (#567) and UI imports in domain logic (#568). Step 8's goal of no grandfathered boundary violations is met.
-   `src/composites/` has an allowlist (#581), so a new composite needs a stated reason.
-   Still open, and outside this ADR: the CSS import list (#503–#505), the long-file list, and the `useEffect` lint (#489).

## Since then (2026-12-17)

-   The CSS import list closed with #503–#505, and the long-file list is empty. Of the items above, only the `useEffect` lint (#489) is still open.

## Since then (2026-12-21)

-   There is a second axios client, `src/lib/plainHttp.ts`, for S3, presigned links and other sites. It never sends the user's token. Only `lib/` files and a domain's non-UI files import it, so `app/` no longer imports everything. The rules are in `AGENTS.md` under Network requests.
