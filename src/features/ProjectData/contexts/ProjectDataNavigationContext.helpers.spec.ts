import { describe, expect, it } from 'vitest';
import {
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

describe('parseSelectedDatasetIdFromPathname', () => {
    it('returns the dataset id from the data detail path', () => {
        expect(parseSelectedDatasetIdFromPathname('/projects/project-1/data/dataset-9')).toBe('dataset-9');
    });

    it('returns null when no dataset is selected', () => {
        expect(parseSelectedDatasetIdFromPathname('/projects/project-1/data')).toBeNull();
        expect(parseSelectedDatasetIdFromPathname('/projects/project-1/processing')).toBeNull();
    });
});
