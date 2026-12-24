import eslintComments from '@eslint-community/eslint-plugin-eslint-comments';
import tsParser from '@typescript-eslint/parser';
import { defineConfig, globalIgnores } from 'eslint/config';

// ESLint drops quotes and empty names from a disable comment, but the comments plugin does not. So a comment that
// names '' or 'max-lines', in quotes, would get past the locked rules in eslint.config.js.
const plainRuleNames = {
    create: (context) => ({
        Program() {
            for (const comment of context.sourceCode.getAllComments()) {
                const [, names] =
                    comment.value.split(/\s-{2,}\s/)[0].match(/^\s*eslint-disable-next-line\b(.*)$/s) ?? [];
                if (names?.split(',').some((name) => !/^@?[a-z][a-z0-9/@-]*$/.test(name.trim())))
                    context.report({
                        loc: comment.loc,
                        message: 'Name each disabled rule plainly, with no quotes or empty names.',
                    });
            }
        },
    }),
};

// Run with --no-inline-config (npm run lint:comments). In the main run, a `/* eslint some-rule: off */` comment can
// switch off the very rule that bans it. Here no comment has any effect.
export default defineConfig([
    globalIgnores(['**/dist', '**/.*', '**/*.{js,cjs,mjs}']),
    {
        files: ['**/*.{ts,tsx}'],
        languageOptions: { parser: tsParser },
        plugins: {
            '@eslint-community/eslint-comments': eslintComments,
            comments: { rules: { 'plain-rule-names': plainRuleNames } },
        },
        rules: {
            '@eslint-community/eslint-comments/no-use': ['error', { allow: ['eslint-disable-next-line'] }],
            'comments/plain-rule-names': 'error',
        },
    },
]);
