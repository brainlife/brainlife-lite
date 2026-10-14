export type BossDBView = 'overview' | 'data';

export const BOSSDB_PAGE_SIZE_OPTIONS = [5, 10, 20, 50];
export const BOSSDB_DEFAULT_PAGE_SIZE = 10;

export const BOSSDB_FILTER_PARAMS = {
    collection: 'bossdb_collection',
    search: 'bossdb_search',
    page: 'bossdb_page',
    pageSize: 'bossdb_pageSize',
} as const;

export type BossDBTableFiltersState = {
    collection: string;
    searchTerm: string;
    pageIndex: number;
    pageSize: number;
};

export const EMPTY_BOSSDB_TABLE_FILTERS: BossDBTableFiltersState = {
    collection: '',
    searchTerm: '',
    pageIndex: 0,
    pageSize: BOSSDB_DEFAULT_PAGE_SIZE,
};

export type BossDBSearchOptions = {
    dataTableFilters?: BossDBTableFiltersState;
};

// Single source of truth for BossDB archive sort options: the array order drives the
// "Sort by" dropdown, the `value`s become the `BossDBOrdering` type, and the same values
// are used to validate the `ordering` query param.
export const BOSSDB_SORT_OPTIONS = [
    { value: '-date', label: 'Date (newest)' },
    { value: 'date', label: 'Date (oldest)' },
    { value: 'name', label: 'Name (A - Z)' },
    { value: '-name', label: 'Name (Z - A)' },
    { value: 'id', label: 'ID (ascending)' },
    { value: '-id', label: 'ID (descending)' },
    { value: '-publications', label: 'Most publications' },
    { value: 'publications', label: 'Least publications' },
] as const;

export type BossDBOrdering = (typeof BOSSDB_SORT_OPTIONS)[number]['value'];

export const BOSSDB_SEARCH_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
export const BOSSDB_SEARCH_DEFAULT_PAGE_SIZE = 10;
export const BOSSDB_SEARCH_DEFAULT_ORDERING: BossDBOrdering = '-date';

// Archive list params use "bossdbsearch_" so they do not collide with dataset table "bossdb_" filters.
export const BOSSDB_SEARCH_REQUEST_PARAMS = {
    search: 'bossdbsearch_search',
    page: 'bossdbsearch_page',
    pageSize: 'bossdbsearch_pageSize',
    ordering: 'bossdbsearch_ordering',
} as const;

export type BossDBSearchRequest = {
    search: string;
    page: number;
    pageSize: number;
    ordering: BossDBOrdering;
};

export const DEFAULT_BOSSDB_SEARCH_REQUEST: BossDBSearchRequest = {
    search: '',
    page: 1,
    pageSize: BOSSDB_SEARCH_DEFAULT_PAGE_SIZE,
    ordering: BOSSDB_SEARCH_DEFAULT_ORDERING,
};
