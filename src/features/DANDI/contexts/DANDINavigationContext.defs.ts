export type DANDIView = 'overview' | 'data';

export const DANDI_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
export const DANDI_DEFAULT_PAGE_SIZE = 20;
export const DANDI_FILE_TYPE_OPTIONS = ['nwb', 'nii.gz', 'nii', 'zarr', 'json', 'tsv'];

export const DANDI_FILTER_PARAMS = {
    version: 'dandi_version',
    search: 'dandi_search',
    fileType: 'dandi_type',
    page: 'dandi_page',
    pageSize: 'dandi_pageSize',
} as const;

export type DANDITableFiltersState = {
    version: string;
    searchTerm: string;
    fileType: string;
    pageIndex: number;
    pageSize: number;
};

export const EMPTY_DANDI_TABLE_FILTERS: DANDITableFiltersState = {
    version: '',
    searchTerm: '',
    fileType: '',
    pageIndex: 0,
    pageSize: DANDI_DEFAULT_PAGE_SIZE,
};

export type DANDISearchOptions = {
    dataTableFilters?: DANDITableFiltersState;
};

// Single source of truth for DANDI archive sort options: the array order drives the
// "Sort by" dropdown, the `value`s become the `DANDIOrdering` type, and the same values
// are used to validate the `ordering` query param.
export const DANDI_SORT_OPTIONS = [
    { value: '-modified', label: 'Modified (newest)' },
    { value: 'modified', label: 'Modified (oldest)' },
    { value: 'id', label: 'ID (ascending)' },
    { value: '-id', label: 'ID (descending)' },
    { value: 'name', label: 'Name (A - Z)' },
    { value: '-name', label: 'Name (Z - A)' },
    { value: '-size', label: 'Size (largest)' },
    { value: 'size', label: 'Size (smallest)' },
    { value: '-stars', label: 'Most starred' },
    { value: 'stars', label: 'Least starred' },
] as const;

export type DANDIOrdering = (typeof DANDI_SORT_OPTIONS)[number]['value'];

export const DANDI_SEARCH_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
export const DANDI_SEARCH_DEFAULT_PAGE_SIZE = 10;
export const DANDI_SEARCH_DEFAULT_ORDERING: DANDIOrdering = '-modified';

// Archive list params use "dandisearch_" so they do not collide with dataset table "dandi_" filters.
export const DANDI_SEARCH_REQUEST_PARAMS = {
    search: 'dandisearch_search',
    page: 'dandisearch_page',
    pageSize: 'dandisearch_pageSize',
    ordering: 'dandisearch_ordering',
} as const;

export type DANDISearchRequest = {
    search: string;
    page: number;
    pageSize: number;
    ordering: DANDIOrdering;
};

export const DEFAULT_DANDI_SEARCH_REQUEST: DANDISearchRequest = {
    search: '',
    page: 1,
    pageSize: DANDI_SEARCH_DEFAULT_PAGE_SIZE,
    ordering: DANDI_SEARCH_DEFAULT_ORDERING,
};
