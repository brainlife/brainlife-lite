import { describe, expect, it } from 'vitest';
import { IBossDBCollection } from '@/models/BossDB.model';
import {
    collectionSearchText,
    compareCollections,
    filterAndSortCollections,
    filterChannels,
    paginateItems,
} from './BossDB.helpers';

function collection(overrides: Partial<IBossDBCollection>): IBossDBCollection {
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
        status: '',
        collections: [],
        ...overrides,
    };
}

describe('collectionSearchText', () => {
    it('joins name, blurb, id, species, tags, and data types', () => {
        expect(
            collectionSearchText(
                collection({
                    name: 'Mouse EM',
                    id: 'mouse',
                    blurb: 'High resolution',
                    species: ['Mus musculus'],
                    tags: ['connectome'],
                    dataTypes: ['EM'],
                })
            )
        ).toContain('mouse em');
        expect(
            collectionSearchText(
                collection({
                    name: 'Mouse EM',
                    tags: ['connectome'],
                })
            )
        ).toContain('connectome');
    });
});

describe('compareCollections', () => {
    it('sorts by name, date, id, and publication count', () => {
        const alpha = collection({ id: 'a', name: 'Alpha', date: '2020-01-01', publications: [] });
        const beta = collection({
            id: 'b',
            name: 'Beta',
            date: '2021-01-01',
            publications: [{ authors: [], citationName: '', name: 'Paper', url: '', DOI: '' }],
        });

        expect(compareCollections(alpha, beta, 'name')).toBeLessThan(0);
        expect(compareCollections(alpha, beta, '-name')).toBeGreaterThan(0);
        expect(compareCollections(alpha, beta, 'date')).toBeLessThan(0);
        expect(compareCollections(alpha, beta, '-date')).toBeGreaterThan(0);
        expect(compareCollections(alpha, beta, 'id')).toBeLessThan(0);
        expect(compareCollections(alpha, beta, '-publications')).toBeGreaterThan(0);
    });
});

describe('filterAndSortCollections', () => {
    const collections = [
        collection({ id: 'zebra', name: 'Zebra', date: '2019-01-01', tags: ['em'] }),
        collection({ id: 'mouse', name: 'Mouse', date: '2022-01-01', blurb: 'cortex volume' }),
        collection({ id: 'fly', name: 'Fly', date: '2021-01-01', species: ['Drosophila'] }),
    ];

    it('filters in memory by search text and sorts by the requested ordering', () => {
        expect(filterAndSortCollections(collections, 'mouse', 'name').map((item) => item.id)).toEqual(['mouse']);
        expect(filterAndSortCollections(collections, 'drosophila', '-date').map((item) => item.id)).toEqual(['fly']);
        expect(filterAndSortCollections(collections, '', 'name').map((item) => item.id)).toEqual([
            'fly',
            'mouse',
            'zebra',
        ]);
        expect(filterAndSortCollections(collections, '', '-date').map((item) => item.id)).toEqual([
            'mouse',
            'fly',
            'zebra',
        ]);
    });
});

describe('paginateItems', () => {
    it('slices a 0-based page of results', () => {
        expect(paginateItems(['a', 'b', 'c', 'd'], 1, 2)).toEqual(['c', 'd']);
        expect(paginateItems(['a', 'b'], 4, 2)).toEqual([]);
    });
});

describe('filterChannels', () => {
    const channels = [
        { name: 'em', type: 'image', datatype: 'uint8' },
        { name: 'seg', type: 'annotation', datatype: 'uint64' },
    ];

    it('matches name, type, or datatype', () => {
        expect(filterChannels(channels, 'EM').map((item) => item.name)).toEqual(['em']);
        expect(filterChannels(channels, 'annotation').map((item) => item.name)).toEqual(['seg']);
        expect(filterChannels(channels, 'uint8').map((item) => item.name)).toEqual(['em']);
        expect(filterChannels(channels, '  ')).toEqual(channels);
    });
});
