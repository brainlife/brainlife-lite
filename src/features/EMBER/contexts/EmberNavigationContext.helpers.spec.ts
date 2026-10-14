import { describe, expect, it } from 'vitest';
import {
    DEFAULT_EMBER_SEARCH_REQUEST,
    EMBER_FILTER_PARAMS,
    EMBER_SEARCH_REQUEST_PARAMS,
    EMPTY_EMBER_TABLE_FILTERS,
} from './EmberNavigationContext.defs';
import {
    buildDataPath,
    buildOverviewPath,
    emberFiltersStateToSearchParams,
    emberSearchRequestToSearchParams,
    parseEmberViewFromPathname,
    searchParamsToEmberFiltersState,
    searchParamsToEmberSearchRequest,
} from './EmberNavigationContext.helpers';

describe('searchParamsToEmberFiltersState', () => {
    it('returns defaults when no table params are present', () => {
        expect(searchParamsToEmberFiltersState(new URLSearchParams())).toEqual(EMPTY_EMBER_TABLE_FILTERS);
    });

    it('reads prefixed params and converts 1-based page to pageIndex', () => {
        const params = new URLSearchParams(
            'ember_version=draft&ember_search=sub-01&ember_type=nwb&ember_page=3&ember_pageSize=50&foo=bar'
        );
        expect(searchParamsToEmberFiltersState(params)).toEqual({
            version: 'draft',
            searchTerm: 'sub-01',
            fileType: 'nwb',
            pageIndex: 2,
            pageSize: 50,
        });
    });

    it('ignores invalid page, pageSize, type, and unprefixed keys', () => {
        const params = new URLSearchParams(
            'page=3&pageSize=50&type=nwb&ember_page=0&ember_pageSize=15&ember_type=exe&embersearch_search=brain&embersearch_page=2'
        );
        expect(searchParamsToEmberFiltersState(params)).toEqual(EMPTY_EMBER_TABLE_FILTERS);
    });
});

describe('emberFiltersStateToSearchParams', () => {
    it('omits defaults and preserves unrelated params', () => {
        const prev = new URLSearchParams('foo=bar&embersearch_search=brain&ember_version=old&ember_page=9');
        const next = emberFiltersStateToSearchParams(prev, {
            ...EMPTY_EMBER_TABLE_FILTERS,
            version: 'draft',
        });
        expect(next.get('foo')).toBe('bar');
        expect(next.get(EMBER_SEARCH_REQUEST_PARAMS.search)).toBe('brain');
        expect(next.get(EMBER_FILTER_PARAMS.version)).toBe('draft');
        expect(next.get(EMBER_FILTER_PARAMS.search)).toBeNull();
        expect(next.get(EMBER_FILTER_PARAMS.fileType)).toBeNull();
        expect(next.get(EMBER_FILTER_PARAMS.page)).toBeNull();
        expect(next.get(EMBER_FILTER_PARAMS.pageSize)).toBeNull();
    });

    it('writes non-default page as 1-based and includes pageSize', () => {
        const next = emberFiltersStateToSearchParams(new URLSearchParams(), {
            version: '0.230101.1200',
            searchTerm: 'ses-1',
            fileType: 'nii.gz',
            pageIndex: 4,
            pageSize: 100,
        });
        expect(next.toString()).toBe(
            'ember_version=0.230101.1200&ember_search=ses-1&ember_type=nii.gz&ember_page=5&ember_pageSize=100'
        );
    });
});

describe('build paths', () => {
    it('builds overview and data paths without search when filters are empty', () => {
        expect(buildOverviewPath('000003')).toBe('/public-datasets/ember/000003');
        expect(buildDataPath('000003')).toBe('/public-datasets/ember/000003/data');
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
            '/public-datasets/ember/000003/data?ember_version=draft&ember_search=sub-01&ember_type=nwb&ember_page=2&ember_pageSize=50'
        );
    });
});

describe('searchParamsToEmberSearchRequest', () => {
    it('returns defaults when no request params are present', () => {
        expect(searchParamsToEmberSearchRequest(new URLSearchParams())).toEqual(DEFAULT_EMBER_SEARCH_REQUEST);
    });

    it('reads search, page, page size, and ordering', () => {
        const params = new URLSearchParams(
            'embersearch_search=brain&embersearch_page=3&embersearch_pageSize=50&embersearch_ordering=name&ember_search=sub-01'
        );
        expect(searchParamsToEmberSearchRequest(params)).toEqual({
            search: 'brain',
            page: 3,
            pageSize: 50,
            ordering: 'name',
        });
    });

    it('ignores invalid page, page size, and ordering', () => {
        const params = new URLSearchParams('embersearch_page=0&embersearch_pageSize=15&embersearch_ordering=unknown');
        expect(searchParamsToEmberSearchRequest(params)).toEqual(DEFAULT_EMBER_SEARCH_REQUEST);
    });

    it('ignores unprefixed params and dataset table params', () => {
        const params = new URLSearchParams(
            'search=brain&page=3&pageSize=50&ordering=name&ember_search=sub-01&ember_page=2'
        );
        expect(searchParamsToEmberSearchRequest(params)).toEqual(DEFAULT_EMBER_SEARCH_REQUEST);
    });
});

describe('emberSearchRequestToSearchParams', () => {
    it('omits defaults and preserves table filter params', () => {
        const prev = new URLSearchParams('ember_search=sub-01&embersearch_search=old&embersearch_page=9');
        const next = emberSearchRequestToSearchParams(prev, DEFAULT_EMBER_SEARCH_REQUEST);
        expect(next.get('ember_search')).toBe('sub-01');
        expect(next.get(EMBER_SEARCH_REQUEST_PARAMS.search)).toBeNull();
        expect(next.get(EMBER_SEARCH_REQUEST_PARAMS.page)).toBeNull();
        expect(next.get(EMBER_SEARCH_REQUEST_PARAMS.pageSize)).toBeNull();
        expect(next.get(EMBER_SEARCH_REQUEST_PARAMS.ordering)).toBeNull();
    });

    it('writes non-default search, page, page size, and ordering', () => {
        const next = emberSearchRequestToSearchParams(new URLSearchParams(), {
            search: 'brain',
            page: 2,
            pageSize: 20,
            ordering: 'name',
        });
        expect(next.toString()).toBe(
            'embersearch_search=brain&embersearch_page=2&embersearch_pageSize=20&embersearch_ordering=name'
        );
    });
});

describe('parseEmberViewFromPathname', () => {
    it('returns data for the data route and overview otherwise', () => {
        expect(parseEmberViewFromPathname('/public-datasets/ember/000003/data')).toBe('data');
        expect(parseEmberViewFromPathname('/public-datasets/ember/000003')).toBe('overview');
    });
});
