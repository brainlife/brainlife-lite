// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { buildImportMap } from './buildImportMap.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'placement-'));
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

describe('buildImportMap', () => {
    it('resolves aliases, relative paths and type-only imports, and skips packages', () => {
        const write = (file, content) => {
            fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
            fs.writeFileSync(path.join(dir, file), content);
        };
        write(
            'tsconfig.json',
            JSON.stringify({
                compilerOptions: {
                    baseUrl: '.',
                    paths: { '@/*': ['src/*'] },
                    jsx: 'react-jsx',
                    moduleResolution: 'node',
                },
                include: ['src'],
            })
        );
        write(
            'src/features/A/Page.tsx',
            "import type { T } from '@/domains/x/types';\nimport { h } from './helper';\nimport React from 'react';\n"
        );
        write('src/features/A/helper.ts', 'export const h = 1;\n');
        write('src/domains/x/types.ts', 'export type T = string;\n');

        const files = ['src/features/A/Page.tsx', 'src/features/A/helper.ts', 'src/domains/x/types.ts'];
        const { importMap: map } = buildImportMap(dir, files);
        expect([...map.get('src/features/A/Page.tsx')].sort()).toEqual([
            'src/domains/x/types.ts',
            'src/features/A/helper.ts',
        ]);
    });

    it('lists files that call fetch, WebSocket or EventSource, but not refetch, prefetch, fetchNextPage or fetchQuery', () => {
        const write = (file, content) => fs.writeFileSync(path.join(dir, file), content);
        write('src/domains/x/a.ts', "export const a = () => fetch('/a');\n");
        write('src/domains/x/b.ts', "export const b = () => new WebSocket('ws://x');\n");
        write('src/domains/x/c.ts', "export const c = () => new EventSource('/c');\n");
        write(
            'src/domains/x/d.ts',
            'export const d = (q) => { q.refetch(); prefetch(); q.fetchNextPage(); queryClient.fetchQuery(); };\n'
        );
        const files = ['a', 'b', 'c', 'd'].map((name) => `src/domains/x/${name}.ts`);
        expect([...buildImportMap(dir, files).networkFiles].sort()).toEqual(files.slice(0, 3));
    });

    it('throws a clear error when tsconfig.json has exactly one error', () => {
        const badDir = fs.mkdtempSync(path.join(os.tmpdir(), 'placement-bad-'));
        fs.mkdirSync(path.join(badDir, 'src'));
        fs.writeFileSync(path.join(badDir, 'src/a.ts'), 'export const a = 1;\n');
        fs.writeFileSync(
            path.join(badDir, 'tsconfig.json'),
            JSON.stringify({ compilerOptions: { target: 'nope' }, include: ['src'] })
        );
        try {
            expect(() => buildImportMap(badDir, ['src/a.ts'])).toThrow(/Could not read tsconfig.json/);
        } finally {
            fs.rmSync(badDir, { recursive: true, force: true });
        }
    });
});
