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

const grandfatheredDeepFolderFiles = [
    'src/components/Flowchart/utils/utils.ts',
    'src/components/Sidenav/hooks/useBrainlifeLogo.tsx',
    'src/components/Sidenav/hooks/useSidenavAppNavContext.tsx',
    'src/components/Sidenav/hooks/useSidenavDatatypeNavContext.tsx',
    'src/components/Sidenav/hooks/useSidenavProjectNavContext.tsx',
    'src/components/Sidenav/hooks/useSidenavPublicationNavContext.tsx',
    'src/components/Sidenav/hooks/useSidenavResourceNavContext.tsx',
    'src/features/ProjectDataS3/components/csd/csd-overlay.d.ts',
    'src/features/ProjectDataS3/components/csd/mesh-loader.d.ts',
    'src/features/ProjectDataS3/helpers/dataset.helpers.ts',
    'src/features/ProjectDataS3/helpers/s3.helpers.ts',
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
        '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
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
    },
    overrides: [
        {
            files: ['src/**'],
            plugins: ['boundaries'],
            rules: { 'boundaries/no-unknown-files': 'error' },
        },
        {
            files: grandfatheredDeepFolderFiles,
            rules: { 'boundaries/no-unknown-files': 'off' },
        },
        {
            files: grandfatheredUndescribedDisableFiles,
            rules: { '@eslint-community/eslint-comments/require-description': 'off' },
        },
        {
            files: ['src/**/*.spec.{ts,tsx}', 'src/**/*.test.{ts,tsx}', 'tests/**/*.{ts,tsx}'],
            plugins: ['@vitest'],
            rules: {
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
