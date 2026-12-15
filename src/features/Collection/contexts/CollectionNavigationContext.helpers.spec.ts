import { EMPTY_COLLECTION_TABLE_FILTERS } from '@/domains/collection/Collection.helpers';
import { describe, expect, it } from 'vitest';
import {
    parseCollectionViewFromPathname,
    searchParamsToCollectionFiltersState,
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

describe('parseCollectionViewFromPathname', () => {
    it('treats the collection index and legacy info path as overview', () => {
        expect(parseCollectionViewFromPathname('/public-datasets/library/abc')).toBe('overview');
        expect(parseCollectionViewFromPathname('/public-datasets/library/abc/info')).toBe('overview');
    });

    it('detects the data view', () => {
        expect(parseCollectionViewFromPathname('/public-datasets/library/abc/data')).toBe('data');
    });
});
