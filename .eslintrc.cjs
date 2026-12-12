const grandfatheredLongFiles = [
    'src/app/AppRoutes.tsx',
    'src/features/ProjectProcessingProcesses/components/AwsBatchTask.tsx',
    'src/composites/DatasetModal/DatasetModal.tsx',
    'src/domains/dataset/DatasetViewerSidebar.tsx',
    'src/domains/datatype/DatatypeNext.tsx',
    'src/features/ProjectProcessingSummary/components/FilteredSubjectSessionByInputDisplayTable.tsx',
    'src/ui/TextPreviewDialog.tsx',
    'src/domains/dataset/VisualizeDatatypeButton.tsx',
    'src/features/Apps/hooks/useAppEdit.tsx',
    'src/features/Assistant/Assistant.tsx',
    'src/features/BossDB/BossDBS3Browser.tsx',
    'src/features/CompatibleViewer/CompatibleViewerDialog.tsx',
    'src/features/CompetitionReview/CompetitionReview.tsx',
    'src/features/ProjectDashboard/components/CardConnectivity.tsx',
    'src/features/ProjectDashboard/components/CardRoiStats.tsx',
    'src/features/ProjectDashboard/components/CardTractProfiles.tsx',
    'src/features/ProjectDataS3/ProjectDataS3.tsx',
    'src/features/ProjectDataS3/components/FilesTableS3.tsx',
    'src/features/ProjectDataS3/components/MapS3DataToDatatypeDialog.tsx',
    'src/features/ProjectDataS3/components/S3PreviewModal.tsx',
    'src/features/ProjectProcessEditor/components/ProcessEditorAddAppModal.tsx',
    'src/features/ProjectProcessingPipeline/components/PipelineAppNodeModal.tsx',
    'src/features/ProjectProcessingPipeline/components/PipelineAppNodeModalSummary.tsx',
    'src/features/ProjectProcessingPipeline/components/PipelineAutomationsList.tsx',
    'src/features/ProjectProcessingPipeline/components/PipelineAutomationsListItem.tsx',
    'src/features/Projects/components/ProjectListItem.tsx',
    'src/features/PublicDatasetsAggregate/PublicDatasetsAggregatePage.tsx',
    'src/features/Publications/components/PublicS3PathBrowser.tsx',
    'src/features/Publications/components/PublicationListItem.tsx',
    'src/features/Publications/components/PublicationPagePub2.tsx',
    'src/features/Publications/components/PublicationPathTree.tsx',
    'src/features/Publications/components/PublicationSettingsDetails.tsx',
    'src/features/Publications/components/PublicationSettingsGroupMedia.tsx',
    'src/features/Publications/components/PublicationSettingsGroupMediaInteractive.tsx',
    'src/features/Publications/components/PublicationSettingsGroupPeople.tsx',
    'src/features/Publications/hooks/usePublicationSettingsGroupForm.tsx',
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
    'src/features/Assistant/components/AgentMarkdown.tsx',
    'src/ui/Markdown/Markdown.tsx',
    'src/app/Sidenav/Sidenav.tsx',
    'src/features/Apps/components/AppConfigurations.tsx',
    'src/features/Assistant/components/ReasoningGraph.tsx',
    'src/features/ProjectProcessEditor/components/ProcessEditorFlowchart.tsx',
    'src/features/ProjectProcessingPipeline/components/PipelineFlowchart.tsx',
    'src/features/Publications/PublicationSettings.tsx',
    'src/features/Publications/components/PublicationPageHeader.tsx',
    'src/features/Publications/components/PublicationPagePub2.tsx',
    'src/features/Publications/components/PublicationPageSkeleton.tsx',
    'src/features/Publications/components/PublicationSettingsAppearance.tsx',
    'src/features/Publications/components/PublicationSettingsGroupData.tsx',
    'src/features/Publications/components/PublicationSettingsGroupMedia.tsx',
    'src/features/Publications/components/PublicationSettingsGroupMediaInteractive.tsx',
    'src/features/Publications/components/PublicationSettingsGroupPeople.tsx',
    'src/features/Publications/components/PublicationSettingsGroups.tsx',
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
// src/domains/** must not overlap (a later override replaces the earlier one). `true` means restricted.
const restrictedImports = ({ axios, css }) => [
    'error',
    {
        paths: [...(axios ? [defaultAxiosImportRestriction] : []), ...styledImportRestrictions],
        patterns: [
            ...(axios ? [defaultAxiosSubpathRestriction] : []),
            styledSubpathRestriction,
            ...(css ? [cssImportRestriction] : []),
        ],
    },
];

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
        'boundaries/files': [
            { category: 'src-root', pattern: 'src/*' },
            { category: 'shared', pattern: 'src/{app,components,composites,lib,ui}/*' },
            { category: 'app-group', pattern: 'src/app/*/*' },
            { category: 'component-group', pattern: 'src/components/*/*' },
            { category: 'composite-group', pattern: 'src/composites/*/*' },
            { category: 'domain', pattern: 'src/domains/*/*' },
            { category: 'ui-group', pattern: 'src/ui/*/*' },
            { category: 'feature-root', pattern: 'src/features/*/*' },
            { category: 'feature-part', pattern: 'src/features/*/{components,hooks,contexts}/*' },
            { category: 'asset', pattern: 'src/assets/**' },
            { category: 'fixture', pattern: '**/{__mocks__,__fixtures__}/**' },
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
            rules: { 'boundaries/no-unknown-files': 'error' },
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
            // Components in src/domains render, so they keep the axios restriction (AGENTS.md: Network requests).
            files: ['src/domains/**/[A-Z]*.tsx'],
            rules: { 'no-restricted-imports': restrictedImports({ axios: true, css: true }) },
        },
        {
            // Grandfathered CSS import inside src/domains. It must come after the overrides above to replace them.
            files: ['src/domains/user/AvatarProfile.tsx'],
            rules: { 'no-restricted-imports': restrictedImports({ axios: true, css: false }) },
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
    ],
};
