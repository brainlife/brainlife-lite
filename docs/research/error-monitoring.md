# Research: brainlife/error_monitoring

Purpose: understand what the existing admin monitoring dashboard computes and where its data comes from, so a basic admin monitoring dashboard in brainlife-lite can reuse what fits.

## Method and conventions

- Primary sources only: a shallow clone of https://github.com/brainlife/error_monitoring at commit `ca2cd9d65ffef4f05a0ae6b5627c13c0ee3a7ed6` (HEAD of the default branch, dated 2026-09-30). The code was read, never run.
- Citation format: `path:line` inside that repo at that commit. Permalink pattern: `https://github.com/brainlife/error_monitoring/blob/ca2cd9d65ffef4f05a0ae6b5627c13c0ee3a7ed6/<path>#L<line>`. Paths under `brainlife-lite` are marked as such.
- Not verified: anything on the server side (Amaretti, Warehouse, Auth). This repo contains only the client, so server behavior is inferred from how the client calls it.
- File location: `docs/` has no notes or research convention (flat plan files plus `docs/agents/`, and `CLAUDE.md` mentions `docs/adr/`, which does not exist). This file therefore uses the requested default, `docs/research/error-monitoring.md`.

## TL;DR

- `error_monitoring` is a client-only React 18 + Vite + zustand + Tailwind SPA. It has no backend, no scheduler, no queue, no database access, no Slack integration. Everything is computed in the browser from Amaretti, Warehouse and Auth REST calls made with an admin JWT.
- Only a minority of what it displays is real. Real: task status counts, per-resource and per-service failure counts over the loaded task window, stuck-task detection, and the live infrastructure probes from `GET /resource/health/all` (storage mounts, SLURM nodes and jobs, API host Docker state). A lot of the rest is hardcoded, hash-derived, `Math.random()`-generated, or seeded with fallback numbers when data is empty (details in section 1.4). Do not copy those.
- Almost every real metric maps to endpoints brainlife-lite already calls (`GET amaretti/task`, `GET amaretti/resource`, `GET amaretti/resource/tasks/:id`). The infra-health panels depend on `GET /resource/health/all`, which brainlife-lite does not call and whose server side was not inspected.

## 1. Metrics and information

### 1.1 Task-derived metrics (computed client-side over the most recent N tasks)

All are computed over `tasksList`, which is the latest 50 tasks (`limit`, `sort=-create_date`) growing by 50 per "load more" (`src/store/useDashboardStore.ts:157-163`, `:424-431`). They are therefore counts over a recent window, not platform totals.

| Metric | Definition and calculation | Source |
| --- | --- | --- |
| Running / Finished / Failed / Total | Count of tasks by normalized status. Total is the loaded list length. | `src/App.tsx:331-345` (the `stats` memo; poll effect at `:322-329`) |
| Status normalization | `removed` and `stopped` map to `cancelled`; `requested`, `running`, `finished`, `failed`, `queued` pass through; anything else becomes `unknown`. | `src/store/useDashboardStore.ts:432-439` |
| Duration | `finish_date` (or now) minus `start_date`, formatted `HH:MM:SS`; `--` if no `start_date`. | `src/store/useDashboardStore.ts:450-461` |
| Stuck task count | Task with status `requested` or `queued` whose age (now minus `create_date`) is at least `stuckThresholdMinutes` (default 30), or any `requested` task regardless of age, or a `requested` task with no date. | `src/components/KpiCards.tsx:21-30`, threshold default `src/store/useDashboardStore.ts:151` |
| Queued count | Tasks with status `queued`. | `src/components/KpiCards.tsx:33` |
| Validator failures | Failed tasks whose `service` string contains `validator`. | `src/components/KpiCards.tsx:56` |
| Health score and label | `100 - 1.5*failed - 8*errorResources - 4*degradedResources - 2*validatorFailures`, clamped to [70, 100]. Label: above 90 Operational, above 80 Degraded, otherwise Critical. Because of the floor of 70 the score can never reach a "worse than 70" value; the weights are ad hoc, not derived from anything. | `src/components/KpiCards.tsx:85-94`, labels `:117-124` |
| Critical alerts (Active Incidents card) | Rule list: resource status `error` (danger), resource `degraded` (warning), any validator failure (warning), `failed > 15` (warning), more than 15 running tasks on a resource named exactly `AWS Batch` (info). | `src/components/KpiCards.tsx:36-82` |
| Sidebar incident dot | True if any resource is `error` or any loaded task is `failed`. | `src/App.tsx:95-97` |
| 1-hour execution timeline | Six 10-minute buckets over the last hour; a task counts in every bucket its [start, finish-or-now] interval overlaps; counted by running / succeeded / failed / queued (queued includes `requested`); grouped per service name (last path segment of `service`) for the "lanes" view. Peak volume floors at 4. | `src/components/ExecutionTimeline.tsx:43-125` |
| Anomaly detector (failures per entity) | Same six 10-minute buckets of failed tasks, bucketed by `finish_date` (fallback `create_date`, fallback now), grouped by resource or by app. Failure rate = failures / runs over the loaded list. `isAnomaly` is `totalFailures >= 2` or at least 1 failure in the last two buckets. Spike level is CRITICAL if 2 or more recent failures or 3 or more total failures; ELEVATED if anomalous. Caveat: `isAnomaly` also hardcodes any resource whose name contains `karst` as anomalous (`:139`). There is no baseline or statistical model, so "anomaly" here is a fixed threshold. | `src/components/AnomalyDetector.tsx:58-148` |
| Per-service stats (ServiceStat) | `{service, total, running, finished, failed}`, used by the service breakdown bar. | `src/data.ts:61-67`, `src/components/ServiceBreakdown.tsx:17` |
| Per-user stats | For a selected user: succeeded, failed, active (`running` or `queued`) counts and unique projects, over the loaded task list matched by `user_id`. Directory sort: active runs, then total workload, then alphabetical. | `src/components/UsersView.tsx:75-170` |

### 1.2 Analytics view (re-queries tasks over a time range)

The Analytics screen issues its own task query, `find={create_date:{$gte: now-range}, instance_id?, service?}`, `limit` 1000/3000/5000/10000 for 24h/7d/30d/90d, `sort=-create_date` (`src/components/AnalyticsView.tsx:151-189`). Note this is capped, so long ranges are silently truncated at the limit. It then computes:

| Metric | Definition and calculation | Source |
| --- | --- | --- |
| Jobs executed | Length of the filtered task list. When the list is empty it invents a number from the filter characters and a range multiplier. | `AnalyticsView.tsx:1111-1124` |
| Success rate and failure rate | `finished / (finished + failed)`, and the complement. Running, queued and cancelled are excluded from the denominator. Defaults to 96.5 percent when the list is empty. | `AnalyticsView.tsx:1126-1129` |
| Average runtime | Sum of parsed `duration` strings divided by the number of tasks in the list, including tasks that never started (they contribute 0). Falls back to 1920 s (32 min) if 0. | `AnalyticsView.tsx:1131-1134` |
| Pipeline performance table | Per service (name prettified and merged by substring, for example anything containing `freesurfer`): runs, success percent (`finished / (finished + failed)`, 100 if none completed), average duration over all runs. Falls back to a hardcoded four-row table if empty. | `AnalyticsView.tsx:257-318` |
| Per-project summary | Jobs, success percent per `instance_id`. The "storage" column is fabricated: `(hash(projectId) % 10 + 1) TB`. | `AnalyticsView.tsx:464-496` |
| Resource availability | Per resource: `(total - failed) / total`. Status HEALTHY at or above 98, DEGRADED at or above 90, else CRITICAL. If a resource has no tasks it is shown at 99.4 percent. Seven hardcoded resource ids are always added to the list. The color branches are ordered so the `< 80` error branch is unreachable (the `< 92` branch wins first). | `AnalyticsView.tsx:546-590` |
| Failure heatmap | 5 x 10 matrix of failed tasks by weekday (Mon to Fri) and hour (08:00 to 17:59), by `start_date`. Weekends and out-of-hours failures are dropped. | `AnalyticsView.tsx:592-612` |
| Queue wait trend | Per time segment, mean of `start_date - create_date` in seconds for tasks that started; hardcoded placeholder `[25,120,270,180,95,30]` when no data. | `AnalyticsView.tsx:1763-1810` |
| "AI observations" | Not AI. Most-failed service share (`count / totalFailed`) and a queue-length sentence, both template strings. | `AnalyticsView.tsx:520-543` |
| Tasks per user, institution, lab, researcher, country, registration year | Aggregations over task `user_id` joined with the Auth user list. Registration year falls back to bucketing by `sub` ranges, and total users is `max(list length, max sub, 5877)`, i.e. a hardcoded floor. | `AnalyticsView.tsx:673-` and `:1403-1600` |
| App catalog stats | Warehouse `app.stats`: `requested`, `users`, `success_rate`, `runtime_mean`, `groups`; these are server-computed. | `src/api.ts:211-226`, `AnalyticsView.tsx:891-` |

Synthetic or unreliable in this view: geographic site status and ping (hardcoded ms values, hardcoded default statuses; `AnalyticsView.tsx:614-670`), storage growth (15 TB baseline plus 0.15 TB per finished task, falls back to `[42,51,62,70,81,91]`; `:1647-1694`), resource CPU/memory loads (derived from active/max job counts with name-length jitter, with a hardcoded fallback list; `:1707-1722`).

### 1.3 Infrastructure health (the most valuable part)

Source: `GET {amaretti}/resource/health/all`, response typed as `ResourceHealthAllResponse` (`src/api.ts:346-353`). Polled every 30 s and on manual refresh (`src/components/ClusterHealthView.tsx:145-198`). Per monitored resource the payload carries:

- `overall_status` (`ok|warning|error|unknown`), `last_check`, `resource_id`, `resource_name`, `error_history` (`src/api.ts:331-344`)
- `mounts[]`: `mount`, `accessible`, `latency_ms`, `free_space_pct`, `warning`, `error` (`src/api.ts:278-285`)
- `slurm.nodes`: `total_nodes`, `by_state` (alloc, idle, idle~, idle*, down, down*, down~, drain, drain*, maint), `down_nodes[]`; `slurm.jobs`: `total_jobs`, `by_status`, `recent_jobs[]`, `failed_jobs[]` (`src/api.ts:287-318`)
- `docker` and `docker_check`: per-container `state`, `health`, `restart_count`, `exit_code`, `monitored`; `missing_containers`, `expected_configured`; `check_date`, `stale`, `error_msg` (`src/api.ts:320-336`)

Derived on the client:

| Metric | Calculation | Source |
| --- | --- | --- |
| Storage mount used percent | `100 - free_space_pct`, clamped to [0, 100]. Mounts whose path contains `scratch` are labeled "NFS Scratch", all others "Ceph Osiris" (a naming assumption baked into the label). | `ClusterHealthView.tsx:199-229` (mount derivation; scratch label at `:208`, `:217`) |
| SLURM node counts per cluster | `alloc`; `idle` = idle + idle~ + idle*; `down` = down + down* + down~ + `down_nodes.length` (possible double count if the server reports a node in both); `drain` = drain + drain*; `total` = `total_nodes` or the sum. | `ClusterHealthView.tsx:248-270` |
| Cluster status text | `down > 0`: "N Nodes Down"; else `drain > 0`: "N Node Drain"; else `overall_status` warning/error; else Optimal. | `ClusterHealthView.tsx:267-283` |
| Fleet node totals | Sum of idle/alloc/down/drain over SLURM clusters. | `ClusterHealthView.tsx:391-410` |
| SLURM job stats | `total` = sum of `total_jobs`; `running` and `pending` from `by_status` keys (RUNNING/R, PENDING/PD); `failed` = `failed_jobs.length + by_status.FAILED`. | `ClusterHealthView.tsx:452-470` |
| System warnings flag | Any mount inaccessible/with warning/error, or any cluster with down nodes or non-ok status. | `ClusterHealthView.tsx:495-500` |
| Docker panel | Hosts hardcoded to `prod-api-1` and `prod-api-2`. Check is "stale" if `check_date` is missing, older than 180 s, or `check.stale`; status shown `unknown` when stale. Flags missing containers and a missing expected-container inventory. | `src/components/DockerHealthPanel.tsx:4-17` |

`POST {amaretti}/resource/:id/health/refresh` forces a probe (`src/api.ts:355-360`). The "refresh all" button probes only resources without a `docker_check`, because Docker data is pushed by an external "prod collector" that runs every minute (`ClusterHealthView.tsx:149-154`, `DockerHealthPanel.tsx:7`). That collector is not in this repo.

### 1.4 Things that look like metrics but are not real

Avoid carrying these over:

- Resource detail CPU / RAM / latency / disk: pseudorandom from a character-sum hash of the resource id (`src/components/ResourcesView.tsx:64-79`).
- Service "success rate history", "runtime trend", "throughput", "queue trend" sparklines: `Math.random()` (`src/components/ServicesView.tsx:410-416`). Average runtime for a service is a hardcoded string by name (`:402-407`). Services list always includes 11 hardcoded names (`:244-258`); health score falls back to 42/84/98 when no tasks (`:396-398`).
- User "last login" and "storage used" and "average runtime": deterministic fakes (`src/components/UsersView.tsx:185-206`).
- Incidents view: three static base incidents with invented dates ("July 11"), plus live failed tasks and stuck tasks injected as incidents; status/assignee are in-memory React state only, lost on reload (`src/components/IncidentsView.tsx:123-215`).
- Mobile Crashlytics view: purely `localStorage` plus a "simulate test crash" button (`src/components/MobileCrashlyticsView.tsx:63-100`, `:120-122`). No real data source.
- README claims (Diagnostics Suite for Mongo/Redis/Scheduler, config audit trail, danger-zone actions) are not backed by calls in the code; `Settings.tsx` only pings `/health` and `/resource?limit=1` (`src/components/Settings.tsx:99-118`).

## 2. Data sources

No MongoDB driver, queue, log files or Slack are touched. Everything is HTTP from the browser.

Base URL: `localStorage.amaretti_api_url`, else `VITE_API_URL`, else `https://brainlife.io/api/amaretti`; the Warehouse and Auth bases are derived by string-replacing the trailing `/amaretti` (`src/api.ts:1-3`, `:164`, `:189`, `:229`).

| Endpoint | Used for | Evidence |
| --- | --- | --- |
| `POST {auth}/local/auth` body `{username,password}` returning `{jwt}` | Local login | `src/api.ts:64-92` |
| `GET {auth}/{google\|github\|orcid}/signin?redirect=...` then redirect back with `?jwt=` | SSO login | `src/components/Login.tsx:44-48`, `src/store/useDashboardStore.ts:565-607` |
| `GET {auth}/users?limit=10000` | User directory (id, sub, username, fullname, email, scopes, times) | `src/api.ts:188-209` |
| `GET {amaretti}/resource` | Resource list, status mapping | `src/store/useDashboardStore.ts:400-416` |
| `GET {amaretti}/task?limit&sort=-create_date` and `?find=<json>&limit&sort` | Task windows | `useDashboardStore.ts:424-430`, `AnalyticsView.tsx:177-189` |
| `GET {amaretti}/task/:id`, `GET {amaretti}/task/:id/logs` | Task detail and logs | `LogConsole.tsx:223-226`, `:331`, `IncidentsView.tsx:293` |
| `GET {amaretti}/task/logs/search?q=&limit=` | Elasticsearch-backed log search (spotlight and console) | `src/App.tsx:82`, `LogConsole.tsx:305` |
| `PUT {amaretti}/task/rerun/:id`, `PUT {amaretti}/task/stop/:id` | Admin actions | `src/components/TasksView.tsx:353`, `:365` |
| `GET {amaretti}/instance?limit=1000&sort=-create_date` and `?find={_id:{$in:[...]}}` | Process (instance) names | `useDashboardStore.ts:246`, `:332` |
| `GET {amaretti}/resource/tasks/:id` returning `{running[], recent[]}` | Per-resource task lists | `ResourcesView.tsx:102-103` |
| `GET {amaretti}/resource/health/all`, `POST {amaretti}/resource/:id/health/refresh` | Infra probes | `src/api.ts:351-360` |
| `GET {warehouse}/project?select=name desc&limit=500&admin=true` and `find=<json>` | Project names | `src/api.ts:163-186`, `useDashboardStore.ts:300-310` |
| `GET {warehouse}/app?limit=1000` | App catalog and `stats` | `src/api.ts:228-251` |
| `GET {warehouse}/dataset?...` (task outputs/inputs) and `/dataset/download/:id` | Dataset lists in log console | `LogConsole.tsx:191-236`, `:817` |
| `GET {base}/health` (derived URL) | Reachability check in Settings | `Settings.tsx:99` |

Auth: all calls use `Authorization: Bearer <jwt>` from `localStorage.amaretti_jwt` (`src/api.ts:122-135`). The login flow rejects any user whose decoded JWT lacks an `admin` entry in any of `scopes.brainlife`, `scopes.amaretti`, `scopes.auth`, `scopes.warehouse`, and clears a stored non-admin token on load (`src/api.ts:45-53`, `:103-106`, `useDashboardStore.ts:118-125`). The JWT is decoded client-side only (`atob`, no signature check, `src/api.ts:34-43`), so this gate is cosmetic; real enforcement is the server returning 401/403, and `/resource/health/all` is noted by the UI as requiring an admin token (`ClusterHealthView.tsx:618`).

Docker data is not fetched from containers; it is stored by the external prod collector and read back through `/resource/health/all` (see 1.3).

## 3. Structure

- Entry: `index.html` then `src/main.tsx` (10 lines) mounts `src/App.tsx`.
- Routing: no router. `view` in the zustand store switches between Dashboard, Resources, Services, Tasks, Analytics, Incidents, Users, Cluster Health, Settings (`src/App.tsx`, `src/components/Sidebar.tsx`, `src/store/useDashboardStore.ts:47-116`).
- State: one zustand store holds raw lists, name maps, filters and cross-link selections, and all fetch actions (`src/store/useDashboardStore.ts`, 609 lines).
- Scheduling: client-side `setInterval` polling in `App.tsx` every `dashboard_refresh_interval` ms from localStorage (default 10000) for resources and tasks (`src/App.tsx:322-329`); Cluster Health polls separately every 30 s (`ClusterHealthView.tsx:193-196`). Projects, instances and users load once per login (`App.tsx` effects). No server-side schedule exists in this repo.
- Output format: interactive UI only (cards, tables, SVG charts, a log console). Analytics offers CSV/JSON export of filtered reports (README feature; `handleExport` at `AnalyticsView.tsx:1354`). There are no alerts sent anywhere, no persisted history, no incident storage.
- Build and deploy: Vite, base path `/error_monitoring/` in production (`vite.config.ts:6`), GitHub Pages workflow on push to main (`.github/workflows/deploy.yml:1-53`). No tests exist in the repo.
- Size and quality: 17k lines, several files over 900 lines (`ServicesView.tsx` 1193, `TasksView.tsx` 1131, `MobileCrashlyticsView.tsx` 922, `LogConsole.tsx` 907), much duplicated task mapping (`useDashboardStore.ts:432-517` is repeated in `AnalyticsView.tsx:190-235`, with a difference: Analytics stores `resource_id` rather than the resolved name as `resource`).

## 4. What brainlife-lite could reuse

### 4.1 Existing pieces in brainlife-lite

- HTTP: shared axios client with JWT interceptor (`brainlife-lite/src/axios.config.ts`), base URLs from `VITE_AMARETTI_API_URL`, `VITE_AUTH_API_URL`, `VITE_WAREHOUSE_API_URL` (`brainlife-lite/.env.development`). Dev proxy in `vite.config.ts`.
- Admin gate: `AdminRouteGuard` checks `auth.payload.scopes?.warehouse?.includes('admin')` and the `/admin` route is already behind it (`brainlife-lite/src/guards/AdminRouteGuard.tsx:5-13`, `brainlife-lite/src/AppRoutes.tsx:165-172`). A new dashboard can be a tab or sibling route under the same guard. Note it only accepts the `warehouse` admin scope, whereas error_monitoring accepts four scopes (see open questions).
- Queries: `taskQueries.filter` hits `GET amaretti/task` with arbitrary `find`/`sort`/`limit` (`brainlife-lite/src/hooks/taskQueries.ts:29-46`); `resourceQueries.list` hits `GET amaretti/resource` with `status`, `status_msg`, `lastok_date`, `active`, `stats` selected (`brainlife-lite/src/hooks/resourceQueries.ts:34-51`); a `resource/tasks/:id` query already exists (`resourceQueries.ts:159`); `IResource.stats` already models `recent_job_counts`, per-service running/finished/failed, and totals (`brainlife-lite/src/models/Resource.model.ts`, `stats` block); apps expose `stats.success_rate` / `runtime_mean` (`brainlife-lite/src/models/App.model.ts:93-117`); users via `GET auth/profile/list` (`brainlife-lite/src/hooks/userQueries.ts:63-70`).
- Admin UI: `brainlife-lite/src/features/Admin/AdminPage.tsx` (216 lines, tabs: Switch User, Generate JWT, MUI, Engine teams), so new work should go in `src/features/Admin/` following the AGENTS.md structure (hook for rules, pure helper for metrics, presentational MUI children).

### 4.2 Metric to endpoint mapping

| Candidate metric | Existing brainlife-lite endpoint | Needs new backend work? |
| --- | --- | --- |
| Task counts by status over a window (running / finished / failed) | `GET amaretti/task` via `taskQueries.filter` with `find={create_date:{$gte}}` | No for a windowed sample; yes (a server-side aggregate or count endpoint) if exact counts over 7d/30d are wanted. The `task` endpoint returns arrays with a limit, which is why error_monitoring's own numbers are truncated samples (AnalyticsView limits 1000 to 10000). `AMARETTI_UNBOUNDED_LIMIT = 40000` exists in lite. |
| Stuck tasks (requested/queued older than threshold) | Same, `find={status:'requested', create_date:{$lt}}` | No. This can be a pure server-side `find`, better than error_monitoring's client scan. Confirm whether `queued` is a real Amaretti status (lite's `ETaskStatus` has no `queued`; it has `waiting`, `requested`, `stop_requested`, etc.). |
| Failure rate per resource or service | `taskQueries.filter` grouped client-side, or `IResource.stats.services` / `stats.total` already on `GET resource` | No (resource stats are precomputed server-side; use them first). |
| Resource up/down status and last OK time | `GET amaretti/resource` fields `status`, `status_msg`, `lastok_date`, `active` | No. |
| Per-resource running and recent tasks | `GET amaretti/resource/tasks/:id` | No. |
| Queue wait time (`start_date - create_date`) | Derivable from `task` list (`create_date`, `start_date`, `request_date` are all in `IResourceTask`) | No, sampled only. |
| App success rate and mean runtime | `GET warehouse/app` `stats.success_rate`, `stats.runtime_mean` (server-computed) | No. |
| Users and registration counts | `GET auth/profile/list` | Check: error_monitoring uses `GET auth/users?limit=10000` instead, which exposes `scopes`; unclear if `profile/list` returns scopes. |
| Storage mount free space, SLURM node and job states | None | Backend exists in Amaretti per client code (`GET resource/health/all`) but brainlife-lite does not call it and its server implementation was not inspected. Needs a new hook plus types (`DockerHealth`, `ResourceSlurmHealth` etc. can be ported from `src/api.ts:278-353`). |
| API host Docker container health | None | Depends on the external prod collector writing into the same health store. |
| Log search | `GET amaretti/task/logs/search` | Not used in lite today; exists server-side per this client. Out of scope for a basic dashboard. |
| Health score, "anomalies", "AI observations", sparklines, storage growth, geo status | n/a | Do not port. Either fake or arbitrary-threshold; define real rules first. |

### 4.3 Suggested minimum slice (for discussion, not a plan)

1. Health summary strip: count of resources not `ok` or inactive (`GET resource`), failed tasks in the last 24 h, stuck tasks.
2. Resource table: name, status, `status_msg`, `lastok_date`, running, failed share from `stats`.
3. Recent failures list: failed tasks (last 24 h) with service, resource, `status_msg`, link to the existing task view.
4. Optional second step: infra probes from `GET resource/health/all` (storage and SLURM) once its contract is confirmed.

## 5. Open questions

1. Server contract: what exactly does Amaretti return for `GET /resource/health/all`, who writes the Docker data (the "prod collector"), and is the endpoint admin-only? Only the client side was read here.
2. Are task statuses `queued` and `requested` both real? error_monitoring handles `queued` everywhere; brainlife-lite's `ETaskStatus` has no `queued`. Which statuses count as "stuck", and what is the right threshold (error_monitoring uses 30 minutes, and treats any `requested` task as stuck regardless of age)?
3. Admin scope: error_monitoring allows `brainlife`, `amaretti`, `auth` or `warehouse` admin; lite requires `warehouse` admin. Which should the dashboard use, and does Amaretti itself authorize `resource/health/all` for `warehouse` admins?
4. Window and accuracy: is a sampled client-side window acceptable, or does the platform need a server-side aggregate (counts by status over 24h/7d, queue-wait percentiles)? Task volume per day is unknown.
5. Users: `auth/users` (with `scopes`, used by error_monitoring) versus `auth/profile/list` (used by lite); does the latter return what an admin view needs?
6. Scope of "basic": should this include actions (rerun/stop, which error_monitoring exposes via `PUT task/rerun|stop`; lite already has `useRerunTask` and `useStopTask`), incidents with ack/assign (error_monitoring keeps these only in React state, so there is no persistence model to copy), or alerting (nothing exists upstream)?
7. Provenance: the repo is an SPA with many hardcoded fallbacks and no tests; its README overstates features. Treat it as a UI prototype and source of endpoint knowledge, not as a reference implementation of metric definitions.
