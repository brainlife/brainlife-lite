# Project dashboard, part A (warehouse-next): combined tables and dashboard API

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** For every project, keep per-card combined files built from the secondary archive, and serve them through a `/dashboard` API gated by project access.

**Architecture:** When a secondary-archive job finishes, warehouse extracts that dataset's values into a small per-dataset *shard*. A debounced per-project *merge* turns all live shards into the files the page reads (per card, per App+tags combination). A backfill script runs the same rebuild for existing projects. A new controller serves the files and computes connectivity medians on request.

**Tech Stack:** Node (warehouse-next API, Express, Mongoose), jest, existing secondary reader (`api/lib/secondary-storage.js`) and `config.groupanalysis` streams.

**Spec:** `brainlife-lite/docs/superpowers/specs/2026-12-05-project-dashboard-design.md` (branch `project-dashboard`).

**Repo / branch:** `~/git/warehouse-next`, new branch `project-dashboard` from `origin/main` (the working tree is currently on `tract-viewer-routing`; use a worktree, do not disturb it). Never commit to main; open a PR for review (Anibal, Taylor).

## Global Constraints

- Workspace rules (`~/git/brainlife/CLAUDE.md`): never deploy; never touch brainlife.io/test.brainlife.io from code or scripts; no secrets in git; tests first; no new dependencies without asking; apidoc comments on every new route; docs updated in the same PR; 4-space indent; match callback/async style of the function you're in.
- Source is the **secondary archive only**. Datasets without secondary files are skipped (they still count in coverage).
- **No participant values in any dashboard file.** Subject and session labels only.
- Card datatypes (IDs fixed):
  - tractmeasures: `599f305ad1f46fec1759f363` (`neuro/tractmeasures`), `5965467cb09297d8d81bdbcd` (`neuro/tractprofile-deprecated`)
  - parcstats: `5edd3b77c5972b8c47b3a2c3` (`neuro/parc-stats`)
  - conmat: `5d34d9f744947d8aea0e0d2f` (`neuro/conmat`), `6478dee979d13f6418e34ca8` (`neuro/conmats`), `6478dad979d13f6418e31932` (`neuro/net-stats`)
  - reports: `5e56dc330f7fa604cc3cc291` (`report/html`)
- Coverage covers every datatype with `groupAnalysis: true`.
- Within one card and one App+tags combination, each subject+session counts once: its latest dataset (`create_date`).
- Matrices are only stacked with matrices whose `label.json` is identical.
- Storage location: `<secondaryDir>/<group_id>/dashboard/` written and read with `config.groupanalysis.getSecondaryUploadStream` / `getSecondaryDownloadStream` (the same path `meta/*.json` and `participants.json` use). **Unsure:** whether production routes these to S3 or a filesystem; the code must not care, and the PR must say this was not checked against production config.

## Review Focus

1. **Subject labels with and without `sub-`** (datasets say `01`, participants say `sub-01`): every file stores the bare label (strip a leading `sub-`); test in Task A2.
2. **Subjects that disagree on measures or tracts** (old `output_FiberStats.csv` without `nodeID`, new `tractmeasures.csv`; `TractName` vs `structureID`): merge takes the union of measures and tracts, missing values are `null`; test in Task A3.
3. **Non-numeric cells** (`n/a`, `NaN`, empty, `inf`): stored as `null`, never `0`; test in Task A1.
4. **A dataset removed after its shard was written**: the next merge drops it; test in Task A3.
5. **Private project, anonymous caller, and a public project whose old archive tasks were private**: the endpoint decides from the project only; test in Task A5.

---

### Task A1: Parsers for the four card datatypes

**Files:**
- Create: `api/lib/dashboard-parse.js`
- Create: `test/fixtures/dashboard/` (real files, see Step 1)
- Test: `test/dashboard-parse.test.js`

**Interfaces:**
- Produces:
  - `parseTractmeasures(csvText: string) -> { measures: string[], rows: Array<{ tract: string, node: number|null, values: (number|null)[] }> }` — tract from `structureID`, else `TractName`; `node` from `nodeID` (1-based) or `null` for per-tract files; measures = every other numeric column except `subjectID`.
  - `parseParcStats(csvText: string) -> { measures: string[], rows: Array<{ roi: string, values: (number|null)[] }> }` — roi from `structureID`, else `ROI_name`; ignore `parcID, subjectID, structureID, nodeID, segID, ROI_name`.
  - `parseMatrix(csvText: string) -> Float32Array` plus `n: number` (square; throws `Error('not square')` otherwise) — return `{ n, values }`.
  - `toNumber(cell: string) -> number|null` (`''`, `n/a`, `NaN`, `inf`, `-inf` → `null`).

- [ ] **Step 1: Capture fixtures.** Ask the user to fetch, with their own token, one real file of each kind from project `5f6cc0816bbee389b59a1819` (HCP) or another project they name: a `tractmeasures.csv`, an `output_FiberStats.csv` if one exists, `parc-stats/cortex.csv` and `parc-stats/subcortical.csv`, one conmat `label.json` + `csv/*.csv`. Trim each to ≤ 50 rows / a 10×10 matrix, check no participant data is inside, save under `test/fixtures/dashboard/`. If a file's columns differ from the parser descriptions above, stop and report before writing parsers.
- [ ] **Step 2: Write failing tests** in `test/dashboard-parse.test.js`:
  - `parseTractmeasures` on the fixture: `measures` includes `fa` and `md` (or whatever the fixture has), first row `node === 1`, `rows.length` equals fixture data rows.
  - `parseTractmeasures` on a `TractName`, no-`nodeID` string: `node === null`, tract read from `TractName`.
  - `toNumber`: `'n/a'`, `''`, `'NaN'`, `'inf'` → `null`; `'0.42'` → `0.42`; `'0'` → `0`.
  - `parseParcStats` cortex fixture: no ignored column appears in `measures`; `rows[0].roi` non-empty.
  - `parseMatrix` 10×10 fixture: `n === 10`, `values.length === 100`; a 2×3 string throws `not square`.
- [ ] **Step 3: Run** `npx jest test/dashboard-parse.test.js` — expect FAIL (module missing).
- [ ] **Step 4: Implement** `api/lib/dashboard-parse.js` with the existing CSV approach used elsewhere in warehouse (check `package.json` for a CSV parser already present; if none, split lines and commas, handling quoted fields; do not add a dependency).
- [ ] **Step 5: Run** the same command — expect PASS.
- [ ] **Step 6: Commit** `feat(dashboard): parsers for tractmeasures, parc-stats, matrices`.

### Task A2: Per-dataset shard extraction

**Files:**
- Create: `api/lib/dashboard-extract.js`
- Test: `test/dashboard-extract.test.js`

**Interfaces:**
- Consumes: A1 parsers; `resolveSecondaryDatasetPath(dataset)` logic from `api/controllers/dataset.js` (move it to `api/lib/dashboard-extract.js` only if needed by both; otherwise copy the 15 lines and leave a comment pointing at the original — prefer moving it to `api/common.js` and importing in both, with the existing dataset route test still green).
- Produces:
  - `CARD_DATATYPES: { [datatype_id: string]: 'tractmeasures'|'parcstats'|'conmat'|'reports' }`
  - `subjectLabel(raw: string) -> string` (strip leading `sub-`).
  - `comboKey({ app_id, tags }) -> string` — `app_id + '_' + sha1(sorted tags).slice(0,8)`.
  - `async extractDataset(dataset, readFile: (relativePath) => Promise<Buffer|null>) -> Shard|null` where
    `Shard = { dataset_id, subject, session|null, datatype_id, card, combo: { key, app_id, app_name, tags }, date: ISOString, payload }`
    - tractmeasures payload: parser output (`tractmeasures.csv`, else `output_FiberStats.csv`; for the deprecated datatype read each `profiles/*.csv`).
    - parcstats payload: `{ tables: { [tableName]: parseParcStats output } }` for every `parc-stats/*.csv`.
    - conmat payload: `{ labels: string[], labelHash: sha1(label.json text), matrices: { [name]: { n, values: number[] } } }` for every `csv/*.csv` (conmats/net-stats: every matrix folder under the dataset; record the folder in the name, e.g. `count`, `density`).
    - reports payload: `{ index: 'index.html' }` (path relative to the dataset's secondary root).
    - Returns `null` when the dataset has no secondary files (`readFile` returns `null` for every expected file).
  - `shardPath(group_id, dataset_id) -> 'dashboard/shards/<dataset_id>.json'` (relative to `<secondaryDir>/<group_id>/`).

- [ ] **Step 1: Write failing tests** with a fake `readFile` backed by the A1 fixtures:
  - tractmeasures dataset with `meta.subject = 'sub-01'` → shard `subject === '01'`, `card === 'tractmeasures'`, `combo.key` stable across two calls with tags in different order.
  - dataset whose `readFile` always returns `null` → `null`.
  - parcstats dataset → `payload.tables.cortex` and `payload.tables.subcortical` present.
  - conmat dataset → `payload.labelHash` equals sha1 of the fixture `label.json`.
  - unknown datatype → throws `Error('not a card datatype')`.
- [ ] **Step 2: Run** `npx jest test/dashboard-extract.test.js` — FAIL.
- [ ] **Step 3: Implement** `extractDataset`. Subject/session come from `dataset.meta.subject` / `dataset.meta.session`; App from `dataset.prov.task.config._app` / the app name lookup the dataset already carries (check `prov`); tags from `dataset.datatype_tags`.
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(dashboard): extract per-dataset shards from the secondary archive`.

### Task A3: Merge shards into card files

**Files:**
- Create: `api/lib/dashboard-merge.js`
- Test: `test/dashboard-merge.test.js`

**Interfaces:**
- Consumes: `Shard` from A2.
- Produces: `mergeShards(shards: Shard[], coverage: CoverageInput) -> Map<relativePath, Buffer|object>` with exactly these paths (relative to `<group>/dashboard/`; JSON objects are written gzipped by A4):
  - `summary.json` — `{ version: 1, updated, hasSessions: boolean, sessions: string[], datatypes: [{ datatype_id, name, card|null, subjects: number }], combos: { [card]: [{ key, app_id, app_name, tags, subjects }] }, coverage: { subjects: string[], datatype_ids: string[], cells: number[][] /* rows = subjects; 0 = none, 1 = derivative with secondary copy, 2 = dataset exists but no secondary copy */ } }`
  - `tractmeasures/<combo>/index.json` — `{ measures, tracts }`
  - `tractmeasures/<combo>/tracts/<tractSlug>.json` — `{ tract, measures, nodes: number[], subjects: [{ subject, session, dataset_id, values: (number|null)[][] /* [measure][node] */ }] }`
  - `tractmeasures/<combo>/summary.json` — `{ measures, tracts, subjects: [{ subject, session, means: (number|null)[][] /* [tract][measure], mean along nodes */ }] }`
  - `parcstats/<combo>/<table>.json` — `{ measures, rois, subjects: [{ subject, session, dataset_id, values: (number|null)[][] /* [roi][measure] */ }] }`
  - `conmat/<combo>/<labelHash>/meta.json` — `{ labels, matrices: string[], subjects: [{ subject, session, dataset_id }] }`
  - `conmat/<combo>/<labelHash>/<matrix>.bin` — Float32, subject-major, `subjects.length × n × n`, `NaN` for missing.
  - `reports/<combo>.json` — `{ subjects: [{ subject, session, dataset_id, date, path /* dataset secondary root + '/index.html' */ }] }`
  - `CoverageInput = { datatypes: [{ _id, name }], datasets: [{ subject, session, datatype_id, hasSecondary: boolean }] }` (A4 sets `hasSecondary` from whether a shard exists or `readSecondary` finds the dataset root; non-card datatypes use `dataset.secondary_storage` / `_secondaryPath` presence)
  - `tractSlug(name) -> string` (lowercase, non-alphanumerics → `-`).

- [ ] **Step 1: Write failing tests** with hand-built shards:
  - two shards same subject+session+combo, dates 2021 and 2022 → only the 2022 one appears.
  - same subject, two sessions → both appear; `summary.hasSessions === true`.
  - subject A has measures `[fa, md]`, subject B `[fa, ad]` → `index.json.measures` is `[ad, fa, md]` (sorted union) and B's `md` row is all `null`.
  - two conmat shards with different `labelHash` → two `conmat/<combo>/<hash>/` folders, never one stack.
  - `.bin` length equals `subjects × n × n × 4` bytes.
  - coverage: 3 datasets across 2 subjects and 2 datatypes, one with `hasSecondary: false` → `cells` matches by hand, that cell is `2`.
- [ ] **Step 2: Run** `npx jest test/dashboard-merge.test.js` — FAIL.
- [ ] **Step 3: Implement** `mergeShards` (pure; no I/O).
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(dashboard): merge shards into per-card files`.

### Task A4: Rebuild a project's dashboard (storage + orchestration) and the backfill script

**Files:**
- Create: `api/lib/dashboard.js`
- Create: `bin/rebuild_dashboard.js`
- Modify: `bin/event_handler.js` (in `handle_task` and `handle_dataset`)
- Test: `test/dashboard-rebuild.test.js` (use `test/memorydb.helpers.js`)

**Interfaces:**
- Consumes: A2 `extractDataset`, `shardPath`, `CARD_DATATYPES`; A3 `mergeShards`.
- Produces:
  - `async rebuildProjectDashboard(project_id, { storage } = {}) -> { cards: string[], shardsExtracted: number, datasets: number }`
  - `storage = { read(relPath) -> Promise<Buffer|null>, write(relPath, Buffer) -> Promise<void>, readSecondary(datasetRoot, file) -> Promise<Buffer|null> }`; default implementation in the same file over `config.groupanalysis` streams and the existing secondary reader. JSON written gzipped with `.json` names and a `.gz`-free path; the API (A5) sets `Content-Encoding: gzip`.
  - Steps inside: load project; query `Datasets` `{ project, removed: false }` with populated `datatype` (`groupAnalysis`, `name`); coverage from all groupAnalysis datasets; for card datasets read the shard, extract if missing; merge; write every file; delete nothing else.
- [ ] **Step 1: Failing test** with an in-memory `storage` and memory DB: project with 2 tractmeasures datasets and 1 removed dataset → `cards` = `['tractmeasures']`, removed dataset absent from `summary.json` coverage and from tract files; a second call extracts 0 new shards.
- [ ] **Step 2: Run** `npx jest test/dashboard-rebuild.test.js` — FAIL.
- [ ] **Step 3: Implement** `rebuildProjectDashboard`.
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Wire triggers** in `bin/event_handler.js` using the existing `debounce(key, action, delay)`:
  - `handle_task`: when `task.service == 'brainlife/app-archive-secondary' && task.status == 'finished'`, look up the project by `task._group_id` and `debounce('rebuild_dashboard.' + project._id, ..., 1000 * 60 * 10)`.
  - `handle_dataset`: when the dataset's datatype is a groupAnalysis datatype, same debounce (covers removals and tag edits).
  - Errors are logged, never thrown into the handler's callback.
- [ ] **Step 6: Backfill script** `bin/rebuild_dashboard.js <project_id> | --all [--limit N]`: connects like the other `bin/*.js` scripts, runs `rebuildProjectDashboard` sequentially, prints one line per project. Not run against production by the agent.
- [ ] **Step 7: Run** `npx jest` (whole suite) — only pre-existing failures, listed in the PR if any.
- [ ] **Step 8: Commit** `feat(dashboard): rebuild per project, event triggers, backfill script`.

### Task A5: `/dashboard` API

**Files:**
- Create: `api/controllers/dashboard.js`
- Modify: `api/controllers/index.js` (add `router.use('/dashboard', require('./dashboard'));` next to `/secondary`)
- Test: `test/dashboard-route.test.js`
- Modify: README or API docs section that lists routes (apidoc comments are required on each route)

**Interfaces:**
- Consumes: A4 storage `read`; `common.isAdmin`, `common.isMember`, `common.isGuest`; project `access`.
- Produces (all with `common.jwt({ credentialsRequired: false })`):
  - `GET /dashboard/:project_id/summary` → `summary.json`.
  - `GET /dashboard/:project_id/file/*` → any file under `dashboard/` except `shards/`; path must match `^(tractmeasures|parcstats|conmat|reports)/[A-Za-z0-9_.\/-]+$` with no `..`; `.bin` served as `application/octet-stream`; JSON with `Content-Encoding: gzip`; `Cache-Control: private, max-age=300`.
  - `POST /dashboard/:project_id/conmat/:combo/:labelHash/:matrix/median` body `{ subjects: string[] /* 'sub|session' keys */ }` → `{ n, median: number[] }` (elementwise median over the listed subjects, `NaN` ignored, `null` if none).
  - `GET /dashboard/:project_id/conmat/:combo/:labelHash/:matrix/edge?i=&j=` → `{ subjects: [{ subject, session, value }] }`.
  - Access: `project.access == 'public'` → anyone; otherwise admin/member/guest only (401 for anonymous, 403 for others); removed project → 404. Per-task `_public` flags are not consulted.
- [ ] **Step 1: Failing tests** (`supertest` if already a dev dependency, else the vm style of `test/secondary-route.test.js`):
  - private project, anonymous → 401; non-member → 403; member → 200.
  - public project, anonymous → 200 on `summary`.
  - `file/../shards/x.json` and `file/shards/x.json` → 400.
  - median of 3 subjects' 2×2 matrices `[1,2,3,4] [3,4,5,6] [5,6,7,NaN]` → `[3,4,5,5]`.
  - edge `i=0&j=1` → 3 values in subject order.
- [ ] **Step 2: Run** `npx jest test/dashboard-route.test.js` — FAIL.
- [ ] **Step 3: Implement** the controller with apidoc comments (`@apiGroup Dashboard`).
- [ ] **Step 4: Run** — PASS; then `npx jest` — no new failures.
- [ ] **Step 5: Commit** `feat(dashboard): /dashboard API gated by project access`, push branch, open PR (reviewers `anibalsolon`, `tjgrafft`; no Claude attribution). PR body: what it does, the storage-routing uncertainty, how to run the backfill, what was not tested against production.
