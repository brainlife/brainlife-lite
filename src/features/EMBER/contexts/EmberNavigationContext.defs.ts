export type EmberView = 'overview' | 'data';

export const EMBER_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
export const EMBER_DEFAULT_PAGE_SIZE = 20;
export const EMBER_FILE_TYPE_OPTIONS = ['nwb', 'nii.gz', 'nii', 'zarr', 'json', 'tsv'];

export const EMBER_FILTER_PARAMS = {
    version: 'ember_version',
    search: 'ember_search',
    fileType: 'ember_type',
    page: 'ember_page',
    pageSize: 'ember_pageSize',
} as const;

export type EmberTableFiltersState = {
    version: string;
    searchTerm: string;
    fileType: string;
    pageIndex: number;
    pageSize: number;
};

export const EMPTY_EMBER_TABLE_FILTERS: EmberTableFiltersState = {
    version: '',
    searchTerm: '',
    fileType: '',
    pageIndex: 0,
    pageSize: EMBER_DEFAULT_PAGE_SIZE,
};

export type EmberSearchOptions = {
    dataTableFilters?: EmberTableFiltersState;
};

// Single source of truth for EMBER archive sort options: the array order drives the
// "Sort by" dropdown, the `value`s become the `EmberOrdering` type, and the same values
// are used to validate the `ordering` query param.
export const EMBER_SORT_OPTIONS = [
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

export type EmberOrdering = (typeof EMBER_SORT_OPTIONS)[number]['value'];

export const EMBER_SEARCH_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
export const EMBER_SEARCH_DEFAULT_PAGE_SIZE = 10;
export const EMBER_SEARCH_DEFAULT_ORDERING: EmberOrdering = '-modified';

// Archive list params use "embersearch_" so they do not collide with dataset table "ember_" filters.
export const EMBER_SEARCH_REQUEST_PARAMS = {
    search: 'embersearch_search',
    page: 'embersearch_page',
    pageSize: 'embersearch_pageSize',
    ordering: 'embersearch_ordering',
} as const;

export type EmberSearchRequest = {
    search: string;
    page: number;
    pageSize: number;
    ordering: EmberOrdering;
};

export const DEFAULT_EMBER_SEARCH_REQUEST: EmberSearchRequest = {
    search: '',
    page: 1,
    pageSize: EMBER_SEARCH_DEFAULT_PAGE_SIZE,
    ordering: EMBER_SEARCH_DEFAULT_ORDERING,
};
