import { IDataset } from '@/domains/dataset/Dataset.model';
import { describe, expect, it } from 'vitest';
import { getDatasetLabel, getDatasetThumbnail } from './DatasetViewerSidebar.helpers';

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
