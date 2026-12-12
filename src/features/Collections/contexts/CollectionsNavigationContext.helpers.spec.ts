import { describe, expect, it } from 'vitest';
import { COLLECTION_FILTER_PARAMS } from '@/domains/collection/Collection.helpers';
import {
    COLLECTION_SEARCH_REQUEST_PARAMS,
    DEFAULT_COLLECTION_SEARCH_REQUEST,
} from './CollectionsNavigationContext.defs';
import {
    collectionSearchRequestToSearchParams,
    searchParamsToCollectionSearchRequest,
} from './CollectionsNavigationContext.helpers';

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
