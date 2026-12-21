import { describe, expect, it } from 'vitest';
import type { InteractiveDataset } from '@/domains/dataset/datasetQueries';
import type { IDataType, IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import type { IPublicationGroup } from '@/domains/publication/Publication.model';
import {
    buildInteractiveVisualization,
    buildMediaItemPatch,
    canPublishInteractiveDataset,
    EMPTY_MEDIA_ITEMS,
    groupDatasetsByDatatype,
    mergeDatasetsById,
    needsNiivueRegistry,
    resolveInteractiveStorage,
    savedInteractiveDatasetIds,
    sortCohortChoices,
    viewerOptionsForDatatype,
} from './publicationGroupMedia.helpers';

const dataset = (overrides: Record<string, unknown> = {}) => ({ _id: 'd1', ...overrides }) as InteractiveDataset;
const datatype = (overrides: Record<string, unknown> = {}) => ({ name: 'neuro/dwi', ...overrides }) as IDataType;
const group = (overrides: Partial<IPublicationGroup> = {}) => overrides as IPublicationGroup;

describe('canPublishInteractiveDataset', () => {
    it.each([
        ['a storage bucket', { storage_config: { bucket: 'b' } }],
        ['s3fs storage', { storage: 's3fs' }],
        ['s3fs-embargo storage', { storage: 's3fs-embargo' }],
        ['copy storage', { storage: 'copy' }],
        ['a viz preview prefix', { viz_preview: { prefix: 'p' } }],
    ])('accepts %s', (_name, overrides) => {
        expect(canPublishInteractiveDataset(dataset(overrides))).toBe(true);
    });

    it('rejects a dataset with no publishable storage', () => {
        expect(canPublishInteractiveDataset(dataset({ storage: 'dsc' }))).toBe(false);
    });
});

describe('viewerOptionsForDatatype', () => {
    const niivue = { _id: 'n', ui: 'niivue', name: 'NiiVue' } as IDatatypeVisualizerOption;

    it('returns nothing without a datatype', () => {
        expect(viewerOptionsForDatatype(undefined)).toEqual([]);
    });

    it('keeps object uis that have a name and no docker image', () => {
        const web = { _id: 'w', ui: 'web' } as IDatatypeVisualizerOption;
        const docker = { _id: 'k', ui: 'dock', docker: true } as IDatatypeVisualizerOption;
        const noUi = { _id: 'x' } as IDatatypeVisualizerOption;
        expect(viewerOptionsForDatatype(datatype({ uis: ['str', web, docker, noUi] }))).toEqual([web]);
    });

    it('adds the registry NiiVue entry for a tck datatype without one', () => {
        expect(viewerOptionsForDatatype(datatype({ name: 'neuro/tcks', uis: [] }), [niivue])).toEqual([niivue]);
    });

    it('adds a synthetic NiiVue entry when the registry has none', () => {
        const options = viewerOptionsForDatatype(datatype({ name: 'neuro/track/tck' }));
        expect(options).toHaveLength(1);
        expect(options[0]).toMatchObject({ _id: 'synthetic-niivue', ui: 'niivue', name: 'NiiVue' });
    });

    it('does not duplicate NiiVue when the tck datatype already has it', () => {
        expect(viewerOptionsForDatatype(datatype({ name: 'neuro/tcks', uis: [niivue] }), [niivue])).toEqual([niivue]);
    });

    it('does not add NiiVue to other datatypes', () => {
        expect(viewerOptionsForDatatype(datatype({ uis: [] }), [niivue])).toEqual([]);
    });
});

describe('needsNiivueRegistry', () => {
    it('is true for a tck datatype without NiiVue', () => {
        expect(needsNiivueRegistry([datatype({ name: 'neuro/tcks' })])).toBe(true);
        expect(needsNiivueRegistry([datatype({ name: 'neuro/track/tck', uis: ['x'] })])).toBe(true);
    });

    it('is false for a tck datatype that has NiiVue', () => {
        expect(needsNiivueRegistry([datatype({ name: 'neuro/tcks', uis: [{ ui: 'niivue' }] })])).toBe(false);
    });

    it('is false for other datatypes and for no datatypes', () => {
        expect(needsNiivueRegistry([datatype()])).toBe(false);
        expect(needsNiivueRegistry([])).toBe(false);
    });
});

describe('sortCohortChoices', () => {
    it('puts known cohorts first in their fixed order', () => {
        const choices = sortCohortChoices({ PING: 1, HCP: 2, CamCAN: 3 }, []);
        expect(choices.map(([cohort]) => cohort)).toEqual(['HCP', 'CamCAN', 'PING']);
    });

    it('sorts unknown cohorts alphabetically after known ones', () => {
        const choices = sortCohortChoices({ Zed: 1, Alpha: 2, PING: 3 }, []);
        expect(choices.map(([cohort]) => cohort)).toEqual(['PING', 'Alpha', 'Zed']);
    });

    it('merges saved cohorts without duplicates and uses null for missing counts', () => {
        expect(sortCohortChoices({ HCP: 4 }, ['HCP', 'Mine'])).toEqual([
            ['HCP', 4],
            ['Mine', null],
        ]);
    });
});

describe('savedInteractiveDatasetIds', () => {
    it('collects unique dataset ids across groups and skips empty ones', () => {
        const groups = [
            group({ interactiveVisualizations: [{ dataset_id: 'a' }, { dataset_id: '' }, {}] as never }),
            group({ interactiveVisualizations: [{ dataset_id: 'a' }, { dataset_id: 'b' }] as never }),
            group(),
        ];
        expect(savedInteractiveDatasetIds(groups)).toEqual(['a', 'b']);
    });
});

describe('mergeDatasetsById', () => {
    it('lets later lists win and drops datasets without an id', () => {
        const merged = mergeDatasetsById(
            [dataset({ _id: 'a', size: 1 }), dataset({ _id: undefined })],
            [dataset({ _id: 'a', size: 2 }), dataset({ _id: 'b' })]
        );
        expect(merged.map((item) => [item._id, item.size])).toEqual([
            ['a', 2],
            ['b', undefined],
        ]);
    });
});

describe('groupDatasetsByDatatype', () => {
    it('groups by datatype name, sorts by label and names unknown datatypes', () => {
        const items = [
            dataset({ _id: 'b', datatype: 'x' }),
            dataset({ _id: 'a', datatype: 'x' }),
            dataset({ _id: 'c' }),
        ];
        const grouped = groupDatasetsByDatatype(
            items,
            (item) => (typeof item.datatype === 'string' ? item.datatype : ''),
            (item) => item._id || ''
        );
        expect(Object.keys(grouped)).toEqual(['x', 'Unknown datatype']);
        expect(grouped.x.map((item) => item._id)).toEqual(['a', 'b']);
    });
});

describe('resolveInteractiveStorage', () => {
    it('uses the viz preview bucket and prefix first', () => {
        expect(
            resolveInteractiveStorage(
                dataset({ viz_preview: { bucket: 'vb', prefix: 'vp' }, storage_config: { bucket: 'sb' } }),
                group()
            )
        ).toEqual({ s3bucket: 'vb', s3prefix: 'vp' });
    });

    it('falls through when the viz preview has a bucket but no prefix', () => {
        expect(
            resolveInteractiveStorage(
                dataset({ viz_preview: { bucket: 'vb' }, storage_config: { bucket: 'sb', prefix: 'sp' } }),
                group()
            )
        ).toEqual({ s3bucket: 'sb', s3prefix: 'sp' });
    });

    it('uses the storage config bucket, with an empty prefix by default', () => {
        expect(resolveInteractiveStorage(dataset({ storage_config: { bucket: 'sb', prefix: 'sp' } }), group())).toEqual(
            {
                s3bucket: 'sb',
                s3prefix: 'sp',
            }
        );
        expect(resolveInteractiveStorage(dataset({ storage_config: { bucket: 'sb' } }), group())).toEqual({
            s3bucket: 'sb',
            s3prefix: '',
        });
    });

    it('builds an archive path for s3fs datasets from the dataset project or the publication project', () => {
        expect(resolveInteractiveStorage(dataset({ storage: 's3fs', project: 'pd' }), group(), 'pp')).toEqual({
            s3bucket: 'brainlife',
            s3prefix: 'archive/pd/d1/',
        });
        expect(
            resolveInteractiveStorage(dataset({ storage: 's3fs-embargo', project: { _id: 'po' } }), group(), 'pp')
        ).toEqual({ s3bucket: 'brainlife', s3prefix: 'archive/po/d1/' });
        expect(resolveInteractiveStorage(dataset({ storage: 's3fs' }), group(), 'pp')).toEqual({
            s3bucket: 'brainlife',
            s3prefix: 'archive/pp/d1/',
        });
    });

    it('falls back to the group bucket and prefix, trimming trailing slashes', () => {
        expect(
            resolveInteractiveStorage(dataset({ storage: 'copy' }), group({ s3bucket: 'gb', s3prefix: 'pre/fix//' }))
        ).toEqual({ s3bucket: 'gb', s3prefix: 'pre/fix/d1' });
        expect(resolveInteractiveStorage(dataset({ storage: 'copy' }), group())).toEqual({
            s3bucket: 'apex-connects',
            s3prefix: '/d1',
        });
    });
});

describe('buildInteractiveVisualization', () => {
    it('creates an autoloading visualization with empty files, caption and thumbnail', () => {
        expect(
            buildInteractiveVisualization(dataset(), 'niivue', 'neuro/dwi', { s3bucket: 'b', s3prefix: 'p' })
        ).toEqual({
            viewer: 'niivue',
            datatype: 'neuro/dwi',
            dataset_id: 'd1',
            s3bucket: 'b',
            s3prefix: 'p',
            files: {},
            caption: '',
            thumbnail: '',
            autoload: true,
        });
    });
});

describe('buildMediaItemPatch', () => {
    const existing = { url: 'u' } as never;

    it('appends an empty external link viewer', () => {
        expect(buildMediaItemPatch(group({ viewerLinks: [existing] }), 'viewer-link')).toEqual({
            viewerLinks: [existing, { title: '', url: '' }],
        });
    });

    it('appends an empty image', () => {
        expect(buildMediaItemPatch(group(), 'image')).toEqual({ visualizations: [{ url: '', caption: '' }] });
    });

    it('appends an empty video', () => {
        expect(buildMediaItemPatch(group({ videoPlaylist: [existing] }), 'video')).toEqual({
            videoPlaylist: [existing, { title: '', url: '' }],
        });
    });

    it('appends an empty link asset', () => {
        expect(buildMediaItemPatch(group(), 'asset')).toEqual({ resources: [{ label: '', url: '' }] });
    });
});

describe('buildMediaItemPatch keeps existing items', () => {
    it('keeps existing images when adding one', () => {
        const existing = { url: 'u', caption: 'c' } as never;
        expect(buildMediaItemPatch(group({ visualizations: [existing] }), 'image')).toEqual({
            visualizations: [existing, { url: '', caption: '' }],
        });
    });

    it('keeps existing assets when adding one', () => {
        const existing = { label: 'l', url: 'u' } as never;
        expect(buildMediaItemPatch(group({ resources: [existing] }), 'asset')).toEqual({
            resources: [existing, { label: '', url: '' }],
        });
    });
});

describe('EMPTY_MEDIA_ITEMS', () => {
    it('is never shared with the rows added to a group', () => {
        const first = buildMediaItemPatch(group(), 'image').visualizations?.[0];
        const second = buildMediaItemPatch(group(), 'image').visualizations?.[0];
        expect(first).not.toBe(EMPTY_MEDIA_ITEMS.image);
        expect(first).not.toBe(second);
        expect(first).toEqual(EMPTY_MEDIA_ITEMS.image);
    });

    it.each([
        ['viewer-link', 'viewerLinks'],
        ['video', 'videoPlaylist'],
        ['asset', 'resources'],
    ] as const)('does not share the %s row', (mediaType, field) => {
        const added = (buildMediaItemPatch(group(), mediaType)[field] as unknown[])[0];
        expect(added).not.toBe(EMPTY_MEDIA_ITEMS[mediaType]);
        expect(added).toEqual(EMPTY_MEDIA_ITEMS[mediaType]);
    });
});
