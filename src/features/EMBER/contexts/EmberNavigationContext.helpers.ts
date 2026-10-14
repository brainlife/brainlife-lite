import { matchPath } from 'react-router-dom';
import {
    DEFAULT_EMBER_SEARCH_REQUEST,
    EMBER_DEFAULT_PAGE_SIZE,
    EMBER_FILE_TYPE_OPTIONS,
    EMBER_FILTER_PARAMS,
    EMBER_PAGE_SIZE_OPTIONS,
    EMBER_SEARCH_DEFAULT_ORDERING,
    EMBER_SEARCH_DEFAULT_PAGE_SIZE,
    EMBER_SEARCH_PAGE_SIZE_OPTIONS,
    EMBER_SEARCH_REQUEST_PARAMS,
    EMBER_SORT_OPTIONS,
    EmberSearchRequest,
    EmberTableFiltersState,
    EmberView,
    EMPTY_EMBER_TABLE_FILTERS,
} from './EmberNavigationContext.defs';

const EMBER_FILTER_PARAM_KEYS = Object.values(EMBER_FILTER_PARAMS);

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
        fileType: EMBER_FILE_TYPE_OPTIONS.includes(fileType) ? fileType : '',
        pageIndex: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw - 1 : 0,
        pageSize: EMBER_PAGE_SIZE_OPTIONS.includes(pageSizeRaw) ? pageSizeRaw : EMBER_DEFAULT_PAGE_SIZE,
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

const EMBER_SEARCH_REQUEST_PARAM_KEYS = Object.values(EMBER_SEARCH_REQUEST_PARAMS);

export function searchParamsToEmberSearchRequest(searchParams: URLSearchParams): EmberSearchRequest {
    const pageSizeRaw = Number(searchParams.get(EMBER_SEARCH_REQUEST_PARAMS.pageSize));
    const pageRaw = Number(searchParams.get(EMBER_SEARCH_REQUEST_PARAMS.page));
    const ordering = searchParams.get(EMBER_SEARCH_REQUEST_PARAMS.ordering) ?? '';
    const foundOrdering = EMBER_SORT_OPTIONS.find((option) => option.value === ordering);

    return {
        search: searchParams.get(EMBER_SEARCH_REQUEST_PARAMS.search) ?? '',
        page: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : DEFAULT_EMBER_SEARCH_REQUEST.page,
        pageSize: EMBER_SEARCH_PAGE_SIZE_OPTIONS.includes(pageSizeRaw) ? pageSizeRaw : EMBER_SEARCH_DEFAULT_PAGE_SIZE,
        ordering: foundOrdering?.value ?? EMBER_SEARCH_DEFAULT_ORDERING,
    };
}

function deleteEmberSearchRequestParams(params: URLSearchParams) {
    for (const key of EMBER_SEARCH_REQUEST_PARAM_KEYS) {
        params.delete(key);
    }
}

export function emberSearchRequestToSearchParams(prev: URLSearchParams, request: EmberSearchRequest): URLSearchParams {
    const next = new URLSearchParams(prev);
    deleteEmberSearchRequestParams(next);

    if (request.search) next.set(EMBER_SEARCH_REQUEST_PARAMS.search, request.search);
    if (request.page > 1) next.set(EMBER_SEARCH_REQUEST_PARAMS.page, String(request.page));
    if (request.pageSize !== EMBER_SEARCH_DEFAULT_PAGE_SIZE) {
        next.set(EMBER_SEARCH_REQUEST_PARAMS.pageSize, String(request.pageSize));
    }
    if (request.ordering !== EMBER_SEARCH_DEFAULT_ORDERING) {
        next.set(EMBER_SEARCH_REQUEST_PARAMS.ordering, request.ordering);
    }

    return next;
}
