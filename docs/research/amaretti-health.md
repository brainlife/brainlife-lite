# Research: Amaretti resource health (mounts, SLURM, Docker, disk)

Purpose: find out whether Amaretti now exposes the infrastructure-health data (`GET /resource/health/all`) that `error_monitoring` consumes (see `docs/research/error-monitoring.md`), how it is collected, stored and authorized, and where new read-only admin endpoints for a brainlife-lite monitoring dashboard should plug in.

## Method and conventions

- Primary sources only, read with `gh` and fresh shallow clones in new empty scratchpad directories. Code was read, never run.
- Two repositories were inspected, because the answer is not in the one named in the request:
  - `brainlife/amaretti` (public), default branch `master`. HEAD is `707c5c90fe4a45cbcb2480eaf1332bcff551b69f` (2026-08-07, "Change copyright from Pestilli Lab to UT Austin"). This is the same commit as the earlier scan. Repo `pushed_at` is 2026-08-07T21:17:29Z. Branches: `master`, `1.0` (last commit 2022-05-05) and seven stale dependabot branches (2022). Open PRs are #47, #49, #52, #55 (draft), #56, #57, all from 2022-2025 and none touch health. Forks have no newer pushes (latest 2025-01-05).
  - `brainlife/amaretti-next` (PRIVATE, readable with the user's `gh` login), default branch `master`. HEAD is `b9ab03fded7fda4be5b4afc63f2fb9b5f838d37e` (2026-11-20, "Adding AWS task diagnostic logic"). Org listing by `pushedAt` shows this repo pushed 2026-11-20, the same day as `warehouse-next`. This is where all the health code lives.
- Citation format: `path:line` at a named commit. Unless a heading says otherwise, `NEXT` means `brainlife/amaretti-next@b9ab03f` and `OLD` means `brainlife/amaretti@707c5c9`. Permalinks: `https://github.com/brainlife/amaretti-next/blob/b9ab03f.../<path>#L<line>` (needs repo access).
- History caveat: the `amaretti-next` clone was shallow (`--depth 30`), so "first introduced" claims below use only the commits visible in that window.

## TL;DR

- The user's "updates" are not in `brainlife/amaretti` (nothing changed there since 707c5c9). They are in the private `brainlife/amaretti-next`. There, `GET /resource/health/all` exists (`NEXT api/controllers/resource.js:982`), backed by a new `HealthCheck` Mongo collection, a mount/SLURM probe module, and a Docker probe fed by an external collector script.
- Auth: `common.jwt()` plus `is_admin`, meaning the JWT must have `scopes.amaretti` containing `"admin"`. Non-admins get HTTP 401 (see section 1.4). Responses are cached in Redis for 15 s.
- Only Docker data is collected on a schedule, and only by an out-of-repo cron-like job (`bin/collect-docker-health.py`) that SSHes to `prod-api-1` and `prod-api-2` and POSTs results. Mount and SLURM data are written only when someone calls `POST /resource/:id/health/refresh`. No in-repo scheduler writes them, so `health/all` will show `unknown` or stale mount/SLURM data unless something calls refresh.
- Mounts, resources and expected containers are hardcoded: resource `_id`s in `api/healthcheck.js`, containers in `api/docker-inventory.json`. `quartz` appears nowhere. `slurm24` is covered by `_id`. `s3fs` appears only in the AWS Batch runner image, not as a health check.
- Free disk space exists only per mount path on SSH-reachable Resources (`df <mount>`, warn under 10% free). Nothing checks root or data disks on `prod-api-*`, `prod-nginx-1` or any Jetstream VM. There is no OpenStack/Jetstream API client and no credit or allocation tracking anywhere.
- New read-only admin endpoints belong in `api/controllers/admin.js` (mounted at `/admin`) or beside the existing health routes in `api/controllers/resource.js`, following the `common.jwt()` + `is_admin` + Redis-cache pattern. The existing `GET /health` is unauthenticated and is a different (service liveness) shape.

## What changed since the earlier scan (707c5c9)

- `brainlife/amaretti`: nothing. `git rev-parse HEAD` on a fresh clone and `gh api repos/brainlife/amaretti/commits` both return 707c5c9 as the newest commit on `master`. No new branches or PRs.
- Earlier scan finding in OLD (still true there): no `/resource/health/all`, no mount/SLURM/Docker code. The only health pieces are `OLD api/health.js:8-57` (Redis `health.amaretti.api.<host>-<pid>` keys, written every 60 s by `OLD api/server.js:73-75`), the task service's equivalent at `OLD bin/task.js:1395-1458` (every 120 s, `:1481`), the unauthenticated aggregate `GET /health` at `OLD api/controllers/index.js:21-45`, and a per-resource SSH smoke test in `OLD api/resource.js:211-382` plus `OLD api/resource_test.sh:1-90` (binaries, `sinfo`/`squeue`/`qstat`/`condor_q` liveness, workdir writable, `df .` low-space message only). `OLD bin/resource.js:29-126` runs that check for every active resource (it is a standalone script meant for cron; the schedule is not in the repo).
- Material change relative to OLD, all in `amaretti-next` (new to this scan): `api/healthcheck.js` (412 lines), `api/docker-health.js` (57 lines), `api/docker-inventory.json`, `bin/collect-docker-health.py` (63 lines), the `HealthCheck` model (`NEXT api/models.js:461-494`), and five routes (`NEXT api/controllers/resource.js:982,1056,1074,1127`). Visible commits that touch them: `51209e3` 2026-09-21 "resource health checks" (tjgrafft), `bb0008b` 2026-09-30 "error-monitoring docker", `d0ddc30` 2026-09-30 "fix error monitoring docker flow dashboard api", `a878bb3` 2026-09-30 "fix collector error monitor bug", and `6215983` 2026-11-13 (shifted line numbers in `resource.js`). Unverified: whether `healthcheck.js` first appeared in `554aaa8` (2026-09-18); the shallow clone cannot show this.
- Also new in `amaretti-next` but not health: AWS Batch resource type with `GET /resource/:id/batch/metrics` (`NEXT api/controllers/resource.js:838`), `/batch/compute-environment` (`:927`), `GET /task/:id/diagnostics` (`NEXT api/controllers/task.js:664`), and a plugin router loader (`NEXT api/controllers/index.js:52-61`).
- `error_monitoring` expectations in `docs/research/error-monitoring.md` ("storage mounts, SLURM nodes and jobs, API host Docker state" from `GET /resource/health/all`) now match a real server implementation (section 1.5 lists the shape). That doc's "server side not inspected" caveat is resolved except for the open questions at the end.

## 1. Does `GET /resource/health/all` exist?

### 1.1 Answer

- In `brainlife/amaretti@707c5c9`: no. A grep of the tree for `health`, `mount`, `slurm`, `docker`, `disk`, `df ` finds only the items listed in "What changed".
- In `brainlife/amaretti-next@b9ab03f`: yes, `NEXT api/controllers/resource.js:982` (`router.get('/health/all', common.jwt(), ...)`), mounted at `/resource` by `NEXT api/controllers/index.js:51`. Full path is `<amaretti base>/resource/health/all`. Route order is safe: no earlier `router.get('/:id/...')` pattern can match `/health/all`, and `resource-project-group` only defines `POST /:id/project-group` (`NEXT api/controllers/resource-project-group.js:7`).

### 1.2 Storage

- Mongo collection `HealthCheck`, schema at `NEXT api/models.js:461-494`:
  - `host_name` enum `['prod-api-1','prod-api-2']` (`:463`), `resource_id` ObjectId ref Resource (`:466`), `check_type` enum `mount | slurm_nodes | slurm_jobs | docker` (`:469`), `status` enum `ok | warning | error | unknown` (`:472`), `details` Mixed (`:475`), `error_msg` (`:478`), `response_time_ms` (`:481`), `check_date` default now (`:484`).
  - TTL index: documents expire after 90 days (`:488`). Compound indexes `{host_name, check_type, check_date:-1}` (`:491`) and `{resource_id, check_type, check_date:-1}` (`:492`).
  - Consequence: the `host_name` enum means `prod-nginx-1` or other hosts cannot be stored without a schema change.
- Redis keys:
  - `amaretti:healthcheck:all` is the aggregated response cache, 15 s TTL (`NEXT api/controllers/resource.js:988,1047`, written with `setEx(..., 15, ...)`). It is deleted whenever a new check is saved (`NEXT api/healthcheck.js:386`, `NEXT api/controllers/resource.js:1065`).
  - `amaretti:healthcheck:<resourceId>:<checkType>` is a per-check cache helper with 300 s default TTL (`NEXT api/healthcheck.js:315-361`). `getCachedOrFresh` has no callers in `api/` or `bin/` (grep), so it is dead code.
  - Unchanged legacy keys: `health.amaretti.api.<host>-<pid>` and `health.amaretti.task.<host>-<pid>` (see "What changed"). Note `NEXT api/health.js:47` still calls `hVals("health.amaretti.*")`, which is a hash command on a pattern, so it appears broken against string keys; unverified, not tested.
- In-process memory: `mountFailureCache` in `NEXT api/healthcheck.js:27` tracks consecutive mount failures per resource+mount for hung-NFS detection (2 or more failures within 120 s sets warning `hung_nfs`, `:117-127`). It is lost on restart and is per process.

### 1.3 Writers and schedule

| Check type | Writer | Trigger | Source |
| --- | --- | --- | --- |
| `docker` | External script `bin/collect-docker-health.py`, run on a prod host as a user with SSH access. SSHes to `prod-api-1` and `prod-api-2` (`:46`), runs `docker ps -aq` plus `docker inspect` (`:14`), POSTs to `/resource/health/docker/<host>` with a bearer token read from `AMARETTI_TOKEN_FILE` (`:43,51-52`). Server rejects observations older than 3 minutes (`NEXT api/docker-health.js:50`) and marks the result `unknown` if stale beyond 180 s (`:40`). | Schedule is not in the repo (no cron, systemd or compose entry found by grep). The 180 s freshness window implies a run every 1-2 minutes. | `NEXT bin/collect-docker-health.py:14,43-52`; `NEXT api/controllers/resource.js:1056-1068` |
| `mount`, `slurm_nodes`, `slurm_jobs` | `saveHealthCheckResult` (`NEXT api/healthcheck.js:370-391`), called only from `POST /resource/:id/health/refresh` (`NEXT api/controllers/resource.js:1127-1270`, calls at `:1174,1189,1213,1226,1250,1263`). | On demand only. No `setInterval`, cron or `bin/` script calls these functions (grep for `saveHealthCheckResult` and `getCachedOrFresh`). Probably a UI poll or a manual refresh button drives it; not verifiable from this repo. | `NEXT api/healthcheck.js:370`; callers listed |

### 1.4 Auth

- `GET /resource/health/all`: `common.jwt()` (RS256 against `config.amaretti.auth_pubkey`, `NEXT api/common.js` jwt wrapper; same as OLD `api/common.js:703-708`) then `is_admin(req.user)` (`NEXT api/controllers/resource.js:40-42`), which is `user.scopes.amaretti && user.scopes.amaretti.includes("admin")`. Non-admin gets 401 `{error:'admin only'}` (`:983-985`).
- `POST /resource/health/docker/:host`: same admin scope, but returns 403 (`:1057`). The collector's token must therefore be a JWT with `amaretti: ["admin"]`.
- `GET /resource/:id/health` and `POST /resource/:id/health/refresh`: admin or the resource owner (`resource.user_id === req.user.sub`) (`:1079-1083`, `:1132-1136`). Note the owner check compares a possibly-numeric `sub` with a string `user_id` using `!==`; unverified whether that ever matches.
- Scope name for a brainlife-lite client: the JWT issued by Auth must carry `scopes.amaretti` including `admin`. This is the same scope the existing admin endpoint uses (`OLD api/controllers/admin.js:27`).

### 1.5 Response shape of `GET /resource/health/all` (type a client against this)

Built at `NEXT api/controllers/resource.js:998-1048`:

```ts
type HealthStatus = 'ok' | 'warning' | 'error' | 'unknown';

interface MountResult {          // healthcheck.js:92-99
  mount: string;                 // e.g. '/mnt/scratch'
  accessible: boolean;
  latency_ms: number;
  free_space_pct: number | null; // 100 - Use% from df; null if df unparsed
  warning: 'low_disk' | 'hung_nfs' | null; // low_disk when free < 10%
  error: string | null;
}
interface SlurmNodes { total_nodes: number; by_state: Record<string, number>; down_nodes: string[]; errors: string[]; } // :189-194
interface SlurmJobs { total_jobs: number; by_status: Record<string, number>;
  recent_jobs: {job_id: string; user: string; state: string; run_time_minutes: number; node: string}[]; // last 30
  failed_jobs: SlurmJobs['recent_jobs']; }                                                              // :247-252, :284-301
interface DockerContainer { container_id: string; name: string; image: string; state: string; status: string;
  health: string; restart_count: number; exit_code: number; healthy: boolean; monitored: boolean; }     // docker-health.js:17-18
interface DockerDetails { status: HealthStatus; total_containers: number; monitored_containers: number;
  healthy_containers: number; unhealthy_containers: number; stopped_containers: number; unknown_containers: number;
  expected_configured: boolean; missing_containers: string[]; containers: DockerContainer[]; }          // docker-health.js:27-35

interface HealthAllResponse {
  timestamp: string;             // ISO date
  resources: {
    resource_id: string | null;  // null for Docker hosts
    resource_name: string;       // Resource.name, or 'prod-api-1' / 'prod-api-2'
    last_check: string | null;
    overall_status: HealthStatus; // error if any latest check is error, else warning, else ok; 'unknown' if none (resource.js:186-189)
    mounts: MountResult[];       // [] for Docker hosts and when no mount check exists
    slurm: { nodes: SlurmNodes | null; jobs: SlurmJobs | null };
    error_history?: { check_type: string; error_msg: string | null; check_date: string }[]; // up to 3, resource rows only
    docker?: DockerDetails | null;                         // Docker host rows only
    docker_check?: { status: HealthStatus; stale: boolean; check_date: string | null; error_msg: string | null };
  }[];
}
```

Details that matter to a client: resource rows come first, then one row per host in `docker-inventory.json` (`NEXT api/controllers/resource.js:209-218`). The aggregate does not set `error_history` on Docker rows. Mount/SLURM `details` are returned raw from Mixed storage, so a `status: 'error'` check with `details: null` produces `mounts: []` and `slurm.nodes/jobs: null`. A response can be up to 15 s old (cache).

Other read shapes: `GET /resource/:id/health[?types=mount,slurm_nodes,slurm_jobs]` returns `{resource_id, resource_name, timestamp, checks: {<type>: {status, details, error_msg, response_time_ms, check_date} | null}}` (`NEXT api/controllers/resource.js:1088-1116`). `POST /resource/:id/health/refresh` returns the same envelope with fresh results (`:1127-1270`). Legacy `GET /health` (unauthenticated) returns `{status: 'ok'|'failed', messages: string[], reports: Record<string, {status, version, ssh:{ssh_cons,sftp_cons}, messages, date, db_connection?, queue_size?, counts?, maxage?}>}` (`OLD api/controllers/index.js:21-45`, same in NEXT; report fields from `OLD api/health.js:10-16,30` and `OLD bin/task.js:1403-1415`).

## 2. How mounts, Docker and the resources are checked

- Mounts (`NEXT api/healthcheck.js:82-171`): for each configured path, one SSH exec of `ls -ld <mount> && echo OK && df <mount> | tail -1` with a 10 s timeout (`:103-107`). Accessible means exit 0 and `OK` in stdout (`:135`). `free_space_pct = 100 - Use%` (`:147-149`); `low_disk` warning below `LOW_DISK_THRESHOLD = 10` (`:24,152`). The mount path is interpolated into a shell command (safe only because paths are hardcoded constants).
- Mount paths are configured in `RESOURCE_MOUNTS`, keyed by resource `_id` (`NEXT api/healthcheck.js:7-13`):
  - `5a74dbd081ba9100344fd2a2` Stager (prod-xfer): `/mnt/scratch`, `/mnt/osiris`. This is the only place Osiris is checked; there is no separate Ceph probe (the word `ceph` does not occur in the repo).
  - `671078f56c9e5e0a511d9d09` slurm147, `62e4a2654a710d5a15a6d50d` slurm24, `69d52557ca0aacd271288589` slurm-marshall (slurm25), `69d9141b78f17ace0d18b2de` slurm-pirate: each `/mnt/scratch`.
- SLURM (`NEXT api/healthcheck.js:178-305`): `sinfo --Node --noheader --format="%N|%t|%c|%m"` and `squeue --noheader --format="%i|%u|%T|%M|%N" | tail -100`, each over the Resource's existing SSH connection (`execSSHCommand` uses `common.get_ssh_connection`, `:50`). SLURM resources are the set in `SLURM_RESOURCE_IDS` (`:16-21`): slurm147, slurm24, slurm-marshall, slurm-pirate. Stager is excluded (transfer node only).
- Resource `slurm24`: covered via `_id` `62e4a2654a710d5a15a6d50d` for mounts and SLURM. `quartz`: no reference anywhere in either repo (grep `quartz` returns nothing). A Quartz resource is therefore not checked by this code unless it is added to the two constants; whether a Quartz Resource record exists in Mongo cannot be verified from code. A plain SSH liveness/smoke test for every active Resource (any name) still exists in the old checker (`OLD api/resource.js:211-382`, run by `OLD bin/resource.js`), which writes `Resource.status`, `status_msg`, `status_update`, `lastok_date` (`OLD api/models.js:137-141`). That data is readable through `GET /resource` (`OLD api/controllers/resource.js:61-104`, admin sees all).
- Docker (`NEXT bin/collect-docker-health.py:14` and `NEXT api/docker-health.js:7-36`): Docker is probed from outside Amaretti, over the collector's own SSH. The server only parses and judges. Expected containers per host are in `NEXT api/docker-inventory.json`:
  - `prod-api-1`: `amaretti_api_1`, `amaretti_task-ui_1`, `amaretti_task_1`, `warehouse_rule-next_1`, `auth_api_1`, `ezgov_api_1`, `event_api_1`, `redis_redis_1`, `rabbitmq_rabbitmq_1`, `warehouse_api_1`, `warehouse_rule_1`, `warehouse_event_1`.
  - `prod-api-2`: `ezbids_handler_1`, `ezbids_api_1`, `brainlife_assistant_api`, `brainlife_assistant_agent`, `brainlife_assistant_rabbitmq`, `brainlife_assistant_db`, `warehouse_download-api_1`.
  - Judging rules: `error` if any expected container is missing, unhealthy or not running; `warning` if no inventory, no containers, or a running container has no healthcheck or is `starting`; otherwise `ok` (`:28-29`). Only expected containers are returned in `containers` (`:22-23`).
  - Adding a host needs edits in three places: the inventory, the `host_name` enum (`NEXT api/models.js:463`) and the hardcoded host list in the collector (`:46`).
- s3fs: only inside the AWS Batch runner container (`NEXT docker/runner/bootstrap.sh:94-122`, mounts at `/mnt/s3`). No health check reports on it.
- Scratch: covered as `/mnt/scratch` above, on the four SLURM resources and the Stager.
- Tests: `NEXT test/docker-health.test.js` covers parse, freshness and the route/collector logic (run with node's test runner; not run here).

## 3. Free disk space on prod machines

- Existing SSH checker (`OLD api/resource.js:263-382`, same in NEXT): it connects with a Resource record's `config.hostname`, `username` and encrypted private key and runs `resource_test.sh`. The script's only disk check is `df .` in the Resource workdir, and under 10 GB it just echoes a message and prints `df` while still exiting 0 (`OLD api/resource_test.sh:85-90`, no `exit 1`), so low space never turns a Resource `failed`. Output goes into `status_msg` text only, not a number.
- New mount checker (`NEXT api/healthcheck.js:82-171`) gives a structured `free_space_pct` per mount path, but only for the five hardcoded Resources. It can check any path (for example `/` or `/var/lib/docker`) on those hosts by adding to `RESOURCE_MOUNTS`.
- `prod-api-1`, `prod-api-2`, `prod-nginx-1` and other Jetstream instances: no. Neither `prod-nginx-1` nor any root/data disk check appears in either repo (grep for `nginx` finds only compose healthchecks and none for those hosts). The prod hosts are not Amaretti Resources and have no stored SSH key in Amaretti. The Docker collector reaches them only through the operator's own SSH config on the machine where it runs (`BatchMode=yes`, `StrictHostKeyChecking=yes`, `NEXT bin/collect-docker-health.py:25-26`).
- What a disk check for prod hosts would require, in this code:
  1. Extend the collector's remote command. The cheapest path is to add `df -P / <paths>` (POSIX format, safe to parse) to the same SSH call in `bin/collect-docker-health.py` (`:14`) and POST the result in the observation body, or add a second collector writing `check_type: 'disk'`.
  2. Server side: add `'disk'` to the `check_type` enum, and add `prod-nginx-1` and any other hosts to the `host_name` enum (`NEXT api/models.js:463,469`) and to `docker-inventory.json` or a new inventory file (`hostNames()` drives which hosts appear, `NEXT api/docker-health.js:4`). Parse and validate like `docker-health.js:47-57` (bounded size, observed-time freshness).
  3. Extend the `POST /resource/health/docker/:host` handler or add a sibling route with the same admin check (`NEXT api/controllers/resource.js:1056-1068`), and include the data in `GET /health/all` (`:209-218`).
  4. Mint a long-lived admin JWT for the collector (`AMARETTI_TOKEN_FILE`); decide where it runs for hosts like `prod-nginx-1` and Jetstream VMs. Alternative that avoids new code: register each host as an Amaretti Resource and add its `_id` to `RESOURCE_MOUNTS`, but that stores an SSH private key for production hosts in Mongo, which is a larger trust decision.
- Alternative not in this code: a pull-based metrics source (node_exporter, Telegraf into InfluxDB). `OLD api/controllers/resource.js:461-513` references a metrics API (Graphite render) that its own TODO says should move to InfluxDB, so a metrics store was intended but is not wired. Not verified that one exists in production.

## 4. Jetstream/OpenStack, credit and allocation tracking

- None. Searches for `openstack`, `jetstream`, `credit`, `allocation` across `OLD` and `NEXT` (excluding docs and lockfiles) find only:
  - A Jetstream BibTeX citation string in a code comment in the Resource schema (`OLD api/models.js:25-34`) and the `citation` field (`:37`).
  - AWS credentials handling for Batch (`NEXT api/plugins/aws/`, `NEXT api/controllers/resource.js` mask of `aws_config.enc_credentials`), unrelated to allocations.
- There is no SU/credit balance and no ACCESS allocation lookup in the code (package.json dependencies were not audited). A dashboard needing Jetstream credit would need a new collector with OpenStack/ACCESS credentials. Whether such credentials are available to the team is unknown.

## 5. Where new read-only admin endpoints should plug in

Patterns to copy, all in `amaretti-next` (equivalents exist in OLD):

- Router wiring: `NEXT api/controllers/index.js:47-65` mounts `/resource`, `/admin`, `/taskevent` and plugin routers.
- Closest existing precedent for admin-only, read-only aggregate endpoints:
  - `NEXT api/controllers/admin.js` (mounted at `/admin`): currently one route, `GET /admin/services/running` (`:26`, check `scopes.amaretti` includes `admin` then `next("admin only")`). Same file in OLD at `:26-44`. This is the natural home for new `/admin/...` monitoring endpoints that are not tied to one Resource.
  - Health aggregate in `NEXT api/controllers/resource.js:982-1052`: copy its structure (jwt, `is_admin`, 15 s Redis cache via `common.redisClient.get/setEx`, `db.HealthCheck.findOne(...).sort({check_date:-1})`, shape-stable JSON, `next(err)`).
- Reusable helpers: `is_admin(user)` is defined locally at `NEXT api/controllers/resource.js:40-42` (not exported; `task.js` repeats the inline check at e.g. `NEXT api/controllers/task.js:45,72,107`). A new controller must copy the check or extract it to `api/common.js`; do not use `canedit` for admin-only data.
- Place new probe logic in `api/healthcheck.js` (SSH helpers `execSSHCommand`, `checkMounts`) or a sibling module like `api/docker-health.js`, and keep pure parsing separate from I/O so it can be tested as `test/docker-health.test.js` does.
- Candidate read-only endpoints for a dashboard (none exist yet): `GET /admin/health/disk` (new `disk` check type), `GET /admin/health/history?resource_id=&check_type=&since=` over the existing `HealthCheck` TTL collection (indexes at `NEXT api/models.js:491-492` already support it), `GET /admin/queues` (task counts, derived like the `queue_size` count in `OLD bin/task.js:1427-1441`), and an HTTP view of the legacy `health.amaretti.*` Redis keys (the unauthenticated `GET /health` already exposes them).
- Mongo query-by-resource-name for the existing admin list is possible today through `GET /resource` (admin sees all, `OLD api/controllers/resource.js:67-72`), which returns `status`, `status_msg`, `status_update`, `lastok_date` and `stats` for every Resource (`OLD api/models.js:137-147`). A dashboard can use this for basic SSH liveness without any new server code.

## What I could not verify

- Whether the new `amaretti-next` code is deployed to production, or when `brainlife/amaretti-next` replaces `brainlife/amaretti`. The public `amaretti` repo has none of it.
- How the collector is scheduled (cron, systemd timer, other) and who calls `POST /resource/:id/health/refresh`. Nothing in either repo schedules these.
- Whether the Resource `_id`s in `RESOURCE_MOUNTS` match production names (Stager, slurm147, slurm24, slurm-marshall, slurm-pirate) exactly as the comments say. Only the comments assert this.
- Whether a Quartz Resource exists in production Mongo.
- Whether `NEXT api/health.js:47` (`hVals` with a glob) works at runtime. It looks wrong for string keys. This affects legacy `GET /health`, not `/resource/health/all`.
- Runtime behavior of any of this. Nothing was run, including the repo's tests.
- Full git history of `amaretti-next` (shallow clone, 30 commits). Commit attribution of the health code beyond the visible window is unknown.
- The brainlife-lite client was not checked for a health-all caller; this note covers server behavior only.

## Open questions

- Should brainlife-lite target `amaretti-next` (private, includes admin health) and does it share a base URL with the current `amaretti` service? The shape in section 1.5 only exists on that code line.
- Who owns mount/SLURM scheduling? Without a scheduler, `GET /resource/health/all` returns stale mount/SLURM sections. A small `setInterval` or `bin/` script calling `checkMounts`, `checkSLURMNodes`, `checkSLURMJobs` and `saveHealthCheckResult` would fix it, but that is an Amaretti change, not a brainlife-lite one.
- Which prod hosts should be monitored for disk (`prod-nginx-1`, Jetstream VMs), and is storing their SSH keys in Amaretti acceptable versus extending the external collector?
- Is Jetstream credit tracking in scope? It needs an external source (OpenStack or ACCESS API) and a place to store it; neither exists.
- Should `quartz` be added to `RESOURCE_MOUNTS` and `SLURM_RESOURCE_IDS`, and what are its mount paths?
