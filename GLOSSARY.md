# Publications

How Brainlife users find and browse publications: the views that list them and the ways to narrow those lists.

## Language

**My Publications**:
The publications the signed-in user authored, contributed to, or created.
_Avoid_: Mine, my research

**Public Publications**:
All non-removed publications visible to the community.
_Avoid_: Research page, all publications

**Removed publication**:
A publication marked as removed. It is hidden from both My Publications and Public Publications.
_Avoid_: Deleted publication

**Publication filters**:
The shared set of ways to narrow a list of publications: text search, sort order, and selections by author, tag, datatype, and app.
_Avoid_: Research filters

## Code layers

The `src/` layers from [ADR 0011](docs/adr/0011-domain-layout.md). The import rules between them are in `AGENTS.md` and checked by `npm run lint`.

**App**:
The shell in `src/app`: entry, routes, theme, shared axios client, auth, route guards and the navigation.

**Feature**:
A page area in `src/features/<Feature>`: its pages and the pieces only it uses. A feature never imports another feature.

**Domain**:
Everything about one backend resource in `src/domains/<entity>`: types, queries, write hooks, helpers and the entity UI that two or more features share.

**Composite**:
UI about two or more entities at once, used by two or more features, in `src/composites`.

**UI**:
Components that know no entity, in `src/ui`.

**Lib**:
Pure generic functions and hooks that know no entity and no UI, and the plain axios client, in `src/lib`.

## Features

One entry per folder in `src/features`. Each entry names the screen or domain that the feature owns.

**Admin**:
The site admin page at `/admin`, with tabs to switch to another user, generate a JWT, manage validation engine teams and subject mappings, and preview MUI. The MUI tab is a gallery of MUI components and theme colors for checking theme changes.

**AppSettings**:
The app settings form at `/apps/:appId/settings`, where an app's details, inputs, outputs and configuration are edited.

**Apps**:
The app catalog at `/apps` and one app's page with its overview and processes tabs.

**Assistant**:
The Skai chat assistant at `/skai`, and the read-only shared conversations at `/skai/shared/:shareToken`.
_Avoid_: Skai as a code name. The UI says Skai, and the code says Assistant.

**BossDB**:
Browsing BossDB datasets: the search page at `/public-datasets/bossdb` and one dataset's overview and data tabs.
_Avoid_: confusing with DANDI and EMBER, which own the same screens for their archives.

**Collection**:
One curated collection from the brainlife dataset library at `/public-datasets/library/:collectionId`, with its overview and data tabs.
_Avoid_: confusing with Collections, the library's search page.

**Collections**:
The dataset library search page at `/public-datasets/library`, which lists curated collections and filters them by name and datatype.
_Avoid_: confusing with Collection, the page for one collection.

**CompetitionReview**:
The competition review tab of a project. Reviewers compare PSOCT and DMRI submissions against reference images in a viewer, optionally blind. Only projects with a configured competition show the tab. CompetitionReview owns that configuration: the submissions, subjects and reference images for each project.

**DANDI**:
Browsing DANDI Archive datasets: the search page at `/public-datasets/dandi` and one dandiset's overview and data tabs.
_Avoid_: confusing with BossDB and EMBER, which own the same screens for their archives.

**Datatypes**:
The datatype catalog at `/datatypes` with public, popular and my-datatype lists, one datatype's page, and its settings form (the `Settings` section).
_Avoid_: confusing with the shared `Datatype` and `DatatypeChip` components, which render one datatype anywhere in the app.

**EMBER**:
Browsing EMBER datasets: the search page at `/public-datasets/ember` and one dataset's overview and data tabs.
_Avoid_: confusing with BossDB and DANDI, which own the same screens for their archives.

**Error**:
The not-found page at `/notfound` and the not-allowed page at `/notallowed`.

**Hub**:
The signed-in user's home page at `/dashboard`, with stat tiles, cards for projects, apps, resources, datatypes and recent runs, and the Skai side panel.
_Avoid_: confusing with the stat tiles and cards on ProjectOverview, which show one project.

**Organization**:
The page for one center or lab at `/organizations/:organizationId`, with its header (name, kind, link to its center) and a Protocols tab that lists the organization's imaging protocols, opens them in the protocol viewer, and lets editors create, rename and copy them. The same folder holds the `/organizations` list page that groups the user's organizations into Centers and Labs.
_Avoid_: confusing with Project, which belongs to a lab.

**Project**:
The page for one project at `/projects/:projectId`, with its header and tabs, and the project settings page at `/projects/:projectId/settings`. Each tab's content belongs to its own Project feature.
_Avoid_: confusing with Projects, the project list.

**ProjectAnalyses**:
The analysis tab of a project, which lists the project's Jupyter notebooks and creates, edits and opens them.

**ProjectData**:
The data tab of a project at `/projects/:projectId/data`, with the dataset table, its filters and navigation context, and the actions on selected datasets. One action is the "Visualize together" dialog, which opens MrView with one subject's T1w or DWI image plus compatible tensor maps and tracts. CompetitionReview opens the same viewer for a different job: reviewing competition submissions.
_Avoid_: confusing with ProjectDataS3, the file browser for projects stored in S3.

**ProjectDataS3**:
The S3 file browser of a project at `/projects/:projectId/data-s3`. It previews files in image and volume viewers, downloads them, and maps them to datatypes.
_Avoid_: confusing with ProjectData, the dataset table.

**ProjectOverview**:
The default tab of a project, which shows the project's description and readme, its stat tiles, overview band, resource cards, and a participants card with the subjects' phenotypes.
_Avoid_: confusing with ProjectOverviewEdit, which is not used.

**ProjectOverviewEdit**:
Six edit fields for a project's avatar, name, description, readme, access policy and participant info. Nothing imports them.
_Avoid_: confusing with the settings components in Project, which the project settings page uses.

**ProjectProcessEditor**:
The editor for one process at `/projects/:projectId/processing/processes/:instanceId/editor`. The user lays out apps and data in a flowchart and configures each app's inputs, outputs and settings.
_Avoid_: confusing with ProjectProcessingPipeline, which sets up automation rules for the whole project.

**ProjectProcessing**:
The processing tab of a project at `/projects/:projectId/processing`. It holds the Summary, Processes and Pipeline sub-tabs and their shared navigation context, and each sub-tab's content is its own feature.
_Avoid_: confusing with ProjectProcessingSummary, ProjectProcessingProcesses and ProjectProcessingPipeline, the sub-tabs.

**ProjectProcessingPipeline**:
The Pipeline sub-tab of processing. It shows the project's automation rules and groups as a graph, and owns the dialogs that add and edit rules, the graph layout and the rule log views.
_Avoid_: confusing with ProjectProcessEditor, which edits one process.

**ProjectProcessingProcesses**:
The Processes sub-tab of processing. It owns the table of processes and the side panel that shows a task's setup, runs, results and files.

**ProjectProcessingSummary**:
The default Summary sub-tab of processing. It lists what needs action, helps the user resolve ambiguous input cases, and shows run and resource cards.

**Projects**:
The project list at `/projects`, with my-project and public-project views and their filters.
_Avoid_: confusing with Project, the page for one project.

**PublicDatasets**:
A landing page that links to each public dataset source: the library, DANDI, EMBER and BossDB. Nothing imports it.
_Avoid_: confusing with PublicDatasetsAggregate, which owns `/public-datasets`.

**PublicDatasetsAggregate**:
The public datasets page at `/public-datasets`, which searches the library, DANDI, EMBER and BossDB in one list.
_Avoid_: confusing with PublicDatasets, which is not used.

**PublicationPage**:
One publication's public page, including its dataset file browser and downloads, and the visualization viewer at `/pub-view`.
_Avoid_: confusing with PublicationsPage, the list in Publications.

**Publications**:
The publications list at `/publications` and a project's publications tab. Its terms are in the Language section above.

**PublicationSettings**:
The settings page for one publication at `/publications/:publicationId/edit`: details, appearance, data groups and releases.

**Resources**:
Compute resources: the resource list at `/resources`, one resource's page with its overview and processes tabs, and the resource settings form.

**ValidationEngine**:
The validation engine at `/validation-engine`, with the leaderboard, benchmark heatmaps, score distributions and history for submitted methods.

## Domains

One entry per folder in `src/domains`. Each entry names the backend resource and what the folder owns. Warehouse, Amaretti, auth and the assistant API are brainlife's own APIs.

**app**:
Apps from warehouse `app/`: the app model, its queries and create, update and delete hooks, the app edit draft, and the app selectors and cards.

**assistant**:
Skai chat sessions from the assistant API: the wire model, sessions, sharing, feedback and job cancelling, the chat state hook, the job status bar, and the panel and reasoning-panel helpers that the chat UI and the Assistant feature use. The message components are in `assistantChat`.

**assistantChat**:
The Skai chat UI, which has no endpoint of its own: the message components (text, reasoning, plan, plot, form, visualization and feedback), the chat content, the markdown renderer, the composer hook, and the assistant context they read.

**awsBatch**:
AWS Batch runs from Amaretti: a task's batch job and its CloudWatch logs, and download links for a batch run's output files.

**bossDB**:
BossDB datasets: the collections catalog from a BossDB metadata snapshot on S3, and channel counts and resource queries from the BossDB metadata API. Holds the model and queries for collections and channels.

**citation**:
Citations for a DOI from warehouse `pub/doi`, and the button that copies one.

**collection**:
Datalad collections from warehouse `datalad/`: the dataset library's collections, their versions and datasets, and the hook that imports a collection into a project.

**compliance**:
Protocol compliance reports from warehouse `project/:id/compliance` and `compliance/`: the report list and one report, and the hook that accepts or rejects one.

**dandi**:
Dandisets from the DANDI Archive API: the model and queries for dandisets, versions and assets, the datatype mapping for their files, and the version detail pieces shared by DANDI and EMBER.

**dashboard**:
A project's dashboard summary from warehouse `dashboard/:projectId/summary`: datatype coverage and the cards it can show.

**dataset**:
Datasets from warehouse `dataset/`: the model, queries, and hooks that update, archive, delete, copy, stage and register datasets (staging also reads Amaretti `task/`), plus dataset provenance and visualization file helpers.

**datasetViewer**:
The dataset viewer dialog, opened from several features. It owns no endpoint: it reads files of datasets, tasks, DANDI and EMBER assets and picks a visualizer for each.

**datatype**:
Datatypes from warehouse `datatype/`: the model, queries, create and update hooks, compatibility and display helpers, and the datatype chips, selectors and cards.

**ember**:
EMBER datasets from the EMBER Archive API, which has the same shape as DANDI's. It holds the queries only and reuses the `dandi` model.

**ezbids**:
ezBIDS conversion sessions from the ezBIDS API, and the hook that imports a finished session into a project through Amaretti.

**instance**:
Amaretti instances (processes): the instance and task models, queries, create, update and delete hooks, the process editor graph, and the dialogs that create a process.

**openNeuro**:
OpenNeuro snapshot sizes from the OpenNeuro GraphQL API, and the complete public catalogs of DANDI and EMBER used by the public dataset search, with datatype names from warehouse `datatype`.

**organization**:
Labs and centers from auth `organization/` and warehouse `organization/:id/summary` and `path`: the model, roles, the path from center to lab, and the trail UI.

**pipeline**:
Standard pipelines from warehouse `pipeline/standard`, their queries and mutations, and the graph model that draws a project's rules (the graph code itself is in ProjectProcessingPipeline).

**project**:
Projects from warehouse `project/`: the model, queries, create, update and delete hooks, privileges, participants, subjects and comments, and the project selectors.

**protocol**:
Imaging protocols from warehouse `protocol/` and `project/:id/protocols`: queries, create, update, copy and set-on-project hooks, and the protocol viewer.

**publication**:
Publications from warehouse `pub/`: the model, queries, create and update hooks, and storage and download helpers.

**resource**:
Compute resources from Amaretti `resource/`: the model, queries, create, update, delete and test hooks, and the resource cards.

**rule**:
Pipeline rules from warehouse `rule/` and `rule/log`: the rule and pipeline models, create, update and delete hooks, rule logs, and the processing summary's needs-action list.

**table**:
Project tables such as participants.tsv from warehouse `table/:projectId`: the table list and its rows.

**task**:
Amaretti tasks from `task/` and `taskevent/`, plus warehouse `dataset/stage` and `dataset/mrview/manifest`: the task status enum and status colors, queries, the create, rerun, stop, update and delete hooks, and the hook that loads task events. It also holds the dashboard run cards and their hooks, the product model and the product and validator-result display, and the viewer helpers. The side panel for one task run is in `taskRun`.

**taskDiagnostic**:
A task run's diagnostics from Amaretti `task/:id/...`: the summary, file list, preview and download, and the hook that loads them.

**taskFile**:
Files of a task from Amaretti `task/ls` and `task/download`, and a project's S3 files from warehouse `files/:projectId`: listing, preview, download, and checking the size of a selection of S3 files.

**taskRun**:
The side panel for one task run, which has no endpoint of its own: the status icon, the run, config, history, log and file tabs, AWS Batch output, diagnostics, the file browser with its row helpers and styles, and the stop, rerun and delete buttons. It reads the `task`, `instance`, `app`, `taskFile`, `taskDiagnostic` and `awsBatch` domains.

**user**:
Users from auth: profiles, the profile update hook, JWTs, and the avatar and user selector components.

**validation**:
The validation engine from warehouse `validation-engine` and auth `engine-teams`: the image review model, queries and the submission upload. The leaderboard, history and submission logic is in ValidationEngine.
