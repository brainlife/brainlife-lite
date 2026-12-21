// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { checkFolderCaps, countFolderFiles } from './folderCaps.helpers.mjs';

const make = (folder, count, ext = 'ts') => Array.from({ length: count }, (_, i) => `${folder}/file${i}.${ext}`);

describe('countFolderFiles', () => {
    it('counts files in components, hooks and contexts towards the feature', () => {
        const files = [
            'src/features/A/Page.tsx',
            'src/features/A/components/Row.tsx',
            'src/features/A/hooks/useA.ts',
            'src/features/A/contexts/AContext.tsx',
        ];
        expect(countFolderFiles(files).get('src/features/A')).toBe(4);
    });

    it('leaves out specs, tests, mocks and fixtures', () => {
        const files = [
            'src/domains/d/a.ts',
            'src/domains/d/a.spec.ts',
            'src/domains/d/a.test.tsx',
            'src/domains/d/__mocks__/m.ts',
            'src/domains/d/sub/__fixtures__/f.json',
        ];
        expect(countFolderFiles(files).get('src/domains/d')).toBe(1);
    });

    it('counts a helpers file whose name contains .test. like any other file', () => {
        expect(countFolderFiles(['src/domains/d/a.ts', 'src/domains/d/a.test.helpers.ts']).get('src/domains/d')).toBe(
            2
        );
    });

    it('counts names that only contain test or spec, and non-spec extensions', () => {
        const files = [
            'src/domains/d/latest.ts',
            'src/domains/d/useLatest.ts',
            'src/domains/d/x.test.json',
            'src/domains/d/x.spec.mjs',
            'src/domains/d/y.spec.cts',
            'src/domains/d/z.test.mts',
        ];
        expect(countFolderFiles(files).get('src/domains/d')).toBe(3);
    });

    it('counts a camelCase folder inside a feature towards the feature, not as a section', () => {
        const counts = countFolderFiles(['src/features/A/Page.tsx', 'src/features/A/someThing/x.ts']);
        expect(counts.get('src/features/A')).toBe(2);
        expect(counts.has('src/features/A/someThing')).toBe(false);
    });

    it('leaves out snapshot files', () => {
        const files = ['src/domains/d/a.ts', 'src/domains/d/__snapshots__/a.spec.ts.snap'];
        expect(countFolderFiles(files).get('src/domains/d')).toBe(1);
    });

    it('counts non-code files', () => {
        const files = ['src/domains/d/a.ts', 'src/domains/d/data.json', 'src/domains/d/icon.svg'];
        expect(countFolderFiles(files).get('src/domains/d')).toBe(3);
    });

    it('counts a section on its own and leaves it out of the feature', () => {
        const files = [
            'src/features/A/Page.tsx',
            'src/features/A/Section/One.tsx',
            'src/features/A/Section/components/Two.tsx',
            'src/features/A/components/Row.tsx',
        ];
        const counts = countFolderFiles(files);
        expect(counts.get('src/features/A')).toBe(2);
        expect(counts.get('src/features/A/Section')).toBe(2);
    });

    it('does not treat a lowercase folder as a section', () => {
        const counts = countFolderFiles(['src/features/A/Page.tsx', 'src/features/A/helpers/x.ts']);
        expect(counts.get('src/features/A')).toBe(2);
    });

    it('does not count other layers', () => {
        expect(countFolderFiles(make('src/ui/Thing', 40)).size).toBe(0);
    });
});

describe('checkFolderCaps', () => {
    it('passes a folder at the cap', () => {
        expect(checkFolderCaps(make('src/domains/d', 30))).toEqual([]);
    });

    it('fails a folder over the cap', () => {
        expect(checkFolderCaps(make('src/domains/d', 31))).toEqual([
            'src/domains/d has 31 files, over the cap of 30; split it sideways into a sibling feature or domain, or move files into a section (AGENTS.md: Folder structure).',
        ]);
    });

    it('fails a section over the cap', () => {
        const files = make('src/features/A/Section', 31);
        expect(checkFolderCaps(files)[0]).toContain('src/features/A/Section has 31 files');
    });
});
