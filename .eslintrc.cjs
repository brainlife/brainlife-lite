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
    plugins: ['react-refresh', '@typescript-eslint', 'prettier'],
    rules: {
        // Off: fixing the 41 warnings meant moving exports across 233 files for a dev-only Fast Refresh benefit (#429).
        'react-refresh/only-export-components': 'off',
        indent: 'off',
        'prettier/prettier': 2,
    },
};
