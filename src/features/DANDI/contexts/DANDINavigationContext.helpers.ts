import { matchPath } from 'react-router-dom';
import {
    DANDI_DEFAULT_PAGE_SIZE,
    DANDI_FILE_TYPE_OPTIONS,
    DANDI_FILTER_PARAMS,
    DANDI_PAGE_SIZE_OPTIONS,
    DANDI_SEARCH_DEFAULT_ORDERING,
    DANDI_SEARCH_DEFAULT_PAGE_SIZE,
    DANDI_SEARCH_PAGE_SIZE_OPTIONS,
    DANDI_SEARCH_REQUEST_PARAMS,
    DANDI_SORT_OPTIONS,
    DANDISearchRequest,
    DANDITableFiltersState,
    DANDIView,
    DEFAULT_DANDI_SEARCH_REQUEST,
    EMPTY_DANDI_TABLE_FILTERS,
} from './DANDINavigationContext.defs';

const DANDI_FILTER_PARAM_KEYS = Object.values(DANDI_FILTER_PARAMS);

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
        fileType: DANDI_FILE_TYPE_OPTIONS.includes(fileType) ? fileType : '',
        pageIndex: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw - 1 : 0,
        pageSize: DANDI_PAGE_SIZE_OPTIONS.includes(pageSizeRaw) ? pageSizeRaw : DANDI_DEFAULT_PAGE_SIZE,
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

const DANDI_SEARCH_REQUEST_PARAM_KEYS = Object.values(DANDI_SEARCH_REQUEST_PARAMS);

export function searchParamsToDANDISearchRequest(searchParams: URLSearchParams): DANDISearchRequest {
    const pageSizeRaw = Number(searchParams.get(DANDI_SEARCH_REQUEST_PARAMS.pageSize));
    const pageRaw = Number(searchParams.get(DANDI_SEARCH_REQUEST_PARAMS.page));
    const ordering = searchParams.get(DANDI_SEARCH_REQUEST_PARAMS.ordering) ?? '';
    const foundOrdering = DANDI_SORT_OPTIONS.find((option) => option.value === ordering);

    return {
        search: searchParams.get(DANDI_SEARCH_REQUEST_PARAMS.search) ?? '',
        page: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : DEFAULT_DANDI_SEARCH_REQUEST.page,
        pageSize: DANDI_SEARCH_PAGE_SIZE_OPTIONS.includes(pageSizeRaw) ? pageSizeRaw : DANDI_SEARCH_DEFAULT_PAGE_SIZE,
        ordering: foundOrdering?.value ?? DANDI_SEARCH_DEFAULT_ORDERING,
    };
}

function deleteDANDISearchRequestParams(params: URLSearchParams) {
    for (const key of DANDI_SEARCH_REQUEST_PARAM_KEYS) {
        params.delete(key);
    }
}

export function dandiSearchRequestToSearchParams(prev: URLSearchParams, request: DANDISearchRequest): URLSearchParams {
    const next = new URLSearchParams(prev);
    deleteDANDISearchRequestParams(next);

    if (request.search) next.set(DANDI_SEARCH_REQUEST_PARAMS.search, request.search);
    if (request.page > 1) next.set(DANDI_SEARCH_REQUEST_PARAMS.page, String(request.page));
    if (request.pageSize !== DANDI_SEARCH_DEFAULT_PAGE_SIZE) {
        next.set(DANDI_SEARCH_REQUEST_PARAMS.pageSize, String(request.pageSize));
    }
    if (request.ordering !== DANDI_SEARCH_DEFAULT_ORDERING) {
        next.set(DANDI_SEARCH_REQUEST_PARAMS.ordering, request.ordering);
    }

    return next;
}
