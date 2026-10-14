import { describe, expect, it } from 'vitest';
import {
    COLLECTION_FILTER_PARAMS,
    COLLECTION_SEARCH_REQUEST_PARAMS,
    DEFAULT_COLLECTION_SEARCH_REQUEST,
    EMPTY_COLLECTION_TABLE_FILTERS,
} from './CollectionNavigationContext.defs';
import {
    buildDataPath,
    buildOverviewPath,
    collectionFiltersStateToSearchParams,
    collectionSearchRequestToSearchParams,
    parseCollectionViewFromPathname,
    searchParamsToCollectionFiltersState,
    searchParamsToCollectionSearchRequest,
} from './CollectionNavigationContext.helpers';

describe('searchParamsToCollectionFiltersState', () => {
    it('returns defaults when no table params are present', () => {
        expect(searchParamsToCollectionFiltersState(new URLSearchParams())).toEqual(EMPTY_COLLECTION_TABLE_FILTERS);
    });

    it('reads prefixed params and converts 1-based page to pageIndex', () => {
        const params = new URLSearchParams(
            'collection_search=sub-01&collection_datatype=dt1&collection_page=3&collection_pageSize=50&foo=bar'
        );
        expect(searchParamsToCollectionFiltersState(params)).toEqual({
            searchTerm: 'sub-01',
            datatype: 'dt1',
            pageIndex: 2,
            pageSize: 50,
        });
    });

    it('ignores invalid page, pageSize, and unprefixed keys', () => {
        const params = new URLSearchParams(
            'page=3&pageSize=50&collection_page=0&collection_pageSize=15&collectionsearch_search=brain&collectionsearch_page=2'
        );
        expect(searchParamsToCollectionFiltersState(params)).toEqual(EMPTY_COLLECTION_TABLE_FILTERS);
    });
});

describe('collectionFiltersStateToSearchParams', () => {
    it('omits defaults and preserves unrelated params', () => {
        const prev = new URLSearchParams('foo=bar&collectionsearch_search=brain&collection_page=9');
        const next = collectionFiltersStateToSearchParams(prev, EMPTY_COLLECTION_TABLE_FILTERS);
        expect(next.get('foo')).toBe('bar');
        expect(next.get(COLLECTION_SEARCH_REQUEST_PARAMS.search)).toBe('brain');
        expect(next.get(COLLECTION_FILTER_PARAMS.search)).toBeNull();
        expect(next.get(COLLECTION_FILTER_PARAMS.page)).toBeNull();
        expect(next.get(COLLECTION_FILTER_PARAMS.pageSize)).toBeNull();
    });

    it('writes non-default page as 1-based and includes pageSize', () => {
        const next = collectionFiltersStateToSearchParams(new URLSearchParams(), {
            searchTerm: 'sub-01',
            datatype: 'dt1',
            pageIndex: 4,
            pageSize: 100,
        });
        expect(next.toString()).toBe(
            'collection_search=sub-01&collection_datatype=dt1&collection_page=5&collection_pageSize=100'
        );
    });
});

describe('build paths', () => {
    it('builds overview and data paths without search when filters are empty', () => {
        expect(buildOverviewPath('abc')).toBe('/public-datasets/library/abc');
        expect(buildDataPath('abc')).toBe('/public-datasets/library/abc/data');
    });

    it('appends prefixed filter query params', () => {
        expect(
            buildDataPath('abc', {
                searchTerm: 'sub-01',
                datatype: '',
                pageIndex: 1,
                pageSize: 50,
            })
        ).toBe('/public-datasets/library/abc/data?collection_search=sub-01&collection_page=2&collection_pageSize=50');
    });
});

describe('parseCollectionViewFromPathname', () => {
    it('treats the collection index and legacy info path as overview', () => {
        expect(parseCollectionViewFromPathname('/public-datasets/library/abc')).toBe('overview');
        expect(parseCollectionViewFromPathname('/public-datasets/library/abc/info')).toBe('overview');
    });

    it('detects the data view', () => {
        expect(parseCollectionViewFromPathname('/public-datasets/library/abc/data')).toBe('data');
    });
});

describe('searchParamsToCollectionSearchRequest', () => {
    it('returns defaults when no search params are present', () => {
        expect(searchParamsToCollectionSearchRequest(new URLSearchParams())).toEqual(DEFAULT_COLLECTION_SEARCH_REQUEST);
    });

    it('reads a datatype filter', () => {
        expect(
            searchParamsToCollectionSearchRequest(new URLSearchParams('collectionsearch_datatype=dt-mri')).datatype
        ).toBe('dt-mri');
    });

    it('reads a valid ordering and ignores an unknown one', () => {
        expect(
            searchParamsToCollectionSearchRequest(new URLSearchParams('collectionsearch_ordering=name')).ordering
        ).toBe('name');
        expect(
            searchParamsToCollectionSearchRequest(new URLSearchParams('collectionsearch_ordering=nope')).ordering
        ).toBe(DEFAULT_COLLECTION_SEARCH_REQUEST.ordering);
    });
});

describe('collectionSearchRequestToSearchParams', () => {
    it('omits default search values and preserves table filters', () => {
        const prev = new URLSearchParams('collection_search=sub-01&collectionsearch_ordering=name');
        const next = collectionSearchRequestToSearchParams(prev, DEFAULT_COLLECTION_SEARCH_REQUEST);
        expect(next.get(COLLECTION_FILTER_PARAMS.search)).toBe('sub-01');
        expect(next.get(COLLECTION_SEARCH_REQUEST_PARAMS.ordering)).toBeNull();
        expect(next.get(COLLECTION_SEARCH_REQUEST_PARAMS.datatype)).toBeNull();
        expect(next.get(COLLECTION_SEARCH_REQUEST_PARAMS.page)).toBeNull();
    });

    it('writes a selected datatype', () => {
        const next = collectionSearchRequestToSearchParams(new URLSearchParams(), {
            ...DEFAULT_COLLECTION_SEARCH_REQUEST,
            datatype: 'dt-mri',
        });
        expect(next.get(COLLECTION_SEARCH_REQUEST_PARAMS.datatype)).toBe('dt-mri');
    });
});
