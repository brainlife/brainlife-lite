# 0010 — Split src into features and shared, with lint-enforced boundaries

Status: Superseded by [0011](0011-domain-layout.md) · 2026-12-10

## Context

After #453 and #459 capped folder depth, growth moved into width (`src/components` 82 files, `src/hooks` 91) and into coupling: 141 imports cross from one feature into another (99 of them into another feature's `components/`, `hooks/` or `contexts/`), and 21 shared files import from features. Most of the cross-feature imports are inside the `Project*` family. `boundaries/no-unknown-files` checks where a file sits but not what it imports, and agents copy existing imports, so coupling spreads. Feature names also overlap, so an agent can't tell from a name where a change goes.

## Decision

-   **Two homes.** App code lives in `src/features/<Feature>/` or `src/shared/{components,hooks,contexts,guards,models,utils,constants}/`. Entry and config files, `assets/` and `mocks/` stay at the `src/` root.
-   **Shared means used by two or more features.** Otherwise the code lives in its one feature, including its queries (`features/<F>/hooks/<domain>Queries.ts`).
-   **Strict boundaries, enforced by `boundaries/dependencies`:** no feature imports another feature (no exceptions, no barrel entry points); shared never imports features; only root files import features. No rules inside shared yet.
-   **Grow sideways, never deeper.** No role folders under a component; a group that outgrows ~10 files or needs its own context becomes a feature; a feature folder past 30 non-spec files splits into two features. The size limits are written rules, because no existing tool counts files.
-   **File kinds are linted by glob with existing rules:** helpers and constants don't render, hooks don't render, queries files are `queryOptions` factories.
-   **A feature map** in `GLOSSARY.md` names what each feature owns; merges of overlapping features are decided from it, one issue each.
-   **Order:** the mechanical move first (one scripted PR rewriting ~1,700 imports to `@/shared/…`), then the lint with a per-file grandfather list, then cleanup issues that empty it during the current quiet window.

## Consequences

-   Every file has one predictable home, and lint names the fix when an import crosses a boundary.
-   The move conflicts with every open PR; it lands when few are open, and branches rerun the same rewrite script.
-   Removing the 99 grandfathered files forces shared code out of features. The `Project*` cluster may stay grandfathered until its merges are decided.
-   `@/shared/…` paths are longer; the short aliases stay but most code uses `@/shared/…`.
