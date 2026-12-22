import path from 'node:path';
import eslintComments from '@eslint-community/eslint-plugin-eslint-comments';
import js from '@eslint/js';
import tanstackQuery from '@tanstack/eslint-plugin-query';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import vitest from '@vitest/eslint-plugin';
import prettierConfig from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';
import prettier from 'eslint-plugin-prettier';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import noUnneededEffect from 'eslint-plugin-react-you-might-not-need-an-effect';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

const rootDir = import.meta.dirname;

const axiosClientFiles = ['src/app/axios.config.ts', 'src/lib/plainHttp.ts'];

// Temporary: files that still call fetch. Only remove entries; never add one.
const fetchFiles = [
    'src/domains/datasetViewer/AwsBatchOutputViewer.tsx',
    'src/domains/publication/publicationDownloads.ts',
    'src/domains/publication/publicationStorage.ts',
    'src/features/CompetitionReview/discoverSubmissions.ts',
    'src/features/ProjectDataS3/components/S3PreviewModal.tiff.helpers.ts',
    'src/features/ProjectDataS3/components/ZarrThumbnail.tsx',
    'src/features/PublicationSettings/components/PublicS3PathBrowser.tsx',
    'src/lib/omeZarrMetadata.utils.ts',
    'src/ui/TiffImageViewer.tsx',
    'src/ui/useTextPreviewLoader.ts',
];
const fetchSpecFiles = [
    'src/domains/publication/publicationDownloads.spec.ts',
    'src/features/PublicationSettings/components/PublicS3PathBrowser.spec.tsx',
];

// Temporary: domain files that still import the axios package's default export. Only remove entries; never add one.
const defaultAxiosQueriesFiles = [
    'src/domains/bossDB/bossDBQueries.ts',
    'src/domains/compliance/complianceQueries.ts',
    'src/domains/dandi/dandiQueries.ts',
    'src/domains/dashboard/dashboardQueries.ts',
    'src/domains/ember/emberQueries.ts',
    'src/domains/openNeuro/openNeuroQueries.ts',
    'src/domains/openNeuro/publicDatasetCatalogQueries.ts',
    'src/domains/protocol/protocolQueries.ts',
    'src/domains/task/taskQueries.ts',
    'src/domains/taskFile/taskFileQueries.ts',
];
const defaultAxiosOtherFiles = [
    'src/domains/bossDB/bossDBQueries.spec.tsx',
    'src/domains/instance/useCreateInstance.ts',
    'src/domains/openNeuro/openNeuroQueries.spec.ts',
    'src/domains/openNeuro/publicDatasetCatalogQueries.spec.ts',
    'src/domains/project/useDeleteProjectById.tsx',
    'src/domains/taskFile/useGetTaskFilesByTaskIdImperative.tsx',
    'src/domains/validation/validationEngineUpload.ts',
];

const newClientMessage =
    'Only src/app/axios.config.ts and src/lib/plainHttp.ts create an axios client. Use one of them; adding another is a decision for a person, not an agent (AGENTS.md: Network requests).';
const axiosPackageMessage =
    "Use the shared client (@/app/axios.config) for brainlife's backend or the plain client (@/lib/plainHttp) for other sites, and import isAxiosError and AxiosError by name. In tests, mock those clients. Adding another client is a decision for a person, not an agent (AGENTS.md: Network requests).";
const rawRequestMessage =
    "Use axios: the shared client (@/app/axios.config) for brainlife's backend, or the plain client (@/lib/plainHttp) for S3, presigned links and other sites (AGENTS.md: Network requests).";

const restrictedAxiosImports = ({ allowDefault = false, paths = [], patterns = [] } = {}) => [
    'error',
    {
        paths: [
            ...(allowDefault
                ? []
                : [{ name: 'axios', importNames: ['default'], allowTypeImports: true, message: axiosPackageMessage }]),
            {
                name: 'axios',
                importNames: ['create', 'Axios', 'getAdapter'],
                allowTypeImports: true,
                message: newClientMessage,
            },
            ...paths,
        ],
        patterns: [{ group: ['axios/*'], allowTypeImports: true, message: newClientMessage }, ...patterns],
    },
];

const rawRequestGlobals = ['fetch', 'XMLHttpRequest', 'EventSource'];
const restrictedRequests = ({ allowFetch = false, allowCreateCalls = false } = {}) => {
    const names = rawRequestGlobals.filter((name) => !(allowFetch && name === 'fetch'));
    return {
        'no-restricted-globals': ['error', ...names.map((name) => ({ name, message: rawRequestMessage }))],
        'no-restricted-properties': [
            'error',
            ...['window', 'globalThis', 'self'].flatMap((object) =>
                names.map((property) => ({ object, property, message: rawRequestMessage }))
            ),
            { object: 'navigator', property: 'sendBeacon', message: rawRequestMessage },
            ...(allowCreateCalls
                ? []
                : [
                      { property: 'create', allowObjects: ['Object'], message: newClientMessage },
                      { property: 'Axios', message: newClientMessage },
                  ]),
        ],
    };
};

const noDynamicAxiosImport = {
    create: (context) => ({
        ImportExpression(node) {
            if (/^axios(\/|$)/.test(node.source.value)) context.report({ node, message: newClientMessage });
        },
    }),
};

const styledMessage = 'Use MUI props, a small sx object or a theme token instead of styled() (AGENTS.md: UI).';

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

// Options do not merge across config blocks: each block sets the full rule, and a later block replaces an
// earlier one.
const restrictedImports = ({ domainLogic = false } = {}) => [
    'error',
    {
        paths: styledImportRestrictions,
        patterns: [styledSubpathRestriction, cssImportRestriction, ...(domainLogic ? [domainLogicRestriction] : [])],
    },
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
    sectionFeature:
        'A section may not import another feature or its sections, and no feature may import a section of another feature; move the shared code to domains/, composites/, ui/ or lib/ (AGENTS.md: Folder structure).',
    sectionSibling:
        'A section may not import a sibling section; move the shared code up into the parent feature, or down to domains/, composites/, ui/ or lib/ (AGENTS.md: Folder structure).',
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
    plainClient:
        "Only lib/ files and a domain's non-UI files import the plain axios client; call a query, hook or lib/ helper that uses it instead.",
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

const queriesImportRestrictions = [
    {
        name: 'react',
        allowTypeImports: true,
        message: 'Queries files hold queryOptions factories and their types only.',
    },
    {
        name: '@tanstack/react-query',
        importNames: ['useQuery', 'useMutation', 'useQueryClient', 'useSuspenseQuery'],
        message: 'Queries files hold queryOptions factories only; call query hooks from a use*.tsx hook.',
    },
];

export default defineConfig([
    // Only .ts and .tsx files are linted. ESLint skips node_modules by itself; dot folders can hold other checkouts.
    globalIgnores(['**/dist', '**/.*', '**/*.{js,cjs,mjs}']),
    {
        files: ['**/*.{ts,tsx}'],
        extends: [
            js.configs.recommended,
            tsPlugin.configs['flat/recommended'],
            reactHooks.configs['recommended-latest'],
            prettierConfig,
        ],
        languageOptions: {
            ecmaVersion: 2020,
            globals: globals.browser,
            parser: tsParser,
            parserOptions: {
                project: ['./tsconfig.eslint.json', './tsconfig.eslint.node.json'],
                tsconfigRootDir: rootDir,
            },
        },
        plugins: {
            react,
            'react-refresh': reactRefresh,
            prettier,
            '@eslint-community/eslint-comments': eslintComments,
            'react-you-might-not-need-an-effect': noUnneededEffect,
            '@tanstack/query': tanstackQuery,
        },
        settings: {
            'import/resolver': { typescript: { project: path.join(rootDir, 'tsconfig.json') } },
            'boundaries/root-path': rootDir,
            'boundaries/legacy-templates': false,
            'boundaries/elements': [
                { type: 'app', pattern: 'src/app', partialMatch: false },
                // The section pattern comes first so it wins: a file under src/features/<F>/<Section>/ is a section, not
                // its feature. A section is a PascalCase folder directly inside a feature, and it is flat. The pattern is meant for folders only;
                // PascalCase files at a feature root still resolve to `feature` (checked by hand when this was added).
                {
                    type: 'section',
                    pattern: 'src/features/*/[A-Z]*',
                    partialMatch: false,
                    capture: ['feature', 'section'],
                },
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
                { category: 'plain-client', pattern: 'src/lib/plainHttp.ts' },
                { category: 'domain-ui', pattern: 'src/domains/*/[A-Z]*.tsx' },
                { category: 'spec', pattern: '**/*.{spec,test}.{ts,tsx}' },
            ],
        },
        rules: {
            'react-refresh/only-export-components': 'off',
            'react/jsx-key': 'error',
            'react/jsx-no-useless-fragment': 'error',
            'react/no-unstable-nested-components': 'error',
            '@typescript-eslint/await-thenable': 'error',
            '@typescript-eslint/no-misused-promises': 'error',
            '@typescript-eslint/no-unsafe-call': 'error',
            '@typescript-eslint/no-unsafe-return': 'error',
            '@typescript-eslint/switch-exhaustiveness-check': 'error',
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
            // ESLint 9 dropped this from its recommended set and allows functions in blocks by default. Keep the old check.
            'no-inner-declarations': ['error', 'functions', { blockScopedFunctions: 'disallow' }],
            'prettier/prettier': 2,
            '@eslint-community/eslint-comments/require-description': 'error',
            'no-warning-comments': ['error', { terms: ['@ts-nocheck'], location: 'start' }],
            'no-console': ['error', { allow: ['warn', 'error'] }],
            'no-nested-ternary': 'error',
            'max-lines': ['error', { max: 600 }],
            'no-restricted-imports': restrictedImports(),
            '@typescript-eslint/no-restricted-imports': restrictedAxiosImports(),
            'react-you-might-not-need-an-effect/no-derived-state': 'error',
            'react-you-might-not-need-an-effect/no-chain-state-updates': 'error',
            'react-you-might-not-need-an-effect/no-initialize-state': 'error',
            'react-you-might-not-need-an-effect/no-pass-data-to-parent': 'error',
            '@tanstack/query/exhaustive-deps': 'error',
        },
    },
    {
        // Playwright runs in Node, where printing is how you debug a test (see the DBG logging in e2e specs).
        files: ['e2e/**'],
        rules: { 'no-console': 'off' },
    },
    {
        files: ['src/**'],
        plugins: { boundaries },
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
                                            'section',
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
                                            types: ['feature', 'section'],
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
                            from: { element: { type: 'section' } },
                            allow: {
                                to: [
                                    {
                                        element: {
                                            type: 'section',
                                            captured: {
                                                feature: '{{ from.element.captured.feature }}',
                                                section: '{{ from.element.captured.section }}',
                                            },
                                        },
                                    },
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
                            disallow: {
                                to: {
                                    element: {
                                        type: 'section',
                                        captured: { feature: '!{{ from.element.captured.feature }}' },
                                    },
                                },
                            },
                            message: boundaryMessages.sectionFeature,
                        },
                        {
                            from: { element: { type: 'section' } },
                            disallow: {
                                to: {
                                    element: {
                                        types: ['feature', 'section'],
                                        captured: { feature: '!{{ from.element.captured.feature }}' },
                                    },
                                },
                            },
                            message: boundaryMessages.sectionFeature,
                        },
                        {
                            from: { element: { type: 'section' } },
                            disallow: {
                                to: {
                                    element: {
                                        type: 'section',
                                        captured: {
                                            feature: '{{ from.element.captured.feature }}',
                                            section: '!{{ from.element.captured.section }}',
                                        },
                                    },
                                },
                            },
                            message: boundaryMessages.sectionSibling,
                        },
                        {
                            from: { element: { types: ['feature', 'section'] } },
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
                            disallow: { to: { element: { types: ['app', 'feature', 'section'] } } },
                            message: boundaryMessages.domainApp,
                        },
                        {
                            from: { element: { type: 'domain' } },
                            allow: { to: { file: { categories: 'axios-client' } } },
                        },
                        {
                            from: { element: { type: 'ui' } },
                            disallow: { to: { element: { types: ['app', 'feature', 'section', 'domain'] } } },
                            message: boundaryMessages.ui,
                        },
                        { from: { element: { type: 'ui' } }, allow: { to: { file: { categories: 'theme' } } } },
                        {
                            from: { element: { type: 'lib' } },
                            disallow: {
                                to: {
                                    element: {
                                        types: [
                                            'app',
                                            'feature',
                                            'section',
                                            'composite',
                                            'domain',
                                            'ui',
                                            'asset',
                                            'mock',
                                        ],
                                    },
                                },
                            },
                            message: boundaryMessages.lib,
                        },
                        {
                            from: { element: { type: 'composite' } },
                            disallow: { to: { element: { types: ['feature', 'section'] } } },
                            message: boundaryMessages.compositeFeature,
                        },
                        {
                            from: { element: { type: 'composite' } },
                            disallow: { to: { element: { type: 'app' } } },
                            message: boundaryMessages.compositeApp,
                        },
                        // Only a domain's non-UI files call the backend through the axios client.
                        {
                            from: { element: { types: ['feature', 'section', 'composite', 'ui'] } },
                            disallow: { to: { file: { categories: 'axios-client' } } },
                            message: boundaryMessages.axiosClient,
                        },
                        {
                            from: { element: { type: 'domain' }, file: { categories: 'domain-ui' } },
                            disallow: { to: { file: { categories: 'axios-client' } } },
                            message: boundaryMessages.axiosClient,
                        },
                        {
                            from: { element: { types: ['app', 'feature', 'section', 'composite', 'ui', 'mock'] } },
                            disallow: { to: { file: { categories: 'plain-client' } } },
                            message: boundaryMessages.plainClient,
                        },
                        {
                            from: { element: { type: 'domain' }, file: { categories: 'domain-ui' } },
                            disallow: { to: { file: { categories: 'plain-client' } } },
                            message: boundaryMessages.plainClient,
                        },
                        {
                            from: { element: { types: ['domain', 'ui', 'lib'] } },
                            disallow: { to: { element: { type: 'composite' } } },
                            message: boundaryMessages.composite,
                        },
                        // Specs wrap what they render in the app theme and mock or spy on the axios clients.
                        {
                            from: { file: { categories: 'spec' } },
                            allow: { to: { file: { categories: ['theme', 'axios-client', 'plain-client'] } } },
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
        files: ['src/**'],
        plugins: { requests: { rules: { 'no-dynamic-axios-import': noDynamicAxiosImport } } },
        rules: { ...restrictedRequests({ allowCreateCalls: true }), 'requests/no-dynamic-axios-import': 'error' },
    },
    {
        // Only these files may import a client, so `create` keeps its ordinary meaning everywhere else.
        files: ['src/{app,domains,lib}/**'],
        ignores: ['src/domains/*/[A-Z]*.tsx'],
        rules: restrictedRequests(),
    },
    { files: fetchFiles, rules: restrictedRequests({ allowFetch: true }) },
    { files: fetchSpecFiles, rules: restrictedRequests({ allowFetch: true, allowCreateCalls: true }) },
    {
        files: axiosClientFiles,
        rules: {
            ...restrictedRequests({ allowCreateCalls: true }),
            '@typescript-eslint/no-restricted-imports': restrictedAxiosImports({ allowDefault: true }),
        },
    },
    {
        files: defaultAxiosOtherFiles,
        rules: { '@typescript-eslint/no-restricted-imports': restrictedAxiosImports({ allowDefault: true }) },
    },
    {
        // A domain's hooks, queries, helpers and models never render. Domain components (PascalCase .tsx) may
        // use notistack, so they are not covered here.
        files: ['src/domains/**/*.ts', 'src/domains/**/use*.tsx'],
        ignores: ['**/*.{spec,test}.{ts,tsx}'],
        rules: { 'no-restricted-imports': restrictedImports({ domainLogic: true }) },
    },
    {
        // Helpers and constants take and return plain data. no-restricted-syntax options do not merge, so a
        // use*.helpers.ts in hooks/ gets the same JSX ban from the hooks block below.
        files: ['src/**/*.{helpers,consts}.{ts,tsx}'],
        rules: {
            '@typescript-eslint/no-restricted-imports': restrictedAxiosImports({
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
                            ...plainDataFileSuffixes.flatMap((suffix) => [`!**/*.${suffix}`, `!**/*.${suffix}.ts`]),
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
            }),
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
        ignores: ['**/*.{spec,test}.{ts,tsx}'],
        rules: { 'no-restricted-syntax': noJsx("Hooks don't render. Put JSX in a component and import it.") },
    },
    {
        // Queries files hold queryOptions factories and their types only.
        files: ['src/domains/**/*Queries.ts'],
        rules: {
            '@typescript-eslint/no-restricted-imports': restrictedAxiosImports({ paths: queriesImportRestrictions }),
            'no-restricted-syntax': [
                'error',
                {
                    selector: 'CallExpression[callee.name=/^(useQuery|useMutation|useQueryClient|useSuspenseQuery)$/]',
                    message: 'Queries files hold queryOptions factories only; call query hooks from a use*.tsx hook.',
                },
            ],
        },
    },
    {
        files: defaultAxiosQueriesFiles,
        rules: {
            '@typescript-eslint/no-restricted-imports': restrictedAxiosImports({
                allowDefault: true,
                paths: queriesImportRestrictions,
            }),
        },
    },
    {
        files: ['src/**/*.spec.{ts,tsx}', 'src/**/*.test.{ts,tsx}', 'tests/**/*.{ts,tsx}'],
        plugins: { '@vitest': vitest },
        rules: {
            'max-lines': 'off',
            // Mock calls and matchers are typed `any`, and a wrong type here fails the test, not the app
            '@typescript-eslint/no-unsafe-call': 'off',
            '@typescript-eslint/no-unsafe-return': 'off',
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
        // After the helpers, hooks, queries and spec blocks, so their no-restricted-syntax options cannot
        // replace this error on an unlisted file.
        files: ['src/composites/**'],
        ignores: compositesAllowlist.flatMap((entry) => [`src/composites/${entry}.*`, `src/composites/${entry}/**`]),
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector: 'Program',
                    message:
                        'src/composites/ is a last resort and this is not on its allowlist. Put the component in the feature that uses it. Add it to composites/ only when leaving it out means copying a large block of code into several features; then add it to compositesAllowlist in eslint.config.js in the same PR, with a one-line reason (AGENTS.md: Where a new file goes).',
                },
            ],
        },
    },
    {
        // Folder elements switch off the folder-depth check of boundaries/no-unknown-files, so this checks the
        // shapes in AGENTS.md "Folder structure". It must stay the last block: no-restricted-syntax options
        // do not merge, and a misplaced file errors either way.
        files: ['src/**'],
        ignores: [
            'src/vite-env.d.ts',
            'src/{app,composites,ui}/*',
            'src/{app,composites,ui}/*/*',
            'src/lib/*',
            'src/domains/*/*',
            'src/features/*/*',
            'src/features/*/{components,hooks,contexts}/*',
            'src/features/*/[A-Z]*/*',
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
]);
