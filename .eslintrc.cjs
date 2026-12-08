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
    plugins: ['react-refresh', '@typescript-eslint', 'prettier', '@eslint-community/eslint-comments'],
    rules: {
        'react-refresh/only-export-components': 'off',
        indent: 'off',
        'prettier/prettier': 2,
        '@eslint-community/eslint-comments/require-description': 'error',
        'no-warning-comments': ['error', { terms: ['@ts-nocheck'], location: 'start' }],
    },
    overrides: [
        {
            files: grandfatheredUndescribedDisableFiles,
            rules: { '@eslint-community/eslint-comments/require-description': 'off' },
        },
        {
            files: ['src/**/*.spec.{ts,tsx}', 'src/**/*.test.{ts,tsx}', 'tests/**/*.{ts,tsx}'],
            plugins: ['vitest'],
            rules: {
                'vitest/no-focused-tests': 'error',
                'vitest/no-disabled-tests': 'error',
                'no-restricted-syntax': [
                    'error',
                    {
                        selector: 'CallExpression[callee.name=/^(fit|fdescribe)$/]',
                        message: 'Focused tests are not allowed.',
                    },
                    {
                        selector:
                            'MemberExpression[property.name=/^(skipIf|runIf|todo)$/][object.name=/^(it|test|describe|suite)$/]',
                        message: 'Conditional and todo tests are not allowed.',
                    },
                    {
                        selector:
                            'MemberExpression[property.name=/^(skipIf|runIf|todo)$/][object.object.name=/^(it|test|describe|suite)$/]',
                        message: 'Conditional and todo tests are not allowed.',
                    },
                ],
            },
        },
    ],
};
