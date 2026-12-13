# Agent guide

This file is the source of truth for how code in this repository should be written. Read it before changing code. Add new conventions here as they come up so the next person or agent follows the same rules.

If an editor-specific rule (for example a local Cursor rule) conflicts with this file, follow this file.

The goal is modular code: one job per file, logic you can test without rendering the UI, and no new layers of custom CSS or folders.

## UI

Use [Material UI](https://mui.com/) for interface components. Prefer the existing MUI components and their props (`variant`, `color`, `spacing`, `size`, `alignItems`) over custom markup.

Do not add new `.css` files, CSS modules, global classes, or `styled()` components for ordinary layout. A few older screens still have their own stylesheets. Leave those alone unless the task is to change them. New UI uses MUI.

When a MUI prop is not enough, override with a small `sx` object: spacing, display, or a color token. Do not build a stylesheet inside `sx` (long blocks, nested `& .Mui…` selectors, media-query systems, or pseudo-element styling). If the override is getting large, use an existing layout component or a token in the theme instead.

Icons already in a screen should stay consistent with that screen. Do not add icon-specific CSS.

Reuse existing components before creating new ones. Shared layout lives in `src/ui/Layout`:

-   `Page`, `CatalogLayout`, `OverviewLayout` for page shells (`ScopePage` is in `src/app/`)
-   `PageSection`, `PageSectionList`, `PageSectionListItem` for sections and lists
-   `EditFormContainer`, `EditFormSection`, `EditFormField`, `EditFormFooter` for settings forms
-   `EntityHeader`, `BaseModal` for headers and dialogs

New dialogs use `BaseModal`. Use a custom `Dialog` only when the modal needs more than a title, description, body, and actions, or when that layout does not fit.

Also look in `src/ui` for inputs and generic display pieces (`FormInput`, `Tabs`, `ConfirmationDialog`), and in `src/domains/<entity>/` for entity display pieces (`Datatype`, `AvatarProfile`, selectors), before inventing a new one.

Global MUI styles belong in `src/app/theme.ts` only. Do not create a second theme.

## File size

A `.tsx` file must not exceed 300 lines. This covers components and the hooks that live in `.tsx` files.

A `.ts` file must not exceed 600 lines.

Tests (`*.spec.*`, `*.test.*`, and files under `tests/`) have no line limit.

`npm run lint` enforces these limits. Older files over them are exempted in `.eslintrc.cjs`.

A one-off child that only the parent renders may live in the parent file. Anything reused, or anything that would push the file toward the limit, moves to its own sibling file in the same directory. Do not create a new folder just to hold the split, and do not split a file you are not already changing.

## Folder structure

Do not nest deeper than the shapes below. The exception is mock or test fixtures that need a deeper path.

```text
src/app/<File>.tsx
src/app/<Group>/<File>.tsx

src/ui/<File>.tsx
src/ui/<Group>/<File>.tsx

src/composites/<File>.tsx
src/composites/<Group>/<File>.tsx

src/domains/<entity>/<File>.ts

src/lib/<File>.ts

src/features/<Feature>/<File>.tsx
src/features/<Feature>/components/<File>.tsx
src/features/<Feature>/hooks/<File>.tsx
src/features/<Feature>/contexts/<File>.tsx
```

`<Group>` is a single optional folder under `src/app` (`Sidenav`), `src/composites` (`DatasetModal`) or `src/ui` (`Layout`, `Table`). Do not add another level under it.

Feature top-level files (pages, pure helpers used by that feature) sit directly in `src/features/<Feature>/`. UI pieces go in `components/`. Stateful logic for that feature goes in `hooks/`. React context for that feature goes in `contexts/`.

The Features section of `GLOSSARY.md` says what each `src/features/*` folder owns. Read it to find where a change goes. A pull request that adds a `src/features/*` folder also adds its entry there.

Do not add grouping folders such as `settings/`, `sections/`, `forms/`, or `utils/` under those directories. Some older areas are deeper than this. Do not copy that as a pattern for new files.

`npm run lint` checks these shapes. Older files that break them are exempted in `.eslintrc.cjs`.

Other homes that already exist:

-   `src/domains/<entity>/` for one backend resource's types (`*.model.ts`), queries, write hooks and helpers, and the components about that one entity that two or more features use (`TaskStatus`, `AvatarProfile`)
-   `src/composites/` for UI about two or more entities at once that two or more features use (`DatasetModal`, `DatasetProvenanceGraph`)
-   `src/ui/` for entity-agnostic UI, whatever its number of users (`Layout`, `Tabs`, `FormInput`)
-   `src/app/` for the app shell: entry, routes, theme, the axios client, auth context, route guards that gate a page on auth, admin, or project state, `Sidenav`, `CommandPalette` and `ScopePage`
-   `src/lib/` for pure generic utilities and generic hooks (a file named for what it does, for pure helpers used across features)

## One job per file

This matters more than the line limits. Each file does one thing, and that thing can be understood and tested without the rest of the screen.

Keep state and business rules in a hook or a pure helper. Child components receive data and callbacks and render. The children can be rewritten without changing the model underneath them.

```text
feature page or parent
  └── hook (state, requests, derived rules)     ← test this
        └── presentational children              ← swap these freely
```

Put feature-specific hooks in `src/features/<Feature>/hooks/`. When a hook only formats, filters, or derives data, that logic can be a plain function so tests do not need to render React. Where that function lives is covered under Helpers and constants.

Do not extract a one-line property read, a field rename, or a wrapper with no branching. Inline it.

Prefer a direct `if` at the call site over layers of pass-through helpers. Do not add identity mappers, remappers that return the same id, or duplicate old/new snapshots when nothing changed.

Name things for what they hold. Name a variable for the underlying data, not a vague adjective: `recentSessions`, not `recent`; `selectedProject`, not `selected`. Reuse domain words already in the file or in the glossary. Avoid one- and two-letter locals except for obvious indexes, type parameters, or one liners such as simple map/reduce functions.

Name event handler functions `handle` plus the event and subject, so the name says what happened and to what: `handleProjectSelection`, `handleSearchSubmit`, `handleDeleteConfirm`. A bare verb like `choose`, `click`, or `toggle` does not say what it handles. Props that receive a handler are named `on` plus the event (`onProjectSelect`).

Match the naming and export shape of the file you are editing. Formatting (quotes, semicolons, indentation) comes from Prettier, not from copying an unformatted neighbor. Prefer the path aliases in `tsconfig.json`:

-   `@/` → `src/`
-   `@features/`, `@assets/`

Change only what the task needs. Do not refactor, rename, or restyle neighboring code in the same edit.

## Helpers and constants

Do not add a helper file or a helper function just to have one. A function used in one place stays in the file that calls it. Move it out only when the same logic is used in more than one place, or when leaving it inline makes that file hard to follow.

Each helper does one thing. It takes plain data and returns plain data, so a test can call it without rendering the UI. Larger behavior is those small functions called in sequence.

Group helpers and constants by the top-level feature page they belong to. A feature such as Projects may have `ProjectPage`, `ProjectsPage`, and `ProjectSettings`. Each of those pages may have a helpers file and a constants file beside it:

```text
src/features/Projects/ProjectsPage.tsx
src/features/Projects/ProjectsPage.helpers.ts
src/features/Projects/ProjectsPage.consts.ts
```

Do not create those files for a page that has nothing to put in them.

When a helper or constant does not belong to one of those pages, put the file next to the file that uses it (`ProjectFilters.tsx` → `ProjectFilters.helpers.ts`). When the same helper is used in many places, put it in a file in `src/lib/` named for what it does.

## Network requests

Reads go through TanStack Query `queryOptions` factories in `src/domains/<entity>/<entity>Queries.ts`, using the shared axios client from `@/app/axios.config`. Examples: `publicationQueries.ts`, `projectQueries.ts`, `appQueries.ts`.

Writes and imperative calls are hooks alongside them, such as `useUpdateProjectById.tsx` or `useCreatePublication.tsx`. Do not call axios from a component. Do not add a second HTTP client.

Shared response types live in `src/domains/<entity>/` and are imported from `@/domains/<entity>/`.

## Types and interfaces

A type or interface lives in, or next to, the file it comes from. Do not create a separate types file for it.

-   A `src/domains/<entity>/<entity>Queries.ts` file holds the types for the shape of its responses, and for its query options and parameters. Export them from there. Examples: `IPublicationsResponse` and `PublicationsQuery` in `publicationQueries.ts`, `IProjectLite` in `projectQueries.ts`.
-   Core entity types stay in `src/domains/<entity>/*.model.ts` and are imported from `@/domains/<entity>/`. Examples: `IPublication`, `IProject`. A response type in a queries file may wrap or pick from them. It does not redefine them.
-   A type that describes what a shared hook takes or returns lives in that hook's file.
-   A type may live in a component file only when the component is shared, or when the type is local and only that file uses it.
-   Do not define a type in a consumer when its source file already owns the concept. Import it from the source.

## Tests

Business logic needs tests. Cover hooks, helpers, and query functions that decide behavior. A presentational component with no logic does not need a test of its own.

Colocate specs next to the source file:

-   `useSearchPublications.tsx` → `useSearchPublications.spec.tsx`
-   `useSearchPublications.helpers.ts` → `useSearchPublications.helpers.spec.ts`

Run a focused check with:

```sh
npm run unit-test:ci -- src/features/Publications/hooks/useSearchPublications.spec.tsx
```

Browser tests in `e2e/` are TypeScript (`.ts`), so `npm run verify` type-checks and lints them like `src`. They wait on conditions, never on time: a web-first `expect`, a role or label locator, or a helper that polls a condition (no request in flight). Do not use `page.waitForTimeout` or fixed sleeps, find elements by MUI classes such as `.MuiPaper-root`, or click through Plotly's private `_fullLayout`.

## Lint and format

ESLint and Prettier are how files get cleaned up. Prettier is enforced as an ESLint error (`prettier/prettier` in `.eslintrc.cjs`). Config is `.prettierrc.json`: single quotes, semicolons, ES5 trailing commas, 4-space indent, print width 120.

After editing, format and lint the files you changed. Do not reformat the rest of the repo.

```sh
npx prettier --write src/path/to/File.tsx
npx eslint --fix src/path/to/File.tsx
```

`npm run lint` checks the whole project and fails on any warning. Use it when you need a full pass. Fix problems in the files you touched; leave pre-existing issues in other files alone.

`npm run verify` is the gate every change must pass before it is reported done. Its steps are the `verify` script in `package.json`. `npm run verify:e2e` runs the Playwright tests separately.

## Agent workflow

These rules apply to any AI agent changing this repository, whether it works alone or as a worker for an orchestrator.

### Scope and branches

Take one issue at a time. Work in a fresh git worktree branched from `main`, at `../worktrees/<issue-number>-<short-name>` next to the main checkout, and keep every file you write inside it.

For an issue labelled `ready-for-agent`, you may push your branch and open a pull request against `main`. People merge. Push new commits on top of the branch and leave its history as it is. After a squash merge of a branch yours stacks on, merge `main` into your branch.

When the work needs more than the issue describes, stop and say so on the issue instead of widening the change.

### The gate

The work is done when `npm run verify` exits 0 in your worktree. Run it before you report done and before every push. When it or CI fails, read the failure, fix the cause, and push again.

Get to green by fixing code. Keep the checks as strong as you found them:

-   Leave verification config unchanged unless the issue asks for the change: `.eslintrc.cjs`, `.github/workflows/**`, `vite.config.ts`, `playwright.config.ts`, `tsconfig*.json`, and the `lint` and `verify*` scripts in `package.json`.
-   Leave `scripts/build.sh` alone. It builds production on the server.
-   Keep every existing assertion. When a test fails, fix the code or explain on the PR why the expectation changed.
-   When a lint rule must be disabled, use a single-line disable with a reason: `// eslint-disable-next-line some-rule -- reason`. Use `@ts-expect-error -- reason` in place of `@ts-ignore`, and run every test instead of using `.skip` or `.only`. `npm run verify` fails on these patterns.

### Labels and review

A reviewer reads every agent pull request before it merges. The reviewer labels it `ready-to-merge` when it is good, `agent-changes-requested` when the agent must fix something, and `ready-for-human` when a person has to take it over. When you push to a PR labelled `agent-changes-requested`, address every review comment. Label meanings are in `docs/agents/triage-labels.md`.

### Reverting a merged PR and the production build

There are no preview deploys. A merged PR reaches production only through the manual build below.

To revert a merged PR, never force-push or rewrite `main`:

1. Create a fresh worktree from `main`, named as in [Scope and branches](#scope-and-branches).
2. Revert the merge commit on that branch. For a squash merge, run `git revert <merge sha>`. For a true merge commit, run `git revert -m 1 <merge sha>`.
3. Run `npm run verify` until it exits 0, push the branch, and open a new PR against `main`.

The production build is `scripts/build.sh`. It runs on the production server, so agents never run it or edit it. After the revert PR merges, a person re-runs `scripts/build.sh` on the server.

### Reporting

End every piece of work with a report that someone can check without rerunning everything blind:

-   the branch, the commit SHAs and a diff stat
-   the exit status of `npm run verify`, and the failing step when it did not pass
-   the tests you added or changed, by name
-   what you verified, and what you did not
-   any assumption you made, and anything in the issue you could not do

## Adding to this guide

When a convention is settled, add it here under the closest section, or start a new section. Keep each rule short enough that an agent can apply it without guessing. Do not copy the same rule into editor-specific files; point those files at this one.
