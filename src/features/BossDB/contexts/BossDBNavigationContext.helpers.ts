import { matchPath } from 'react-router-dom';
import {
    BOSSDB_DEFAULT_PAGE_SIZE,
    BOSSDB_FILTER_PARAMS,
    BOSSDB_PAGE_SIZE_OPTIONS,
    BOSSDB_SEARCH_DEFAULT_ORDERING,
    BOSSDB_SEARCH_DEFAULT_PAGE_SIZE,
    BOSSDB_SEARCH_PAGE_SIZE_OPTIONS,
    BOSSDB_SEARCH_REQUEST_PARAMS,
    BOSSDB_SORT_OPTIONS,
    BossDBSearchRequest,
    BossDBTableFiltersState,
    BossDBView,
    DEFAULT_BOSSDB_SEARCH_REQUEST,
    EMPTY_BOSSDB_TABLE_FILTERS,
} from './BossDBNavigationContext.defs';

const BOSSDB_FILTER_PARAM_KEYS = Object.values(BOSSDB_FILTER_PARAMS);

export function parseBossDBViewFromPathname(pathname: string): BossDBView {
    if (matchPath('/public-datasets/bossdb/:identifier/data', pathname)) return 'data';
    return 'overview';
}

export function searchParamsToBossDBFiltersState(searchParams: URLSearchParams): BossDBTableFiltersState {
    const pageSizeRaw = Number(searchParams.get(BOSSDB_FILTER_PARAMS.pageSize));
    const pageRaw = Number(searchParams.get(BOSSDB_FILTER_PARAMS.page));

    return {
        collection: searchParams.get(BOSSDB_FILTER_PARAMS.collection) ?? '',
        searchTerm: searchParams.get(BOSSDB_FILTER_PARAMS.search) ?? '',
        pageIndex: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw - 1 : 0,
        pageSize: BOSSDB_PAGE_SIZE_OPTIONS.includes(pageSizeRaw) ? pageSizeRaw : BOSSDB_DEFAULT_PAGE_SIZE,
    };
}

function deleteBossDBFilterParams(params: URLSearchParams) {
    for (const key of BOSSDB_FILTER_PARAM_KEYS) {
        params.delete(key);
    }
    params.delete('bossdb_experiment');
}

export function bossdbFiltersStateToSearchParams(
    prev: URLSearchParams,
    filters: BossDBTableFiltersState
): URLSearchParams {
    const next = new URLSearchParams(prev);
    deleteBossDBFilterParams(next);

    if (filters.collection) next.set(BOSSDB_FILTER_PARAMS.collection, filters.collection);
    if (filters.searchTerm) next.set(BOSSDB_FILTER_PARAMS.search, filters.searchTerm);
    if (filters.pageIndex > 0) next.set(BOSSDB_FILTER_PARAMS.page, String(filters.pageIndex + 1));
    if (filters.pageSize !== BOSSDB_DEFAULT_PAGE_SIZE) {
        next.set(BOSSDB_FILTER_PARAMS.pageSize, String(filters.pageSize));
    }

    return next;
}

function buildBossDBSearch(filters: BossDBTableFiltersState = EMPTY_BOSSDB_TABLE_FILTERS): string {
    const search = bossdbFiltersStateToSearchParams(new URLSearchParams(), filters).toString();
    return search ? `?${search}` : '';
}

export function buildOverviewPath(
    identifier: string,
    filters: BossDBTableFiltersState = EMPTY_BOSSDB_TABLE_FILTERS
): string {
    return `/public-datasets/bossdb/${identifier}${buildBossDBSearch(filters)}`;
}

export function buildDataPath(
    identifier: string,
    filters: BossDBTableFiltersState = EMPTY_BOSSDB_TABLE_FILTERS
): string {
    return `/public-datasets/bossdb/${identifier}/data${buildBossDBSearch(filters)}`;
}

const BOSSDB_SEARCH_REQUEST_PARAM_KEYS = Object.values(BOSSDB_SEARCH_REQUEST_PARAMS);

export function searchParamsToBossDBSearchRequest(searchParams: URLSearchParams): BossDBSearchRequest {
    const pageSizeRaw = Number(searchParams.get(BOSSDB_SEARCH_REQUEST_PARAMS.pageSize));
    const pageRaw = Number(searchParams.get(BOSSDB_SEARCH_REQUEST_PARAMS.page));
    const ordering = searchParams.get(BOSSDB_SEARCH_REQUEST_PARAMS.ordering) ?? '';
    const foundOrdering = BOSSDB_SORT_OPTIONS.find((option) => option.value === ordering);

    return {
        search: searchParams.get(BOSSDB_SEARCH_REQUEST_PARAMS.search) ?? '',
        page: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : DEFAULT_BOSSDB_SEARCH_REQUEST.page,
        pageSize: BOSSDB_SEARCH_PAGE_SIZE_OPTIONS.includes(pageSizeRaw) ? pageSizeRaw : BOSSDB_SEARCH_DEFAULT_PAGE_SIZE,
        ordering: foundOrdering?.value ?? BOSSDB_SEARCH_DEFAULT_ORDERING,
    };
}

function deleteBossDBSearchRequestParams(params: URLSearchParams) {
    for (const key of BOSSDB_SEARCH_REQUEST_PARAM_KEYS) {
        params.delete(key);
    }
}

export function bossdbSearchRequestToSearchParams(
    prev: URLSearchParams,
    request: BossDBSearchRequest
): URLSearchParams {
    const next = new URLSearchParams(prev);
    deleteBossDBSearchRequestParams(next);

    if (request.search) next.set(BOSSDB_SEARCH_REQUEST_PARAMS.search, request.search);
    if (request.page > 1) next.set(BOSSDB_SEARCH_REQUEST_PARAMS.page, String(request.page));
    if (request.pageSize !== BOSSDB_SEARCH_DEFAULT_PAGE_SIZE) {
        next.set(BOSSDB_SEARCH_REQUEST_PARAMS.pageSize, String(request.pageSize));
    }
    if (request.ordering !== BOSSDB_SEARCH_DEFAULT_ORDERING) {
        next.set(BOSSDB_SEARCH_REQUEST_PARAMS.ordering, request.ordering);
    }

    return next;
}
