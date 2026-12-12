import { ICollection } from '@/domains/collection/Collection.model';
import { describe, expect, it } from 'vitest';
import {
    collectionGroupKey,
    filterAndSortCollections,
    latestCollectionsGroupedByKey,
    paginateItems,
} from './Collections.helpers';

function collection(overrides: Partial<ICollection> & Pick<ICollection, '_id' | 'path'>): ICollection {
    return {
        participants_info: {},
        ...overrides,
    };
}

describe('collectionGroupKey', () => {
    it('collapses OpenNeuro version segments and keeps other paths', () => {
        expect(collectionGroupKey('OpenNeuro/ds000001/1.0.0')).toBe('OpenNeuro/ds000001');
        expect(collectionGroupKey('datasets.datalad.org/indi/study')).toBe('datasets.datalad.org/indi/study');
        expect(collectionGroupKey('')).toBe('');
    });
});

describe('latestCollections', () => {
    it('keeps the highest version string for each dataset path', () => {
        const collections = [
            collection({ _id: 'a', path: 'OpenNeuro/ds000001/1.0.0', version: '1.0.0' }),
            collection({ _id: 'b', path: 'OpenNeuro/ds000001/1.2.0', version: '1.2.0' }),
            collection({ _id: 'c', path: 'other/study', version: '0.1.0' }),
        ];

        expect(latestCollectionsGroupedByKey(collections).map((item) => item._id)).toEqual(['b', 'c']);
        expect(
            latestCollectionsGroupedByKey([collections[1], collections[0], collections[2]]).map((item) => item._id)
        ).toEqual(['b', 'c']);
    });
});

describe('filterAndSortCollections', () => {
    const collections = [
        collection({
            _id: 'old',
            path: 'study/old',
            create_date: '2020-01-01T00:00:00.000Z',
            dataset_description: { Name: 'Alpha', Authors: ['Ada'] },
            stats: { subjects: 2 },
        }),
        collection({
            _id: 'new',
            path: 'study/new',
            create_date: '2024-01-01T00:00:00.000Z',
            dataset_description: { Name: 'Beta', Authors: ['Grace'] },
            stats: { subjects: 10, datatypes: { 'dt-mri': 3 } },
        }),
    ];

    it('filters by name, author, path, or datatype id', () => {
        expect(filterAndSortCollections(collections, 'grace', '-created').map((item) => item._id)).toEqual(['new']);
        expect(filterAndSortCollections(collections, 'dt-mri', 'name').map((item) => item._id)).toEqual(['new']);
        expect(
            filterAndSortCollections(collections, 't1w', 'name', {
                datatypeName: (datatypeId) => (datatypeId === 'dt-mri' ? 'T1w' : undefined),
            }).map((item) => item._id)
        ).toEqual(['new']);
    });

    it('keeps only collections that include the selected datatype', () => {
        expect(
            filterAndSortCollections(collections, '', 'name', { datatypeId: 'dt-mri' }).map((item) => item._id)
        ).toEqual(['new']);
        expect(filterAndSortCollections(collections, 'alpha', 'name', { datatypeId: 'dt-mri' })).toEqual([]);
    });

    it('sorts by created date, name, and subject count', () => {
        expect(filterAndSortCollections(collections, '', '-created').map((item) => item._id)).toEqual(['new', 'old']);
        expect(filterAndSortCollections(collections, '', 'name').map((item) => item._id)).toEqual(['old', 'new']);
        expect(filterAndSortCollections(collections, '', 'subjects').map((item) => item._id)).toEqual(['old', 'new']);
    });
});

describe('paginateItems', () => {
    it('returns the requested page', () => {
        expect(paginateItems(['a', 'b', 'c'], 1, 2)).toEqual(['c']);
    });
});
