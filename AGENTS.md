# Agent guide

This file is the source of truth for how code in this repository should be written. Read it before changing code. Add new conventions here as they come up so the next person or agent follows the same rules.

If an editor-specific rule (for example a local Cursor rule) conflicts with this file, follow this file.

The goal is modular code: one job per file, logic you can test without rendering the UI, and no new layers of custom CSS or folders.

## UI

Use [Material UI](https://mui.com/) for interface components. Prefer the existing MUI components and their props (`variant`, `color`, `spacing`, `size`, `alignItems`) over custom markup.

Do not add new `.css` files, CSS modules, global classes, or `styled()` components for ordinary layout. No screen has its own stylesheet any more, and `npm run lint` fails on a new `.css` import (the `reactflow` style imports are the only exception). New UI uses MUI.

When a MUI prop is not enough, override with a small `sx` object: spacing, display, or a color token. Do not build a stylesheet inside `sx` (long blocks, nested `& .Mui…` selectors, media-query systems, or pseudo-element styling). If the override is getting large, use an existing layout component or a token in the theme instead.

Icons already in a screen should stay consistent with that screen. Do not add icon-specific CSS.

Reuse existing components before creating new ones. Shared layout lives in `src/ui/Layout`:

-   `Page`, `CatalogLayout`, `OverviewLayout` for page shells (`ScopePage` is in `src/app/`)
-   `PageSection`, `PageSectionList`, `PageSectionListItem` for sections and lists
-   `EditFormContainer`, `EditFormSection`, `EditFormField`, `EditFormFooter` for settings forms
-   `EntityHeader`, `BaseModal` for headers and dialogs

New dialogs use `BaseModal`. Use a custom `Dialog` only when the modal needs more than a title, description, body, and actions, or when that layout does not fit.

Also look in `src/ui` for inputs and generic display pieces (`FormInput`, `Tabs`, `ConfirmationDialog`), in `src/composites` for pieces that span entities, and in `src/domains/<entity>/` for entity display pieces (`Datatype`, `AvatarProfile`, selectors), before inventing a new one.

Global MUI styles belong in `src/app/theme.ts` only. Do not create a second theme.

## File size

A `.tsx` file must not exceed 300 lines. This covers components and the hooks that live in `.tsx` files.

A `.ts` file must not exceed 600 lines.

Tests (`*.spec.*`, `*.test.*`, and files under `tests/`) have no line limit.

`npm run lint` enforces these limits. Older files over them are exempted in `eslint.config.js`.

A one-off child that only the parent renders may live in the parent file. Anything reused, or anything that would push the file toward the limit, moves to its own sibling file in the same directory. Do not create a new folder just to hold the split, and do not split a file you are not already changing.

## Folder structure

`src/` holds six layers plus assets ([ADR 0011](docs/adr/0011-domain-layout.md)):

```text
src/app/<File>                  the shell: entry, routes, theme, shared axios client, auth, guards, ScopePage, Sidenav, CommandPalette
src/app/<Group>/<File>
src/features/<Feature>/<File>   a page area: its pages and the helpers they use
src/features/<Feature>/components/<File>
src/features/<Feature>/hooks/<File>
src/features/<Feature>/contexts/<File>
src/features/<Feature>/<Section>/<File>          a section: a flat PascalCase folder inside a feature
src/composites/<File>           UI about two or more entities at once, used by two or more features
src/composites/<Group>/<File>
src/domains/<entity>/<File>     one flat camelCase folder per backend resource
src/ui/<File>                   entity-agnostic UI
src/ui/<Group>/<File>
src/lib/<File>                  pure generic utilities and generic hooks, and the plain axios client
src/assets/
```

A `<Group>` is one optional folder for a multi-file component (`Sidenav`, `DatasetModal`, `Layout`, `Table`). Files sit directly in it. Mock and test fixtures (`__mocks__`, `__fixtures__`) may nest deeper.

A domain folder holds that resource's types (`Project.model.ts`), its `queryOptions` (`projectQueries.ts`), its write hooks (`useUpdateProjectById.tsx`), its helpers, and the entity UI that two or more features share (PascalCase `.tsx`).

The Features section of `GLOSSARY.md` says what each `src/features/*` folder owns. Read it to find where a change goes. A pull request that adds a `src/features/*` folder also adds its entry there.

The Domains section of `GLOSSARY.md` says which backend resource each `src/domains/*` folder is and what it owns. A pull request that adds a `src/domains/*` folder also adds its entry there.

### Where a new file goes

Take the first rule that fits:

1. Used by one feature, directly or through other files: that feature.
2. Knows about no entity: `ui/` (components) or `lib/` (functions and hooks).
3. About one entity, shared by two or more features: that entity's domain, even when it uses other domains' code. When it is unclear which entity a file is about, its domain is the entity its main input describes. When it takes no entity as input, its domain is the entity whose API it calls.
4. About two or more entities at once (moves or links one into another, or shows one through another), shared by two or more features: `composites/`. A component that renders another domain's component is in this group.
5. A hook that makes sense without the screen: a domain. A hook that shapes one screen's flow: its feature.

`npm run lint` fails when a file in `domains/` or `composites/` is used by exactly one feature and nothing in `app/`, except queries, models, files that call the backend or the network, and what they import.

`composites/` is a last resort. Before adding to it, put the component in the feature that uses it. Add it to `composites/` only when leaving it out would mean copying a large block of code into several features; "two features might use this someday" is not enough. `npm run lint` fails on any top-level entry in `src/composites/` that is not in `compositesAllowlist` in `eslint.config.js`. A pull request that adds an entry gives it a one-line reason in a comment and explains the choice in its description, so a reviewer can push back.

Keep every folder under `src/features/` and `src/domains/` at 30 non-spec files or fewer, counting its `components/`, `hooks/` and `contexts/`. A section counts on its own, and its feature's count leaves it out. Make a section when one screen embeds a sub-screen big enough to push the feature past the cap and a sibling feature will not do. A section is flat: it has no `components/`, `hooks/`, `contexts/` or nested sections, and cannot be imported by another feature. `ui/` has no cap. `npm run lint` checks this.

Code used by one feature stays in that feature, even when the feature is full. Do not move it into a domain to make room: domains hold code that two or more features share. When a new file would push a feature over 30:

1. Put the new file, or files the change already touches, in a section folder of the same feature ([ADR 0012](docs/adr/0012-feature-sections.md)).
2. When a section will not work, flag it in the pull request and stop. A person decides.

Placement is a review item. These rules may be loosened or tightened as the layout settles.

### Import rules

| From         | May import                                                                                                |
| ------------ | --------------------------------------------------------------------------------------------------------- |
| `app`        | everything                                                                                                |
| a feature    | itself and its sections, `app` except `main`, `App` and `AppRoutes`, `composites`, `domains`, `ui`, `lib` |
| a section    | itself, its parent feature's own files, and what a feature may import; no sibling section                 |
| `composites` | `composites`, `domains`, `ui`, `lib`                                                                      |
| a domain     | itself, other domains' non-UI files, `ui`, `lib`; its non-UI files also the shared axios client           |
| `ui`         | `ui`, `lib`, the theme                                                                                    |
| `lib`        | `lib`                                                                                                     |

The plain axios client is the exception to every row: only `lib/` files and a domain's non-UI files (and specs, to mock it) import `src/lib/plainHttp.ts`.

Every layer except `lib` may import `assets/`, and `app`, features, composites and domains may import mock fixtures (`src/mocks`, `__mocks__`, `__fixtures__`). A spec may also import the theme and both axios clients (to mock them). A feature shares code with another feature by moving it down a layer, into `domains/`, `composites/`, `ui/` or `lib/`.

All backend calls live in `domains/`, in query factories and write hooks. Only a domain's non-UI files (and `app` itself) import the shared axios client. Everything else calls a query, a hook or a `lib/` helper instead. A domain's hooks, queries, helpers and models return data and never render: UI, routing and snackbars belong in the component that calls them. A domain's own components (PascalCase `.tsx`) may render and show snackbars.

`npm run lint` enforces the folder shapes and the import rules (`boundaries/*` in `eslint.config.js`), and its error message names the fix. Files that still break a rule are listed in `eslint.config.js` with the reason; do not add to those lists.

## One job per file

This matters more than the line limits. Each file does one thing, and that thing can be understood and tested without the rest of the screen.

Keep state and business rules in a hook or a pure helper. Child components receive data and callbacks and render. The children can be rewritten without changing the model underneath them.

```text
feature page or parent
  └── hook (state, requests, derived rules)     ← test this
        └── presentational children              ← swap these freely
```

Put feature-specific hooks in `src/features/<Feature>/hooks/` and entity hooks in `src/domains/<entity>/`. When a hook only formats, filters, or derives data, that logic can be a plain function so tests do not need to render React. Where that function lives is covered under Helpers and constants.

A hook returns state and callbacks. JSX it needs, such as table cells, lives in a component file that the hook imports. `npm run lint` checks every `use*` file in `features/`, `domains/`, `composites/`, `ui/`, `app/` and `lib/`, and everything in `features/*/hooks/`.

Do not extract a one-line property read, a field rename, or a wrapper with no branching. Inline it.

Do not use an effect to move data between pieces of state. `npm run lint` flags the misuses from React's [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect). Use these fixes:

-   A value that comes from props or state: compute it during render, or with `useMemo` when it is costly.
-   A reset when a prop, record or tab changes: do it in the event handler that made the change, or remount the component with a `key`. Only when neither fits, compare against the previous value during render (`if (datasetId !== prevDatasetId) { setPrevDatasetId(datasetId); setDraft(...) }`). Name the tracker state `prev<Thing>`, such as `prevDatasetId`.
-   A form loaded from server data: remount it with a `key` on the record id, or keep the edits apart from the server data (`editedName ?? data.name`).
-   Data a parent needs: call the parent's callback from the event that changed the data.

An effect that sets state is fine only when it syncs with something outside React: React Flow's controlled nodes, the DOM (scroll, focus, measuring), or an outside store, socket or server (such as starting uploads to a server). Mark it with a single-line `// eslint-disable-next-line <rule> -- <reason>` that names that outside thing.

Do not nest ternaries; `npm run lint` fails on them. A single ternary is fine. Use the plainest of these fixes, and do not swap the nesting for `&&` chains, which can render `0`:

-   In a function or hook: `if` with an early `return`.
-   A value needed later in the same function: `let` with the default, then `if` / `else if`.
-   A value picked from a fixed set of cases, such as a status to a color: a lookup object, in the page's `.consts.ts` file if it has one.
-   Which JSX to render: early returns in the component, or a small child component that does the early returns.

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

A `.helpers` or `.consts` file takes and returns plain data. It has no JSX and imports no React, MUI or app component, except for types. Icon references such as `lucide-react` components are fine as plain data. `npm run lint` checks this.

When a helper or constant does not belong to one of those pages, put the file next to the file that uses it (`ProjectFilters.tsx` → `ProjectFilters.helpers.ts`). When the same helper is used in many places, put it in a file in `src/lib/` named for what it does if it knows about no entity, or in that entity's domain (`src/domains/<entity>/<entity>.helpers.ts`) if it does.

## Network requests

Every request goes through axios. There are two clients:

-   The shared client, `@/app/axios.config`, is for brainlife's backend. It sends the user's token.
-   The plain client, `@/lib/plainHttp`, is for S3, presigned links and other sites, so the user's token never leaves brainlife.

Do not call `fetch`, `XMLHttpRequest`, `EventSource` or `navigator.sendBeacon`. Import `isAxiosError` and `AxiosError` from `axios` by name, never its default export. `npm run lint` checks this.

Only a person may decide to add another axios client. An agent does not add one, or disable or loosen these rules. If one of those seems needed, stop and ask a person.

Reads go through TanStack Query `queryOptions` factories in `src/domains/<entity>/<entity>Queries.ts`, which hold those factories and their types only. Examples: `publicationQueries.ts`, `projectQueries.ts`, `appQueries.ts`.

Writes and imperative calls are hooks alongside them, such as `useUpdateProjectById.tsx` or `useCreatePublication.tsx`. A `*Queries.ts` file does not call `useQuery` or `useMutation`, and imports nothing from `react` except types. `npm run lint` checks this.

Shared response types live in `src/domains/<entity>/` and are imported from `@/domains/<entity>/`.

## Types and interfaces

A type or interface lives in, or next to, the file it comes from. Do not create a separate types file for it. A type shared by two layers lives in the lower one.

-   A `src/domains/<entity>/<entity>Queries.ts` file holds the types for the shape of its responses, and for its query options and parameters. Export them from there. Examples: `IPublicationsResponse` and `PublicationsQuery` in `publicationQueries.ts`, `IProjectLite` in `projectQueries.ts`.
-   Core entity types stay in `src/domains/<entity>/*.model.ts` and are imported from `@/domains/<entity>/`. Examples: `IPublication`, `IProject`. A response type in a queries file may wrap or pick from them. It does not redefine them.
-   A type that describes what a shared hook takes or returns lives in that hook's file.
-   A type may live in a component file only when the component is shared, or when the type is local and only that file uses it.
-   Do not define a type in a consumer when its source file already owns the concept. Import it from the source.

Do not use `as` to claim a type that TypeScript cannot confirm, such as `JSON.parse(text) as Project`. Give the value its real type where it comes from, or check it with a type guard that tests the fields the code reads. `npm run lint` fails on these casts (`no-unsafe-type-assertion`), except in unit tests.

Files that had such casts before the rule are listed in `eslint-suppressions.json`, with a count for each. The list only shrinks:

-   When your change touches a listed file, fix all of its unsafe casts in the same pull request. This is the one cleanup to do beyond the task.
-   Then run `npx eslint <file> --prune-suppressions`, which takes the file off the list once no such cast is left. `npm run lint` fails until you do.
-   When you rename, move or delete a listed file, fix the casts in its new files instead of listing the new path. Then run the same prune command on any file that still exists, which also removes entries for missing files. Lint does not catch those old entries.
-   Do not add entries, raise a count, or run ESLint with `--suppress-all` or `--suppress-rule`.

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

ESLint and Prettier are how files get cleaned up. Prettier is enforced as an ESLint error (`prettier/prettier` in `eslint.config.js`). Config is `.prettierrc.json`: single quotes, semicolons, ES5 trailing commas, 4-space indent, print width 120.

After editing, format and lint the files you changed. Do not reformat the rest of the repo.

```sh
npx prettier --write src/path/to/File.tsx
npx eslint --fix src/path/to/File.tsx
```

`npm run lint` checks the whole project and fails on any warning. Use it when you need a full pass. Fix problems in the files you touched; leave pre-existing issues in other files alone.

`npm run lint` also runs Knip (`npm run lint:knip`), which fails on files, exports, types and packages that nothing uses, and on packages that are imported but not in `package.json`. Delete what it reports. If the code is used only inside its own file, drop the `export` instead. Do not export something, or keep an old version, in case it is needed later. When Knip is wrong because a file is started some other way, add it to `entry` in `knip.jsonc`; use an ignore only as a last resort. Either one needs a comment that gives the reason.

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

-   Leave verification config unchanged unless the issue asks for the change: `eslint.config.js`, `.github/workflows/**`, `vite.config.ts`, `playwright.config.ts`, `tsconfig*.json`, and the `lint` and `verify*` scripts in `package.json`.
-   Leave `scripts/build.sh` alone. It builds production on the server.
-   Keep every existing assertion. When a test fails, fix the code or explain on the PR why the expectation changed.
-   When a lint rule must be disabled, use a single-line disable with a reason: `// eslint-disable-next-line some-rule -- reason`. Use `@ts-expect-error -- reason` in place of `@ts-ignore`, and run every test instead of using `.skip` or `.only`. `npm run verify` fails on these patterns.

### Labels and review

Every pull request gets a review deadline, posted as a comment on the PR that names the reviewers and the date and time (with time zone). A reviewer reads the pull request before it merges. If nobody has reviewed it by the deadline, an organization admin may merge it without a review, using the admin bypass of the `main` ruleset.

Before the deadline, a reviewer can stop that in two ways:

-   **Ask for changes.** The pull request does not merge until the changes are made and reviewed, or until a new deadline is posted after the changes.
-   **Ask for more time** in a comment, with a reason. The deadline moves by 1 to 3 days, at most once. The new deadline is posted on the PR.

A pull request merged this way says so in a comment. Its author fixes anything a later review finds in a follow-up pull request.

The reviewer labels a reviewed pull request `ready-to-merge` when it is good, `agent-changes-requested` when the agent must fix something, and `ready-for-human` when a person has to take it over. When you push to a PR labelled `agent-changes-requested`, address every review comment. Label meanings are in `docs/agents/triage-labels.md`.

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

A pull request description has a Placement section with one line for each new or moved file in `src/`. The line names the folder, the rule number from [Where a new file goes](#where-a-new-file-goes), and the features that use the file: "`useFoo` → `domains/task`, rule 3, used by ProjectProcessingProcesses and ProjectProcessingPipeline".

A pull request that touches the UI includes screenshots of the change in its description.

## Adding to this guide

When a convention is settled, add it here under the closest section, or start a new section. Keep each rule short enough that an agent can apply it without guessing. Do not copy the same rule into editor-specific files; point those files at this one.
