import { matchPath } from 'react-router-dom';

export type EmberView = 'overview' | 'data';

export const EMBER_PAGE_SIZE_OPTIONS = [20, 50, 100] as const;
export const EMBER_DEFAULT_PAGE_SIZE = 20;
export const EMBER_FILE_TYPE_OPTIONS = ['nwb', 'nii.gz', 'nii', 'zarr', 'json', 'tsv'] as const;

export const EMBER_FILTER_PARAMS = {
    version: 'ember_version',
    search: 'ember_search',
    fileType: 'ember_type',
    page: 'ember_page',
    pageSize: 'ember_pageSize',
} as const;

const EMBER_FILTER_PARAM_KEYS = Object.values(EMBER_FILTER_PARAMS);
const PAGE_SIZE_VALUES: readonly number[] = EMBER_PAGE_SIZE_OPTIONS;
const FILE_TYPE_VALUES: readonly string[] = EMBER_FILE_TYPE_OPTIONS;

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
    filters?: EmberTableFiltersState;
};

export function parseEmberViewFromPathname(pathname: string): EmberView {
    if (matchPath('/public-datasets/ember/:identifier/data', pathname)) return 'data';
    return 'overview';
}

export function searchParamsToEmberFiltersState(searchParams: URLSearchParams): EmberTableFiltersState {
    const pageSizeRaw = Number(searchParams.get(EMBER_FILTER_PARAMS.pageSize));
    const pageRaw = Number(searchParams.get(EMBER_FILTER_PARAMS.page));
    const fileType = searchParams.get(EMBER_FILTER_PARAMS.fileType) ?? '';

    return {
        version: searchParams.get(EMBER_FILTER_PARAMS.version) ?? '',
        searchTerm: searchParams.get(EMBER_FILTER_PARAMS.search) ?? '',
        fileType: FILE_TYPE_VALUES.includes(fileType) ? fileType : '',
        pageIndex: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw - 1 : 0,
        pageSize: PAGE_SIZE_VALUES.includes(pageSizeRaw) ? pageSizeRaw : EMBER_DEFAULT_PAGE_SIZE,
    };
}

function deleteEmberFilterParams(params: URLSearchParams) {
    for (const key of EMBER_FILTER_PARAM_KEYS) {
        params.delete(key);
    }
}

export function emberFiltersStateToSearchParams(
    prev: URLSearchParams,
    filters: EmberTableFiltersState
): URLSearchParams {
    const next = new URLSearchParams(prev);
    deleteEmberFilterParams(next);

    if (filters.version) next.set(EMBER_FILTER_PARAMS.version, filters.version);
    if (filters.searchTerm) next.set(EMBER_FILTER_PARAMS.search, filters.searchTerm);
    if (filters.fileType) next.set(EMBER_FILTER_PARAMS.fileType, filters.fileType);
    if (filters.pageIndex > 0) next.set(EMBER_FILTER_PARAMS.page, String(filters.pageIndex + 1));
    if (filters.pageSize !== EMBER_DEFAULT_PAGE_SIZE) {
        next.set(EMBER_FILTER_PARAMS.pageSize, String(filters.pageSize));
    }

    return next;
}

function buildEmberSearch(filters: EmberTableFiltersState = EMPTY_EMBER_TABLE_FILTERS): string {
    const search = emberFiltersStateToSearchParams(new URLSearchParams(), filters).toString();
    return search ? `?${search}` : '';
}

export function buildOverviewPath(
    identifier: string,
    filters: EmberTableFiltersState = EMPTY_EMBER_TABLE_FILTERS
): string {
    return `/public-datasets/ember/${identifier}${buildEmberSearch(filters)}`;
}

export function buildDataPath(identifier: string, filters: EmberTableFiltersState = EMPTY_EMBER_TABLE_FILTERS): string {
    return `/public-datasets/ember/${identifier}/data${buildEmberSearch(filters)}`;
}
