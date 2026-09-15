# Archive integration review across three repositories

Reviewed 2026-09-15: local `brainlife-lite`, `warehouse-next`, and `amaretti-next` checkouts. Scope: public DANDI/EMBER NWB assets and BossDB channels, registration, project data, manual/pipeline staging, task input construction, and execution handoff. This is a code/contract review with focused local tests, not a deployed end-to-end certification. No backend behavior was changed.

## Conclusion

The three repositories already implement a coherent external-data reference path. Preserve it. The immediate work is to fix mismatches at its boundaries and retain/propagate metadata consistently. A new registration system or archive-project abstraction is unnecessary.

## What already works in the code

| Step | Repository and evidence | Existing behavior |
| --- | --- | --- |
| Select and register | brainlife-lite `src/hooks/useRegisterVirtualDatasets.ts` | Sends Brainlife project ID plus DANDI/EMBER dataset/version/asset IDs or BossDB collection/experiment/channel identifiers. |
| Resolve and authorize | warehouse-next `api/controllers/dataset.js:1093` | Checks destination project write access; resolves upstream metadata server-side at version-scoped asset endpoints; requires registered Brainlife datatype. |
| Store external data | Same file, registration handlers | Stores `storage: external`, provider locator, access information, and datatype. DANDI/EMBER get NWB file mapping, inferred subject/session, and one digest. BossDB gets channel type/dtype/base resolution and coordinate frame. No bulk data copy. |
| Deduplicate | Registration handlers and `api/models.js:870` | Has project-scoped existing-record checks and a partial unique index. Their keys disagree—see finding 1. |
| Refresh and stage | `api/controllers/dataset.js:28`, staging route | Resolves current provider access again, checks read access, supports reference copies, and emits remote outputs through `brainlife/app-stage-reference`. |
| Build app inputs | brainlife-lite `ProcessEditorAddAppModal.helpers.build.ts`; warehouse-next `bin/rule_handler_next/{taskSubmission,utils}.js` | Passes remote locators/URLs into app config, records `_inputs[].source`, and sets dependency mode `reference`. Pipeline submission splits materialized and external staging requests. |
| Schedule/execute | amaretti-next `api/controllers/task.js:1393`, `api/models.js:231`, `api/resource.js:18`, `bin/task.js:1286` | Reference tasks become finished without a worker; reference dependencies avoid filesystem transfer/resource-affinity requirements. Consumer apps still run normally. |
| AWS Batch config | amaretti-next `api/plugins/aws/services/batchManager.js:324` | Path rewrite targets relative filesystem prefixes. Remote URL strings are left intact by that function. Actual container network access/app support remains a runtime requirement. |

Reference copies also have explicit source identity, source-project access checks, cycle detection, and tests in Warehouse. Access refresh exists already; it should not be proposed as a new feature.

## Confirmed gaps, in recommended priority order

### 1. Registration identity and database uniqueness disagree

**Impact:** importing the same asset into the same project under a second source version can miss the existing-record lookup and then violate the unique index, if the checked-in index is installed.

The DANDI/EMBER lookup includes provider, dandiset, version, and asset ID. The partial index includes project, storage, asset ID, datatype, and removed, but omits provider, dandiset, and version. Identical asset IDs across providers can also collide. Concurrent registration can hit the same duplicate-key path because handlers use find-then-save without duplicate-key reconciliation.

Evidence: warehouse-next `api/controllers/dataset.js:1109`, `:1189`; `api/models.js:870`.

**Fix:** agree on object identity versus version membership. Either version-specific records with aligned compound keys, or one object with explicit version memberships and matching lookup semantics. Preserve project scoping. Audit/migrate the installed index and existing records; handle race-induced duplicate keys as existing results. Live DB index state was not inspected.

### 2. Frontend selection permits formats registration rejects

**Impact:** a selectable DANDI/EMBER item can fail at “Add to project.” These handlers currently support NWB only, not every asset displayed in the archive browser.

Both Warehouse routes require a `.nwb` path and map to `neuro/nwb`, using allowlisted public S3 URLs. DANDI exposes file filters including NIfTI/Zarr/JSON/TSV and passes selected IDs directly to registration. EMBER also permits selecting arbitrary listed asset paths.

Evidence: Warehouse `dataset.js:1129`, `:1206`; brainlife-lite `DANDINavigationContext.helpers.ts`, `DANDITableActions.tsx:37`, `EMBERDetailPage.tsx`.

**Fix:** advertise verified registration capabilities in the UI; retain browsing/download for unsupported files. Extend format mappings only with a complete datatype/access/viewer/app contract. Reuse one DANDI-compatible resolver server-side as well as shared frontend queries.

### 3. Batch registration can partially succeed but report only failure

**Impact:** valid earlier objects are saved before a later unsupported object or upstream failure aborts the response. Users see an error without an account of what was added. Frontend cache invalidation runs only on mutation success.

Evidence: all three registration handlers save inside sequential loops and return early/throw on later errors; `src/hooks/useRegisterVirtualDatasets.ts` only defines `onSuccess` invalidation.

**Fix:** return per-object `created`, `existing`, and `failed` outcomes and invalidate project data after any writes. Alternatively preflight the full selection before writes, but still account for failures during persistence. Add a valid-plus-invalid batch integration test and retry tests.

### 4. Manual mixed-storage staging differs from pipeline staging

**Impact:** Project Data → Add to process sends all selected IDs in one request; selecting external and materialized datasets together hits Warehouse's explicit mixed-storage rejection. This is about external + materialized data, not mixing DANDI, EMBER, and BossDB external references with each other.

Evidence: brainlife-lite `DataTableActionAddToProcessDialog.tsx:102`, `useStageData.tsx`; Warehouse `dataset.js:1643`. The process-editor Add Data modal sends each row separately and avoids this specific rejection. Pipeline `taskSubmission.js:139` already splits requests by reference storage, including copy wrappers.

**Fix:** use a shared staging coordinator, or expose backend splitting while retaining clear task results. Reuse the pipeline's storage classification semantics. Test both manual entry points with external + local selections.

### 5. Remote input does not imply remote-capable app

**Impact:** in the inspected manual and pipeline builders, a remote source becomes a URL/URI in an input configuration field without an explicit app declaration that the input accepts that scheme. An app expecting a local `data.nwb` can instead receive an HTTPS URL. Amaretti correctly skips transfer for reference dependencies, so it does not materialize a local file to make that app compatible.

Evidence: brainlife-lite `ProcessEditorAddAppModal.helpers.build.ts:38`; Warehouse `bin/rule_handler_next/utils.js:94`; Amaretti `bin/task.js:1286`. No per-input remote-scheme contract was found in these paths.

**Fix:** declare accepted access modes per app input (e.g. filesystem, HTTPS range, BossDB URI), check in manual and pipeline submission, and offer an explicit materialization adapter where supported. Resource network capability is separate from app parsing capability. This is a confirmed missing guard, not a claim that all existing reference-aware apps fail.

### 6. Metadata is fetched but discarded or lost at the task boundary

**DANDI/EMBER:** Warehouse already fetches full asset metadata, but persists filename-inferred subject/session, size, locator/access, and one digest. It does not preserve full participant/session metadata, scientific terms, source schema version, license/citation context, or a raw metadata observation. `digestFromAsset` sorts keys and takes one; with ETag and SHA-256, the SHA-256 is discarded.

**BossDB:** registration already fetches experiment/channel/coordinate frame. It saves geometry and three channel fields, but omits experiment hierarchy, downsample status, default time sample, source/related channels, and most descriptive metadata. Refresh updates access and the three channel fields, without refreshing stored coordinate frame or datatype tags.

**Handoff:** Warehouse's `_outputs[].source` contains provider, access type, URL, locator, integrity, and optional file map. It omits BossDB `cloudpath`, channel details, and coordinate frame even though these exist in storage. The consuming task copies this reduced `source` into `_inputs`. Full `storage_config` is present in the staging task's `config.datasets`, but not in the standard consuming input contract.

Evidence: Warehouse `dataset.js:76`, `:103`, `:1140`, `:1312`, `:1714`; helpers `digestFromAsset`; brainlife-lite `Instance.model.ts:30`, `ProcessEditorAddAppModal.helpers.build.ts:186`.

**Fix:** extend the existing source contract with versioned metadata/access descriptors; preserve all algorithm-tagged digests and source observations. Make registration and refresh use the same resolver. Decide which observations are refreshed versus immutable snapshots; propagate the chosen observation into consuming tasks. Keep large raw records by reference rather than embedding them into every task.

### 7. Subject/session normalization can cause wrong scientific grouping

**Impact:** filename inference is both lossy and not source-scoped. Two unrelated archive datasets with `sub-01` can enter the same Brainlife project with `meta.subject = 01`. Warehouse pipelines group by `meta.subject` and `meta.session`. BossDB assigns experiment name directly as subject, although an experiment is not necessarily a biological subject.

A direct helper check also returned `{subject: '01_ses-02_ecephys.nwb', session: '02'}` for `sub-01_ses-02_ecephys.nwb`, rather than subject `01`.

Evidence: Warehouse `externaldataset.helpers.js:104`, `dataset.js:1308`, `bin/rule_handler_next/utils.js:294`.

**Fix:** preserve native participant/session identity separately from Brainlife grouping labels. Prefer structured asset metadata over path inference. Assign/import Brainlife subject labels with source context and explicit user-controlled crosswalks; do not silently merge same-named subjects. Label inferred/experiment-derived values. Test grouping with two archives and overlapping subject labels.

### 8. BossDB request validation rejects real dotted experiment names

**Impact:** the validator only permits word characters and hyphens. A previously fetched public catalog example, `han2026/Hgly_JH_0524_B3_V2.31/image`, fails before resolution because its experiment name contains a period. The UI URL-encodes names and does not apply this restriction.

Direct helper invocation confirmed `channels[0].experiment is invalid`. Evidence: Warehouse `externaldataset.helpers.js:33` and the earlier public snapshot observation.

**Fix:** align validation with supported BossDB resource names while retaining component-wise encoding and rejecting path separators/control characters. Test real catalog names. Do not loosen name rules by accepting arbitrary URLs.

## Additional verification and design decisions

- **BossDB response assumptions:** registration requires experiment/channel `public` and `name`; the linked documentation example is not sufficient to establish these fields for all deployments. Compare real API responses before changing behavior. Public API metadata does not independently prove the synthesized S3 precomputed path exists; verify representation descriptors rather than assuming format from provider.
- **Draft/revision policy:** version strings are stored already. Draft metadata/access is refreshed in place at staging, without an observation history or mismatch comparison. Define reproducibility expectations; a stored `draft` string does not make a dataset immutable.
- **Amaretti dependency contract:** reference tasks validate service and remote output shape; transfer skipping relies on submitted dependency mode. Add tests for reference tasks submitted with filesystem dependencies, conflicting modes, rerun/removal, and payload preservation. The inspected task dependency-access block uses `task.deps`, while submission populates `deps_config`; this legacy mismatch deserves a separate authorization audit before claiming dependency ownership validation. No live authorization tests were performed.
- **Deployment parity:** verify installed Mongo indexes, `neuro/nwb` and `neuro/bossdb` datatype definitions, app input declarations, deployed rule-handler entry point, and runtime revisions. Local source alignment alone does not establish deployed configuration.
- **Runtime scope:** SSH and AWS Batch need one small read-only processing smoke test per supported input representation. This review launched no compute jobs, changed no archive/project data, and did not run service-dependent backend integration suites against configured infrastructure.

## Validation performed

- brainlife-lite: 14 tests passed across virtual registration request construction, remote app submission, reference-copy display, and reference-task classification. Vitest emitted a sandbox WebSocket bind warning; tests completed successfully with exit code 0.
- warehouse-next: 14 Jest tests passed across reference pipeline inputs and reference copies; 10 Mocha helper tests passed.
- Direct Warehouse helper probes confirmed dotted-name rejection, filename-only subject parsing, and first-digest selection.
- Amaretti: syntax checks passed for task controller, resource selection, task worker, and AWS Batch manager. No dedicated reference behavior tests were found in the inspected test directory; `test/task.js` has its task suite skipped and imports service configuration/database code. This is not execution validation.
- No new production code or tests were added. This review does not establish a complete cross-service integration test pass.

## Revised implementation order

1. Align registration identity/index semantics; return accurate batch outcomes; make selectable formats match supported registration; fix mixed-storage manual staging and BossDB name validation.
2. Add per-input access compatibility so remote datasets are offered to suitable apps. Resolve participant/grouping semantics before enriching pipeline-driving fields.
3. Reuse Warehouse's existing resolvers, consolidate DANDI/EMBER implementations, and retain richer metadata/digests/observations.
4. Extend the existing `storage_config` → staged `source` → consuming `_inputs[].source` contract in all three repositories; expose those fields consistently in Brainlife.
5. Run controlled cross-service registration/staging/execution smoke tests with the deployed datatype/app/index configuration.

Amaretti should remain mostly archive-agnostic: validate/preserve the agreed task contract and honor dependency/access behavior. Warehouse should own upstream resolution and canonical metadata; brainlife-lite should consume capabilities and render consistent metadata.
