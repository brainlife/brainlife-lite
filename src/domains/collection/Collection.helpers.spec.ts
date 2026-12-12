import { describe, expect, it } from 'vitest';
import {
    COLLECTION_FILTER_PARAMS,
    EMPTY_COLLECTION_TABLE_FILTERS,
    buildDataPath,
    buildOverviewPath,
    collectionFiltersStateToSearchParams,
} from './Collection.helpers';

describe('collectionFiltersStateToSearchParams', () => {
    it('omits defaults and preserves unrelated params', () => {
        const prev = new URLSearchParams('foo=bar&collectionsearch_search=brain&collection_page=9');
        const next = collectionFiltersStateToSearchParams(prev, EMPTY_COLLECTION_TABLE_FILTERS);
        expect(next.get('foo')).toBe('bar');
        expect(next.get('collectionsearch_search')).toBe('brain');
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
