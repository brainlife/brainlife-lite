# Archive metadata standardization and interoperability

Reviewed 2026-09-15. Status: proposal grounded in code inspection, public API responses, and upstream schemas. No application behavior changed.

The accompanying [evidence manifest](archive-metadata-review-evidence.json) records sampled version URLs, response hashes, schema titles, and observed counts. It is a compact audit record, not a full raw-response fixture corpus.

**Backend review update:** the subsequent [three-repository review](archive-three-repo-review.md) verifies existing Warehouse resolution, access refresh, coordinate-frame persistence, deduplication, and Amaretti reference execution support. Its confirmed gaps and implementation order take precedence over the initial frontend-only sequencing below. The shared contract should extend `storage_config` → staged `source` → consuming `_inputs[].source`.

## Recommendation

Build a small, versioned metadata contract at the existing external-data registration boundary. Share DANDI/EMBER metadata queries and enrich BossDB channels through its data and metadata APIs. Preserve source identity and metadata while users assemble data from these archives in Brainlife projects.

The first deliverable is a user creating or choosing a Brainlife project, browsing source datasets/collections, selecting assets/channels, and adding them with consistent metadata for visualization and analysis. Source archive projects are not canonical entities or an ingestion requirement. Dataset/collection selection expands to an explicit, version-aware asset/channel selection. Global search, source-project synchronization, and cross-archive deposition are outside this implementation scope.

## 1. What we have today

| Area | Code evidence | Consequence |
| --- | --- | --- |
| BossDB discovery | `src/hooks/bossDBQueries.ts`, `vite.config.ts`: catalog snapshot from `bossdb-metadata-snapshot.s3.amazonaws.com/mongo-data.json` | This is a project-oriented presentation catalog, despite the local `IBossDBCollection` name. It is not the complete scientific metadata model. |
| BossDB data | `src/features/BOSSDB/BossDBDetailPage.tsx`: data API collection → experiment → channel queries | Useful hierarchy exists, but channel typing includes only name, type, and datatype. |
| BossDB identity | `BossDB.helpers.ts`: picks the first location/collection root | Projects can reference multiple collections; the canonical adapter must preserve all explicit links. |
| DANDI | `src/hooks/dandiQueries.ts`, `src/models/Dandi.model.ts` | Version details are fetched but only a subset is typed. Asset projection retains ID, path, size; full asset metadata is not fetched there. |
| EMBER | `src/hooks/emberQueries.ts`, `src/models/Ember.model.ts`, `EMBERDetailPage.tsx` | Dataset summaries are typed; asset paging exists inside the component and eagerly follows every page. No rich version/asset metadata adapter. |
| Existing interoperability | `src/hooks/useRegisterVirtualDatasets.ts` | Already registers DANDI/EMBER assets and BossDB channels through three external-dataset backend endpoints. This is the natural integration boundary. |
| Internal metadata | `src/models/Dataset.model.ts` | `meta` is open-ended; `storage_config` mixes a string index signature with structured fields. Consumers cast nested `locator` and `access` values. |
| Visualization/provenance | `src/domains/datasetViewer/VisualizeDatatypeButton.tsx`, `src/composites/DatasetProvenanceGraph/DatasetProvenanceGraph.tsx` | Source identity and data access already matter to users; provider-specific conditions can eventually consume typed capabilities. |

The backend handlers are in the adjacent `warehouse-next/api/controllers/dataset.js`. The follow-up review confirms server-side resolution and destination write checks, with specific gaps in unique-index semantics, partial-batch reporting, accepted formats, and retained metadata. `amaretti-next` already supports reference tasks/dependencies.

## 2. Upstream findings verified with live reads

### BossDB

Read the [catalog snapshot](https://bossdb-metadata-snapshot.s3.amazonaws.com/mongo-data.json), [OpenAPI schema](https://api.metadata.bossdb.org/openapi.json), and metadata API project, experiment, and channel lists.

- The snapshot contained 65 entries. Nonempty-field counts: DOI 61, species 64, brain location 52, locations 61, experiments 60, publications 61. These are presence checks, not semantic quality or validity scores.
- Snapshot `experiments[]` includes coordinate frames with axis bounds, voxel sizes, and units. `IBossDBCollection` does not declare this field. Type annotations do not remove response fields, but the app does not explicitly model this information.
- The metadata service returns `{count, data, schema, endpoints, server_time}`; individual records wrap fields under `attributes`, alongside resource `type` and internal `id`. Do not parse these as the lowercase snapshot objects.
- Returned schema titles were `Project_v2_3`, `Experiment_v2_2`, and `Channel_v2_2`. `/api/latest` is an API alias, not a record schema version.
- Rich fields include taxonomy IDs, contributors, licenses, funding, imaging modalities, anatomical descriptions, coordinate frames, and channel types. Model numeric storage dtype separately from the metadata API's semantic `DataType`.
- Dataset DOI (`DOI`) and paper DOI (`PublicationDOI`) are distinct. For example, project `nguyen_thomas2022` supplied `10.60533/BOSS-2022-9RSJ` and a separate Nature paper DOI.
- An experiment sample had a coordinate frame but null `ImageResolution`. Metadata presence is not guaranteed at each hierarchy level.

Use the rich metadata API for scientific description, the snapshot as a presentation/fallback source, and the data API/storage descriptors for verified access and array geometry. Preserve disagreements. A metadata `Version` integer does not by itself establish immutable data revision semantics.

### BossDB channel enrichment for registration

The linked [Get Channel reference](https://docs.theboss.io/reference/info-channel) documents `GET /v1/collection/{collection}/experiment/{experiment}/channel/{channel}/`. Its response example includes description, experiment, numeric `datatype`, channel `type`, `base_resolution`, `default_time_sample`, `sources`, `related`, `downsample_status`, and creator. The documented sample omits `name`; retain the requested channel identifier instead of depending on a response name.

The documentation makes resolution availability conditional on downsampling state. `NOT_DOWNSAMPLED`, `IN_PROGRESS`, and `FAILED` allow base-resolution access; `DOWNSAMPLED` enables higher levels. A failed downsampling job therefore does not necessarily make the channel unusable. Bound supported levels using experiment hierarchy information and actual service capabilities; do not assume every integer above the base is valid.

Proposed enrichment: fetch the selected channel, its experiment, and the referenced coordinate frame; join scientific metadata by exact source identity. Preserve `sources` and `related` as distinct relationships, resolving local names in the correct experiment context. Retain native channel type, especially `annotation`, before any viewer-specific interpretation. Persist operation-specific capabilities and recheck access at use time.

### DANDI and EMBER-DANDI

Public list, version, asset-list, and individual asset metadata endpoints returned HTTP 200 for the sampled records:

| Instance | Dataset/version | Dataset schema | Sample asset schema |
| --- | --- | --- | --- |
| DANDI | `000003/0.260218.2052` | `0.6.0` | `0.4.4` |
| DANDI | `000004/0.220126.1852` | `0.6.0` | Not sampled |
| EMBER | `000207/0.260311.2202` | `0.7.0` | `0.7.0` |
| EMBER | `000265/draft` | `0.7.0` | Not sampled |

Endpoints: `GET /api/dandisets/`, `GET /api/dandisets/{id}/versions/{version}/`, `GET /api/dandisets/{id}/versions/{version}/assets/`, and `GET /api/assets/{asset_id}/`, on each instance host.

The same transport shape supports a shared client. Schema versions must be handled **per record**, including assets within a dataset. Release-specific [0.6.0](https://raw.githubusercontent.com/dandi/schema/master/releases/0.6.0/dandiset.json) and [0.7.0](https://raw.githubusercontent.com/dandi/schema/master/releases/0.7.0/dandiset.json) dataset schemas were fetched; the older asset schema was identified from its response, not validated in this review.

Concrete details:

- Version metadata supplies description, contributors, licenses, related resources, and `assetsSummary` scientific facets that the current summary models omit.
- Individual asset metadata supplies `encodingFormat`, `contentSize`, typed digests, `contentUrl`, participant species under `wasAttributedTo`, and sessions/activities under `wasGeneratedBy`.
- EMBER dataset identifiers use `EMBER-DANDI:`. Its sampled asset still uses `dandiasset:` and `dandi:` vocabulary terms. Infer archive identity from the configured source instance, not those vocabulary prefixes.
- `about` is generic: the EMBER wearables example contains “Neurodata Without Borders,” whereas a DANDI example contains “Medial Temporal Lobe.” Never map all `about` entries to anatomy.
- EMBER `000265/draft` reported 7 assets and 79,225,975 bytes in the dataset summary; version `assetsSummary` reported 6 files and 33,914,992 bytes; the asset-list endpoint reported 7. Preserve both observations and flag the discrepancy; this review does not establish its cause.
- The sampled wearables data is explicitly synthetic and has an “Unidentified” taxonomy term. Never guess human species from wearable modality.

These samples demonstrate shape and edge cases, not archive-wide coverage, exact version parity, or all format support.

### Scope of source grouping metadata

Source catalog descriptions, licenses, and citations can enrich selected data when their applicability is established. The separate EMBER project schema reviewed earlier is background research only; building its adapter or synchronizing source archive projects is not part of this plan. The destination project is always a Brainlife project.

## 3. Proposed common model

Use JSON Schema for the canonical registration result and generated TypeScript types. Keep native payloads alongside normalized records so mapping changes can be replayed without information loss. The concepts below can be nested fields and references on a registered Brainlife dataset; they do not require a new entity service or graph database:

| Entity | Meaning and archive mapping |
| --- | --- |
| Brainlife project | Existing destination workspace, identified by the registration request’s `project` field. |
| Source grouping | DANDI/EMBER dandiset or BossDB collection, retained as selection context, citation context, and part of the source locator. |
| Revision | Explicit dataset version or observed mutable revision. A local snapshot hash is not an upstream published version. |
| Acquisition | Optional experiment/session grouping, including BossDB experiments. A scientific session can contain multiple assets; an NWB asset can describe multiple activities. |
| Data object | DANDI/EMBER asset or BossDB channel. Type distinguishes file, object store, volume, segmentation, etc. |
| Distribution | One access representation of a data object: download endpoint, object-store URI, precomputed volume, or cutout service. Multiple distributions can serve one object. |
| Relation | Typed edge such as part-of, described-by, derived-from, or related-to, with evidence. |

Use a tagged source locator rather than one overloaded path:

```ts
type SourceLocator =
  | { provider: 'dandi' | 'ember'; instance: string;
      dandiset: string; version: string; assetId: string }
  | { provider: 'bossdb'; instance: string;
      collection: string; experiment: string; channel: string };
```

The registration locator identifies a concrete asset or channel. Separate browse/selection types represent whole datasets or collections before expansion. Namespace identities by provider, instance, entity kind, native identifier, and revision where applicable. Keep asset identity separate from version membership, since an asset can belong to multiple versions. Scope participant/session identifiers to their source dataset unless a trusted crosswalk establishes broader identity.

Common fields:

- Identity and description: canonical ID, source locator, native kind, title, description, landing URL, typed identifiers.
- Attribution: contributors with roles/identifiers, funding, license assertions, citations and typed related resources.
- Science: organism terms, anatomy terms, approach, measurement technique, measured variables, data standards, optional acquisition/participant references.
- Lifecycle: publication state, upstream validation status, access status, source timestamps, revision mutability.
- Data access: distributions with protocol, format, media type, size, typed checksums, authentication requirement, and supported operations.
- Provenance/quality: source URL and field path, schema version, fetched time, mapping version, payload hash/reference, warnings, and native extensions.

A format such as NWB, a modality such as electrophysiology, and a channel role such as segmentation occupy separate fields. None is interchangeable with a Brainlife datatype, which also implies application input requirements.

## 4. Field crosswalk and mapping rules

| Canonical field | DANDI / EMBER-DANDI | BossDB rich metadata / snapshot |
| --- | --- | --- |
| title, description | Version `name`, `description` | `Title`/`Name`, `Description`; snapshot `name`, `description[]`/`blurb` fallback |
| dataset identifiers | `identifier`, `id`, `doi` | `ID`, `DOI`; snapshot `id`, `doi` |
| scientific species | `assetsSummary.species`; asset participant `species` | `Taxonomy.TaxonomyID` or taxonomy list; `Species` label fallback |
| anatomy | Typed/curated `about` only; richer acquisition/file metadata when available | `ImageLocation`/`ImageLocations`; snapshot `brainloc` text |
| technique, modality | `approach`, `measurementTechnique`, summary counterparts | `ImagingModalities`, `ImagingModalityGeneral`, `ImagingModalitySpecific` |
| contributors, funding | `contributor`, roles, funder organizations/awards | `Creator`, `Contributors`, `Funding` |
| licenses | `license` | `License.Rights`, `Rights_URI`; absent from snapshot model |
| publication relations | `relatedResource` with relation and resource type | `PublicationDOI`, `Publications`; snapshot `publications` |
| counts and bytes | Operational version summary and asset-list count; retain `assetsSummary` separately | No universal equivalent for volume byte count |
| revision | Dataset `version`; asset digest and membership | Native `Version` plus observation hash; data immutability unverified |
| spatial geometry | Format-level descriptor if present; not assumed from dataset summary | Coordinate frame plus voxel size/unit and validated data descriptor |
| access | `embargo_status`, metadata `access`, actual endpoint result | `Public` at relevant entity; actual access capability |

Rules that prevent misleading equivalence:

1. Normalize known taxonomy IDs to stable NCBI term URIs. Retain original label and source. Map free text only through a reviewed lookup; “Other” and “Unset” remain unresolved.
2. Preserve generic subject terms; map anatomy only when a term's meaning is established. Add curated anatomical vocabulary mappings after measuring coverage.
3. Normalize recognized SPDX licenses; retain unmapped license text. Do not fill missing values from schema defaults or assume a project license automatically applies to every child.
4. Distinguish missing, explicitly unknown, and not applicable. Empty arrays and strings are not proof of absence. Keep zero-byte objects valid.
5. Store geometry as named axes, bounds, unit, voxel spacing, resolution level, and optional transforms. Do not interpret snapshot `res` as voxel spacing. Confirm axis order and bound conventions against the data service before cutouts or conversions.
6. Treat publication state, validation status, access status, and availability as different concepts. An upstream `Valid` value does not mean published or universally accessible.
7. Preserve schema version on every record. Validate source schemas with their supported dialect/release and the canonical schema independently; do not silently upgrade historical data.
8. Rank assertions by purpose: asset endpoint for operational listing/counts, version metadata for citation, object-specific scientific metadata over inherited summaries. Record both sides of conflicts and indicate inherited fields.
9. Use explicit relationships for linking. A common paper DOI creates a related-publication edge, not dataset identity. Shared species, author names, or filenames never establish shared specimens or sessions.
10. Preserve digest algorithm labels. DANDI ETags, Zarr directory checksums, and SHA-256 are different; compare only compatible digests for the same representation.

## 5. Implementation architecture

```text
Archive dataset / asset / collection / channel APIs
                 |
       Source adapters + raw snapshots
                 |
      Version-aware validation and mapping
                 |
    Small canonical import contract + source evidence
                 |
      Existing source browsers / details / import preview
                 |
 Existing external registration -> Brainlife project data
                 |
        Capability-based viewer / workflow selection
```

Start with pure adapters in the frontend/shared package and authoritative resolution/persistence at registration in the backend. Fetch metadata on demand for browsing and selected imports. A persistent global catalog, harvesting service, and cross-archive search index are not prerequisites.

Suggested modules: `src/models/ArchiveMetadata.model.ts`, `src/lib/archives/{registry,dandiCompatible,bossdb,normalize,validation}.ts`, with shared query hooks. Registry entries define instance host, adapter, version policy, and verified capabilities. Source and instance must participate in cache keys.

Retain source metadata observations with registered datasets, inline or by reference according to existing backend storage conventions; send the UI normalized fields and source links. Track source paths for transformed/inherited/conflicting values. Cache immutable published records separately from drafts and mutable BossDB observations. Respect pagination, timeouts, bounded concurrency, retries/backoff, and partial-source failure. Record deletions/unavailability rather than silently retaining apparently current results.

Reuse the existing registration endpoints initially. Server-side registration should resolve a canonical locator, validate membership/access, persist a metadata observation, and deduplicate using source identity/revision semantics. Add `externalSource` as a structured contract rather than expanding string casts in `storage_config`. Project-local subject/session edits should be overlays with provenance; keep the archive's values recoverable.

### Small contract at the registration boundary

Keep the existing request shapes in `useRegisterVirtualDatasets.ts`: Brainlife `project` plus provider-specific asset/channel selection. The backend resolves those IDs into an authoritative normalized record; it must not trust client-supplied access URLs or scientific metadata as authoritative.

Each registered object needs six groups of fields:

1. **Source:** provider/instance and the concrete `SourceLocator` above.
2. **Description:** title/path, description, optional species/anatomy/technique, applicable license, and citations with source scope.
3. **Representation:** object kind, format/media type, optional numeric dtype, size/digests, and optional spatial/temporal descriptors.
4. **Access:** stable source endpoint or storage locator and verified viewer/workflow capabilities. Authentication secrets remain outside the metadata contract.
5. **Revision:** source dataset version when available, mutability, and fetched-at/source-payload hash. An observation hash identifies metadata, not an immutable volume.
6. **Provenance:** native metadata reference, source schema/mapping versions, explicit relationships, and missing/conflicting-field warnings.

Only identity and a valid source reference are universal requirements. Missing optional enrichment should produce an explicit unknown, not prevent otherwise valid registration. Enable individual operations only when their required format/geometry/access metadata is available.

Deduplication is scoped to the destination Brainlife project and source object identity/revision policy. Adding the same source object to a different Brainlife project must remain possible. For bulk selection, freeze the requested membership/version at preview or submission; show partial failures and make retries target failed objects. Preserve image/annotation associations without silently importing unselected channels.

## 6. What interoperability will mean

| Capability | Proposed scope | Requirement |
| --- | --- | --- |
| Browsing | Existing archive browsers and consistent import previews | Shared queries, paginated selection, source context |
| Provenance | Imported objects retain source grouping, citations, and channel/derivation relationships | Explicit identifiers and evidence |
| Registration | Add assets/channels through existing virtual registration | Typed locators, membership checks, revision/provenance persistence |
| Visualization | Select NWB, OME-Zarr, precomputed, etc. by verified distribution | Viewer capability and format metadata; provider alone is insufficient |
| Analysis | Select workflows by scientific/format requirements | Input compatibility checks, metadata completeness, and adapters where needed |
| Bulk selection | Add a dataset/collection’s selected contents to a Brainlife project | Resolve explicit object membership and report per-object outcomes |

A shared catalog cannot make NWB recordings and EM image volumes interchangeable. Even two volumes require compatible geometry and transforms for overlay. Behavior/neural co-analysis requires actual shared participant/session identity and time synchronization. A schema mapping alone establishes neither.

The contract is initially internal to Brainlife registration and its consumers. Portable catalog export can be considered when a concrete consumer needs it.

## 7. Phased delivery and acceptance criteria

### Phase 1 — Contract and evidence fixtures

Owner: integration/frontend engineer, with a metadata reviewer.

- Capture a representative public corpus: published/draft, mixed schema versions, missing metadata, catalog entries referencing multiple BossDB collections, multi-experiment/channel records, NWB, Zarr, and non-NWB EMBER assets.
- Commit minimal fixtures and source/schema hashes; define canonical schema v0.1, field crosswalk, unknown-value rules, and identity semantics.
- Correct source typings: nullable DANDI published version; optional draft DOI; BossDB experiments/geometry; full dataset/asset metadata; structured external locator/access types.
- Exit: deterministic adapters preserve source identity and unfamiliar fields; fixture tests cover namespace collisions, mixed schema releases, missing values, misleading `about`, and count conflicts.

### Phase 2 — Enrich the existing archive screens

Owner: frontend engineer.

- Share DANDI/EMBER version, asset, and metadata queries with instance-specific configuration and defaults. Replace EMBER's component-owned eager loading with paged hooks and explicit version selection.
- Add BossDB channel/experiment/coordinate-frame queries, scientific metadata enrichment, and preserve every selectable collection root. Do not remove the snapshot fallback until coverage is demonstrated.
- Show description, species, license, related publications, source version, and metadata warnings consistently.
- Resolve asset identity consistently as `asset_id || identifier`; never send a fallback file path as an asset ID. EMBER currently types `identifier` but selection falls back to path.
- Exit: the same normalized component works across all three sources, existing imports remain functional, and fields show their source when incomplete or contradictory.

### Phase 3 — Registration into Brainlife projects

Owner: backend engineer with frontend integration.

- Review existing external registration handlers; persist canonical source/provenance alongside existing dataset records and maintain compatibility with old registrations.
- Resolve bulk selections across all pages into explicit assets/channels; retain selected revision, source observations, and per-object success/existing/failure results. Reuse Brainlife project creation/selection and verify destination write privileges.
- Default DANDI/EMBER browsing to published-first with explicit draft inclusion. Capture draft observations at registration; revalidate membership if a draft changes during selection.
- Exit: one Brainlife project can contain selected objects from all three archives; repeat registration is idempotent under the agreed revision policy; individual failures are visible and retryable; unchanged source observations reproduce identical mappings.

### Phase 4 — Consistent project data, viewers, and workflows

Owner: metadata reviewer plus integration engineer.

- Make Brainlife project data, provenance displays, and viewers consume the typed contract. Add reviewed taxonomy/anatomy mappings and format-aware workflow eligibility as needed by actual imported data.
- Store derived outputs with typed source relations and execution provenance.
- Exit: imported data is consistently described and addressable inside Brainlife; no specimen identity is inferred from labels; geometry-dependent workflows reject incompatible/unknown geometry; unsupported formats retain their source access path.

Acceptance tests should include the observed EMBER count discrepancy; dataset/asset schema-version mismatch; a draft changing between listing and import; same numeric dataset IDs on different instances; multiple BossDB collection roots; missing license/resolution; expired access URLs; pagination and partial failures. Run relevant existing registration, DANDI navigation, BossDB query, and viewer tests when implementation changes those paths.

## 8. Decisions and remaining verification

Recommended defaults: preserve native metadata; published-first browsing; explicit draft import with an observation snapshot; no automatic cross-archive identity merges; backend-owned canonical persistence; staged frontend migration. Fix the confirmed contract mismatches in the three-repository review before broader enrichment.

Before production implementation, verify:

- Installed Warehouse index semantics, supported datatype/app definitions, and deployed versions of the three services; ownership and stored metadata are now documented in the follow-up review.
- BossDB revision/immutability guarantees, complete collection/experiment/channel selection, spatial bound conventions, and supported stable API version pinning.
- Full archive coverage and format capabilities, using a larger stratified sample. The live checks here downloaded metadata only, not scientific data, and performed no registration, transfer, or deposition.

The most valuable first implementation is **shared DANDI/EMBER metadata queries plus BossDB enrichment, feeding a small canonical contract at the existing registration boundary**. This yields usable interoperability before investing in a global index or data conversion.
