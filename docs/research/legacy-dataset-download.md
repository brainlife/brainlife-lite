# Research: Legacy dataset download (single and multiple, brainlife/warehouse)

Purpose: document how the legacy Vue warehouse downloads one dataset and many selected datasets in a project, as input to brainlife-lite issue 53 ("download selected datasets in a project").

## Method and conventions

- Primary sources only: shallow `gh repo clone` checkouts in fresh scratchpad directories. Code was read, never run.
- Citation format: `repo/path:line` at these commits.
  - `warehouse` = `brainlife/warehouse@258592b` (public, 2026-08-09). This is the legacy Vue app asked about.
  - `warehouse-next` = `brainlife/warehouse-next@fe8efcf` (PRIVATE, 2026-11-20). Newer fork; its dataset download path was diffed against legacy (section 7).
  - `amaretti` = `brainlife/amaretti@707c5c9` (public).
  - `auth` = `brainlife/auth@5dfeaf6` (public).
- Dev-config caveat: the real `api/config/index.js` is not in the repo, only `warehouse/api/config/index.js.dev`. Production storage-system wiring is therefore **unconfirmed** (section 4).

## TL;DR

- There is **no multi-dataset archive download** (no zip/tar of several datasets) in legacy warehouse. "Download" on the project selection toolbar opens the `downscript` modal (`warehouse/ui/src/components/datasets.vue:159,818-828`).
- For **one** dataset the modal offers a direct browser download (`GET /api/warehouse/dataset/download/:id?at=<jwt>`), a `bl data download --id` CLI line, and the bash script (`warehouse/ui/src/modals/downscript.vue:36-60`, `:120-128`).
- For **one or many** datasets the modal always shows a `curl ... POST /dataset/downscript | bash` command. The server generates a bash script that makes one `curl .../dataset/download/:id | tar -x` per dataset (`warehouse/api/controllers/dataset.js:1479-1567`). So multi-download is N independent per-dataset tar streams, assembled client side by the user's shell.
- Both endpoints are owned by the **warehouse API** (not amaretti). Amaretti is only reached by warehouse's storage backend, server to server, for `project` storage (`warehouse/api/config/index.js.dev:482-492`, `amaretti/api/controllers/resource.js:408`).
- Per-dataset payload is a prebuilt `.tar` (not zip, not gz) created earlier by the `brainlife/app-archive` task and streamed through (`warehouse/api/common.js:346-350`, `warehouse/api/config/index.js.dev:177-181`).

## 1. UI code path

### 1.1 Multi-select toolbar (project dataset list)

- `warehouse/ui/src/components/datasets.vue:151-179`: right-hand "selected view" panel with title `{{selected_count}} Selected` and actions. The Download button is at `:159-162`: `<b-btn ... @click="downscript">` with label "Download" plus ` | {{selected_size|filesize}}` when `selected_size > 0`.
- Selection state: `selected` is an object keyed by dataset id holding clones of the dataset records (`:255`, comment on shape). Checkbox `v-model="dataset.checked"` at `:113`. `check()` handles click and shift-click range select (`:677-723`). `clear_selected()` at `:725-735`.
- `downscript()` (`:818-828`):
  1. Not logged in (`!Vue.config.user`): `alert("Please Sign Up/Login first to download this dataset")` and return.
  2. `this.check_agreements(this.project, cb)`. If the user has not accepted all project data-use agreements, the agreements modal opens (`warehouse/ui/src/mixins/agreement.js:51-56`); the callback only runs after agreement.
  3. Builds `query = {_id: [<selected ids>]}` and emits `this.$root.$emit("downscript.open", {query})`.
- Sibling actions on the same panel: "Stage to process" (`:165`), "Copy" (`:170`), "Remove" (`:177`). Not part of download.

### 1.2 Single dataset page

- `warehouse/ui/src/modals/dataset.vue:687-693`: `download()` has the same guards (login alert, `check_agreements(this.dataset.project, ...)`) then emits `downscript.open` with `{query: {_id: [this.dataset._id]}}`. Same modal; the `_id` array has length 1, which unlocks the direct-download branch.

### 1.3 Published release datasets

- `warehouse/ui/src/components/release.vue:123-133`: `downloadDataset()` emits `downscript.open` with `filter: true` and `query: {publications: <release id>, datatype: {$ne: "6079f960f1481a4d788fba3e"}}` (excludes notebook archives). This turns on the datatype/subject filter pages.
- `release.vue:105-110`: notebook download is a direct `window.open(Vue.config.api+'/dataset/download/'+ga.dataset_id+'?at='+Vue.config.jwt)`. It puts the user's **session** JWT in the URL (contrast with the stripped token in 1.4).

### 1.4 The download modal (`downscript.vue`)

- `warehouse/ui/src/modals/downscript.vue:138-160` (mounted): on `downscript.open`, stores `query`; if `opts.filter` is set shows the filter page and calls `queryInventory()`; then **issues a download token** with `POST {auth_api}/refresh` body `{gids: [], scopes: {}, clearProfile: true}` and stores `res.data.jwt` in `this.jwt` before showing the modal (`:154-159`). The token has no groups and no scopes, and no profile. If the refresh fails, the error is only `console.error`ed and the modal never opens (`:159`).
- Single-dataset URL (`:120-128`): `Vue.config.api+'/dataset/download/'+id`, plus `?at=<stripped jwt>` when logged in. A comment says guests can download published datasets without a jwt.
- Direct download button (`:172-176`): shows `$notify({type: 'info', text: "Download will start soon.."})`, then `document.location = single_dataset_url` and hides the modal. It is a navigation, not an XHR, so the browser handles the attachment.
- CLI line shown only for one dataset: `bl data download --id <id>` (`:44-47`).
- Script line (`:130-135`): `curl -H 'Content-Type: application/json' -H 'Authorization: Bearer <jwt>' -d '{"limit": <n>, "find": <query>}' -X POST "<api>/dataset/downscript" | bash`. `limit` is `query._id.length` when ids are given, else `10000`. Text shown: "This command includes your temporary JWT token. Please do not share." (`:75`). Copy button uses `document.execCommand("copy")` and notifies "Copied to your clipboard" (`:178-183`).
- Filter flow (release only): `GET /dataset/inventory?find=<json>` (`:185-218`), checkboxes per datatype with `({{entry.count}} objs | {{entry.size | filesize}})` (`:13`), subject multi-select; `next()` requires at least one datatype (`alert("Please select at least one datatype to download")`, `:226-229`) and merges `datatype: {$in}` and `meta.subject: {$in}` into the query (`:233-238`).
- Base URLs: `Vue.config.api = ${apiHost}/api/warehouse`, `Vue.config.amaretti_api = ${apiHost}/api/amaretti` (`warehouse/ui/src/main.js:110-111`). Axios defaults: `baseURL = Vue.config.api` and a bearer header set from the session JWT (`main.js:141-148`).

## 2. API endpoints and owning service

All in `brainlife/warehouse` unless noted (router mounted under `/api/warehouse/dataset`, per the URLs the script emits at `warehouse/api/controllers/dataset.js:1567`).

| Endpoint | Purpose | Source |
| --- | --- | --- |
| `GET /dataset/download/:id` | Stream one dataset archive. Header `Authorization: Bearer` or query `at=`. | `warehouse/api/controllers/dataset.js:1302-1388` |
| `GET /dataset/download/safe/:id` | Variant authorised by a warehouse-signed token whose `scopes.datasets` lists ids. The in-source TODO asks whether it is deprecated. Not used by the UI paths above. | `dataset.js:1390-1429` |
| `POST /dataset/downscript` | Body `{find, limit?, skip?, datatype_tags?}`. Returns a text bash script. | `dataset.js:1479-1664` |
| `GET /dataset/inventory?find=` | Counts and sizes per subject/datatype/tags (filter page only). | `dataset.js:190-218` |
| `GET /dataset?find=...&single=true` | Called by the generated script to save `_info.json` next to each dataset. | `dataset.js:1572` (call site), `:87` (route) |
| `POST {auth}/refresh` (auth service, `brainlife/auth`) | Issues the stripped download token. | `auth/api/controllers/root.js:17-63` |
| `GET amaretti /resource/archive/download/:resourceId/*` | Server to server only, admin JWT, SFTP-streams `<BRAINLIFE_ARCHIVE>/<path>`. | `amaretti/api/controllers/resource.js:408-446` |

Ownership: warehouse API owns both browser-facing download routes. Amaretti has no dataset-download route for browsers; `/task/download/:taskid/*` (`amaretti/api/controllers/task.js:367`) downloads task output files and is what the legacy UI uses for viewers and the file browser (e.g. `warehouse/ui/src/components/filebrowser.vue:129`, `process.vue:836`), not for dataset archives.

### Script content (multi-dataset)

`downscript` generates (`dataset.js:1495-1660`):
- Shebang and `set -e`; an `auth="Authorization: <incoming header>"` variable only if the request had an Authorization header (`:1499`).
- Per project: `mkdir -p ./proj-<projectId>/bids`, a `README` heredoc (project name, URL, description), and `bids/dataset_description.json` (`:1516-1548`).
- Per dataset (`:1551-1567`): path `./proj-<projectId>/sub-<subject>[.ses-<session>]/<dt-name[.tag-x...][.run-n].id-<datasetId>>` (`warehouse/api/common.js:1256-1267`); `mkdir -p`; `curl [-H "$auth"] <warehouse>/api/warehouse/dataset/download/<id> | tar -C "<path>" -x`; then `curl ... dataset?single=true&find={"_id":"<id>"} > <path>/_info.json` (`:1570-1572`).
- For BIDS-capable datatypes it creates symlinks under `bids/derivatives/<pipeline>/sub-*/ses-*/` using the datatype's `bids.maps` (`:1574-1633`).
- Ends with a citation banner (`:1639-1660`) and publishes `dataset.downscript.<sub>` (`:1662`).
- Access filtering happens inside the generator: datasets not in readable projects (and not published) are silently dropped (`:1501-1507`). `limit` defaults to 100 if the body omits it (`:1481`, comment says string "0" means no limit).

## 3. Auth and permissions

- JWT verification: `common.jwt` wraps express-jwt with RS256 and `config.express.pubkey` (`warehouse/api/common.js:1427-1432`).
- Query-param token: `/dataset/download/:id` accepts `?at=<jwt>` or a Bearer header (`dataset.js:1305-1313`). Source comment (`:1287-1291`) says this exists because `<a>`/navigation cannot send headers, admits it raises token-misuse risk, and suggests short-lived tokens. The UI mitigates by requesting a stripped token (1.4). Release notebook download does not (1.3).
- Token lifetime: `/refresh` accepts optional `ttl` (`auth/api/controllers/root.js:33,56`); the UI sends none, so the server default applies. The dev config says 7 days (`auth/api/config/index.js.dev:23`); production value unconfirmed.
- Authorisation order for `/download/:id` (`dataset.js:1314-1387`):
  1. Dataset must exist, else 404 `{message: "couldn't find the dataset specified"}` (`:1320-1323`).
  2. `dataset.status` must be `stored`, else `next("status it not stored:...")` (`:1325`).
  3. `dataset.storage` must be set (`:1326`).
  4. A caller with `scopes.warehouse` containing `stage` skips all further checks (`:1328-1331`).
  5. Project read check via `common.getprojects` (public project, or member/admin/guest) unless the dataset has `publications` (`:1336-1351`; `common.js:25-55`).
  6. Data-use agreements: loads project agreements (cached 1 h, `dataset.js:1238-1255`) and the user's agreements from the auth profile, 403 if any are unaccepted (`:1353-1381`).
  7. Any failure in 5 or 6: `res.status(403).json({err})` (`:1384`).
- Guests: no `credentialsRequired: false` (commented out at `:1306`), so express-jwt rejects missing tokens with 401 before the handler runs, despite the UI comment about guest downloads (`downscript.vue:124`). Treat guest published downloads as **unconfirmed** at the API level; the handler code does tolerate `!req.user` (`:1317`, `:1339`).
- `downscript` and `inventory` require a valid JWT (`:1479`, `:190`). `inventory` additionally requires a `project` or `publications` key in `find` and read access to that project (`:193-202`).
- Selection toolbar is client-gated: login check plus `check_agreements` before the modal (1.1). The server re-checks independently.

## 4. Archive format and layout

- Unit of download = **one dataset = one `.tar` file** stored on a "storage system". Routes' doc strings say `.tar.gz` (`dataset.js:1294`), but the local storage backend serves `<project>/<datasetId>.tar` (`warehouse/api/config/index.js.dev:177-181,196-200`). The `copy` backend comment mentions "keep the .tar vs .tar.gz intact" (`:527`), so older archives may be `.tar.gz`; unconfirmed.
- Streamed, not prebuilt on request: `stream_dataset` calls `system.stat` (15 s timeout) then `system.download` and pipes the read stream through a byte meter into the response (`dataset.js:1182-1201`). The tar itself was prebuilt when the data object was archived by submitting `brainlife/app-archive` to amaretti (`warehouse/api/common.js:346-350`).
- Response headers: `Content-disposition: attachment; filename=<id>.tar` and `Content-Length` from storage `stat` or `dataset.size` (`dataset.js:1196-1198`). Filename in `Content-disposition` is unquoted.
- Storage backends: in the dev config only `local` is active; `osn`, `osiris`, `project`, `copy`, and others are inside `/* ... */` blocks (`index.js.dev:237-826` comment markers; `project` starts at the `/*` on `:470`). The commented `project` backend streams from amaretti `GET /resource/archive/download/<resourceId>/<project>/<datasetId>.tar` with the warehouse service JWT (`:482-492`). Which backends are live in production: **unconfirmed** (config not in repo).
- Multi-dataset layout is produced client side by the bash script: `./proj-<id>/sub-<subject>.ses-<session>/dt-<datatype>.tag-<tags>.run-<n>.id-<datasetId>/` plus `_info.json`, `README`, and `bids/` symlink tree (section 2). Each dataset tar is untarred in place with `tar -x`.

## 5. Size handling

- Dataset schema: `size: Number` "size of datasets (when downloaded)" (`warehouse/api/models.js:490-491`).
- Toolbar shows the sum of `selected[*].size`, skipping datasets with no size, only when the sum is greater than 0 (`datasets.vue:291-301,161`). Formatted by the `filesize` filter, base-1000 units B/kB/MB/GB/TB... (`warehouse/ui/src/main.js:72-90`). It throws a `TypeError` for non-numbers, but the sum is always a number.
- No client-side or server-side size limit, no confirm-on-large prompt, and no cap on the number of selected datasets in the direct path. The script path has `limit` = selected count (or 10000 for filtered queries) (`downscript.vue:132`).
- Server sanity check after finish: logs (not errors to the client) if `dataset.size` differs from bytes transferred or if zero bytes were sent (`dataset.js:1210-1220`).
- Release filter page shows per-datatype counts and sizes from `/inventory` (`downscript.vue:13`, `dataset.js:205-211`).

## 6. Error behavior and what the UI shows

- Server error handler: string or `Error` is wrapped to `{message}`, stack hidden, status **500** with JSON body (`warehouse/api/server.js:31-43`). Access errors in `/download/:id` are the exception: **403** `{err: "<message>"}` (`dataset.js:1384`), and missing dataset is **404** `{message}`.
- Because the direct download is `document.location = url` (`downscript.vue:174`), a 403/404/500 simply navigates the browser tab to a JSON error page; there is no toast and no retry. The only UI feedback is the "Download will start soon.." info notification.
- Stream failures mid-transfer: `readstream.on('error')` logs and ends the read stream; the source comment states the client cannot be told the transfer failed (`dataset.js:1202-1208`). Truncated downloads are possible with no UI signal.
- Stat timeout (15 s) or `stat`/`download` errors go to the 500 handler (`dataset.js:1185-1193`).
- Script path: `set -e` makes the bash script stop on the first failed `curl`/`tar`; success prints "All requested objects successfully downloaded!!" (`dataset.js:1497,1641`). A 403 body would be piped into `tar -x` and fail there. Datasets the user cannot read are silently omitted.
- Not-logged-in and token-refresh failures are covered in 1.1 and 1.4.

## 7. Newer fork (`warehouse-next`, private) deltas relevant to the rewrite

Diffed behaviorally; `ui/src/modals/downscript.vue` and `ui/src/components/datasets.vue` are identical to legacy (empty `diff`), so the UI flow is unchanged.
- `GET /dataset/download/:id` adds a hard 403 for one hard-coded project id (`warehouse-next/api/controllers/dataset.js:2000-2021`) and writes a per-user download counter in `DatasetDownloads` (`:2080-2098`). Note that last step dereferences `req.user.id`.
- `stream_dataset` adds s3fs support: it resolves bucket/prefix, and for s3fs datasets omits `Content-Length` because the response is a generated tar (`dataset.js:1816-1871`). Same `Content-disposition: attachment` header and same silent stream-error behavior (`:1860-1881`).
- New read-authorization helper `authorizeDatasetRead` reuses the same project and agreement checks (`:2218-2257`) for viz endpoints.
- `downscript` is the same route at `dataset.js:2528`.
- A **different feature**, `GET|HEAD /files/:project/download-multiple?paths[]=&prefix=`, streams a tar of selected files/folders for S3-hosted projects, named `selected_items_<timestamp>.tar`, `application/x-tar`, `Content-Length` computed for small sets and chunked above 1 GiB or 500 files (`warehouse-next/api/controllers/files.js:204-336,350-359`). Errors: 400 `{error}` when `paths` missing or project not on S3, 404 when nothing found, 500 `{error, details}` before headers are sent. It is for the project **file browser**, not for dataset records. Its only visible auth is `common.jwt` (`:352`); I did not find a project read check inside `downloadMultiple` (`:204-336`), so authorisation there is **unconfirmed/possibly missing**.

## Implications for brainlife-lite

Endpoints to call:
- Single dataset: `GET {warehouse}/dataset/download/:id`. The API base is the same `/api/warehouse` the shared axios client targets, so use `dataset/download/${id}`.
- Many datasets: there is no server-side multi-archive. Options are (a) loop over per-dataset downloads (one tar per dataset, trigger sequentially) or (b) offer the `downscript` curl command as legacy does (`POST /dataset/downscript`, body `{find: {_id: [ids]}, limit: ids.length}`). A single archive of many datasets would need a new server route (possibly modelled on `warehouse-next` `files.js` tar streaming).
- Optional size display: sum `dataset.size` of selected rows (already on dataset records) and format; legacy skips datasets without a size.

Auth from the axios client:
- Browsers cannot attach headers to navigation or `<a href>` downloads, which is why the legacy server accepts `?at=`. Two options: (1) legacy-compatible: obtain a restricted token via `POST {auth_api}/refresh` with `{gids: [], scopes: {}, clearProfile: true}` (optionally a short `ttl`) using the existing session header, then navigate to `.../dataset/download/:id?at=<token>`; (2) fetch with axios `responseType: 'blob'` (header auth works, but the whole tar is buffered in memory, poor for large archives).
- Avoid putting the full session JWT in URLs (legacy `release.vue:108` does, and `downscript.vue` deliberately does not).
- Respect the same pre-checks in the UI: logged-in, and all project data-use agreements accepted (reuse whatever brainlife-lite already has for agreements).

Open questions:
1. Is a true multi-dataset single-archive download wanted, or is "download N tars / copy curl script" acceptable for issue 53?
2. Which storage backends are live in production (`local`, `project`, s3fs) and are archives `.tar` or `.tar.gz`? Needed to set the saved filename and to know whether `Content-Length` is reliable.
3. Does `/dataset/download/:id` allow unauthenticated published-dataset downloads in production? Legacy code suggests guests need a token because `credentialsRequired` is not disabled (`dataset.js:1306`).
4. Default `/refresh` token TTL in production, and whether a `ttl` param is acceptable for download tokens.
5. For many-file downloads, what should the UI do on a mid-stream failure? The server cannot signal it; the legacy UI does not try.
6. Does brainlife-lite's gateway pass `at=` through, and is the amaretti `/resource/archive/download` route (admin only) irrelevant to the browser path? (It is server-to-server only, `amaretti/api/controllers/resource.js:410`.)
7. Newer `files/download-multiple`: confirm whether project read authorization is enforced somewhere not visible in `downloadMultiple` before reusing the pattern.
