import { IBossDBProject, IBossDBPublication } from '@/domains/bossDB/BossDB.model';
import { describe, expect, it } from 'vitest';
import {
    bossDBDatatypeTag,
    bossDBRowId,
    filterAndSortCollections,
    parseBossDBRowId,
    metadataLabel,
    paginateItems,
    ROW_ID_SEPARATOR,
    SUBJECT_SESSION_COLUMN_ID,
} from './BossDB.helpers';

function publication(): IBossDBPublication {
    return { authors: [], citationName: '', name: 'Paper', url: '', DOI: '' };
}

function collection(overrides: Partial<IBossDBProject>): IBossDBProject {
    return {
        name: 'Collection',
        id: 'id',
        doi: '',
        public: true,
        date: '2020-01-01',
        hero: '',
        media: '',
        locations: [],
        species: [],
        brainloc: '',
        blurb: '',
        publications: [],
        links: [],
        description: [],
        tags: [],
        neuroglancer: { Name: '', URI: '' },
        segmentation: [],
        connectomes: [],
        dataTypes: [],
        experiments: [],
        status: '',
        collections: [],
        ...overrides,
    };
}

describe('metadataLabel', () => {
    it('returns strings unchanged, blanks for nullish values, and JSON for everything else', () => {
        expect(metadataLabel('Mus musculus')).toBe('Mus musculus');
        expect(metadataLabel(null)).toBe('');
        expect(metadataLabel(undefined)).toBe('');
        expect(metadataLabel(12)).toBe('12');
        expect(metadataLabel({ kind: 'em' })).toBe('{"kind":"em"}');
    });
});

describe('filterAndSortCollections', () => {
    const collections = [
        collection({
            id: 'col-zebra',
            name: 'Zebra',
            date: '2019-01-01',
            tags: ['em'],
            dataTypes: ['volume'],
            publications: [publication()],
        }),
        collection({
            id: 'mouse',
            name: 'Mouse',
            date: '2022-01-01',
            blurb: 'cortex volume',
            publications: [publication(), publication()],
        }),
        collection({ id: 'fly', name: 'Fly', date: '2021-01-01', species: ['Drosophila'] }),
    ];

    it('matches name, blurb, id, species, tags, and data types without regard to case or surrounding spaces', () => {
        expect(filterAndSortCollections(collections, '  MOUSE ', 'name').map((item) => item.id)).toEqual(['mouse']);
        expect(filterAndSortCollections(collections, 'cortex', 'name').map((item) => item.id)).toEqual(['mouse']);
        expect(filterAndSortCollections(collections, 'col-zebra', 'id').map((item) => item.id)).toEqual(['col-zebra']);
        expect(filterAndSortCollections(collections, 'drosophila', '-date').map((item) => item.id)).toEqual(['fly']);
        expect(filterAndSortCollections(collections, 'em', 'name').map((item) => item.id)).toEqual(['col-zebra']);
        expect(filterAndSortCollections(collections, 'volume', 'name').map((item) => item.id)).toEqual([
            'mouse',
            'col-zebra',
        ]);
        expect(filterAndSortCollections(collections, 'missing', 'name')).toEqual([]);
    });

    it('treats a blank search as a match for every collection and does not mutate the input', () => {
        const snapshot = collections.map((item) => item.id);
        expect(filterAndSortCollections(collections, '   ', 'name').map((item) => item.id)).toEqual([
            'fly',
            'mouse',
            'col-zebra',
        ]);
        expect(collections.map((item) => item.id)).toEqual(snapshot);
    });

    it('sorts names and ids with case-insensitive numeric order, in either direction', () => {
        const numbered = [collection({ id: 'item10', name: 'exp10' }), collection({ id: 'item2', name: 'Exp2' })];
        expect(filterAndSortCollections(numbered, '', 'name').map((item) => item.id)).toEqual(['item2', 'item10']);
        expect(filterAndSortCollections(numbered, '', '-name').map((item) => item.id)).toEqual(['item10', 'item2']);
        expect(filterAndSortCollections(numbered, '', 'id').map((item) => item.id)).toEqual(['item2', 'item10']);
        expect(filterAndSortCollections(numbered, '', '-id').map((item) => item.id)).toEqual(['item10', 'item2']);
    });

    it('sorts by date and publication count, treating a missing publication list as zero', () => {
        const undated = collection({
            id: 'none',
            name: 'None',
            date: '2018-01-01',
            publications: undefined as unknown as IBossDBPublication[],
        });
        const withCounts = [collections[0], collections[1], undated];

        expect(filterAndSortCollections(collections, '', 'date').map((item) => item.id)).toEqual([
            'col-zebra',
            'fly',
            'mouse',
        ]);
        expect(filterAndSortCollections(collections, '', '-date').map((item) => item.id)).toEqual([
            'mouse',
            'fly',
            'col-zebra',
        ]);
        expect(filterAndSortCollections(withCounts, '', 'publications').map((item) => item.id)).toEqual([
            'none',
            'col-zebra',
            'mouse',
        ]);
        expect(filterAndSortCollections(withCounts, '', '-publications').map((item) => item.id)).toEqual([
            'mouse',
            'col-zebra',
            'none',
        ]);
    });

    it('still searches when metadata lists are missing and falls back to an empty label when a name is missing', () => {
        const sparse = collection({
            id: 'sparse',
            name: undefined as unknown as string,
            species: undefined as unknown as string[],
            tags: undefined as unknown as string[],
            dataTypes: undefined as unknown as string[],
        });
        const named = collection({ id: 'named', name: 'Named' });

        expect(filterAndSortCollections([sparse], 'named', 'name')).toEqual([]);
        expect(filterAndSortCollections([sparse, named], '', 'name').map((item) => item.id)).toEqual([
            'sparse',
            'named',
        ]);
    });
});

describe('paginateItems', () => {
    it('slices a 0-based page and clamps a negative page index to the start', () => {
        expect(paginateItems(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['a', 'b']);
        expect(paginateItems(['a', 'b', 'c', 'd'], 1, 2)).toEqual(['c', 'd']);
        expect(paginateItems(['a', 'b', 'c', 'd'], -3, 2)).toEqual(['a', 'b']);
        expect(paginateItems(['a', 'b'], 4, 2)).toEqual([]);
        expect(paginateItems([], 0, 10)).toEqual([]);
    });
});

describe('BossDB table constants', () => {
    it('uses the subject/session column id and a null separator for row ids', () => {
        expect(SUBJECT_SESSION_COLUMN_ID).toBe('Subject / Session');
        expect(ROW_ID_SEPARATOR).toBe('\0');
        expect(bossDBRowId('flywire', 'scan', 'em')).toBe('flywire\0scan\0em');
        expect(parseBossDBRowId('flywire\0scan\0em')).toEqual({
            collection: 'flywire',
            experiment: 'scan',
            channel: 'em',
        });
        expect(parseBossDBRowId('scan\0em')).toBeNull();
    });
});

describe('bossDBDatatypeTag', () => {
    it('keeps annotation and segmentation, and treats every other channel type as image', () => {
        expect(bossDBDatatypeTag('annotation')).toBe('annotation');
        expect(bossDBDatatypeTag('Annotation')).toBe('annotation');
        expect(bossDBDatatypeTag('ANNOTATION')).toBe('annotation');
        expect(bossDBDatatypeTag('Segmentation')).toBe('annotation');
        expect(bossDBDatatypeTag('image')).toBe('image');
        expect(bossDBDatatypeTag('Image')).toBe('image');
        expect(bossDBDatatypeTag('channel')).toBe('image');
        expect(bossDBDatatypeTag('')).toBe('image');
        expect(bossDBDatatypeTag(undefined)).toBe('image');
    });
});
