import eslintComments from '@eslint-community/eslint-plugin-eslint-comments';
import tsParser from '@typescript-eslint/parser';
import { defineConfig, globalIgnores } from 'eslint/config';

// Run with --no-inline-config (npm run lint:comments). In the main run, a `/* eslint some-rule: off */` comment can
// switch off the very rule that bans it. Here no comment has any effect.
export default defineConfig([
    globalIgnores(['**/dist', '**/.*', '**/*.{js,cjs,mjs}']),
    {
        files: ['**/*.{ts,tsx}'],
        languageOptions: { parser: tsParser },
        plugins: { '@eslint-community/eslint-comments': eslintComments },
        rules: { '@eslint-community/eslint-comments/no-use': ['error', { allow: ['eslint-disable-next-line'] }] },
    },
]);
