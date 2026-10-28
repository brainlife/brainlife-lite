# Project-scoped combined MrView

Project Data → check datasets → **Visualize together**. The button appears only when the entire selection contains a T1w or DWI dataset plus another compatible image or tract dataset, all with the same nonempty subject. Unsupported or unresolved datatypes, missing bases, multiple bases and mixed subjects hide the button. A session has exactly one subject, one T1w or DWI base, selected scalar tensor maps, and selected tracts. The modal discovers additional compatible datasets for the same subject, shows individual file sizes and selected bytes, and warns above 2 GiB. Tensor datasets are optional: T1w plus tracks is sufficient. The modal offers same-subject tensors without auto-selecting them. **Load image overlay on launch** controls initial visibility independently of which maps are loaded. It defaults off when the original table selection has no tensor, and on when a tensor was explicitly selected there. When enabled, only the first selected map is initially visible; all other selected maps are loaded hidden. When disabled, all selected maps start hidden and can be toggled on normally in MrView. Every selected map retains 50% opacity, including hidden maps. Unselected maps are never mounted/downloaded just to populate the viewer. This is separate from Compare Datasets. Coordinate alignment remains the user's responsibility.

## Authorization and public projects

The authenticated UI sends only the selected project ID, dataset IDs, file paths, and roles to `POST /dataset/mrview/manifest` in Warehouse. Client sizes, labels, source URLs, host paths, and subject claims are not trusted.

Warehouse loads the project from MongoDB. Public projects do not require project membership. Private projects require existing project read access. Existing dataset data-use agreement checks remain in force for both. A valid login is still needed to start a compute session; public data access does not grant membership of the project's compute group, so public viewers use Amaretti's default execution group for the current user.

Every dataset must belong to the selected project, be stored and not removed, have a compatible datatype and role, and share the same subject. Direct storage must be archived `s3fs` or `s3fs-embargo`. Its object prefix must be exactly `<project>/<dataset>/` or `archive/<project>/<dataset>/`. Arbitrary reference URLs and unverified cross-project storage pointers are rejected. Recorded `copy` datasets are supported by resolving their source IDs and projects from live database records, validating datatype consistency, and rejecting cycles, missing/removed sources, and non-S3 sources. Materialized copies inherit destination-project read rights, matching ordinary copy downloads; they do not require the viewer to join the original project. Original-source directories are never mounted for a copy. Only selected files are downloaded into the destination-project cache, and the server marks that source as download-only. The server HEADs only selected objects and probes a single byte with `GetObject`, using Warehouse's existing per-bucket AWS service credentials. This checks actual read permission, including object-tag-based embargo policies, before permitting mounts or cache reuse. It creates a cryptographically random 256-bit session token, with a four-hour expiration. Only the token hash, user identity, fixed selection and expiration are stored in the existing Redis service; the user JWT and AWS credentials are never stored in the session record.

The task carries `mrview_token` and a nonsecret `mrview_session_id`. For AWS Batch delivery, Amaretti removes the token from the configuration uploaded to S3 and passes it through the job environment as `MRVIEW_SESSION_TOKEN`; it also redacts this environment value from API responses. SSH workers receive it in the private task configuration. The worker exchanges the token over HTTPS with `POST /dataset/mrview/session/resolve`. Warehouse binds it atomically to one task, verifies the task owner, service, project, session ID and active status, and rechecks project access, data-use agreements, dataset state, copy provenance and S3 reads. Retries for the same task are allowed until expiration. Unknown, expired, stopped-task, cross-project and wrong-owner tokens fail closed, before worker filesystem/cache access.

The endpoint returns the authoritative file list and exact-object presigned GET URLs, valid no longer than the session's remaining lifetime. Browser-supplied manifests, URLs, host paths and extra files are ignored. The trusted API address ships in the viewer service (`https://brainlife.io/api/warehouse/`); it is never taken from task configuration. The worker refuses HTTP and redirects and does not log its token. Amaretti redacts `mrview_token` (and legacy `mrview_grant`) from JSON API responses and task events while retaining execution configuration in its database. This redaction is required because the existing single-task metadata endpoint is public.

### Embargoed S3 objects

Object tags and bucket policy remain unchanged. All object metadata, read probes and download URL creation use `api/lib/s3.js`, which resolves `config.storage_systems.s3.buckets[bucket]` or its configured default. This covers embargo-tagged objects even when the dataset storage label is ordinary `s3fs`, as well as `s3fs-embargo` and copy sources. It does not require permission to read or modify S3 object tags. The service account must be allowed by the actual bucket/IAM policy to list the dataset prefix and read the selected objects/versions (plus KMS decrypt access if applicable). A service-account denial never falls back to anonymous access.

The existing Warehouse account is sufficient when it already reads these objects. No AWS keys are installed on viewer workers or passed into the desktop container. A presigned GET URL is a temporary bearer credential for one object; it does not make the object public. The worker holds it during preparation and keeps it out of desktop mounts, saved display manifests, logs and browser task metadata. Source account permissions and policies still apply. See [AWS presigned URL permissions](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html).

Authorization is checked again on each resolution, subject to the existing project/agreement helper caches. Already mounted/downloaded files remain available to a running session; changing project access does not retroactively erase them. New resolutions fail after access is revoked, a task is stopped, or the token expires. Redis TTL removes session records and task bindings automatically.

## File preparation and container scope

There is no whole-dataset `app-stage` download for this workflow. The viewer worker prepares only the selected files:

1. For direct datasets, prefer a matching existing S3 filesystem mount. For copy datasets, skip source mounts entirely and use destination-scoped cache/download preparation. Check that each resolved file stays at its authorized project/dataset path, without symlinks redirecting to sibling files or another project. Check size and modification time against the server-verified object metadata, and probe an actual byte read. FUSE metadata alone is not proof that an anonymous mount can read an embargo-tagged object. Mismatched or unavailable mounts fall back to conditional downloads.
2. Reuse a verified cache entry matching project, dataset, bucket, object key, ETag/version, and size. Cache reuse checks a SHA-256 content digest. Access is always authorized afresh before cache lookup.
3. Download only a missing selected object using its short-lived presigned HTTPS URL, pinned to a VersionId or an `If-Match` ETag condition. Partial, oversized, and truncated downloads are rejected. Originals on S3 are never renamed or written.
4. Bind each selected file individually into Docker with `--mount ...,readonly`. Descriptive target filenames include annotations, dataset ID, and an ordinal, distinguishing identically named `track.tck` files. There is no data mount of the bucket, project directory, dataset directory, staging task, entire cache, or analysis instance. Runtime GPU/X11 libraries remain mounted as needed by the existing image. Session tokens, S3 URLs and AWS credentials are not passed into the viewer container.
5. One session-local startup script opens one MrView process with the base and chosen layers. Visibility is controlled in MrView's Overlay and Tractography panels. Stop the session to change the launch selection.

Selected download bytes are checked against available cache disk and, when the cache and scratch filesystems differ, the additional scratch copy space. Insufficient disk fails before downloading. Worker memory considers Linux `MemAvailable` and cgroup limits. The UI keeps resource figures in a collapsed Session details section and shows a plain-language warning when selected file bytes exceed 25% of available memory. File bytes are not a prediction of decoded image, tract, or GPU memory requirements; GPU memory is not measured. The static 2 GiB warning appears before scheduling, when live worker capacity is unknown.

Cached files are pinned in task scratch using hardlinks, or copied if filesystems differ, before mounting. Cache cleanup cannot invalidate a pending bind. Files are stored at `<MRVIEW_CACHE_DIR>/<destination-project-id>/<content-key>`. The cache defaults to a shared 50 GiB finalized-entry budget across projects and 24-hour idle retention; cleanup runs on subsequent preparations, not on a background timer. Active session scratch persists until normal task cleanup. Concurrent preparations can temporarily exceed the cache budget, and capacity checks are snapshots rather than disk reservations.

## Deployment — five repositories, no per-worker signing keys

Deploy in this order:

1. `ui-mrview`: build and publish `brainlife/vncserver-mrview:5.2`, which adds `-overlay.visible` to the existing MRtrix binary. The patch changes native visibility state rather than using zero opacity. It preserves the existing image startup changes.
2. `amaretti-next`: deploy the API JSON and task-event credential redaction, including the task/event-producing processes and AWS Batch token delivery.
3. `warehouse-next`: deploy session creation/resolution and service-account S3 checks. Use the existing Redis connection and existing S3 credentials. The configured Warehouse service JWT is used to read Amaretti task metadata and the requesting user's agreement profile; it must retain the corresponding existing service permissions.
4. `abcd-novnc`: deploy the session-token worker preparation code through the existing service release process. Worker tasks use the existing `TASK_ID` environment variable (or `AMARETTI_TASK_ID` for AWS Batch).
5. `brainlife-lite`: deploy the UI that passes the temporary session credential to the task.

No signing key pair, key-file environment variables, or manual worker key distribution is needed. Standard workers use the built-in Brainlife HTTPS address, existing mount detection and local cache defaults. Workers must reach Warehouse over HTTPS during preparation; if Warehouse or Redis is unavailable, authorization fails closed. A session waiting longer than four hours must be opened again.

No `app-stage` changes are needed. Combined sessions require the new `brainlife/vncserver-mrview:5.2` image; ordinary MrView sessions keep their existing image selection. Deploy the image before the worker code that uses its new visibility option. Workers need Node with `fs.statfsSync` support (18.15+). For another trusted deployment, administrators may set `MRVIEW_WAREHOUSE_API` to its HTTPS Warehouse API base address in resource environment settings; browser/task config cannot override it.

Optional worker settings:

```text
MRVIEW_S3_MOUNTS=[{"bucket":"brainlife","prefix":"archive/","root":"/existing/s3/archive","hostRoot":"/existing/s3/archive"}]
MRVIEW_CACHE_DIR=/worker-local/mrview-cache
MRVIEW_CACHE_MAX_BYTES=53687091200
MRVIEW_CACHE_TTL_MS=86400000
```

`root` is the mount path visible to the worker process; `hostRoot` is the equivalent path visible to the Docker daemon. Mapping prefixes must end in `/`. These mappings are administrator configuration, never supplied by the browser. If no mapping is configured, `BRAINLIFE_s3fs` is recognized for the standard `brainlife/archive/` layout on workers that are not using `BRAINLIFE_HOSTSCRATCH`. Embargo buckets, custom archive layouts, and containerized workers should configure explicit mappings. Without a matching mount, exact-file download is used. Cache directories must be private, owned by the worker, and not symlinks. Keep cache and scratch on the same filesystem to avoid an extra local copy.

Stop session terminates preparation even before Docker starts. The worker writes `mrview-preflight.json` without credentials for UI capacity/progress reporting. Preparation errors surface through the existing task status endpoint. The existing one-hour session limit and three-hour task removal schedule still apply. No services have been deployed by this code change.

## Validation

A Docker smoke test with synthetic files verified that only the selected files were visible, writes to those files failed, and the container could still write to its own temporary directory. Reproduce the optional worker test with `MRVIEW_DOCKER_SMOKE_IMAGE=<locally-cached-shell-image> node --test --test-name-pattern="Docker exposes" mrview-combo.test.js`; it never pulls an image and disables container networking.

Focused tests exercise copy provenance and destination-scoped caching, public access without membership, private access rejection, cross-project dataset and storage pointers, one-subject enforcement, unknown/expired tokens, task-owner and task-binding checks, revoked access, service-account embargo denials, API/event token redaction, symlink escapes, exact readonly file bindings, cache reuse/corruption/version changes, cache eviction, partial-download cleanup, insufficient disk, selected sizes, public compute-group selection, and UI launch/stop behavior. A real worker smoke test with a public project, a private project, and actual embargo-tagged S3/FUSE data is still required before rollout.

References: [Docker bind mounts](https://docs.docker.com/engine/storage/bind-mounts/), [AWS SDK S3 signing](https://docs.aws.amazon.com/AWSJavaScriptSDK/latest/AWS/S3.html), [MrView layer loading](https://userdocs.mrtrix.org/en/latest/reference/commands/mrview.html).

Active sessions fill the browser window; the selection form remains a dialog. The MrView-specific noVNC page adds native zoom buttons, browser fullscreen, and trackpad pinch translation (Ctrl+wheel for Chromium/Firefox, gesture events for Safari). Ordinary scrolling remains available for slice navigation. Desktop scaling fits the available space and requests remote resizing where supported. Deploy `abcd-novnc` (`setup.js`, `mrview-web.js`, `mrview.html`, `mrview-gestures.js`) before the frontend and start a new session; this does not require an image rebuild. The worker serves a separate static-only web directory containing these assets and the installed noVNC core/vendor code, never task configuration or scene files. Physical Mac trackpad behavior still needs verification against a live remote desktop.

## ITK-SNAP combined sessions

**Visualize together** now opens a viewer menu. T1w + scalar tensor maps offers MrView and ITK-SNAP; T1w + masks/parcellations offers ITK-SNAP; combinations containing tracts offer MrView. Incompatible options are disabled. Both workflows require one base image (T1w or DWI) and one subject. T1w + DWI is supported, with T1w selected as the base by default; the base selector can reverse their roles. The ITK-SNAP setup dialog discovers compatible same-subject datasets, lets users choose the base file and additional images/segmentations, and retains selected-file sizes, capacity reporting, fullscreen desktop, and Stop session controls.

ITK-SNAP supports NIfTI (`.nii`, `.nii.gz`) from T1w, DWI, T2w, tensor scalar maps (FA/AD/MD/RD/ADC/CL/CP/CS), mask, and parc/parcellation datatypes, including `neuro/` names. Tensor coefficients, eigenvectors, MIF, tractography and arbitrary text label tables are not offered. T1w or DWI is the base; the other modality, T2w, and scalar tensor maps are additional images, and masks/parcellations are segmentations. Images must already be registered; the viewer does not align them. The launch command is one `itksnap -g BASE [-o IMAGE…] [-s SEGMENTATION…]` process.

The existing `/dataset/mrview/manifest` endpoint now accepts a `viewer` discriminator (`mrview` by default for backward compatibility, or `itksnap`). Warehouse saves it with the fixed selection, binds tokens to the corresponding task type, and returns a viewer-specific manifest audience. The worker validates that audience and the allowed roles/formats before preparing any files. The shared endpoint, `mrview_token`/`MRVIEW_SESSION_TOKEN`, cache settings and preflight filenames deliberately retain their existing names so the current Amaretti secret redaction and AWS Batch credential delivery apply unchanged. No Amaretti changes are required beyond the previously deployed combined-viewer support.

### ITK-SNAP deployment

1. Build and publish `brainlife/ui-itksnap:4.2.2-combo` from `docker/itksnap` in this repository (Linux amd64). The existing ordinary ITK-SNAP image is older and is not used for combined sessions. The image uses the official [ITK-SNAP 4.2.2 Linux release](https://sourceforge.net/projects/itk-snap/files/itk-snap/4.2.2/) and software OpenGL in TigerVNC, so it does not require a working GPU display.
2. Deploy `warehouse-next/api/lib/mrview-manifest.js` with the viewer validation/session changes.
3. Deploy `abcd-novnc` changes to `mrview-combo.js`, `review-options.js`, `mrview-web.js`, and `setup.js`. Include `itksnap.html` and `mrview-gestures.js`: ITK-SNAP uses its own noVNC page with fullscreen/exit controls, remote resizing, and pinch translation to native Ctrl+Up/Down zoom. It is served from a static-only web directory, with exact readonly data mounts and no task/config directory exposure. The image fits the native application window to the remote desktop and disables XFCE compositing for software rendering. For this viewer-control update, deploy `abcd-novnc` and rebuild/publish `brainlife/ui-itksnap:4.2.2-combo`, then start a new session; no frontend or Warehouse redeploy is needed.
4. Deploy the frontend after the image and backend changes. The old Warehouse cannot authorize segmentation layers.

Build locally with `docker build --platform linux/amd64 -t brainlife/ui-itksnap:4.2.2-combo docker/itksnap`. Publishing or deploying is a separate release step; these source changes do not deploy services.

Validation for this change: 25 focused frontend tests and 65 backend/worker/credential tests (including Docker isolation) passed; the production Vite bundle and targeted ESLint checks passed. The 4.2.2 image was built locally, and `python3 docker/itksnap/smoke-test.py` started a network-isolated desktop with synthetic base/overlay/two-segmentation inputs and verified readonly data mounts. Desktop and mobile modal layouts were checked in Chrome. Full-repository TypeScript checking still reports existing errors outside the changed files. A deployed end-to-end session with real project data remains a rollout check.

### ITK-SNAP segmentation compatibility

Before creating a viewer session, Warehouse checks the selected base and segmentation NIfTI headers. It returns advisory warnings for different dimensions, voxel spacing, orientation, or origin, and files whose 3D geometry cannot be verified. Geometry warnings do not block session issuance or worker resolution; storage/access failures still do. It reads at most 64 KiB of each compressed or uncompressed file through the authorized storage client, pinned to the object version/ETag. NIfTI-1 and NIfTI-2, either byte order, are supported. Header checks repeat when the worker resolves the session. Intensity overlays are not required to share the base grid.

Warnings appear during launch with file labels and reasons and remain visible above the desktop. Launch continues automatically; ITK-SNAP may still reject incompatible segmentations. This checks header geometry, not the correctness of anatomical registration. Images are never automatically transformed or resampled. Deploy both `brainlife-lite` (warning presentation) and `warehouse-next` (advisory checks, including the new `api/lib/itksnap-grid.js`). No additional Docker or worker update is needed for this check.

For FreeSurfer parcellations, the conventional anatomical reference is `mri/T1.mgz` inside the corresponding FreeSurfer output. The current combo picker accepts NIfTI `anat/t1w` datasets, not a FreeSurfer directory or MGZ file. Convert and import that anatomical reference as NIfTI to use it as a combo base; conversion alone does not register it to a different T1w space.

Each selected ITK-SNAP mask or parcellation dataset offers an **Open selected files as** segmented control inside its file card. **Segmentation** is selected by default; **Additional image** uses the existing overlay role (`-o`). The choice applies to all selected NIfTI files in that dataset. Segmentation mode uses `-s` with the segmentation grid compatibility check. Additional images still need appropriate spatial registration, but do not require an identical voxel grid. Deploy `warehouse-next` before `brainlife-lite` for this option. No Docker rebuild or `abcd-novnc` runtime change is required.

### DWI combinations

Both viewers accept `dwi` and `neuro/dwi` as a base or additional image. ITK-SNAP supports DWI + T1w, T2w, scalar tensor maps, masks, and volumetric parcellations. MrView supports DWI + T1w, scalar tensor maps, and `track/tck`; tracts remain unavailable in ITK-SNAP. Selection still requires one subject and at least two compatible datasets. The table allows one T1w and/or one DWI dataset, with optional compatible layers. The dialog chooses exactly one base file, and changing the base resets file choices to avoid retaining invalid multiple-base selections.

DWI loads as the original series with native viewer volume controls, supported by ITK-SNAP 4.2.2 ([release notes](https://github.com/pyushkevich/itksnap/blob/master/ReleaseNotes.md)). The first volume is not assumed to be b=0. No b-value/b-vector sidecars are selected or staged, no b=0 image is synthesized, and no registration is performed. For segmentation compatibility, Warehouse compares the first three dimensions and spatial transforms of a 4D base against each 3D segmentation; the volume dimension does not cause an unverifiable-geometry warning. Segmentation files remain subject to the single-volume check.

Deploy the updated Warehouse `mrview-manifest.js` and `itksnap-grid.js` and the worker `mrview-combo.js` before this frontend. The existing combined-viewer images and manifest protocol are retained. Automated selection, role-switching, authorization, spatial-grid, and worker launch tests cover these additions; a live session with real DWI remains a deployment check.


## Tract bundles (`tcks`)

MrView also accepts `tcks` / `neuro/tcks` (datatype `5dcf0047c4ae28d7f2298f48`) with T1w or DWI and optional scalar tensor maps. The file picker lists individual `.tck` files, including nested `tracts/` paths, and lets users deselect bundles before launch. Non-tract metadata files are excluded. These datasets remain unavailable in ITK-SNAP.

Deploy the Warehouse `api/lib/mrview-manifest.js` datatype update before this frontend. Existing recursive file inventory, selected-object authorization, worker tract loading, and viewer image support multiple bundles without changes. A live session on the linked projects remains a deployment check.


## CSD combinations

MrView supports `csd` / `neuro/csd` with T1w or DWI, or with a tensor scalar map as the background when anatomy is absent. The base selector allows choosing the scalar file (FA is preferred initially); tensor coefficients and eigenvectors are excluded. With T1w as the base, tensor scalar maps remain selectable overlays.

The CSD section selects individual `lmax<number>.nii[.gz]` or `lmax<number>.mif[.gz]` files. These load using MrView's `-odf.load_sh`, not scalar overlays. `response.txt` is metadata and is not loaded. CSD remains unavailable in ITK-SNAP. Images must already be spatially aligned; this viewer does not register them.

Deploy the updated `abcd-novnc/mrview-combo.js` and Warehouse `api/lib/mrview-manifest.js` before this frontend. The existing MrView 5.2 image supports ODF loading; no image rebuild or S3 mount changes are required. Automated tests cover picker selection, scalar-base filtering, manifest authorization, and generated startup commands; live CSD rendering remains a deployment check.
