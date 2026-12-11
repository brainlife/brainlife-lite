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

One entry per folder in `src/features`. Each entry names the screen or domain that the feature owns. A new feature folder gets an entry here in the same pull request.

**Admin**:
The site admin page at `/admin`. Admins switch to another user and manage validation engine teams and subject mappings there. It also shows MuiPreview as a tab.

**Apps**:
The app catalog at `/apps`, one app's page with its overview and processes tabs, and the app settings form.

**Assistant**:
The Skai chat assistant at `/skai`, and the read-only shared conversations at `/skai/shared/:shareToken`. The UI calls it Skai. The code calls it Assistant.

**BossDB**:
Browsing BossDB datasets. It owns the search page at `/public-datasets/bossdb` and one dataset's overview and data tabs.
_Avoid_: confusing with DANDI and EMBER, which own the same screens for their archives.

**Collection**:
One curated collection from the brainlife dataset library at `/public-datasets/library/:collectionId`, with its overview and data tabs.
_Avoid_: confusing with Collections, the library's search page.

**Collections**:
The dataset library search page at `/public-datasets/library`. It lists curated collections and filters them by name and datatype.
_Avoid_: confusing with Collection, the page for one collection.

**CompatibleViewer**:
The "Visualize together" dialog on the ProjectData table. It opens MrView with one subject's T1w or DWI image plus compatible tensor maps and tracts.
_Avoid_: confusing with CompetitionReview, which opens the same viewer to review competition submissions.

**CompetitionReview**:
The competition review tab of a project. Reviewers compare PSOCT and DMRI submissions against reference images in a viewer, optionally blind.

**DANDI**:
Browsing DANDI Archive datasets. It owns the search page at `/public-datasets/dandi` and one dandiset's overview and data tabs. EMBER and BossDB import its components.
_Avoid_: confusing with BossDB and EMBER, which own the same screens for their archives.

**Datatypes**:
The datatype catalog at `/datatypes` with public, popular and my-datatype lists, one datatype's page, and its settings form.
_Avoid_: confusing with the shared `Datatype` and `DatatypeChips` components, which render one datatype anywhere in the app.

**EMBER**:
Browsing EMBER datasets. It owns the search page at `/public-datasets/ember` and one dataset's overview and data tabs.
_Avoid_: confusing with BossDB and DANDI, which own the same screens for their archives.

**Error**:
The not-found page at `/notfound` and the not-allowed page at `/notallowed`.

**Hub**:
The signed-in user's home page at `/dashboard`. It shows stat tiles, cards for projects, apps, resources, datatypes and recent runs, and the Skai side panel.
_Avoid_: confusing with ProjectDashboard, which shows one project.

**MuiPreview**:
A gallery of MUI components and theme colors for checking theme changes. It has no route. Admin shows it as a tab.

**Project**:
The page for one project at `/projects/:projectId`, with its header and tabs, and the project settings page at `/projects/:projectId/settings`. Each tab's content belongs to its own Project feature.
_Avoid_: confusing with Projects, the project list.

**ProjectAnalyses**:
The analysis tab of a project. It lists the project's Jupyter notebooks and creates, edits and opens them.

**ProjectDashboard**:
The stat tiles, overview band and resource cards for one project. It has no route. ProjectOverview renders it.
_Avoid_: confusing with Hub, the user's home page, whose cards ProjectDashboard reuses.

**ProjectData**:
The data tab of a project at `/projects/:projectId/data`. It owns the dataset table with its filters, row selection, and actions on the selected datasets. Datatypes and the public dataset features import its pagination and selection hooks.
_Avoid_: confusing with ProjectDataS3, the file browser for projects stored in S3.

**ProjectDataS3**:
The S3 file browser of a project at `/projects/:projectId/data-s3`. It previews files in image and volume viewers, downloads them, and maps them to datatypes.
_Avoid_: confusing with ProjectData, the dataset table.

**ProjectOverview**:
The default tab of a project. It shows the project's description and readme and renders ProjectDashboard.
_Avoid_: confusing with ProjectOverviewEdit, which is not used.

**ProjectOverviewEdit**:
Six edit fields for a project's avatar, name, description, readme, access policy and participant info. Nothing imports them. The live settings page is in Project.
_Avoid_: adding to it. Edit the settings components in Project.

**ProjectProcessEditor**:
The editor for one process at `/projects/:projectId/processing/processes/:instanceId/editor`. The user lays out apps and data in a flowchart and configures each app's inputs, outputs and settings.
_Avoid_: confusing with ProjectProcessingPipeline, which sets up automation rules for the whole project.

**ProjectProcessing**:
The processing tab of a project at `/projects/:projectId/processing`. It holds the Summary, Processes and Pipeline sub-tabs and the navigation context they share. Each sub-tab's content is its own feature.
_Avoid_: putting sub-tab code here.

**ProjectProcessingPipeline**:
The Pipeline sub-tab of processing. It shows the project's automation rules and groups as a graph, and owns the dialogs that add and edit rules.
_Avoid_: confusing with ProjectProcessEditor, which edits one process.

**ProjectProcessingProcesses**:
The Processes sub-tab of processing. It owns the table of processes and the side panel that shows a task's setup, runs, results and files.

**ProjectProcessingSummary**:
The Summary sub-tab of processing, which is the default. It lists what needs action and helps the user resolve ambiguous input cases.

**Projects**:
The project list at `/projects`, with my-project and public-project views and their filters.
_Avoid_: confusing with Project, the page for one project.

**PublicDatasets**:
A landing page that links to each public dataset source: the library, DANDI, EMBER and BossDB. Nothing imports it.
_Avoid_: confusing with PublicDatasetsAggregate, which owns `/public-datasets`.

**PublicDatasetsAggregate**:
The public datasets page at `/public-datasets`. It searches the library, DANDI, EMBER and BossDB in one list. The source features import its navigation helpers.
_Avoid_: confusing with PublicDatasets, which is not used.

**Publications**:
The publications list at `/publications`, one publication's page and settings, a project's publications tab, and the visualization viewer at `/pub-view`. Its terms are in the Language section above.

**Resources**:
Compute resources. It owns the resource list at `/resources`, one resource's page with its overview and processes tabs, and the resource settings form.

**ValidationEngine**:
The validation engine at `/validation-engine`. It shows the leaderboard, benchmark heatmaps, score distributions and history for submitted methods. Admin imports its API client.
