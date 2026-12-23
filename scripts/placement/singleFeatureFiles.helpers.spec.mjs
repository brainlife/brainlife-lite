// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { findSingleFeatureFiles } from './singleFeatureFiles.helpers.mjs';

const run = (edges, extraFiles = [], networkFiles = new Set()) => {
    const importMap = new Map();
    const files = new Set(extraFiles);
    for (const [from, ...tos] of edges) {
        files.add(from);
        tos.forEach((to) => files.add(to));
        importMap.set(from, new Set([...(importMap.get(from) ?? []), ...tos]));
    }
    return findSingleFeatureFiles([...files], importMap, networkFiles).map((hit) => hit.file);
};

const AXIOS = 'src/app/axios.config.ts';

describe('findSingleFeatureFiles', () => {
    it('flags a domain file used by one feature', () => {
        expect(run([['src/features/A/Page.tsx', 'src/domains/x/helper.ts']])).toEqual(['src/domains/x/helper.ts']);
    });

    it('counts two files in one feature as one user', () => {
        expect(
            run([
                ['src/features/A/Page.tsx', 'src/domains/x/helper.ts'],
                ['src/features/A/hooks/useThing.ts', 'src/domains/x/helper.ts'],
            ])
        ).toEqual(['src/domains/x/helper.ts']);
    });

    it('names the feature and the fix in the message', () => {
        const hits = findSingleFeatureFiles(
            ['src/features/A/Page.tsx', 'src/composites/Thing.tsx'],
            new Map([['src/features/A/Page.tsx', new Set(['src/composites/Thing.tsx'])]])
        );
        expect(hits[0].message).toBe(
            'src/composites/Thing.tsx is used only by features/A; move it into src/features/A/ (AGENTS.md: Where a new file goes, rule 1).'
        );
    });

    it('does not flag a file used by two features', () => {
        expect(
            run([
                ['src/features/A/Page.tsx', 'src/domains/x/helper.ts'],
                ['src/features/B/Page.tsx', 'src/domains/x/helper.ts'],
            ])
        ).toEqual([]);
    });

    it('does not flag a file that src/app also uses', () => {
        expect(
            run([
                ['src/features/A/Page.tsx', 'src/domains/x/helper.ts'],
                ['src/app/Sidenav.tsx', 'src/domains/x/helper.ts'],
            ])
        ).toEqual([]);
    });

    it('counts a section folder as its parent feature', () => {
        expect(
            run([
                ['src/features/A/Section/Page.tsx', 'src/domains/x/helper.ts'],
                ['src/features/A/Other/Page.tsx', 'src/domains/x/helper.ts'],
            ])
        ).toEqual(['src/domains/x/helper.ts']);
    });

    it('walks through domains, composites, ui and lib to the features', () => {
        const edges = [
            ['src/features/A/Page.tsx', 'src/ui/Box.tsx'],
            ['src/ui/Box.tsx', 'src/lib/format.ts'],
            ['src/lib/format.ts', 'src/composites/Card.tsx'],
            ['src/composites/Card.tsx', 'src/domains/x/deep.ts'],
        ];
        expect(run(edges)).toEqual(['src/composites/Card.tsx', 'src/domains/x/deep.ts']);
    });

    it('flags all files in a chain that reaches one feature, and none when it reaches two', () => {
        const chain = [
            ['src/domains/x/outer.ts', 'src/domains/y/inner.ts'],
            ['src/features/A/Page.tsx', 'src/domains/x/outer.ts'],
        ];
        expect(run(chain)).toEqual(['src/domains/x/outer.ts', 'src/domains/y/inner.ts']);
        expect(run([...chain, ['src/features/B/Page.tsx', 'src/domains/x/outer.ts']])).toEqual([]);
    });

    it('handles import cycles', () => {
        const edges = [
            ['src/domains/x/a.ts', 'src/domains/x/b.ts'],
            ['src/domains/x/b.ts', 'src/domains/x/a.ts'],
            ['src/features/A/Page.tsx', 'src/domains/x/a.ts'],
        ];
        expect(run(edges)).toEqual(['src/domains/x/a.ts', 'src/domains/x/b.ts']);
    });

    it('ignores specs, tests and mocks as users', () => {
        const target = 'src/domains/x/helper.ts';
        for (const user of [
            'src/features/A/Page.spec.tsx',
            'src/features/A/Page.test.ts',
            'src/mocks/handlers.ts',
            'src/features/A/__mocks__/thing.ts',
            'src/features/A/__fixtures__/thing.ts',
        ]) {
            expect(run([[user, target]])).toEqual([]);
        }
    });

    it('does not count a spec user next to a real feature user', () => {
        expect(
            run([
                ['src/features/A/Page.tsx', 'src/domains/x/helper.ts'],
                ['src/features/B/Page.spec.tsx', 'src/domains/x/helper.ts'],
            ])
        ).toEqual(['src/domains/x/helper.ts']);
    });

    it('does not flag a chain of domain and composite files that reaches no feature', () => {
        expect(
            run([
                ['src/composites/Card.tsx', 'src/domains/x/inner.ts'],
                ['src/domains/y/outer.ts', 'src/composites/Card.tsx'],
            ])
        ).toEqual([]);
    });

    it('does not count src/mocks as a user, even when a feature imports the mock', () => {
        expect(
            run([
                ['src/features/A/Page.tsx', 'src/mocks/handlers.ts'],
                ['src/mocks/handlers.ts', 'src/domains/x/helper.ts'],
            ])
        ).toEqual([]);
    });

    it('treats files named like latest.ts as real users and real targets, not specs', () => {
        expect(run([['src/features/A/latest.ts', 'src/domains/x/useLatest.ts']])).toEqual([
            'src/domains/x/useLatest.ts',
        ]);
        expect(run([['src/features/A/Page.tsx', 'src/domains/x/latest.ts']])).toEqual(['src/domains/x/latest.ts']);
    });

    it('does not flag a file with no users', () => {
        expect(run([], ['src/domains/x/unused.ts'])).toEqual([]);
    });

    it('does not flag files outside domains and composites', () => {
        expect(
            run([['src/features/A/Page.tsx', 'src/ui/Box.tsx', 'src/lib/format.ts', 'src/features/A/Helper.ts']])
        ).toEqual([]);
    });

    it('does not count e2e or other non-src importers', () => {
        expect(run([['e2e/thing.ts', 'src/domains/x/helper.ts']])).toEqual([]);
    });

    describe('backend pins', () => {
        const featureUses = (file) => ['src/features/A/Page.tsx', file];

        it.each([
            ['a Queries file', 'src/domains/x/xQueries.ts'],
            ['a tsx Queries file', 'src/domains/x/xQueries.tsx'],
            ['a model file', 'src/domains/x/X.model.ts'],
        ])('never flags %s', (_name, file) => {
            expect(run([featureUses(file)])).toEqual([]);
        });

        it('never flags a domain file that imports the axios client', () => {
            expect(run([featureUses('src/domains/x/useWrite.tsx'), ['src/domains/x/useWrite.tsx', AXIOS]])).toEqual([]);
        });

        it('never flags a domain file that imports the plain axios client', () => {
            const plainClient = 'src/lib/plainHttp.ts';
            const file = 'src/domains/x/download.ts';
            expect(run([featureUses(file), [file, plainClient]])).toEqual([]);
        });

        it('flags a domain file that only reaches the plain client through a lib helper', () => {
            const edges = [
                featureUses('src/domains/x/download.ts'),
                ['src/domains/x/download.ts', 'src/lib/readFile.ts'],
                ['src/lib/readFile.ts', 'src/lib/plainHttp.ts'],
            ];
            expect(run(edges)).toEqual(['src/domains/x/download.ts']);
        });

        it('does not pin a hook whose name merely ends in Queries', () => {
            expect(run([featureUses('src/domains/x/useXQueries.ts')])).toEqual(['src/domains/x/useXQueries.ts']);
        });

        it('pins a file that calls the network, and what it imports', () => {
            const edges = [
                featureUses('src/domains/x/download.ts'),
                ['src/domains/x/download.ts', 'src/domains/x/urls.ts'],
                ['src/features/A/Page.tsx', 'src/domains/x/urls.ts'],
            ];
            expect(run(edges, [], new Set(['src/domains/x/download.ts']))).toEqual([]);
            expect(run(edges)).toEqual(['src/domains/x/download.ts', 'src/domains/x/urls.ts']);
        });

        it('pins files a pinned file imports, transitively and across domains', () => {
            const edges = [
                featureUses('src/domains/x/xQueries.ts'),
                ['src/domains/x/xQueries.ts', 'src/domains/y/shape.ts'],
                ['src/domains/y/shape.ts', 'src/domains/z/deep.ts'],
                ['src/features/A/Page.tsx', 'src/domains/z/deep.ts', 'src/domains/y/shape.ts'],
            ];
            expect(run(edges)).toEqual([]);
        });

        it('does not pin a file that only imports a pinned file', () => {
            const edges = [
                ['src/domains/x/useThing.ts', 'src/domains/x/xQueries.ts'],
                ['src/features/A/Page.tsx', 'src/domains/x/useThing.ts'],
            ];
            expect(run(edges)).toEqual(['src/domains/x/useThing.ts']);
        });

        it('does not pin composites', () => {
            expect(
                run([
                    ['src/features/A/Page.tsx', 'src/composites/Card.tsx'],
                    ['src/composites/Card.tsx', AXIOS],
                ])
            ).toEqual(['src/composites/Card.tsx']);
        });
    });
});
