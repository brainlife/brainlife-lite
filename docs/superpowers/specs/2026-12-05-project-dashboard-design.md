# Project dashboard: derivatives across subjects on the project landing page

Date: 2026-12-05
Status: approved; being delivered as a stack of 8 pull requests
Delivery note: the work lands in 8 stacked PRs (branches `dashboard-r1-data` to `dashboard-r8-e2e-hardening`). PR 1 adds only this doc, the summary query and the retry helper. Later PRs make the Hub hooks and cards take a project scope, add the overview band with stat tiles and resource cards, show the dashboard on the Overview tab, move processing status to the sidebar, and add browser tests. The six graph cards (Participants, Reports, Coverage, Tract profiles, ROI statistics, Connectivity) and their controls, hooks and queries are not in the stack. They live on branch `dashboard-cards-reference`, a reference that is not meant to merge, and need a future PR and more thought on placement. The Participants card (with Phenotypes) came back first, in its own PR: one card after the resource cards with a Group by selector inside it (no control bar), reading `GET /participant/:projectId` and `GET /table/:projectId` directly, so it does not need the dashboard summary.
Repos: brainlife/brainlife-lite (page), brainlife/warehouse-next (combined tables)
Scope note: the brainlife workspace CLAUDE.md puts new interface features out of scope; the user approved this dashboard as an exception (2026-12-05).

## Intent

A project's landing page should show what the project's derivatives say **across subjects**, not one subject at a time: tract 1 across all subjects, ROI 1 across all subjects, edge i–j across all subjects, every subject's fMRIPrep report in one place. The page fills itself in: when a new derivative datatype is archived in the project, its card appears without anyone configuring anything.

Today the only cross-subject view is the Group Analysis tab (Jupyter notebooks, members only). Per-subject secondary viewers exist (`warehouse-next/ui/src/secondary/*.vue`, `brainlife-lite/src/domains/task/Secondary*`) but nothing combines subjects.

## Goals

- The project's "1. Overview" tab in brainlife-lite becomes a Hub-style dashboard: stat tiles, then one card per derivative type, then the current Overview content (About/README, Citations, sidebar) below.
- Cards appear automatically for the datatypes the project has.
- Every card works across subjects, with a shared participants control that splits, colours and filters subjects in every card.
- Large groups are summarised as median ±1 SD and ±2 SD bands.
- **Plots, not tables.** Every card turns its data into plots; a table appears only where no plot can carry the information (e.g. a list of report links the visitor must click). Stat tiles count as plots' captions, not tables.
- The page opens fast on large projects (HCP-sized: ~1,000 subjects).

## Non-goals (first version)

- SKAI on the page. Tracked in brainlife/brainlife-assistant#40 (a tool that reads derivatives across subjects, and page actions that drive cards). The layout leaves room for `CardSkaiBar` + `SkaiSidePanel` on top.
- Surface maps, volume maps, MEG/EEG source estimates, networks (`neuro/cortexmap`, `neuro/surface/gradient`, `neuro/maps`, `neuro/mask`, `neuro/meeg/stc`, `generic/network(s)`): need computation into a common space first (second phase, probably an App).
- QC cards (`neuro/regressors`, `neuro/snr-stats`, MRIQC quality metrics), power spectra (`neuro/meeg/psd`), `neuro/laplace_beltrami_spectrum`, `neuro/microperimetry`: second phase, same pattern as the first-version table cards.
- Statistics beyond descriptive summaries (no p-values, no tests).
- Any change to the old warehouse UI.

## Anti-goals

- A landing page that is slow or empty-looking. Projects with no derivatives must still get a useful page (stat tiles + existing Overview content), and the dashboard must not block the page from rendering.
- Showing data a visitor could not already see. Card visibility follows the project's existing access rules.
- Running App-produced HTML in the brainlife origin.

## Constraints and facts the design rests on

- **Which datatypes:** datatypes with `groupAnalysis: true` (25 on brainlife.io) are copied to the secondary archive by `brainlife/app-archive-secondary` jobs. Only those are candidates.
- **Existing hooks in warehouse-next:**
  - `bin/event_handler.js` `handle_dataset` → `common.updateSecondaryInventoryInfo(dataset_id)` already runs on dataset events for groupAnalysis datatypes and writes `<secondaryDir>/<group_id>/meta/<dataset_id>.json`, including `_secondaryPath` (where that dataset's secondary files live).
  - `common.update_secondary_index(project)` and `GET /secondary/list/:projectid` list a project's secondary objects by querying amaretti for up to 20,000/100,000 archive tasks. Too slow for a landing page.
  - `GET /secondary/:task_id/*` serves secondary files with access checks (JWT or `at` token; public projects via `config._public`).
  - Participants: `db.Participants` per project, also written to `<secondaryDir>/<group_id>/participants.json`.
- **Storage:** `config.groupanalysis.getSecondaryUploadStream` / the secondary reader (S3 under `secondary-archive/`, legacy filesystem fallback).
- **brainlife-lite:** the Hub (`src/features/Hub/Hub.tsx`) gives the look: `Card`, `CardStatTiles`, the grid, `CardSkaiBar`, `SkaiSidePanel`. The project Overview is `src/features/ProjectOverview/ProjectOverview.tsx` (route in `AppRoutes.tsx`). Plotting libraries already present: plotly.js, @mui/x-charts, apexcharts. Follow `AGENTS.md`.

## First-version cards

| Card | Datatype(s) | Per-subject source | Card shows |
|---|---|---|---|
| Tract profiles | `neuro/tractmeasures` (599f305ad1f46fec1759f363); `neuro/tractprofile-deprecated` (5965467cb09297d8d81bdbcd) read into the same table | `tractmeasures.csv` (structureID, nodeID, measure columns); deprecated: `profiles/*.csv` | Pick tract + measure → profile along the tract across subjects. Also a per-tract summary (mean along tract) across all tracts. |
| ROI stats | `neuro/parc-stats` (5edd3b77c5972b8c47b3a2c3) | `parc-stats/*.csv` per structure group | Pick table (e.g. cortex, subcortical) + ROI + measure → distribution across subjects. |
| Connectivity | `neuro/conmat` (5d34d9f744947d8aea0e0d2f), `neuro/conmats` (6478dee979d13f6418e34ca8), `neuro/net-stats` (6478dad979d13f6418e31932) | N×N CSV matrices + `label.json` | Pick matrix type (count, density, …) → heatmap of the median matrix (or group difference when split). Click a cell → that edge across subjects. |
| Participants | project participants + phenotype tables | `db.Participants` | Histogram (numeric) or bar chart (categorical) of the selected column, coloured by the split; small multiples for a few key columns. Also drives the control bar. |
| Reports | `report/html` (5e56dc330f7fa604cc3cc291); produced by 48 Apps incl. fMRIPrep, QSIPrep, MRIQC, MNE-BIDS-Pipeline | `index.html` + referenced files | Coverage strip per App+tags: one cell per subject (filled = report available, empty = missing), coloured by the split. Clicking a cell opens that subject's report. A search box finds a subject; no link table. |
| Derivative coverage | every groupAnalysis datatype in the project | `summary.json` | Heatmap of subjects × datatypes (filled where the subject has that derivative), sorted to show gaps at a glance; bar chart of subjects per datatype. Clicking a column links to the datasets of that datatype. Replaces a list of "other derivatives". |

Each data card offers more than one plot of the same data where it helps, for example:

- Tract profiles: profile along the tract (median ±1/2 SD bands); per-tract summary as a strip/violin plot across all tracts; small multiples of several tracts side by side.
- ROI stats: distribution of one ROI (strip/violin, or scatter vs. a numeric column); all ROIs of a table as a ranked dot plot of medians with ±1/2 SD whiskers; second phase: the same values painted on a template surface.
- Connectivity: median-matrix heatmap; selected edge across subjects (strip/violin or scatter); per-node strength distribution.

Exact CSV column names must be checked against real archived data and the `brainlife/reference` repo before writing readers; the per-subject viewers in warehouse-next (`ui/src/secondary/tractmeasures.vue`, `parcstats.vue`, `tractprofile.vue`) show the files they read.

## Who sees what

Three gates exist today and can disagree: `project.access` (private / public / public_for_org), `publishParticipantsInfo` (participants table for non-members, see `GET /participant/:projectid`), and per-task `config._public` on secondary files (copied when the archive job was submitted, so it can be stale).

Decided: the dashboard endpoint checks the **project**, not the per-task flags.

- Members (and admins, guests, data managers as today): everything.
- Visitors to a public project: derivative cards, coverage and reports.
- The participant split/filter, the Participants card, and any participant values: only members, or visitors when `publishParticipantsInfo` is true. Without it, the control bar is hidden for visitors and cards show subject IDs only.
- Participant values are therefore **never joined into the combined files**; the page joins them in the browser from the participants endpoint, which keeps its own gate.
- Private projects: non-members get nothing from the dashboard endpoint.

## Sessions

Combined tables are keyed by subject **and session**. The control bar has a session selector (default: each subject's first session; options: a specific session label, or "all sessions" drawn as points with a note that bands then mix sessions). With the default, each subject contributes one point, so median/SD bands stay over independent subjects. Projects without sessions hide the selector.

## Shared behaviour across cards

- **Control bar** (top of the dashboard):
  - "Split / colour by": any participants or phenotype column.
    - Categorical column (group, sex): one colour per value; each value gets its own median and bands.
    - Numeric column (age): subjects coloured along a scale; single-value cards (tract summary, ROI stats, an edge) switch to a scatter of value vs. that column.
  - Subject filter: conditions on participants columns (e.g. exclude n/a, age > 40), applied to every card.
- **Linked highlighting:** clicking a subject in any card highlights it in all cards and offers a link to that subject's data.
- **Large groups:** above ~30 subjects in a group (builder may tune), cards stop drawing individual subjects and show the median line/dot with ±1 SD and ±2 SD bands/whiskers. Below that, individuals are drawn with the bands on top. A highlighted subject is always drawn.
- **Reruns and duplicates:** a subject can have several outputs of one datatype. Each row keeps App, datatype tags and date. A card shows one App + tags combination at a time (dropdown, default the combination with the most subjects); within it, each subject+session's latest output counts.
- **Empty states:** no derivatives → stat tiles + the existing Overview content only, with a one-line note on how cards appear. A card whose table is still being built shows a short "building" state, not an error.

## Data pipeline: combined tables built by warehouse (approach A)

**Source: the secondary archive only (decided).** Derivatives without a secondary copy (uploaded/imported data, data archived before secondary archiving, possibly copied datasets) are not read. The coverage heatmap makes them visible as gaps. Submitting archive-secondary jobs for those is a follow-up, not first version.

**Deployment (Claude's call):** brainlife.io first. brainlife-fabric / lite single-node installs are not required for the first version; the code should not assume S3 beyond what the existing secondary reader already handles, so a later port is possible.

Per project, per card datatype, warehouse keeps one combined file in secondary storage:

```
<secondaryDir>/<group_id>/dashboard/
    summary.json                       # which datatypes, App+tags combinations, subject counts, last update
    tractmeasures.<format>             # subject, session, app, tags, date, tract, node, measure, value  (no participant columns)
    parc-stats.<format>                # subject, session, app, tags, date, table, roi, measure, value
    conmat/<labelset-hash>/<matrix-type>.<format>   # subjects × N × N stack + labels + subject list
    reports.json                       # subject, session, app, tags, date, secondary path of index.html
```

- **When it updates:** when a groupAnalysis dataset's secondary files are in place, warehouse adds or replaces that dataset's rows in the project's file and updates `summary.json`. `handle_dataset` / `updateSecondaryInventoryInfo` is the natural hook; the builder must confirm the secondary files exist at that point (the archive job may finish after the dataset event) and otherwise hook the app-archive-secondary task completion in `handle_task`.
- **Removals:** removing a dataset removes its rows.
- **Backfill:** a command (bin script) rebuilds a project's dashboard files from scratch; run once for existing projects, and usable to repair.
- **Matrices:** stored as a compact binary stack per label set (subjects whose `label.json` differ go to separate stacks; never mixed). Not long-format CSV.
- **API:** a small read endpoint in warehouse-next, e.g. `GET /dashboard/:project_id/summary` and `GET /dashboard/:project_id/:file`, gated by project access as described under "Who sees what" (apidoc comments included). Responses cacheable; the page fetches `summary.json` first and each card's file only when the card scrolls into view.
- **Reports:** served from the existing secondary endpoint, opened in a sandboxed iframe in a large side panel (or a new tab), so App HTML cannot read the visitor's session. The builder must check relative links (figures) resolve through the secondary endpoint and that the `at` token does not leak into the report's own requests beyond what is needed.

## Approaches considered

- **A. Combined tables built by warehouse, cards in brainlife-lite.** Chosen. Fast for every visitor, reuses existing events and access checks, and the same tables can feed the SKAI tool in brainlife-assistant#40. Cost: work in two repos plus a backfill.
- **B. Combine in the browser.** Every visitor downloads every subject's files (tens of thousands of requests on large projects); fine for a prototype, wrong for a landing page; nothing reusable for SKAI.
- **C. A brainlife App that builds the tables.** Needs a pipeline rule per project, lags by a job run, costs compute and archive space. Kept for the second phase where real computation is needed (surface/volume maps into a common space).

## Decided by the user

- The dashboard is the project landing page; the current details go below it.
- Look follows the brainlife-lite Hub dashboard; SKAI bar left out until brainlife-assistant#40 lands.
- Participants/phenotype act as a control for every card (split, colour, filter), plus their own card.
- Large groups shown as median ±1 SD and ±2 SD.
- Approach A.
- Approved as an exception to the "no new interface features" rule.
- Visibility: project access gates the dashboard; participant-based features follow `publishParticipantsInfo` for visitors.
- Secondary archive only; gaps shown, filling them is a follow-up.
- Session selector, default first session per subject.
- First version: tract profiles, ROI stats, connectivity matrices, participants, HTML reports.
- Turn the data into as many plots as possible; tables only when necessary.

## Calls made by Claude (check these)

- brainlife.io first; fabric/single-node later.
- Threshold ~30 subjects per group for switching to bands.
- Reruns: one App+tags combination per card, latest output per subject.
- Matrices grouped by identical label sets.
- Reports open in a sandboxed side panel.
- Second-phase list above.
- The coverage heatmap and the reports coverage strip, as the plot forms that replace lists (from the user's "plots over tables" rule).

## Left to the builder

- File format for long tables (CSV vs. Parquet/Arrow) and for matrix stacks, as long as a card's file loads quickly in the browser for ~1,000 subjects.
- Charting library choice among those already in brainlife-lite (plotly.js is likely the best fit for heatmaps, bands and linked selection).
- Exact card layout within the Hub grid, empty/loading states, and URL state for selections.
- Tests: readers against real archived files, aggregation add/replace/remove, endpoint access rules, card rendering with small and large groups.

## Reduction after review (2026-12-09)

Review on brainlife-lite#449 found that the project band repeated the Processing tab's summary and that the page was too busy. The Overview is now a quick look; detail lives in Processing and the Data tab.

- Overview layout: the four stat tiles take the full row above the columns. The main column starts with the dashboard, then three resource cards (Data by datatype on the left, Apps used in this project stacked over Compute by resource on the right), then About and Citations (Apps and Resources side by side). Related Articles is removed.
- Sidebar: a Processing card comes first, with Running, Failed and Needs action counts that link to the Processes list filtered by status (or to the Processing summary). Signed-in users only.
- Processing tab: the status chip row, then a Needs attention card (ambiguous inputs first, then missing data; each row has Pipeline plus Resolve or Open in Data; the list scrolls past about 260px), Runs per month across the full width, then Latest runs beside Resources this project can use. Failed runs, pending agreements and resources that are down are not listed under Needs attention.
- Control bar: Split by and Session. Filters can no longer be added there; a link that carries filters still shows them as removable chips.
- Tag chips: shown to project admins (who save the default). Others see them only when a link changed the selection, so they can reset it.
- One summary plot per card: Tract profiles shows one tract (no All tracts / Small multiples); ROI shows the ranked medians only (no per-ROI distribution or group-effect panel); Connectivity shows the matrix only (no edge or node-strength panels); Coverage shows subjects per datatype (no per-subject grid). Phenotypes sit inside the Participants card.
- Plot helpers and data hooks for the removed panels stay in place for now and are removed in a follow-up once this layout is accepted.
