# Project dashboard, part B (brainlife-lite): Overview tab dashboard

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The project "1. Overview" tab shows a Hub-style dashboard of the project's derivatives across subjects, with a participants control bar, above the existing About / Citations / Related Articles sections.

**Architecture:** Reads the part A API (`/dashboard/...`) through TanStack Query factories; all statistics and grouping are pure helpers; each card is a component fed by a hook; plots use plotly.js (already a dependency). Participant values come only from the existing participants endpoint and are joined in the browser.

**Tech Stack:** React + TypeScript + Vite, MUI, TanStack Query, react-plotly.js, vitest.

**Spec:** `docs/superpowers/specs/2026-12-05-project-dashboard-design.md`.
**Depends on:** part A as merged in brainlife/warehouse-next#162. Read its `README.md` "Dashboard API" section and `api/controllers/dashboard.js` + `api/lib/dashboard-merge.js` in `~/git/warehouse-next-dashboard` for the exact routes and file shapes. Differences from the original part A plan: tract files are named by `index.json.slugs[tract]`; connectivity `meta.json` has `files` and `medianFiles`, and matrix URL segments use the file-safe name (`a__b`); `GET .../conmat/:combo/:labelHash/:matrix/median` serves the precomputed full-cohort median (Float32 n×n); reports are opened via `POST dashboard/:projectId/report/:datasetId/ticket` → `{ ticket, path }` (path relative to the API mount), never via `/secondary`; JSON responses are gzip-encoded (the browser decodes them transparently); summary/file routes 404 for projects without dashboard files. Tasks B1–B8 run against mocked responses and can start before part A merges; Task B9 needs part A running locally.

**Repo / branch:** `~/git/brainlife/brainlife-lite`, branch `project-dashboard` (already has the spec and these plans). PR reviewers: `anibalsolon`, `nicoalee`.

## Global Constraints

- Follow `AGENTS.md`: MUI only, no new CSS files or `styled()`, small `sx` only; files ≤ 400 lines (hard 600); folder shapes `src/features/ProjectDashboard/{File,components/File,hooks/File}.tsx`; reads via `src/hooks/<domain>Queries.ts` `queryOptions` with `@/axios.config`; handlers named `handle…`; helpers pure and tested; Prettier + ESLint on touched files.
- No new dependencies (plotly.js, react-plotly.js, MUI already present).
- **Plots, not tables.** A table only where no plot works.
- Summary threshold: groups with **more than 30** subjects draw median, ±1 SD and ±2 SD only (`SUMMARY_THRESHOLD = 30`); ≤ 30 draw each subject plus the bands. A highlighted subject is always drawn.
- Session default: each subject's **first** session (sorted label order); selector hidden when `summary.hasSessions` is false.
- Participants: if `GET participant/:projectId` fails (401) the control bar, Participants card and any split/filter are hidden; cards still render.
- Reports open in an `<iframe sandbox="allow-scripts">` (no `allow-same-origin`) inside a large side drawer, or in a new tab, always through a report ticket URL (the server also sends a sandbox CSP).
- SKAI bar is **not** added (brainlife/brainlife-assistant#40); leave the top slot as a plain `Stack` child so it can be inserted later.

## Review Focus

1. **Subject keys** from participants come as `sub-01` or `01`; dashboard files use bare `01`. `subjectKey()` strips `sub-` on both sides; test in B2.
2. **Numeric column with `n/a` / empty values** chosen as the split: those subjects go to a "missing" group, never to 0; test in B2.
3. **Categorical column with many values** (e.g. 40 sites): cap at 8 colours, the rest grouped as "other"; test in B2.
4. **Project with no derivatives / API 404 for summary** (part A not yet built for it): page shows stat tiles from the project record and the existing sections, no error; test in B4.
5. **A group with one subject**: SD is `null`, bands not drawn, the point is; test in B2.

---

### Task B1: Dashboard queries

**Files:**
- Create: `src/hooks/dashboardQueries.ts`
- Test: `src/hooks/dashboardQueries.spec.ts`

**Interfaces:**
- Produces:
  - Types exported from the file, matching part A Task A3 exactly: `IDashboardSummary`, `ITractFile`, `ITractSummaryFile`, `IParcTableFile`, `IConmatMeta`, `IReportsFile`.
  - `dashboardQueries.summary(projectId)`, `.file<T>(projectId, path)`, `.conmatMeta(projectId, combo, labelHash)`, `.conmatMedianFull(projectId, combo, labelHash, matrixSafe)` (GET, `responseType: 'arraybuffer'` → `Float32Array`), `.conmatEdge(projectId, combo, labelHash, matrixSafe, i, j)` (`queryOptions`, keys `['dashboard', projectId, ...]`).
  - `useReportTicket()` mutation hook in `src/hooks/useReportTicket.tsx`: `POST dashboard/:projectId/report/:datasetId/ticket` → `{ ticket, path }`; the report URL is `${VITE_WAREHOUSE_API_URL}` + `path` without its leading `/dashboard` duplication (check how `VITE_WAREHOUSE_API_URL` ends).
  - `useConmatMedian()` mutation-free query: `dashboardQueries.conmatMedian(projectId, combo, labelHash, matrix, subjectKeys: string[])` using POST (query key includes the sorted keys).
- [ ] **Step 1: Failing test** with the axios mock pattern used by `src/hooks/*Queries` specs: `summary('p1')` requests `${VITE_WAREHOUSE_API_URL}dashboard/p1/summary`; `file('p1','tractmeasures/c/index.json')` requests `.../dashboard/p1/file/tractmeasures/c/index.json`; a 404 on summary resolves to `null` (not an error).
- [ ] **Step 2: Run** `npm run unit-test:ci -- src/hooks/dashboardQueries.spec.ts` — FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(dashboard): query factories for the dashboard API`.

### Task B2: Statistics and grouping helpers

**Files:**
- Create: `src/features/ProjectDashboard/ProjectDashboard.helpers.ts`, `ProjectDashboard.consts.ts`
- Test: `src/features/ProjectDashboard/ProjectDashboard.helpers.spec.ts`

**Interfaces:**
- Produces:
  - `SUMMARY_THRESHOLD = 30`, `MAX_GROUPS = 8`, `MISSING_GROUP = 'missing'`, `OTHER_GROUP = 'other'` (consts).
  - `subjectKey(subject: string) -> string`
  - `bands(values: (number|null)[]) -> { median: number|null, lo1, hi1, lo2, hi2: number|null, n: number }` (sample SD; `null`s ignored; `n < 2` → SD fields `null`).
  - `bandsAlong(series: (number|null)[][]) -> Bands[]` (per node).
  - `groupSubjects(subjects: string[], participants: IParticipantRow[]|null, column: string|null) -> { kind: 'none'|'categorical'|'numeric', groups: Array<{ label: string, subjects: string[] }>, numeric?: Map<string, number> }` — numeric when ≥ 80% of non-missing values parse as numbers.
  - `applyFilters(subjects, participants, filters: Array<{ column, op: 'eq'|'ne'|'lt'|'lte'|'gt'|'gte'|'notMissing', value? }>) -> string[]`
  - `pickSession(rows: Array<{ subject, session|null }>, session: 'first'|'all'|string) -> same rows filtered`
  - `shouldSummarise(n: number) -> boolean` (`n > SUMMARY_THRESHOLD`)
- [ ] **Step 1: Failing tests:** `bands([1,2,3,4,null])` → median 2.5, SD of [1,2,3,4]; `bands([5])` → SD `null`; `subjectKey('sub-01') === '01'`; categorical with 10 distinct values → 8 groups + `other`; numeric column with `'n/a'` → that subject in `missing`; `pickSession` default keeps `ses-1` over `ses-2`; `shouldSummarise(30) === false`, `(31) === true`.
- [ ] **Step 2: Run** `npm run unit-test:ci -- src/features/ProjectDashboard/ProjectDashboard.helpers.spec.ts` — FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(dashboard): statistics and participant grouping helpers`.

### Task B3: Control bar state and component

**Files:**
- Create: `src/features/ProjectDashboard/hooks/useDashboardControls.tsx`, `src/features/ProjectDashboard/components/DashboardControlBar.tsx`
- Test: `src/features/ProjectDashboard/hooks/useDashboardControls.spec.tsx`

**Interfaces:**
- Consumes: `useGetParticipantsByProjectId` (existing), B2 helpers, B1 summary.
- Produces: `useDashboardControls(projectId) -> { participants: IParticipantRow[]|null, participantsAvailable: boolean, columns: string[], splitColumn, setSplitColumn, filters, setFilters, session, setSession, sessions: string[], highlightedSubject: string|null, setHighlightedSubject, visibleSubjects(all: string[]) -> string[], groupsFor(subjects: string[]) -> ReturnType<groupSubjects> }`. State lives in the URL search params (`split`, `f`, `ses`, `hl`) so links reproduce a view.
- [ ] **Step 1: Failing tests:** participants query 401 → `participantsAvailable === false`, `groupsFor` returns `kind: 'none'`; setting `split=group` updates the search param; `visibleSubjects` applies filters.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement** hook, then the bar (MUI `Select` for split column, chips for filters with a small add-filter popover, session `Select`, a clear button). **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(dashboard): control bar for split, filter, session and highlight`.

### Task B4: Dashboard shell on the Overview tab, stat tiles, coverage card

**Files:**
- Create: `src/features/ProjectDashboard/ProjectDashboard.tsx`, `components/CardCoverage.tsx`, `components/DashboardPlot.tsx` (thin react-plotly wrapper: theme colours from MUI palette, light/dark, responsive, `displaylogo: false`, PNG/SVG export buttons)
- Modify: `src/features/ProjectOverview/ProjectOverview.tsx` — render `<ProjectDashboard projectId=… />` at the top of `main`, existing `PageSection`s unchanged below.
- Test: `src/features/ProjectDashboard/ProjectDashboard.spec.tsx`

**Interfaces:**
- Consumes: B1, B3; Hub `DashboardCard` (`src/features/Hub/components/Card.tsx`) and `CardStatTiles` look (reuse the components directly where props fit; otherwise copy their MUI props, not their CSS).
- Produces: `ProjectDashboard({ projectId })` renders: control bar → stat tiles (subjects, derivative types, sessions, last update) → a responsive grid of cards in this order: Tract profiles, ROI stats, Connectivity, Participants, Reports, Coverage; a card renders only when `summary.combos[card]` is non-empty (Participants only when `participantsAvailable`). Cards below the fold mount when scrolled into view (IntersectionObserver), so their files load lazily.
- `CardCoverage`: plotly heatmap subjects × datatypes with three states (none / available / exists but not in the secondary archive, the last in a muted hatch-like colour with a legend entry) (rows sorted by number of derivatives, columns by count), plus a horizontal bar chart of subjects per datatype; clicking a column navigates to the project's Data tab filtered to that datatype (use the existing route/query param the Data tab supports; if none, link to the tab only).
- [ ] **Step 1: Failing tests:** summary `null` → no cards, stat tiles from the project record, existing About section still rendered; summary with only `reports` combos → only Reports and Coverage cards.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(dashboard): Overview dashboard shell, stat tiles and coverage`.

### Task B5: Tract profiles card

**Files:**
- Create: `components/CardTractProfiles.tsx`, `hooks/useTractProfiles.tsx`
- Test: `hooks/useTractProfiles.spec.tsx`

**Interfaces:**
- Consumes: B1 `file` (`tractmeasures/<combo>/index.json`, `tracts/<slug>.json`, `summary.json`), B2, B3.
- Produces: `useTractProfiles(projectId, combo, tract, measure) -> { traces: Array<{ group, color, bands: Bands[], subjects?: Array<{ subject, values }> }>, nodes: number[], loading }`.
- Card: combo `Select` (when >1), tract `Autocomplete`, measure `Select`; three views as MUI `ToggleButtonGroup`: **Profile** (bands along nodes per group; individuals when `!shouldSummarise`), **All tracts** (per-tract mean, one strip/violin per tract, coloured by group), **Small multiples** (up to 6 selected tracts). Numeric split → Profile colours individuals by value and All tracts becomes a scatter vs. the column for the selected tract. Click a line/point → `setHighlightedSubject`.
- [ ] **Step 1: Failing tests:** 40 subjects, one group → no `subjects` in the trace (summarised); 10 subjects → `subjects` present; highlighted subject among 40 → that one subject present.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5: Commit** `feat(dashboard): tract profiles card`.

### Task B6: ROI stats card

**Files:** `components/CardRoiStats.tsx`, `hooks/useRoiStats.tsx`, spec beside the hook.

**Interfaces:** `useRoiStats(projectId, combo, table, roi, measure) -> { groups: Array<{ group, color, bands: Bands, points: Array<{ subject, value, x?: number }> }>, ranked: Array<{ roi, median, lo1, hi1, lo2, hi2 }> }`.
- Views: **Distribution** (strip/violin per group for the ROI; scatter vs. a numeric split column), **All ROIs** (ranked dot plot of medians with ±1/±2 SD whiskers, top 40 by default with "show all").
- [ ] **Step 1: Failing test:** `ranked` sorted by median descending; numeric split gives `x` on every point with a numeric value and drops `missing` points from the scatter.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5: Commit** `feat(dashboard): ROI stats card`.

### Task B7: Connectivity card

**Files:** `components/CardConnectivity.tsx`, `hooks/useConnectivity.tsx`, spec beside the hook.

**Interfaces:** consumes `conmatMeta`, `conmatMedian`, `conmatEdge`. `useConnectivity(...) -> { labels, median: number[]|null, difference: number[]|null /* first two groups, B − A */, edge: Array<{ subject, value, group }>|null }`.
- Views: **Median matrix** heatmap — with no split, from `conmatMedianFull` (precomputed; no POST) — (or **Group difference** when a categorical split has ≥ 2 groups; diverging colour scale centred on 0), click a cell → **Edge** strip/violin per group (scatter vs. numeric split), **Node strength** distribution (row sums of the median, per node, as a ranked dot plot). Label-set `Select` when the combo has more than one stack, with a note that stacks are never mixed.
- [ ] **Step 1: Failing test:** two groups → two median requests with each group's subject keys; `difference` = B − A elementwise.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5: Commit** `feat(dashboard): connectivity card`.

### Task B8: Participants card and Reports card

**Files:** `components/CardParticipants.tsx`, `components/CardReports.tsx`, `components/ReportDrawer.tsx`, `hooks/useReports.tsx` + spec.

- Participants: histogram (numeric) or bar chart (categorical) of the split column, coloured by group; with no split, small multiples of up to 4 columns (first numeric and categorical columns). No table.
- Reports: per combo, a coverage strip (one cell per subject, filled when a report exists, coloured by group; subjects without a report shown empty in the project's subject order); a subject search `Autocomplete`; clicking a cell requests a report ticket (`useReportTicket`) for that entry's `dataset_id` and opens `ReportDrawer` with the sandboxed iframe pointing at the ticket URL, plus an "open in new tab" button (same ticket URL; tickets last 30 min, request a fresh one on each open).
- `useReports(projectId, combo) -> { cells: Array<{ subject, hasReport, url|null, group }> }`.
- [ ] **Step 1: Failing test:** 5 project subjects, 3 with reports → 5 cells, 2 with `hasReport === false`, `url` null on those.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5: Commit** `feat(dashboard): participants and reports cards`.

### Task B9: Check against real data, lint, PR

- [ ] **Step 1:** With part A's branch running locally against data the user provides (or part A's fixtures served by a small local stub of the `/dashboard` routes in `e2e/`), open a project's Overview in `npm run dev` and take screenshots (light and dark, phone width and desktop) of every card with and without a split. Show them to the user before the PR.
- [ ] **Step 2:** `npx prettier --write` and `npx eslint --fix` on touched files; `npm run unit-test:ci`; `npm run build` — all pass (list any pre-existing failures).
- [ ] **Step 3:** Push `project-dashboard`, open a PR (reviewers `anibalsolon`, `nicoalee`; no Claude attribution) linking the spec, part A's PR, and brainlife/brainlife-assistant#40.
