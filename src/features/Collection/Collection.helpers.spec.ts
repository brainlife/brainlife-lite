import { ICollectionDataset } from '@/domains/dataset/Dataset.model';
import { describe, expect, it } from 'vitest';
import {
    collectionVersionOptions,
    filterCollectionDatasets,
    groupDatasetsBySubjectSession,
    subjectSessionLabel,
} from './Collection.helpers';

function dataset(overrides: Partial<ICollectionDataset> & { subject?: string; session?: string }): ICollectionDataset {
    return {
        _id: overrides._id,
        dataset: {
            datatype: overrides.dataset?.datatype,
            desc: overrides.dataset?.desc,
            tags: overrides.dataset?.tags,
            meta: {
                ...(overrides.subject ? { subject: overrides.subject } : {}),
                ...(overrides.session ? { session: overrides.session } : {}),
            },
        },
    };
}

describe('subjectSessionLabel', () => {
    it('joins subject and session and omits empty parts', () => {
        expect(subjectSessionLabel(dataset({ subject: '01', session: 'baseline' }))).toBe('01 / baseline');
        expect(subjectSessionLabel(dataset({ subject: '01' }))).toBe('01');
        expect(subjectSessionLabel(dataset({}))).toBe('');
    });
});

describe('filterCollectionDatasets', () => {
    const datasets = [
        dataset({ _id: '1', subject: '01', session: 'baseline', dataset: { datatype: 'mri', desc: 'T1' } }),
        dataset({ _id: '2', subject: '02', dataset: { datatype: 'eeg', tags: ['rest'] } }),
    ];

    it('filters by datatype and by subject, session, description, or tag', () => {
        expect(filterCollectionDatasets(datasets, '', 'eeg').map((item) => item._id)).toEqual(['2']);
        expect(filterCollectionDatasets(datasets, 'baseline', '').map((item) => item._id)).toEqual(['1']);
        expect(filterCollectionDatasets(datasets, 't1', '').map((item) => item._id)).toEqual(['1']);
        expect(filterCollectionDatasets(datasets, 'rest', 'eeg').map((item) => item._id)).toEqual(['2']);
    });
});

describe('groupDatasetsBySubjectSession', () => {
    it('keeps datasets that share a subject and session together', () => {
        const groups = groupDatasetsBySubjectSession([
            dataset({ _id: '1', subject: '01', session: 'a' }),
            dataset({ _id: '2', subject: '02' }),
            dataset({ _id: '3', subject: '01', session: 'a' }),
        ]);
        expect(groups.map((group) => group.map((item) => item._id))).toEqual([['1', '3'], ['2']]);
    });
});

describe('collectionVersionOptions', () => {
    it('shows a default option when the dataset has no version', () => {
        expect(collectionVersionOptions({ _id: 'abc', version: undefined }, [])).toEqual([
            { _id: 'abc', version: 'Default' },
        ]);
    });

    it('returns versioned datasets', () => {
        expect(
            collectionVersionOptions({ _id: 'b' }, [
                { _id: 'a', version: '1.0.0' },
                { _id: 'b', version: '1.1.0' },
            ])
        ).toEqual([
            { _id: 'a', version: '1.0.0' },
            { _id: 'b', version: '1.1.0' },
        ]);
    });
});
