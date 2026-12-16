import { describe, expect, it } from 'vitest';
import {
    buildBreadcrumbTrail,
    filterAndSortS3Items,
    getDownloadSelectedLabel,
    getNextSortDirection,
    mapS3ListingToItems,
    toDownloadProgress,
    type S3ItemFilters,
} from './ProjectDataS3.helpers';
import type { S3Item } from './s3.helpers';

const item = (overrides: Partial<S3Item>): S3Item => ({
    name: 'a.txt',
    path: 'a.txt',
    type: 'file',
    selected: false,
    ...overrides,
});

const noFilters: S3ItemFilters = {
    nameFilter: '',
    typeFilter: '',
    sortByModified: undefined,
    sortBySize: undefined,
    sortByName: undefined,
};

const names = (items: S3Item[]) => items.map((i) => i.name);

describe('filterAndSortS3Items', () => {
    const items = [
        item({ name: 'Brain.nii.gz', size: 300, modified: '2024-02-01' }),
        item({ name: 'notes.txt', size: 10, modified: '2024-03-01' }),
        item({ name: 'scan.PNG', size: 0 }),
        item({ name: 'derivatives', type: 'folder' }),
    ];

    it('returns the items in their original order, as a copy, when nothing is set', () => {
        const result = filterAndSortS3Items(items, noFilters);
        expect(names(result)).toEqual(names(items));
        expect(result).not.toBe(items);
    });

    it('filters by name ignoring case', () => {
        expect(names(filterAndSortS3Items(items, { ...noFilters, nameFilter: 'BRAIN' }))).toEqual(['Brain.nii.gz']);
    });

    it('filters by extension ignoring case, matching compound extensions and leaving folders out', () => {
        expect(names(filterAndSortS3Items(items, { ...noFilters, typeFilter: 'PNG' }))).toEqual(['scan.PNG']);
        expect(names(filterAndSortS3Items(items, { ...noFilters, typeFilter: 'nii.gz' }))).toEqual(['Brain.nii.gz']);
    });

    it('applies the name and extension filters together', () => {
        expect(names(filterAndSortS3Items(items, { ...noFilters, nameFilter: 'notes', typeFilter: 'png' }))).toEqual(
            []
        );
    });

    it('sorts by modified date in both directions and puts items without a date last', () => {
        expect(names(filterAndSortS3Items(items, { ...noFilters, sortByModified: 'desc' }))).toEqual([
            'notes.txt',
            'Brain.nii.gz',
            'scan.PNG',
            'derivatives',
        ]);
        expect(names(filterAndSortS3Items(items, { ...noFilters, sortByModified: 'asc' }))).toEqual([
            'Brain.nii.gz',
            'notes.txt',
            'scan.PNG',
            'derivatives',
        ]);
    });

    it('sorts by size in both directions and puts items without a size last', () => {
        expect(names(filterAndSortS3Items(items, { ...noFilters, sortBySize: 'desc' }))).toEqual([
            'Brain.nii.gz',
            'notes.txt',
            'scan.PNG',
            'derivatives',
        ]);
        expect(names(filterAndSortS3Items(items, { ...noFilters, sortBySize: 'asc' }))).toEqual([
            'notes.txt',
            'Brain.nii.gz',
            'scan.PNG',
            'derivatives',
        ]);
    });

    it('puts items without a date or size last even when they come first in the list', () => {
        const unsorted = [
            item({ name: 'none' }),
            item({ name: 'early', size: 1, modified: '2024-01-01' }),
            item({ name: 'late', size: 2, modified: '2024-02-01' }),
        ];
        for (const sortByModified of ['asc', 'desc'] as const) {
            expect(names(filterAndSortS3Items(unsorted, { ...noFilters, sortByModified })).pop()).toBe('none');
        }
        for (const sortBySize of ['asc', 'desc'] as const) {
            expect(names(filterAndSortS3Items(unsorted, { ...noFilters, sortBySize })).pop()).toBe('none');
        }
    });

    it('sorts by name in both directions', () => {
        expect(names(filterAndSortS3Items(items, { ...noFilters, sortByName: 'asc' }))).toEqual([
            'Brain.nii.gz',
            'derivatives',
            'notes.txt',
            'scan.PNG',
        ]);
        expect(names(filterAndSortS3Items(items, { ...noFilters, sortByName: 'desc' }))).toEqual([
            'scan.PNG',
            'notes.txt',
            'derivatives',
            'Brain.nii.gz',
        ]);
    });
});

describe('getNextSortDirection', () => {
    it('cycles unsorted, ascending, descending, unsorted', () => {
        expect(getNextSortDirection(undefined)).toBe('asc');
        expect(getNextSortDirection('asc')).toBe('desc');
        expect(getNextSortDirection('desc')).toBeUndefined();
    });
});

describe('mapS3ListingToItems', () => {
    it('lists folders first, then files, all unselected', () => {
        expect(
            mapS3ListingToItems({
                folders: [{ Name: 'sub', Prefix: 'data/sub/' }],
                objects: [{ Name: 'a.txt', Key: 'data/a.txt', Size: 5, LastModified: '2024-01-01' }],
            })
        ).toEqual([
            { name: 'sub', path: 'data/sub/', type: 'folder', size: undefined, selected: false, modified: undefined },
            { name: 'a.txt', path: 'data/a.txt', type: 'file', size: 5, selected: false, modified: '2024-01-01' },
        ]);
    });
});

describe('buildBreadcrumbTrail', () => {
    it('starts at the project root', () => {
        expect(buildBreadcrumbTrail('', 'My project')).toEqual([{ name: 'My project', path: '' }]);
    });

    it('adds one crumb per folder with the full path so far', () => {
        expect(buildBreadcrumbTrail('a/b/', 'P')).toEqual([
            { name: 'P', path: '' },
            { name: 'a', path: 'a/' },
            { name: 'b', path: 'a/b/' },
        ]);
    });
});

describe('toDownloadProgress', () => {
    it('rounds the percentage when the total is known', () => {
        expect(toDownloadProgress('single', 1, 3)).toEqual({
            type: 'single',
            progress: 1,
            total: 3,
            percentageComplete: 33,
        });
        expect(toDownloadProgress('multiple', 2, 3).percentageComplete).toBe(67);
    });

    it('has no percentage when the total is unknown', () => {
        expect(toDownloadProgress('multiple', 500, undefined)).toEqual({
            type: 'multiple',
            progress: 500,
            total: undefined,
            percentageComplete: undefined,
        });
    });
});

describe('getDownloadSelectedLabel', () => {
    it('describes what the download button will fetch', () => {
        expect(getDownloadSelectedLabel([item({ name: 'a.txt' })])).toBe('a.txt');
        expect(getDownloadSelectedLabel([item({ name: 'sub', type: 'folder' })])).toBe('sub folder');
        expect(getDownloadSelectedLabel([item({}), item({ name: 'b' })])).toBe('2 as .tar');
    });
});
