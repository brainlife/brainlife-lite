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

## Features

One entry per folder in `src/features`. Each entry names the screen or domain that the feature owns.

**Admin**:
The site admin page at `/admin`, with tabs to switch to another user, generate a JWT, manage validation engine teams and subject mappings, and preview MUI. Its engine tabs use ValidationEngine's API client.

**Apps**:
The app catalog at `/apps`, one app's page with its overview and processes tabs, and the app settings form.

**Assistant**:
The Skai chat assistant at `/skai`, and the read-only shared conversations at `/skai/shared/:shareToken`. Hub's Skai side panel embeds its provider, chat view and prompt form.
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

**CompatibleViewer**:
The "Visualize together" dialog on the ProjectData table. It opens MrView with one subject's T1w or DWI image plus compatible tensor maps and tracts.
_Avoid_: confusing with CompetitionReview, which opens the same viewer to review competition submissions.

**CompetitionReview**:
The competition review tab of a project. Reviewers compare PSOCT and DMRI submissions against reference images in a viewer, optionally blind.

**DANDI**:
Browsing DANDI Archive datasets: the search page at `/public-datasets/dandi` and one dandiset's overview and data tabs. EMBER, BossDB and Collection import its components, and EMBER also imports its datatype mapping and table-state helpers.
_Avoid_: confusing with BossDB and EMBER, which own the same screens for their archives.

**Datatypes**:
The datatype catalog at `/datatypes` with public, popular and my-datatype lists, one datatype's page, and its settings form.
_Avoid_: confusing with the shared `Datatype` and `DatatypeChips` components, which render one datatype anywhere in the app.

**EMBER**:
Browsing EMBER datasets: the search page at `/public-datasets/ember` and one dataset's overview and data tabs.
_Avoid_: confusing with BossDB and DANDI, which own the same screens for their archives.

**Error**:
The not-found page at `/notfound` and the not-allowed page at `/notallowed`.

**Hub**:
The signed-in user's home page at `/dashboard`, with stat tiles, cards for projects, apps, resources, datatypes and recent runs, and the Skai side panel. ProjectDashboard and ProjectProcessingSummary also render its cards, so a card change shows up on those screens.
_Avoid_: confusing with ProjectDashboard, which shows one project.

**MuiPreview**:
A gallery of MUI components and theme colors for checking theme changes. It has no route, and Admin shows it as a tab.

**Organization**:
The page for one center or lab at `/organizations/:organizationId`, with its header (name, kind, link to its center) and a Protocols tab that lists the organization's imaging protocols, opens them in the protocol viewer, and lets editors create, rename and copy them. The same folder holds the `/organizations` list page that groups the user's organizations into Centers and Labs.
_Avoid_: confusing with Project, which belongs to a lab.

**Project**:
The page for one project at `/projects/:projectId`, with its header and tabs, and the project settings page at `/projects/:projectId/settings`. Each tab's content belongs to its own Project feature.
_Avoid_: confusing with Projects, the project list.

**ProjectAnalyses**:
The analysis tab of a project, which lists the project's Jupyter notebooks and creates, edits and opens them.

**ProjectDashboard**:
The stat tiles, overview band, resource cards and Participants card (participants.tsv and phenotype tables) for one project. It has no route, and ProjectOverview renders it.
_Avoid_: confusing with Hub, the user's home page, whose cards ProjectDashboard reuses.

**ProjectData**:
The data tab of a project at `/projects/:projectId/data`, with the dataset table, its filters and navigation context, and the actions on selected datasets. ProjectProcessEditor's add-data modal reuses the table and context, and Datatypes, Collection, ProjectProcessingSummary and the public dataset features import its hooks and helpers.
_Avoid_: confusing with ProjectDataS3, the file browser for projects stored in S3.

**ProjectDataS3**:
The S3 file browser of a project at `/projects/:projectId/data-s3`. It previews files in image and volume viewers, downloads them, and maps them to datatypes.
_Avoid_: confusing with ProjectData, the dataset table.

**ProjectOverview**:
The default tab of a project, which shows the project's description and readme and renders ProjectDashboard.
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
The Pipeline sub-tab of processing. It shows the project's automation rules and groups as a graph, and owns the dialogs that add and edit rules.
_Avoid_: confusing with ProjectProcessEditor, which edits one process.

**ProjectProcessingProcesses**:
The Processes sub-tab of processing. It owns the table of processes and the side panel that shows a task's setup, runs, results and files.

**ProjectProcessingSummary**:
The default Summary sub-tab of processing. It lists what needs action, helps the user resolve ambiguous input cases, and shows run and resource cards from Hub.

**Projects**:
The project list at `/projects`, with my-project and public-project views and their filters.
_Avoid_: confusing with Project, the page for one project.

**PublicDatasets**:
A landing page that links to each public dataset source: the library, DANDI, EMBER and BossDB. Nothing imports it.
_Avoid_: confusing with PublicDatasetsAggregate, which owns `/public-datasets`.

**PublicDatasetsAggregate**:
The public datasets page at `/public-datasets`, which searches the library, DANDI, EMBER and BossDB in one list. The source features import its navigation helpers.
_Avoid_: confusing with PublicDatasets, which is not used.

**Publications**:
The publications list at `/publications`, one publication's page and settings, a project's publications tab, and the visualization viewer at `/pub-view`. Its terms are in the Language section above.

**Resources**:
Compute resources: the resource list at `/resources`, one resource's page with its overview and processes tabs, and the resource settings form.

**ValidationEngine**:
The validation engine at `/validation-engine`, with the leaderboard, benchmark heatmaps, score distributions and history for submitted methods. Admin imports its API client.
