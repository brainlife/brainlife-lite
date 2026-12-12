export const COLLECTION_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
export const COLLECTION_DEFAULT_PAGE_SIZE = 20;

export const COLLECTION_FILTER_PARAMS = {
    search: 'collection_search',
    datatype: 'collection_datatype',
    page: 'collection_page',
    pageSize: 'collection_pageSize',
} as const;

export type CollectionTableFiltersState = {
    searchTerm: string;
    datatype: string;
    pageIndex: number;
    pageSize: number;
};

export const EMPTY_COLLECTION_TABLE_FILTERS: CollectionTableFiltersState = {
    searchTerm: '',
    datatype: '',
    pageIndex: 0,
    pageSize: COLLECTION_DEFAULT_PAGE_SIZE,
};

const COLLECTION_FILTER_PARAM_KEYS = Object.values(COLLECTION_FILTER_PARAMS);

function deleteCollectionFilterParams(params: URLSearchParams) {
    for (const key of COLLECTION_FILTER_PARAM_KEYS) {
        params.delete(key);
    }
}

export function collectionFiltersStateToSearchParams(
    prev: URLSearchParams,
    filters: CollectionTableFiltersState
): URLSearchParams {
    const next = new URLSearchParams(prev);
    deleteCollectionFilterParams(next);

    if (filters.searchTerm) next.set(COLLECTION_FILTER_PARAMS.search, filters.searchTerm);
    if (filters.datatype) next.set(COLLECTION_FILTER_PARAMS.datatype, filters.datatype);
    if (filters.pageIndex > 0) next.set(COLLECTION_FILTER_PARAMS.page, String(filters.pageIndex + 1));
    if (filters.pageSize !== COLLECTION_DEFAULT_PAGE_SIZE) {
        next.set(COLLECTION_FILTER_PARAMS.pageSize, String(filters.pageSize));
    }

    return next;
}

function buildCollectionSearch(filters: CollectionTableFiltersState = EMPTY_COLLECTION_TABLE_FILTERS): string {
    const search = collectionFiltersStateToSearchParams(new URLSearchParams(), filters).toString();
    return search ? `?${search}` : '';
}

export function buildOverviewPath(
    collectionId: string,
    filters: CollectionTableFiltersState = EMPTY_COLLECTION_TABLE_FILTERS
): string {
    return `/public-datasets/library/${collectionId}${buildCollectionSearch(filters)}`;
}

export function buildDataPath(
    collectionId: string,
    filters: CollectionTableFiltersState = EMPTY_COLLECTION_TABLE_FILTERS
): string {
    return `/public-datasets/library/${collectionId}/data${buildCollectionSearch(filters)}`;
}
