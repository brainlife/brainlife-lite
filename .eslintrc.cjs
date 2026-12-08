const grandfatheredUndescribedDisableFiles = [
    'src/components/AutocompleteChakra/AutocompleteSelectUsersChakra.tsx',
    'src/components/selectors/AppSelector.tsx',
    'src/features/Apps/AppSettings.helpers.ts',
    'src/features/Assistant/components/Panel.tsx',
    'src/features/Assistant/components/PlotMessage.spec.tsx',
    'src/features/BossDB/BossDBS3Browser.tsx',
    'src/features/Collections/components/CollectionsTableFilterDatatypes.tsx',
    'src/features/Datatypes/hooks/useDatatypeEdit.tsx',
    'src/features/ProjectProcessEditor/components/ProcessEditorFlowchart.tsx',
    'src/features/ProjectProcessingPipeline/ProjectProcessingPipeline.helpers.ts',
    'src/features/ProjectProcessingPipeline/components/PipelineFlowchart.tsx',
    'src/features/ProjectProcessingProcesses/hooks/useGetActiveRuleLogsForProject.tsx',
    'src/features/Publications/hooks/usePublicationEdit.tsx',
    'src/hooks/useCreateApp.tsx',
    'src/models/Pipeline.model.ts',
    'src/models/Project.model.ts',
    'src/theme.ts',
    'src/utils/xlsx.helpers.ts',
];

const grandfatheredLongFiles = [
    'src/AppRoutes.tsx',
    'src/components/AwsBatchTask.tsx',
    'src/components/DatasetModal/DatasetModal.tsx',
    'src/components/DatasetViewerSidebar.tsx',
    'src/components/DatatypeNext.tsx',
    'src/components/FilteredSubjectSessionByInputDisplayTable.tsx',
    'src/components/JobDetailedView.tsx',
    'src/components/TextPreviewDialog.tsx',
    'src/components/VisualizeDatatypeButton.tsx',
    'src/features/Apps/hooks/useAppEdit.tsx',
    'src/features/Assistant/Assistant.tsx',
    'src/features/BossDB/BossDBS3Browser.tsx',
    'src/features/CompatibleViewer/CompatibleViewerDialog.tsx',
    'src/features/CompetitionReview/CompetitionReview.tsx',
    'src/features/Landing/LandingPage.tsx',
    'src/features/Landing/PipelineDiagram.tsx',
    'src/features/ProjectDataS3/ProjectDataS3.tsx',
    'src/features/ProjectDataS3/components/FilesTableS3.tsx',
    'src/features/ProjectDataS3/components/MapS3DataToDatatypeDialog.tsx',
    'src/features/ProjectDataS3/components/NiiVueViewer.tsx',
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
    'src/utils/neuroglancer.utils.ts',
];

const grandfatheredDefaultAxiosImportFiles = [
    'src/components/CopyDatasetsToProjectButton.tsx',
    'src/features/BossDB/components/BossDBCopyToProjectButton.tsx',
    'src/features/Collection/components/CollectionPageStatsBar.spec.tsx',
    'src/features/CompatibleViewer/CompatibleViewerDialog.tsx',
    'src/features/CompetitionReview/launchReview.ts',
    'src/features/DANDI/components/DANDICopyToProject.tsx',
    'src/features/EMBER/EmberSearchPage.spec.tsx',
    'src/features/EMBER/components/EmberCopyToProject.tsx',
    'src/features/PublicDatasetsAggregate/openNeuroSizes.queries.spec.ts',
    'src/features/PublicDatasetsAggregate/openNeuroSizes.queries.ts',
    'src/features/PublicDatasetsAggregate/publicDatasetCatalog.queries.spec.ts',
    'src/features/PublicDatasetsAggregate/publicDatasetCatalog.queries.ts',
    'src/features/ValidationEngine/validationEngine.ts',
];

const grandfatheredCssImportFiles = [
    'src/App.tsx',
    'src/components/Avatar/AvatarProfile.tsx',
    'src/components/Avatar/AvatarProfileChakra.tsx',
    'src/components/Avatar/AvatarProfileProjectUserChakra.tsx',
    'src/components/BaseConfigTable/BaseConfigTable.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBox.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphNodeDataset.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphNodeOutput.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphNodeStorage.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphNodeTask.tsx',
    'src/components/DatasetProvenanceGraph/ProvenanceGraphView.tsx',
    'src/components/Markdown/AgentMarkdown.tsx',
    'src/components/Markdown/Markdown.tsx',
    'src/components/Sidenav/Sidenav.tsx',
    'src/components/Tabs.tsx',
    'src/features/Apps/components/AppConfigurations.tsx',
    'src/features/Assistant/components/ReasoningGraph.tsx',
    'src/features/ProjectOverview/components/ProjectOverviewAccordionItemResourceUsageChart.tsx',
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
    'src/main.tsx',
];

const defaultAxiosMessage =
    'Use the shared client from @/axios.config inside src/hooks (AGENTS.md: Network requests). In tests, mock @/axios.config instead.';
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
// src/hooks/** must not overlap (a later override replaces the earlier one). `true` means restricted.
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
            { category: 'shared', pattern: 'src/{components,contexts,guards,hooks,models,utils}/*' },
            { category: 'component-group', pattern: 'src/components/*/*' },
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
            files: grandfatheredUndescribedDisableFiles,
            rules: { '@eslint-community/eslint-comments/require-description': 'off' },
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
            files: grandfatheredDefaultAxiosImportFiles,
            rules: { 'no-restricted-imports': restrictedImports({ axios: false, css: true }) },
        },
        {
            files: ['src/hooks/**', 'src/axios.config.ts'],
            rules: { 'no-restricted-imports': restrictedImports({ axios: false, css: true }) },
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
