const path = require('path');

const grandfatheredLongFiles = [
    'src/app/AppRoutes.tsx',
    'src/domains/task/AwsBatchTask.tsx',
    'src/composites/DatasetModal/DatasetModal.tsx',
    'src/domains/dataset/DatasetViewerSidebar.tsx',
    'src/domains/datatype/Datatype.tsx',
    'src/features/ProjectProcessingSummary/components/FilteredSubjectSessionByInputDisplayTable.tsx',
    'src/ui/TextPreviewDialog.tsx',
    'src/domains/dataset/VisualizeDatatypeButton.tsx',
    'src/features/Apps/hooks/useAppEdit.tsx',
    'src/features/Assistant/Assistant.tsx',
    'src/features/BossDB/BossDBS3Browser.tsx',
    'src/features/CompetitionReview/CompetitionReview.tsx',
    'src/features/ProjectDashboard/components/CardConnectivity.tsx',
    'src/features/ProjectDashboard/components/CardRoiStats.tsx',
    'src/features/ProjectDashboard/components/CardTractProfiles.tsx',
    'src/features/ProjectData/components/CompatibleViewerDialog.tsx',
    'src/features/ProjectDataS3/ProjectDataS3.tsx',
    'src/features/ProjectDataS3/components/FilesTableS3.tsx',
    'src/features/ProjectDataS3/components/MapS3DataToDatatypeDialog.tsx',
    'src/features/ProjectDataS3/components/S3PreviewModal.tsx',
    'src/composites/ProcessEditorAddAppModal/ProcessEditorAddAppModal.tsx',
    'src/features/ProjectProcessingPipeline/components/PipelineAppNodeModal.tsx',
    'src/features/ProjectProcessingPipeline/components/PipelineAppNodeModalSummary.tsx',
    'src/features/ProjectProcessingPipeline/components/PipelineAutomationsList.tsx',
    'src/features/ProjectProcessingPipeline/components/PipelineAutomationsListItem.tsx',
    'src/features/Projects/components/ProjectListItem.tsx',
    'src/features/PublicDatasetsAggregate/PublicDatasetsAggregatePage.tsx',
    'src/features/PublicationSettings/components/PublicS3PathBrowser.tsx',
    'src/features/Publications/components/PublicationListItem.tsx',
    'src/features/Publications/components/PublicationPagePub2.tsx',
    'src/features/Publications/components/PublicationPathTree.tsx',
    'src/features/PublicationSettings/components/PublicationSettingsDetails.tsx',
    'src/features/PublicationSettings/components/PublicationSettingsGroupMedia.tsx',
    'src/features/PublicationSettings/components/PublicationSettingsGroupMediaInteractive.tsx',
    'src/features/PublicationSettings/components/PublicationSettingsGroupPeople.tsx',
    'src/features/PublicationSettings/hooks/usePublicationSettingsGroupForm.tsx',
    'src/features/ValidationEngine/BenchmarkHeatmap.tsx',
    'src/features/ValidationEngine/BenchmarkOverview.tsx',
    'src/features/ValidationEngine/ConsistencyExplorer.tsx',
    'src/features/ValidationEngine/EngineLeaderboard.tsx',
    'src/features/ValidationEngine/EvaluationActivity.tsx',
    'src/features/ValidationEngine/EvaluationHistory.tsx',
    'src/features/ValidationEngine/ScoreDistributions.tsx',
    'src/features/ValidationEngine/ValidationEnginePage.tsx',
    'src/lib/neuroglancer.utils.ts',
    'src/ui/NiiVue/NiiVueViewer.tsx',
];

const grandfatheredCssImportFiles = [
    'src/app/App.tsx',
    'src/ui/BaseConfigTable/BaseConfigTable.tsx',
    'src/ui/Markdown/Markdown.tsx',
    'src/app/Sidenav/Sidenav.tsx',
    'src/features/Apps/components/AppConfigurations.tsx',
    'src/features/PublicationSettings/PublicationSettings.tsx',
    'src/features/Publications/components/PublicationPageHeader.tsx',
    'src/features/Publications/components/PublicationPagePub2.tsx',
    'src/features/Publications/components/PublicationPageSkeleton.tsx',
    'src/features/PublicationSettings/components/PublicationSettingsAppearance.tsx',
    'src/features/PublicationSettings/components/PublicationSettingsGroupData.tsx',
    'src/features/PublicationSettings/components/PublicationSettingsGroupMedia.tsx',
    'src/features/PublicationSettings/components/PublicationSettingsGroupMediaInteractive.tsx',
    'src/features/PublicationSettings/components/PublicationSettingsGroupPeople.tsx',
    'src/features/PublicationSettings/components/PublicationSettingsGroups.tsx',
    'src/features/Publications/components/PublicationVisualizationViewer.tsx',
    'src/app/main.tsx',
];

const defaultAxiosMessage =
    'Use the shared client from @/app/axios.config inside src/domains (AGENTS.md: Network requests). In tests, mock @/app/axios.config instead.';
const styledMessage = 'Use MUI props, a small sx object or a theme token instead of styled() (AGENTS.md: UI).';

const defaultAxiosImportRestriction = { name: 'axios', importNames: ['default'], message: defaultAxiosMessage };
const defaultAxiosSubpathRestriction = { group: ['axios/*'], importNames: ['default'], message: defaultAxiosMessage };

const styledImportRestrictions = [
    ...['@mui/material', '@mui/material/styles', '@mui/system'].map((name) => ({
        name,
        importNames: ['styled'],
        message: styledMessage,
    })),
    { name: '@emotion/styled', message: styledMessage },
];

const styledSubpathRestriction = {
    group: [
        '@mui/material/styles/styled',
        '@mui/system/styled',
        '@mui/styled-engine',
        '@mui/styled-engine/*',
        '@emotion/styled/*',
    ],
    message: styledMessage,
};

const cssImportRestriction = {
    group: ['**/*.css', '**/*.css?*'],
    message: 'Do not add new .css imports; use MUI props, sx or a theme token (AGENTS.md: UI).',
};

// Options do not merge across overrides: each override sets the full rule, so the grandfather lists and
// src/domains/** must not overlap (a later override replaces the earlier one). A grandfathered file inside
// src/domains needs its own override placed after the domains overrides. `true` means restricted.
const restrictedImports = ({ axios, css, domainLogic = false }) => [
    'error',
    {
        paths: [...(axios ? [defaultAxiosImportRestriction] : []), ...styledImportRestrictions],
        patterns: [
            ...(axios ? [defaultAxiosSubpathRestriction] : []),
            styledSubpathRestriction,
            ...(css ? [cssImportRestriction] : []),
            ...(domainLogic ? [domainLogicRestriction] : []),
        ],
    },
];

// Files that may break one import rule until their own issue lands. Each list relaxes only that rule, through a
// `boundaries/files` category and a narrow allow policy; every other boundary rule still applies to the files.

// Features and domain components that call the backend through the axios client. Backend calls belong in
// src/domains/<entity>/ query factories or write hooks. See #566.
const grandfatheredAxiosClientFiles = [
    'src/features/Admin/AdminPage.tsx',
    'src/features/Admin/EngineTeams.tsx',
    'src/features/CompetitionReview/launchReview.ts',
    'src/features/ProjectData/compatibleViewerLaunch.ts',
    'src/features/ProjectData/components/CompatibleViewerDialog.tsx',
    'src/features/ProjectDataS3/hooks/useDownloadMultipleFiles.tsx',
    'src/features/ProjectDataS3/hooks/useDownloadSingleFile.tsx',
    'src/features/ProjectDataS3/hooks/useGetDownloadMultipleTotal.tsx',
    'src/features/ProjectDataS3/hooks/useGetS3Files.tsx',
    'src/features/ProjectDataS3/hooks/useInspectS3Selection.ts',
    'src/features/ProjectDataS3/hooks/useRegisterS3VirtualDatasets.ts',
    'src/features/PublicationSettings/hooks/usePublicationSettingsGroupForm.tsx',
    'src/features/Publications/components/PublicationPathTree.tsx',
    'src/features/Publications/components/PublicationVisualizationViewer.tsx',
    'src/features/Resources/components/ResourceCapacityRows.tsx',
    'src/domains/dataset/AwsBatchOutputViewer.tsx',
    'src/domains/dataset/VisualizeDatatypeButton.tsx',
];

// composites/ may not import app/, but these call useAuth. Each should take the user id or token as a prop from
// the feature that renders it. See #567.
const grandfatheredCompositeAppFiles = [
    'src/composites/CopyDatasetsToProjectButton.tsx',
    'src/composites/DatasetModal/DatasetModal.tsx',
    'src/composites/DatasetModal/DatasetModalDetails.tsx',
    'src/composites/DatasetModal/DatasetModalDetailsValidation.tsx',
    'src/composites/SidePanelTaskActions/DownloadOutputButton.tsx',
];

// Top-level entries allowed in src/composites/: a file name without its extension, or a folder name. A file's
// siblings that share its name (spec, helpers, consts) and everything inside a listed folder are allowed too.
// composites/ is a last resort (AGENTS.md: Where a new file goes). These were there when the list started (#581);
// a pull request that adds an entry gives it a one-line reason in a comment above it.
const compositesAllowlist = [
    'AddDataModal',
    'AppIODiagram',
    'AppsPicker',
    'CopyDatasetsToProjectButton',
    'DataStatusIcon',
    'DataTable',
    'DatasetModal',
    'DatasetProvenanceGraph',
    'DisplayAppSummary',
    'PipelineAppNodeIO',
    'ProcessEditorAddAppModal',
    'RecentJobListItem',
    'SidePanelTaskActions',
];

// Domain files that still import a UI library or the router, so the domain-logic restriction is off for them.
// Each needs that import moved to the component or feature that calls it. See #568.
const grandfatheredDomainLogicFiles = [
    // Phase icons (lucide-react) live in the constants and helpers that the Assistant components share.
    'src/domains/assistant/ReasoningPanel.consts.ts',
    'src/domains/assistant/ReasoningPanel.helpers.ts',
    // These sync the URL with the open session through react-router-dom.
    'src/domains/assistant/useAssistant.ts',
    'src/domains/assistant/useChatComposer.ts',
];

// Dotted files a helper may import by value. A component imported with its extension (./Foo.tsx) stays banned.
const plainDataFileSuffixes = [
    'helpers',
    'consts',
    'model',
    'types',
    'defs',
    'utils',
    'config',
    'canvas',
    'elk',
    'graph',
];

const noJsx = (message) => ['error', { selector: 'JSXElement', message }, { selector: 'JSXFragment', message }];

const boundaryMessages = {
    feature:
        'Features may not import other features; move shared code to domains/, composites/, ui/ or lib/ (AGENTS.md: Folder structure).',
    appEntry:
        'Features may not import main, App or AppRoutes; move the piece you need into its own file in app/ and import that.',
    domainUi:
        "A domain may not import another domain's UI ({{ to.element.captured.domain }}); import its non-UI files, or move the shared component to composites/.",
    composite:
        'Only features, app and composites may import composites/; move the shared piece down to domains/, ui/ or lib/.',
    ui: 'ui/ may import only ui/, lib/ and the theme; pass entity data in as props, or move the component to a domain.',
    compositeApp:
        'composites/ may not import from app/; take the user id, token or other app state as props from the feature that renders it.',
    axiosClient:
        'Backend calls live in src/domains/<entity>/ query factories or write hooks; import those instead of the axios client.',
    compositeFeature:
        'composites/ may not import features; move the shared piece down to domains/, ui/ or lib/, or pass it in as props.',
    lib: 'lib/ may import only lib/; move code that knows about an entity or the UI to that domain or to ui/.',
    domainApp:
        'A domain may import only its own files, other domains, ui/, lib/ and the axios client; move app logic out, or pass it in.',
};

const domainLogicMessage =
    "A domain's hooks, queries, helpers and models never render; move UI, routing and snackbars to the component that calls them (AGENTS.md: Folder structure).";
const domainLogicRestriction = {
    group: ['@mui/*', 'react-router', 'react-router-dom', 'notistack', 'lucide-react', 'reactflow'],
    message: domainLogicMessage,
};

module.exports = {
    root: true,
    env: { browser: true, es2020: true },
    extends: [
        'eslint:recommended',
        'plugin:@typescript-eslint/recommended',
        'plugin:react-hooks/recommended',
        'prettier',
    ],
    ignorePatterns: ['dist', '.eslintrc.cjs'],
    parser: '@typescript-eslint/parser',
    parserOptions: { project: ['./tsconfig.eslint.json', './tsconfig.eslint.node.json'], tsconfigRootDir: __dirname },
    plugins: ['react', 'react-refresh', '@typescript-eslint', 'prettier', '@eslint-community/eslint-comments'],
    settings: {
        'import/resolver': { typescript: { project: path.join(__dirname, 'tsconfig.json') } },
        'boundaries/root-path': __dirname,
        'boundaries/legacy-templates': false,
        'boundaries/elements': [
            { type: 'app', pattern: 'src/app', partialMatch: false },
            { type: 'feature', pattern: 'src/features/*', partialMatch: false, capture: ['feature'] },
            { type: 'composite', pattern: 'src/composites', partialMatch: false },
            { type: 'domain', pattern: 'src/domains/*', partialMatch: false, capture: ['domain'] },
            { type: 'ui', pattern: 'src/ui', partialMatch: false },
            { type: 'lib', pattern: 'src/lib', partialMatch: false },
            { type: 'asset', pattern: 'src/assets', partialMatch: false },
            { type: 'mock', pattern: ['src/mocks', '**/__mocks__', '**/__fixtures__'], partialMatch: false },
        ],
        'boundaries/files': [
            { category: 'src-root', pattern: 'src/vite-env.d.ts' },
            { category: 'app-entry', pattern: 'src/app/{main,App,AppRoutes}.tsx' },
            { category: 'theme', pattern: 'src/app/theme.ts' },
            { category: 'axios-client', pattern: 'src/app/axios.config.ts' },
            { category: 'auth-context', pattern: 'src/app/AuthContext.tsx' },
            { category: 'domain-ui', pattern: 'src/domains/*/[A-Z]*.tsx' },
            { category: 'spec', pattern: '**/*.{spec,test}.{ts,tsx}' },
            { category: 'grandfathered-axios-client', pattern: grandfatheredAxiosClientFiles },
            { category: 'grandfathered-composite-app', pattern: grandfatheredCompositeAppFiles },
        ],
    },
    rules: {
        'react-refresh/only-export-components': 'off',
        'react/jsx-key': 'error',
        '@typescript-eslint/await-thenable': 'error',
        '@typescript-eslint/no-misused-promises': 'error',
        '@typescript-eslint/no-floating-promises': [
            'error',
            {
                allowForKnownSafeCalls: [
                    { from: 'package', name: ['NavigateFunction'], package: 'react-router' },
                    { from: 'package', name: ['invalidateQueries'], package: '@tanstack/query-core' },
                ],
            },
        ],
        indent: 'off',
        'prettier/prettier': 2,
        '@eslint-community/eslint-comments/require-description': 'error',
        'no-warning-comments': ['error', { terms: ['@ts-nocheck'], location: 'start' }],
        'max-lines': ['error', { max: 600 }],
        'no-restricted-imports': restrictedImports({ axios: true, css: true }),
    },
    overrides: [
        {
            files: ['src/**'],
            plugins: ['boundaries'],
            rules: {
                'boundaries/no-unknown-files': 'error',
                'boundaries/dependencies': [
                    'error',
                    {
                        default: 'disallow',
                        message:
                            '{{ from.element.types.[0] }} may not import {{ to.element.types.[0] }}; see the import rules in AGENTS.md "Folder structure".',
                        policies: [
                            // Broad allows, one per row of the import-rules table. The last matching policy wins,
                            // so the narrower disallows come after them, then the narrow allows.
                            {
                                from: { element: { type: 'app' } },
                                allow: {
                                    to: {
                                        element: {
                                            types: [
                                                'app',
                                                'feature',
                                                'composite',
                                                'domain',
                                                'ui',
                                                'lib',
                                                'asset',
                                                'mock',
                                            ],
                                        },
                                    },
                                },
                            },
                            {
                                from: { element: { type: 'feature' } },
                                allow: {
                                    to: [
                                        {
                                            element: {
                                                type: 'feature',
                                                captured: { feature: '{{ from.element.captured.feature }}' },
                                            },
                                        },
                                        {
                                            element: {
                                                types: ['app', 'composite', 'domain', 'ui', 'lib', 'asset', 'mock'],
                                            },
                                        },
                                    ],
                                },
                            },
                            {
                                from: { element: { type: 'composite' } },
                                allow: {
                                    to: { element: { types: ['composite', 'domain', 'ui', 'lib', 'asset', 'mock'] } },
                                },
                            },
                            {
                                from: { element: { type: 'domain' } },
                                allow: { to: { element: { types: ['domain', 'ui', 'lib', 'asset', 'mock'] } } },
                            },
                            {
                                from: { element: { type: 'ui' } },
                                allow: { to: { element: { types: ['ui', 'lib', 'asset'] } } },
                            },
                            { from: { element: { type: 'lib' } }, allow: { to: { element: { type: 'lib' } } } },
                            {
                                from: { element: { type: 'mock' } },
                                allow: { to: { element: { types: ['domain', 'lib', 'mock'] } } },
                            },

                            {
                                from: { element: { type: 'feature' } },
                                disallow: {
                                    to: {
                                        element: {
                                            type: 'feature',
                                            captured: { feature: '!{{ from.element.captured.feature }}' },
                                        },
                                    },
                                },
                                message: boundaryMessages.feature,
                            },
                            {
                                from: { element: { type: 'feature' } },
                                disallow: { to: { file: { categories: 'app-entry' } } },
                                message: boundaryMessages.appEntry,
                            },
                            {
                                from: { element: { type: 'domain' } },
                                disallow: {
                                    to: {
                                        element: {
                                            type: 'domain',
                                            captured: { domain: '!{{ from.element.captured.domain }}' },
                                        },
                                        file: { categories: 'domain-ui' },
                                    },
                                },
                                message: boundaryMessages.domainUi,
                            },
                            {
                                from: { element: { type: 'domain' } },
                                disallow: { to: { element: { types: ['app', 'feature'] } } },
                                message: boundaryMessages.domainApp,
                            },
                            {
                                from: { element: { type: 'domain' } },
                                allow: { to: { file: { categories: 'axios-client' } } },
                            },
                            {
                                from: { element: { type: 'ui' } },
                                disallow: { to: { element: { types: ['app', 'feature', 'domain'] } } },
                                message: boundaryMessages.ui,
                            },
                            { from: { element: { type: 'ui' } }, allow: { to: { file: { categories: 'theme' } } } },
                            {
                                from: { element: { type: 'lib' } },
                                disallow: {
                                    to: {
                                        element: {
                                            types: ['app', 'feature', 'composite', 'domain', 'ui', 'asset', 'mock'],
                                        },
                                    },
                                },
                                message: boundaryMessages.lib,
                            },
                            {
                                from: { element: { type: 'composite' } },
                                disallow: { to: { element: { type: 'feature' } } },
                                message: boundaryMessages.compositeFeature,
                            },
                            {
                                from: { element: { type: 'composite' } },
                                disallow: { to: { element: { type: 'app' } } },
                                message: boundaryMessages.compositeApp,
                            },
                            // Only a domain's non-UI files call the backend through the axios client.
                            {
                                from: { element: { types: ['feature', 'composite', 'ui'] } },
                                disallow: { to: { file: { categories: 'axios-client' } } },
                                message: boundaryMessages.axiosClient,
                            },
                            {
                                from: { element: { type: 'domain' }, file: { categories: 'domain-ui' } },
                                disallow: { to: { file: { categories: 'axios-client' } } },
                                message: boundaryMessages.axiosClient,
                            },
                            {
                                from: { element: { types: ['domain', 'ui', 'lib'] } },
                                disallow: { to: { element: { type: 'composite' } } },
                                message: boundaryMessages.composite,
                            },
                            // Grandfathered files relax only the import named on their list.
                            {
                                from: { file: { categories: 'grandfathered-axios-client' } },
                                allow: { to: { file: { categories: 'axios-client' } } },
                            },
                            {
                                from: { file: { categories: 'grandfathered-composite-app' } },
                                allow: { to: { file: { categories: 'auth-context' } } },
                            },
                            // Specs wrap what they render in the app theme and mock or spy on the axios client.
                            {
                                from: { file: { categories: 'spec' } },
                                allow: { to: { file: { categories: ['theme', 'axios-client'] } } },
                            },
                        ],
                    },
                ],
            },
        },
        {
            files: ['**/*.tsx'],
            rules: { 'max-lines': ['error', { max: 300 }] },
        },
        {
            files: grandfatheredLongFiles,
            rules: { 'max-lines': 'off' },
        },
        {
            files: grandfatheredCssImportFiles,
            rules: { 'no-restricted-imports': restrictedImports({ axios: true, css: false }) },
        },
        {
            files: ['src/domains/**', 'src/app/axios.config.ts'],
            rules: { 'no-restricted-imports': restrictedImports({ axios: false, css: true }) },
        },
        {
            // Components in src/domains (PascalCase .tsx files) render, so they may not import the axios package;
            // they call a query or hook from their domain (AGENTS.md: Network requests).
            files: ['src/domains/**/[A-Z]*.tsx'],
            rules: { 'no-restricted-imports': restrictedImports({ axios: true, css: true }) },
        },
        {
            // A domain's hooks, queries, helpers and models never render. Domain components (PascalCase .tsx) may
            // use notistack, so they are not covered here.
            files: ['src/domains/**/*.ts', 'src/domains/**/use*.tsx'],
            excludedFiles: ['**/*.{spec,test}.{ts,tsx}'],
            rules: { 'no-restricted-imports': restrictedImports({ axios: false, css: true, domainLogic: true }) },
        },
        {
            files: grandfatheredDomainLogicFiles,
            rules: { 'no-restricted-imports': restrictedImports({ axios: false, css: true }) },
        },
        {
            // Grandfathered CSS imports inside src/domains. It must come after the overrides above to replace them.
            files: ['src/domains/user/AvatarProfile.tsx', 'src/domains/assistant/AgentMarkdown.tsx'],
            rules: { 'no-restricted-imports': restrictedImports({ axios: true, css: false }) },
        },
        {
            // Helpers and constants take and return plain data. no-restricted-syntax options do not merge, so a
            // use*.helpers.ts in hooks/ gets the same JSX ban from the hooks override below.
            files: ['src/**/*.{helpers,consts}.{ts,tsx}'],
            rules: {
                '@typescript-eslint/no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            {
                                group: ['react', 'react-dom', 'react-dom/*', '@mui/*'],
                                allowTypeImports: true,
                                message:
                                    'Helpers and constants take and return plain data; build elements in the component (AGENTS.md: Helpers and constants).',
                            },
                            {
                                group: [
                                    '**/components/**',
                                    '@/ui/**',
                                    '@/composites/**',
                                    './[A-Z]*',
                                    '../[A-Z]*',
                                    '../**/[A-Z]*',
                                    '@/features/*/[A-Z]*',
                                    '@/app/**/[A-Z]*',
                                    ...plainDataFileSuffixes.flatMap((suffix) => [
                                        `!**/*.${suffix}`,
                                        `!**/*.${suffix}.ts`,
                                    ]),
                                ],
                                caseSensitive: true,
                                allowTypeImports: true,
                                message:
                                    'Helpers and constants do not import components; move the shared function into a sibling .helpers.ts and import that.',
                            },
                            {
                                group: ['@/domains/*/[A-Z]*', '!@/domains/*/*.*'],
                                caseSensitive: true,
                                allowTypeImports: true,
                                message:
                                    "Helpers and constants do not import a domain's components; import its .helpers or .model file.",
                            },
                        ],
                    },
                ],
                'no-restricted-syntax': noJsx('Helpers and constants do not render; put JSX in a component.'),
            },
        },
        {
            files: [
                'src/features/*/hooks/**',
                'src/features/**/use*.{ts,tsx}',
                'src/domains/**/use*.{ts,tsx}',
                'src/{composites,ui,app,lib}/**/use*.{ts,tsx}',
            ],
            excludedFiles: ['**/*.{spec,test}.{ts,tsx}'],
            rules: { 'no-restricted-syntax': noJsx("Hooks don't render. Put JSX in a component and import it.") },
        },
        {
            // Queries files hold queryOptions factories and their types only.
            files: ['src/domains/**/*Queries.ts'],
            rules: {
                '@typescript-eslint/no-restricted-imports': [
                    'error',
                    {
                        paths: [
                            {
                                name: 'react',
                                allowTypeImports: true,
                                message: 'Queries files hold queryOptions factories and their types only.',
                            },
                            {
                                name: '@tanstack/react-query',
                                importNames: ['useQuery', 'useMutation', 'useQueryClient', 'useSuspenseQuery'],
                                message:
                                    'Queries files hold queryOptions factories only; call query hooks from a use*.tsx hook.',
                            },
                        ],
                    },
                ],
                'no-restricted-syntax': [
                    'error',
                    {
                        selector:
                            'CallExpression[callee.name=/^(useQuery|useMutation|useQueryClient|useSuspenseQuery)$/]',
                        message:
                            'Queries files hold queryOptions factories only; call query hooks from a use*.tsx hook.',
                    },
                ],
            },
        },
        {
            files: ['src/**/*.spec.{ts,tsx}', 'src/**/*.test.{ts,tsx}', 'tests/**/*.{ts,tsx}'],
            plugins: ['@vitest'],
            rules: {
                'max-lines': 'off',
                '@vitest/expect-expect': 'error',
                '@vitest/no-focused-tests': 'error',
                '@vitest/no-disabled-tests': 'error',
                '@vitest/no-test-prefixes': 'error',
                '@vitest/warn-todo': 'error',
                'no-restricted-syntax': [
                    'error',
                    {
                        selector:
                            'MemberExpression[property.name=/^(skipIf|runIf)$/][object.name=/^(it|test|describe|suite)$/]',
                        message: 'Conditional tests are not allowed.',
                    },
                    {
                        selector:
                            'MemberExpression[property.name=/^(skipIf|runIf)$/][object.object.name=/^(it|test|describe|suite)$/]',
                        message: 'Conditional tests are not allowed.',
                    },
                ],
            },
        },
        {
            // After the helpers, hooks, queries and spec overrides, so their no-restricted-syntax options cannot
            // replace this error on an unlisted file.
            files: ['src/composites/**'],
            excludedFiles: compositesAllowlist.flatMap((entry) => [
                `src/composites/${entry}.*`,
                `src/composites/${entry}/**`,
            ]),
            rules: {
                'no-restricted-syntax': [
                    'error',
                    {
                        selector: 'Program',
                        message:
                            'src/composites/ is a last resort and this is not on its allowlist. Put the component in the feature that uses it. Add it to composites/ only when leaving it out means copying a large block of code into several features; then add it to compositesAllowlist in .eslintrc.cjs in the same PR, with a one-line reason (AGENTS.md: Where a new file goes).',
                    },
                ],
            },
        },
        {
            // Folder elements switch off the folder-depth check of boundaries/no-unknown-files, so this checks the
            // shapes in AGENTS.md "Folder structure". It must stay the last override: no-restricted-syntax options
            // do not merge, and a misplaced file errors either way.
            files: ['src/**'],
            excludedFiles: [
                'src/vite-env.d.ts',
                'src/{app,composites,ui}/*',
                'src/{app,composites,ui}/*/*',
                'src/lib/*',
                'src/domains/*/*',
                'src/features/*/*',
                'src/features/*/{components,hooks,contexts}/*',
                'src/{assets,mocks}/**',
                '**/{__mocks__,__fixtures__}/**',
            ],
            rules: {
                'no-restricted-syntax': [
                    'error',
                    {
                        selector: 'Program',
                        message:
                            'This file is outside the folder shapes in AGENTS.md "Folder structure"; move it into an allowed folder instead of nesting deeper.',
                    },
                ],
            },
        },
    ],
};
