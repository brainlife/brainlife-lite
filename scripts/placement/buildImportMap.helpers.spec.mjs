// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { buildImportMap } from './buildImportMap.helpers.mjs';

const GOOD_TSCONFIG = {
    compilerOptions: { baseUrl: '.', paths: { '@/*': ['src/*'] }, jsx: 'react-jsx', moduleResolution: 'node' },
    include: ['src'],
};

const dirs = [];
afterEach(() => {
    dirs.splice(0).forEach((dir) => fs.rmSync(dir, { recursive: true, force: true }));
});

/** Creates a temp project; `tsconfig: null` leaves the tsconfig out. */
const makeProject = (sources, tsconfig = GOOD_TSCONFIG) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'placement-'));
    dirs.push(dir);
    if (tsconfig) fs.writeFileSync(path.join(dir, 'tsconfig.json'), JSON.stringify(tsconfig));
    for (const [file, content] of Object.entries(sources)) {
        fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
        fs.writeFileSync(path.join(dir, file), content);
    }
    return dir;
};

const networkFilesOf = (source) => {
    const dir = makeProject({ 'src/domains/x/a.ts': source });
    return [...buildImportMap(dir, ['src/domains/x/a.ts']).networkFiles];
};

describe('buildImportMap', () => {
    it('resolves aliases, relative paths and type-only imports, and skips packages', () => {
        const sources = {
            'src/features/A/Page.tsx':
                "import type { T } from '@/domains/x/types';\nimport { h } from './helper';\nimport React from 'react';\n",
            'src/features/A/helper.ts': 'export const h = 1;\n',
            'src/domains/x/types.ts': 'export type T = string;\n',
        };
        const dir = makeProject(sources);
        const { importMap } = buildImportMap(dir, Object.keys(sources));
        expect([...importMap.get('src/features/A/Page.tsx')].sort()).toEqual([
            'src/domains/x/types.ts',
            'src/features/A/helper.ts',
        ]);
    });

    it.each([
        ['fetch', "export const a = () => fetch('/a');\n"],
        ['WebSocket', "export const a = () => new WebSocket('ws://x');\n"],
        ['EventSource', "export const a = () => new EventSource('/c');\n"],
        ['XMLHttpRequest', 'export const a = () => new XMLHttpRequest();\n'],
        ['sendBeacon', "export const a = () => navigator.sendBeacon('/b');\n"],
        ['a default axios import', "import axios from 'axios';\nexport const a = axios;\n"],
        ['a default plus named axios import', "import axios, { AxiosError } from 'axios';\nexport const a = axios;\n"],
    ])('treats %s as a network call', (_name, source) => {
        expect(networkFilesOf(source)).toEqual(['src/domains/x/a.ts']);
    });

    it.each([
        ['refetch and prefetch', 'export const a = (q) => { q.refetch(); prefetch(); };\n'],
        ['fetchNextPage and fetchQuery', 'export const a = (q) => { q.fetchNextPage(); queryClient.fetchQuery(); };\n'],
        ['a named-only axios import', "import { AxiosError } from 'axios';\nexport const a = AxiosError;\n"],
        ['a type-only axios import', "import type axios from 'axios';\nexport type A = typeof axios;\n"],
    ])('does not treat %s as a network call', (_name, source) => {
        expect(networkFilesOf(source)).toEqual([]);
    });

    it('throws a clear error when tsconfig.json has exactly one error', () => {
        const dir = makeProject(
            { 'src/a.ts': 'export const a = 1;\n' },
            {
                compilerOptions: { target: 'nope' },
                include: ['src'],
            }
        );
        expect(() => buildImportMap(dir, ['src/a.ts'])).toThrow(/Could not read tsconfig.json/);
    });

    it('throws a clear error when tsconfig.json is missing', () => {
        const dir = makeProject({ 'src/a.ts': 'export const a = 1;\n' }, null);
        expect(() => buildImportMap(dir, ['src/a.ts'])).toThrow(/Could not read tsconfig.json/);
    });
});
