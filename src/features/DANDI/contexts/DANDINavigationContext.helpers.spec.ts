import { describe, expect, it } from 'vitest';
import {
    DANDI_FILTER_PARAMS,
    DANDI_SEARCH_REQUEST_PARAMS,
    DEFAULT_DANDI_SEARCH_REQUEST,
    EMPTY_DANDI_TABLE_FILTERS,
} from './DANDINavigationContext.defs';
import {
    buildDataPath,
    buildOverviewPath,
    dandiFiltersStateToSearchParams,
    dandiSearchRequestToSearchParams,
    parseDANDIViewFromPathname,
    searchParamsToDANDIFiltersState,
    searchParamsToDANDISearchRequest,
} from './DANDINavigationContext.helpers';

describe('searchParamsToDANDIFiltersState', () => {
    it('returns defaults when no table params are present', () => {
        expect(searchParamsToDANDIFiltersState(new URLSearchParams())).toEqual(EMPTY_DANDI_TABLE_FILTERS);
    });

    it('reads prefixed params and converts 1-based page to pageIndex', () => {
        const params = new URLSearchParams(
            'dandi_version=draft&dandi_search=sub-01&dandi_type=nwb&dandi_page=3&dandi_pageSize=50&foo=bar'
        );
        expect(searchParamsToDANDIFiltersState(params)).toEqual({
            version: 'draft',
            searchTerm: 'sub-01',
            fileType: 'nwb',
            pageIndex: 2,
            pageSize: 50,
        });
    });

    it('ignores invalid page, pageSize, type, and unprefixed keys', () => {
        const params = new URLSearchParams(
            'page=3&pageSize=50&type=nwb&dandi_page=0&dandi_pageSize=15&dandi_type=exe&dandisearch_search=brain&dandisearch_page=2'
        );
        expect(searchParamsToDANDIFiltersState(params)).toEqual(EMPTY_DANDI_TABLE_FILTERS);
    });
});

describe('dandiFiltersStateToSearchParams', () => {
    it('omits defaults and preserves unrelated params', () => {
        const prev = new URLSearchParams('foo=bar&dandisearch_search=brain&dandi_version=old&dandi_page=9');
        const next = dandiFiltersStateToSearchParams(prev, {
            ...EMPTY_DANDI_TABLE_FILTERS,
            version: 'draft',
        });
        expect(next.get('foo')).toBe('bar');
        expect(next.get(DANDI_SEARCH_REQUEST_PARAMS.search)).toBe('brain');
        expect(next.get(DANDI_FILTER_PARAMS.version)).toBe('draft');
        expect(next.get(DANDI_FILTER_PARAMS.search)).toBeNull();
        expect(next.get(DANDI_FILTER_PARAMS.fileType)).toBeNull();
        expect(next.get(DANDI_FILTER_PARAMS.page)).toBeNull();
        expect(next.get(DANDI_FILTER_PARAMS.pageSize)).toBeNull();
    });

    it('writes non-default page as 1-based and includes pageSize', () => {
        const next = dandiFiltersStateToSearchParams(new URLSearchParams(), {
            version: '0.230101.1200',
            searchTerm: 'ses-1',
            fileType: 'nii.gz',
            pageIndex: 4,
            pageSize: 100,
        });
        expect(next.toString()).toBe(
            'dandi_version=0.230101.1200&dandi_search=ses-1&dandi_type=nii.gz&dandi_page=5&dandi_pageSize=100'
        );
    });
});

describe('build paths', () => {
    it('builds overview and data paths without search when filters are empty', () => {
        expect(buildOverviewPath('000003')).toBe('/public-datasets/dandi/000003');
        expect(buildDataPath('000003')).toBe('/public-datasets/dandi/000003/data');
    });

    it('appends prefixed filter query params', () => {
        expect(
            buildDataPath('000003', {
                version: 'draft',
                searchTerm: 'sub-01',
                fileType: 'nwb',
                pageIndex: 1,
                pageSize: 50,
            })
        ).toBe(
            '/public-datasets/dandi/000003/data?dandi_version=draft&dandi_search=sub-01&dandi_type=nwb&dandi_page=2&dandi_pageSize=50'
        );
    });
});

describe('searchParamsToDANDISearchRequest', () => {
    it('returns defaults when no request params are present', () => {
        expect(searchParamsToDANDISearchRequest(new URLSearchParams())).toEqual(DEFAULT_DANDI_SEARCH_REQUEST);
    });

    it('reads search, page, page size, and ordering', () => {
        const params = new URLSearchParams(
            'dandisearch_search=brain&dandisearch_page=3&dandisearch_pageSize=50&dandisearch_ordering=name&dandi_search=sub-01'
        );
        expect(searchParamsToDANDISearchRequest(params)).toEqual({
            search: 'brain',
            page: 3,
            pageSize: 50,
            ordering: 'name',
        });
    });

    it('ignores invalid page, page size, and ordering', () => {
        const params = new URLSearchParams('dandisearch_page=0&dandisearch_pageSize=15&dandisearch_ordering=unknown');
        expect(searchParamsToDANDISearchRequest(params)).toEqual(DEFAULT_DANDI_SEARCH_REQUEST);
    });

    it('ignores unprefixed params and dataset table params', () => {
        const params = new URLSearchParams(
            'search=brain&page=3&pageSize=50&ordering=name&dandi_search=sub-01&dandi_page=2'
        );
        expect(searchParamsToDANDISearchRequest(params)).toEqual(DEFAULT_DANDI_SEARCH_REQUEST);
    });
});

describe('dandiSearchRequestToSearchParams', () => {
    it('omits defaults and preserves table filter params', () => {
        const prev = new URLSearchParams('dandi_search=sub-01&dandisearch_search=old&dandisearch_page=9');
        const next = dandiSearchRequestToSearchParams(prev, DEFAULT_DANDI_SEARCH_REQUEST);
        expect(next.get('dandi_search')).toBe('sub-01');
        expect(next.get(DANDI_SEARCH_REQUEST_PARAMS.search)).toBeNull();
        expect(next.get(DANDI_SEARCH_REQUEST_PARAMS.page)).toBeNull();
        expect(next.get(DANDI_SEARCH_REQUEST_PARAMS.pageSize)).toBeNull();
        expect(next.get(DANDI_SEARCH_REQUEST_PARAMS.ordering)).toBeNull();
    });

    it('writes non-default search, page, page size, and ordering', () => {
        const next = dandiSearchRequestToSearchParams(new URLSearchParams(), {
            search: 'brain',
            page: 2,
            pageSize: 20,
            ordering: 'name',
        });
        expect(next.toString()).toBe(
            'dandisearch_search=brain&dandisearch_page=2&dandisearch_pageSize=20&dandisearch_ordering=name'
        );
    });
});

describe('parseDANDIViewFromPathname', () => {
    it('returns data for the data route and overview otherwise', () => {
        expect(parseDANDIViewFromPathname('/public-datasets/dandi/000003/data')).toBe('data');
        expect(parseDANDIViewFromPathname('/public-datasets/dandi/000003')).toBe('overview');
    });
});
