import { matchPath } from 'react-router-dom';

export type DANDIView = 'overview' | 'data';

export const DANDI_PAGE_SIZE_OPTIONS = [20, 50, 100] as const;
export const DANDI_DEFAULT_PAGE_SIZE = 20;
export const DANDI_FILE_TYPE_OPTIONS = ['nwb', 'nii.gz', 'nii', 'zarr', 'json', 'tsv'] as const;

export const DANDI_FILTER_PARAMS = {
    version: 'dandi_version',
    search: 'dandi_search',
    fileType: 'dandi_type',
    page: 'dandi_page',
    pageSize: 'dandi_pageSize',
} as const;

const DANDI_FILTER_PARAM_KEYS = Object.values(DANDI_FILTER_PARAMS);
const PAGE_SIZE_VALUES: readonly number[] = DANDI_PAGE_SIZE_OPTIONS;
const FILE_TYPE_VALUES: readonly string[] = DANDI_FILE_TYPE_OPTIONS;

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
    filters?: DANDITableFiltersState;
};

export function parseDANDIViewFromPathname(pathname: string): DANDIView {
    if (matchPath('/public-datasets/dandi/:identifier/data', pathname)) return 'data';
    return 'overview';
}

export function searchParamsToDANDIFiltersState(searchParams: URLSearchParams): DANDITableFiltersState {
    const pageSizeRaw = Number(searchParams.get(DANDI_FILTER_PARAMS.pageSize));
    const pageRaw = Number(searchParams.get(DANDI_FILTER_PARAMS.page));
    const fileType = searchParams.get(DANDI_FILTER_PARAMS.fileType) ?? '';

    return {
        version: searchParams.get(DANDI_FILTER_PARAMS.version) ?? '',
        searchTerm: searchParams.get(DANDI_FILTER_PARAMS.search) ?? '',
        fileType: FILE_TYPE_VALUES.includes(fileType) ? fileType : '',
        pageIndex: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw - 1 : 0,
        pageSize: PAGE_SIZE_VALUES.includes(pageSizeRaw) ? pageSizeRaw : DANDI_DEFAULT_PAGE_SIZE,
    };
}

function deleteDANDIFilterParams(params: URLSearchParams) {
    for (const key of DANDI_FILTER_PARAM_KEYS) {
        params.delete(key);
    }
}

export function dandiFiltersStateToSearchParams(
    prev: URLSearchParams,
    filters: DANDITableFiltersState
): URLSearchParams {
    const next = new URLSearchParams(prev);
    deleteDANDIFilterParams(next);

    if (filters.version) next.set(DANDI_FILTER_PARAMS.version, filters.version);
    if (filters.searchTerm) next.set(DANDI_FILTER_PARAMS.search, filters.searchTerm);
    if (filters.fileType) next.set(DANDI_FILTER_PARAMS.fileType, filters.fileType);
    if (filters.pageIndex > 0) next.set(DANDI_FILTER_PARAMS.page, String(filters.pageIndex + 1));
    if (filters.pageSize !== DANDI_DEFAULT_PAGE_SIZE) {
        next.set(DANDI_FILTER_PARAMS.pageSize, String(filters.pageSize));
    }

    return next;
}

function buildDANDISearch(filters: DANDITableFiltersState = EMPTY_DANDI_TABLE_FILTERS): string {
    const search = dandiFiltersStateToSearchParams(new URLSearchParams(), filters).toString();
    return search ? `?${search}` : '';
}

export function buildOverviewPath(
    identifier: string,
    filters: DANDITableFiltersState = EMPTY_DANDI_TABLE_FILTERS
): string {
    return `/public-datasets/dandi/${identifier}${buildDANDISearch(filters)}`;
}

export function buildDataPath(identifier: string, filters: DANDITableFiltersState = EMPTY_DANDI_TABLE_FILTERS): string {
    return `/public-datasets/dandi/${identifier}/data${buildDANDISearch(filters)}`;
}
