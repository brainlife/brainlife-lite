import { IDataset } from '@/domains/dataset/Dataset.model';
import { describe, expect, it } from 'vitest';
import {
    buildDatasetSidebarItems,
    clampActiveOptionIndex,
    DatasetSidebarItem,
    filterAvailableDatasetItems,
    findFirstEnabledIndex,
    findLastEnabledIndex,
    findNextEnabledIndex,
    getDatasetDetailRows,
    getDatasetLabel,
    getDatasetThumbnail,
} from './DatasetViewerSidebar.helpers';

const dataset: IDataset = {
    datatype: {
        _id: 'volume',
        name: 'neuro/t1w',
        uis: [
            'unpopulated-viewer',
            { _id: 'first', ui: 'first', avatar: 'first.png' },
            { _id: 'selected', ui: 'selected', avatar: 'selected.png' },
        ],
    },
    meta: { subject: 'subject-1', session: 'session-2', run: 'run-3' },
};

describe('dataset viewer labels and thumbnails', () => {
    it('uses populated datatype metadata and the selected viewer thumbnail', () => {
        expect(getDatasetLabel(dataset)).toBe('neuro/t1w (subject-1 / session-2 / run-3)');
        expect(getDatasetThumbnail(dataset, { _id: 'selected', ui: 'selected' })).toBe('selected.png');
    });

    it('uses the first available thumbnail when no viewer matches', () => {
        expect(getDatasetThumbnail(dataset, null)).toBe('first.png');
        expect(getDatasetThumbnail(dataset, { _id: 'missing', ui: 'missing' })).toBe('first.png');
    });

    it.each([undefined, 'volume'])('handles an unpopulated datatype: %s', (datatype) => {
        const unpopulated = { ...dataset, datatype };
        expect(getDatasetLabel(unpopulated)).toBe('Dataset (subject-1 / session-2 / run-3)');
        expect(getDatasetThumbnail(unpopulated, null)).toBeNull();
        expect(getDatasetThumbnail(unpopulated, { _id: 'active', avatar: 'active.png' })).toBe('active.png');
    });

    it('uses the generic label and no thumbnail when metadata is absent', () => {
        expect(getDatasetLabel({})).toBe('Dataset');
        expect(getDatasetThumbnail({ datatype: { _id: 'volume', uis: ['unpopulated-viewer'] } }, null)).toBeNull();
    });

    it('handles a null datatype from an incomplete API response', () => {
        const incomplete: IDataset = JSON.parse('{"datatype":null}');
        expect(getDatasetLabel(incomplete)).toBe('Dataset');
        expect(getDatasetThumbnail(incomplete, null)).toBeNull();
    });
});

const makeItem = (id: string, overrides: Partial<DatasetSidebarItem> = {}): DatasetSidebarItem => ({
    id,
    dataset: {},
    label: id,
    details: [],
    isSelected: false,
    isSelectionDisabled: false,
    disableReason: '',
    tagsLabel: '',
    ...overrides,
});

describe('buildDatasetSidebarItems', () => {
    const datasets: IDataset[] = [
        { _id: 'a', meta: { subject: 'one' }, datatype_tags: ['x', 'y'] },
        { _id: 'b', meta: { subject: 'two' } },
    ];
    const codes = { a: { index: 1, color: 'red' } };

    it('marks selected items and attaches labels, tags and comparison codes', () => {
        const [first, second] = buildDatasetSidebarItems(datasets, ['a'], 2, codes);
        expect(first).toMatchObject({
            id: 'a',
            label: 'Dataset (one)',
            isSelected: true,
            isSelectionDisabled: false,
            disableReason: '',
            tagsLabel: 'x, y',
            comparisonCode: { index: 1, color: 'red' },
        });
        expect(second).toMatchObject({ id: 'b', isSelected: false, tagsLabel: 'No datatype tags' });
        expect(second.comparisonCode).toBeUndefined();
    });

    it('attaches the detail rows for each dataset', () => {
        const [first] = buildDatasetSidebarItems(datasets, [], 2);
        expect(first.details).toEqual(getDatasetDetailRows(datasets[0]));
        expect(first.details).toContainEqual({ label: 'Subject', value: 'one' });
    });

    it('disables unselected items once the maximum is reached', () => {
        const [first, second] = buildDatasetSidebarItems(datasets, ['a'], 1);
        expect(first.isSelectionDisabled).toBe(false);
        expect(second.isSelectionDisabled).toBe(true);
        expect(second.disableReason).toBe('Maximum 1 datasets selected. Deselect one to add this dataset.');
    });
});

describe('filterAvailableDatasetItems', () => {
    const items = [
        makeItem('a', { label: 'T1w (Sub-1)' }),
        makeItem('b', { label: 'T2w (sub-2)' }),
        makeItem('c', { isSelected: true }),
    ];

    it('drops selected items and returns the rest for a blank search', () => {
        expect(filterAvailableDatasetItems(items, '  ').map((item) => item.id)).toEqual(['a', 'b']);
    });

    it('matches the label case-insensitively after trimming', () => {
        expect(filterAvailableDatasetItems(items, ' SUB-2 ').map((item) => item.id)).toEqual(['b']);
    });

    it('matches a mixed-case label against a lowercase search', () => {
        expect(filterAvailableDatasetItems(items, 'sub-1').map((item) => item.id)).toEqual(['a']);
    });
});

describe('enabled index helpers', () => {
    const items = [
        makeItem('a', { isSelectionDisabled: true }),
        makeItem('b'),
        makeItem('c', { isSelectionDisabled: true }),
        makeItem('d'),
        makeItem('e', { isSelectionDisabled: true }),
    ];

    it('finds the next enabled index in either direction and null at the edges', () => {
        expect(findNextEnabledIndex(items, 1, 1)).toBe(3);
        expect(findNextEnabledIndex(items, 3, -1)).toBe(1);
        expect(findNextEnabledIndex(items, 3, 1)).toBeNull();
        expect(findNextEnabledIndex(items, 1, -1)).toBeNull();
    });

    it('finds the first and last enabled index, or -1 when none', () => {
        expect(findFirstEnabledIndex(items)).toBe(1);
        expect(findLastEnabledIndex(items)).toBe(3);
        expect(findFirstEnabledIndex([items[0]])).toBe(-1);
        expect(findLastEnabledIndex([items[0]])).toBe(-1);
    });

    it('clamps the active index into range and off disabled items', () => {
        expect(clampActiveOptionIndex(items, 10)).toBe(1);
        expect(clampActiveOptionIndex(items, 3)).toBe(3);
        expect(clampActiveOptionIndex(items, 0)).toBe(1);
        expect(clampActiveOptionIndex([items[0], items[2]], 1)).toBe(1);
    });

    it('treats index 0 as a valid first and last enabled item', () => {
        const edge = [makeItem('a'), makeItem('b', { isSelectionDisabled: true })];
        expect(findLastEnabledIndex(edge)).toBe(0);
        expect(findFirstEnabledIndex(edge)).toBe(0);
        expect(clampActiveOptionIndex(edge, 1)).toBe(0);
    });
});
