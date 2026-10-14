export type CollectionView = 'overview' | 'data';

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

export type CollectionSearchOptions = {
    dataTableFilters?: CollectionTableFiltersState;
};

// The warehouse `/datalad/datasets` endpoint accepts a Mongo `sort`. The legacy library
// loads the full list with `-create_date`, then collapses versions in the client. These
// options sort that collapsed list. The array order drives the dropdown, the values become
// `CollectionOrdering`, and the same values validate the `ordering` query param.
export const COLLECTION_SORT_OPTIONS = [
    { value: '-created', label: 'Created (newest)' },
    { value: 'created', label: 'Created (oldest)' },
    { value: 'name', label: 'Name (A - Z)' },
    { value: '-name', label: 'Name (Z - A)' },
    { value: 'path', label: 'Path (A - Z)' },
    { value: '-path', label: 'Path (Z - A)' },
    { value: '-subjects', label: 'Most subjects' },
    { value: 'subjects', label: 'Least subjects' },
] as const;

export type CollectionOrdering = (typeof COLLECTION_SORT_OPTIONS)[number]['value'];

export const COLLECTION_SEARCH_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
export const COLLECTION_SEARCH_DEFAULT_PAGE_SIZE = 10;
export const COLLECTION_SEARCH_DEFAULT_ORDERING: CollectionOrdering = '-created';

// Library list params use "collectionsearch_" so they do not collide with dataset table "collection_" filters.
export const COLLECTION_SEARCH_REQUEST_PARAMS = {
    search: 'collectionsearch_search',
    datatype: 'collectionsearch_datatype',
    page: 'collectionsearch_page',
    pageSize: 'collectionsearch_pageSize',
    ordering: 'collectionsearch_ordering',
} as const;

export type CollectionSearchRequest = {
    search: string;
    datatype: string;
    page: number;
    pageSize: number;
    ordering: CollectionOrdering;
};

export const DEFAULT_COLLECTION_SEARCH_REQUEST: CollectionSearchRequest = {
    search: '',
    datatype: '',
    page: 1,
    pageSize: COLLECTION_SEARCH_DEFAULT_PAGE_SIZE,
    ordering: COLLECTION_SEARCH_DEFAULT_ORDERING,
};
