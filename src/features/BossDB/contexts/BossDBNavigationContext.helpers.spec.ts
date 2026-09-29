import { describe, expect, it } from 'vitest';
import {
    BOSSDB_FILTER_PARAMS,
    BOSSDB_SEARCH_REQUEST_PARAMS,
    DEFAULT_BOSSDB_SEARCH_REQUEST,
    EMPTY_BOSSDB_TABLE_FILTERS,
} from './BossDBNavigationContext.defs';
import {
    bossdbFiltersStateToSearchParams,
    bossdbSearchRequestToSearchParams,
    buildDataPath,
    buildOverviewPath,
    parseBossDBViewFromPathname,
    searchParamsToBossDBFiltersState,
    searchParamsToBossDBSearchRequest,
} from './BossDBNavigationContext.helpers';

describe('searchParamsToBossDBFiltersState', () => {
    it('returns defaults when no table params are present', () => {
        expect(searchParamsToBossDBFiltersState(new URLSearchParams())).toEqual(EMPTY_BOSSDB_TABLE_FILTERS);
    });

    it('reads prefixed params and converts 1-based page to pageIndex', () => {
        const params = new URLSearchParams(
            'bossdb_experiment=scan&bossdb_search=em&bossdb_page=3&bossdb_pageSize=50&foo=bar'
        );
        expect(searchParamsToBossDBFiltersState(params)).toEqual({
            collection: '',
            searchTerm: 'em',
            pageIndex: 2,
            pageSize: 50,
        });
    });

    it('ignores invalid page, pageSize, and unprefixed keys', () => {
        const params = new URLSearchParams(
            'page=3&pageSize=50&bossdb_page=0&bossdb_pageSize=15&bossdbsearch_search=brain&bossdbsearch_page=2'
        );
        expect(searchParamsToBossDBFiltersState(params)).toEqual(EMPTY_BOSSDB_TABLE_FILTERS);
    });
});

describe('bossdbFiltersStateToSearchParams', () => {
    it('omits defaults, drops a legacy experiment param, and preserves unrelated params', () => {
        const prev = new URLSearchParams('foo=bar&bossdbsearch_search=brain&bossdb_experiment=old&bossdb_page=9');
        const next = bossdbFiltersStateToSearchParams(prev, EMPTY_BOSSDB_TABLE_FILTERS);
        expect(next.get('foo')).toBe('bar');
        expect(next.get(BOSSDB_SEARCH_REQUEST_PARAMS.search)).toBe('brain');
        expect(next.get('bossdb_experiment')).toBeNull();
        expect(next.get(BOSSDB_FILTER_PARAMS.search)).toBeNull();
        expect(next.get(BOSSDB_FILTER_PARAMS.page)).toBeNull();
        expect(next.get(BOSSDB_FILTER_PARAMS.pageSize)).toBeNull();
    });

    it('writes non-default page as 1-based and includes pageSize', () => {
        const next = bossdbFiltersStateToSearchParams(new URLSearchParams(), {
            collection: 'bossdb://flywire',
            searchTerm: 'em',
            pageIndex: 4,
            pageSize: 100,
        });
        expect(next.toString()).toBe(
            'bossdb_collection=bossdb%3A%2F%2Fflywire&bossdb_search=em&bossdb_page=5&bossdb_pageSize=100'
        );
    });
});

describe('build paths', () => {
    it('builds overview and data paths without search when filters are empty', () => {
        expect(buildOverviewPath('mouse')).toBe('/public-datasets/bossdb/mouse');
        expect(buildDataPath('mouse')).toBe('/public-datasets/bossdb/mouse/data');
    });

    it('appends prefixed filter query params', () => {
        expect(
            buildDataPath('mouse', {
                collection: '',
                searchTerm: 'em',
                pageIndex: 1,
                pageSize: 50,
            })
        ).toBe('/public-datasets/bossdb/mouse/data?bossdb_search=em&bossdb_page=2&bossdb_pageSize=50');
    });
});

describe('searchParamsToBossDBSearchRequest', () => {
    it('returns defaults when no request params are present', () => {
        expect(searchParamsToBossDBSearchRequest(new URLSearchParams())).toEqual(DEFAULT_BOSSDB_SEARCH_REQUEST);
    });

    it('reads search, page, page size, and ordering', () => {
        const params = new URLSearchParams(
            'bossdbsearch_search=brain&bossdbsearch_page=3&bossdbsearch_pageSize=50&bossdbsearch_ordering=name&bossdb_search=em'
        );
        expect(searchParamsToBossDBSearchRequest(params)).toEqual({
            search: 'brain',
            page: 3,
            pageSize: 50,
            ordering: 'name',
        });
    });

    it('ignores invalid page, page size, and ordering', () => {
        const params = new URLSearchParams(
            'bossdbsearch_page=0&bossdbsearch_pageSize=15&bossdbsearch_ordering=unknown'
        );
        expect(searchParamsToBossDBSearchRequest(params)).toEqual(DEFAULT_BOSSDB_SEARCH_REQUEST);
    });

    it('ignores unprefixed params and dataset table params', () => {
        const params = new URLSearchParams(
            'search=brain&page=3&pageSize=50&ordering=name&bossdb_search=em&bossdb_page=2'
        );
        expect(searchParamsToBossDBSearchRequest(params)).toEqual(DEFAULT_BOSSDB_SEARCH_REQUEST);
    });
});

describe('bossdbSearchRequestToSearchParams', () => {
    it('omits defaults and preserves table filter params', () => {
        const prev = new URLSearchParams('bossdb_search=em&bossdbsearch_search=old&bossdbsearch_page=9');
        const next = bossdbSearchRequestToSearchParams(prev, DEFAULT_BOSSDB_SEARCH_REQUEST);
        expect(next.get('bossdb_search')).toBe('em');
        expect(next.get(BOSSDB_SEARCH_REQUEST_PARAMS.search)).toBeNull();
        expect(next.get(BOSSDB_SEARCH_REQUEST_PARAMS.page)).toBeNull();
        expect(next.get(BOSSDB_SEARCH_REQUEST_PARAMS.pageSize)).toBeNull();
        expect(next.get(BOSSDB_SEARCH_REQUEST_PARAMS.ordering)).toBeNull();
    });

    it('writes non-default search, page, page size, and ordering', () => {
        const next = bossdbSearchRequestToSearchParams(new URLSearchParams(), {
            search: 'brain',
            page: 2,
            pageSize: 20,
            ordering: 'name',
        });
        expect(next.toString()).toBe(
            'bossdbsearch_search=brain&bossdbsearch_page=2&bossdbsearch_pageSize=20&bossdbsearch_ordering=name'
        );
    });
});

describe('parseBossDBViewFromPathname', () => {
    it('returns data for the data route and overview otherwise', () => {
        expect(parseBossDBViewFromPathname('/public-datasets/bossdb/mouse/data')).toBe('data');
        expect(parseBossDBViewFromPathname('/public-datasets/bossdb/mouse')).toBe('overview');
    });
});
