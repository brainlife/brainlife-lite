// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { buildImportMap } from './checkPlacement.mjs';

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
        const map = buildImportMap(dir, files);
        expect([...map.get('src/features/A/Page.tsx')].sort()).toEqual([
            'src/domains/x/types.ts',
            'src/features/A/helper.ts',
        ]);
    });
});
