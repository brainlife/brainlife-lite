import { describe, expect, it } from 'vitest';
import {
    buildDataPath,
    DATA_FILTER_PARAMS,
    dataTableFiltersStateToSearchParams,
    EMPTY_DATA_TABLE_FILTERS,
    parseSelectedDatasetIdFromPathname,
    searchParamsToDataTableFiltersState,
} from './ProjectDataNavigationContext.helpers';

describe('searchParamsToDataTableFiltersState', () => {
    it('returns empty filters when no filter params are present', () => {
        expect(searchParamsToDataTableFiltersState(new URLSearchParams())).toEqual({});
    });

    it('reads prefixed filter params and ignores unprefixed or unrelated keys', () => {
        const params = new URLSearchParams(
            'datatable_subject=sub-01&datatable_session=ses-02&datatable_datatype=dt-1&subject=ignored&processtable_process=proc-1&foo=bar'
        );
        expect(searchParamsToDataTableFiltersState(params)).toEqual({
            subject: 'sub-01',
            session: 'ses-02',
            datatype: 'dt-1',
        });
    });
});

describe('dataTableFiltersStateToSearchParams', () => {
    it('writes only prefixed filters and preserves unrelated params', () => {
        const prev = new URLSearchParams('foo=bar&datatable_subject=old&processeditor_nodeId=node-1');
        const next = dataTableFiltersStateToSearchParams(prev, {
            subject: 'sub-01',
            annotations: 'qc',
        });
        expect(next.get('foo')).toBe('bar');
        expect(next.get('processeditor_nodeId')).toBe('node-1');
        expect(next.get(DATA_FILTER_PARAMS.subject)).toBe('sub-01');
        expect(next.get(DATA_FILTER_PARAMS.annotations)).toBe('qc');
        expect(next.get(DATA_FILTER_PARAMS.session)).toBeNull();
        expect(next.get('subject')).toBeNull();
    });

    it('removes prefixed filter params when filters are empty', () => {
        const prev = new URLSearchParams(
            'datatable_subject=sub-01&datatable_session=ses-02&foo=bar&processeditor_nodeId=node-1'
        );
        const next = dataTableFiltersStateToSearchParams(prev, EMPTY_DATA_TABLE_FILTERS);
        expect(next.get('foo')).toBe('bar');
        expect(next.get('processeditor_nodeId')).toBe('node-1');
        for (const param of Object.values(DATA_FILTER_PARAMS)) {
            expect(next.get(param)).toBeNull();
        }
    });
});

describe('buildDataPath', () => {
    it('builds the data path without search when filters are empty', () => {
        expect(buildDataPath('project-1')).toBe('/projects/project-1/data');
        expect(buildDataPath('project-1', {}, null)).toBe('/projects/project-1/data');
    });

    it('includes a dataset id in the path', () => {
        expect(buildDataPath('project-1', {}, 'dataset-9')).toBe('/projects/project-1/data/dataset-9');
    });

    it('appends prefixed filter query params', () => {
        expect(
            buildDataPath('project-1', {
                subject: 'sub-01',
                session: 'ses-02',
                datatype: 'dt-1',
                source: 'preprocessed',
                annotations: 'qc',
            })
        ).toBe(
            '/projects/project-1/data?datatable_subject=sub-01&datatable_session=ses-02&datatable_datatype=dt-1&datatable_source=preprocessed&datatable_annotations=qc'
        );
    });

    it('combines dataset id and filters', () => {
        expect(buildDataPath('project-1', { subject: 'sub-01' }, 'dataset-9')).toBe(
            '/projects/project-1/data/dataset-9?datatable_subject=sub-01'
        );
    });
});

describe('parseSelectedDatasetIdFromPathname', () => {
    it('returns the dataset id from the data detail path', () => {
        expect(parseSelectedDatasetIdFromPathname('/projects/project-1/data/dataset-9')).toBe('dataset-9');
    });

    it('returns null when no dataset is selected', () => {
        expect(parseSelectedDatasetIdFromPathname('/projects/project-1/data')).toBeNull();
        expect(parseSelectedDatasetIdFromPathname('/projects/project-1/processing')).toBeNull();
    });
});
