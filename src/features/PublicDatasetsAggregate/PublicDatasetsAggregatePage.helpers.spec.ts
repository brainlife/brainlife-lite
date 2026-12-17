import { describe, expect, it } from 'vitest';
import { filterDatasetsBySearch, getDatatypeOptions, getPageWindow } from './PublicDatasetsAggregatePage.helpers';
import type { PublicDataset } from './hooks/useGetPublicDatasets';

function buildDataset(overrides: Partial<PublicDataset>): PublicDataset {
    return {
        key: 'dandi:1',
        source: 'dandi',
        sourceLabel: 'DANDI',
        id: '1',
        name: 'Mouse cortex',
        href: '/x',
        caption: '',
        description: '',
        datatypes: [],
        ...overrides,
    };
}

describe('getDatatypeOptions', () => {
    const datasets = [buildDataset({ datatypes: ['t1', 'dwi'] }), buildDataset({ datatypes: ['dwi', 'bold'] })];

    it('returns the sorted unique datatypes', () => {
        expect(getDatatypeOptions(datasets, 'all')).toEqual(['bold', 'dwi', 't1']);
    });

    it('keeps a selected datatype that no dataset lists', () => {
        expect(getDatatypeOptions(datasets, 'eeg')).toEqual(['eeg', 'bold', 'dwi', 't1']);
        expect(getDatatypeOptions(datasets, 'dwi')).toEqual(['bold', 'dwi', 't1']);
    });
});

describe('filterDatasetsBySearch', () => {
    const datasets = [
        buildDataset({ id: 'a', name: 'Mouse cortex', datatypes: ['bold'], keywords: ['visual'] }),
        buildDataset({ id: 'b', name: 'Human fMRI', sourceLabel: 'OpenNeuro', datatypes: ['t1'], tags: ['rest'] }),
    ];

    it('returns everything for an empty search and no datatype', () => {
        expect(filterDatasetsBySearch(datasets, '  ', 'all')).toHaveLength(2);
    });

    it('requires every term to match name, source, keywords, tags or datatypes', () => {
        expect(filterDatasetsBySearch(datasets, 'mouse visual', 'all').map((d) => d.id)).toEqual(['a']);
        expect(filterDatasetsBySearch(datasets, 'openneuro rest', 'all').map((d) => d.id)).toEqual(['b']);
        expect(filterDatasetsBySearch(datasets, 'mouse rest', 'all')).toEqual([]);
        expect(filterDatasetsBySearch(datasets, 'BOLD', 'all').map((d) => d.id)).toEqual(['a']);
    });

    it('matches the caption, the description and the id', () => {
        const fields = [
            buildDataset({ id: 'x1', caption: 'zebrafish caption' }),
            buildDataset({ id: 'x2', description: 'axolotl description' }),
            buildDataset({ id: 'ds004711' }),
        ];
        expect(filterDatasetsBySearch(fields, 'zebrafish', 'all').map((d) => d.id)).toEqual(['x1']);
        expect(filterDatasetsBySearch(fields, 'axolotl', 'all').map((d) => d.id)).toEqual(['x2']);
        expect(filterDatasetsBySearch(fields, 'ds004711', 'all').map((d) => d.id)).toEqual(['ds004711']);
    });

    it('limits to the selected datatype', () => {
        expect(filterDatasetsBySearch(datasets, '', 't1').map((d) => d.id)).toEqual(['b']);
    });
});

describe('getPageWindow', () => {
    it('computes pages and the start index', () => {
        expect(getPageWindow(45, 20, 2)).toEqual({ totalPages: 3, currentPage: 2, startIndex: 20 });
    });

    it('rounds a fractional page down', () => {
        expect(getPageWindow(45, 20, 1.5)).toEqual({ totalPages: 3, currentPage: 1, startIndex: 0 });
    });

    it('clamps a page past the end and keeps one page when empty', () => {
        expect(getPageWindow(45, 20, 9)).toEqual({ totalPages: 3, currentPage: 3, startIndex: 40 });
        expect(getPageWindow(0, 20, 1)).toEqual({ totalPages: 1, currentPage: 1, startIndex: 0 });
    });
});
