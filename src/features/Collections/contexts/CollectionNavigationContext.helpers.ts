import { matchPath } from 'react-router-dom';
import {
    COLLECTION_DEFAULT_PAGE_SIZE,
    COLLECTION_FILTER_PARAMS,
    COLLECTION_PAGE_SIZE_OPTIONS,
    COLLECTION_SEARCH_DEFAULT_ORDERING,
    COLLECTION_SEARCH_DEFAULT_PAGE_SIZE,
    COLLECTION_SEARCH_PAGE_SIZE_OPTIONS,
    COLLECTION_SEARCH_REQUEST_PARAMS,
    COLLECTION_SORT_OPTIONS,
    CollectionSearchRequest,
    CollectionTableFiltersState,
    CollectionView,
    DEFAULT_COLLECTION_SEARCH_REQUEST,
    EMPTY_COLLECTION_TABLE_FILTERS,
} from './CollectionNavigationContext.defs';

const COLLECTION_FILTER_PARAM_KEYS = Object.values(COLLECTION_FILTER_PARAMS);

export function parseCollectionViewFromPathname(pathname: string): CollectionView {
    if (matchPath('/public-datasets/library/:collectionId/data', pathname)) return 'data';
    return 'overview';
}

export function searchParamsToCollectionFiltersState(searchParams: URLSearchParams): CollectionTableFiltersState {
    const pageSizeRaw = Number(searchParams.get(COLLECTION_FILTER_PARAMS.pageSize));
    const pageRaw = Number(searchParams.get(COLLECTION_FILTER_PARAMS.page));

    return {
        searchTerm: searchParams.get(COLLECTION_FILTER_PARAMS.search) ?? '',
        datatype: searchParams.get(COLLECTION_FILTER_PARAMS.datatype) ?? '',
        pageIndex: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw - 1 : 0,
        pageSize: COLLECTION_PAGE_SIZE_OPTIONS.includes(pageSizeRaw) ? pageSizeRaw : COLLECTION_DEFAULT_PAGE_SIZE,
    };
}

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

const COLLECTION_SEARCH_REQUEST_PARAM_KEYS = Object.values(COLLECTION_SEARCH_REQUEST_PARAMS);

export function searchParamsToCollectionSearchRequest(searchParams: URLSearchParams): CollectionSearchRequest {
    const pageSizeRaw = Number(searchParams.get(COLLECTION_SEARCH_REQUEST_PARAMS.pageSize));
    const pageRaw = Number(searchParams.get(COLLECTION_SEARCH_REQUEST_PARAMS.page));
    const ordering = searchParams.get(COLLECTION_SEARCH_REQUEST_PARAMS.ordering) ?? '';
    const foundOrdering = COLLECTION_SORT_OPTIONS.find((option) => option.value === ordering);

    return {
        search: searchParams.get(COLLECTION_SEARCH_REQUEST_PARAMS.search) ?? '',
        datatype: searchParams.get(COLLECTION_SEARCH_REQUEST_PARAMS.datatype) ?? '',
        page: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : DEFAULT_COLLECTION_SEARCH_REQUEST.page,
        pageSize: COLLECTION_SEARCH_PAGE_SIZE_OPTIONS.includes(pageSizeRaw)
            ? pageSizeRaw
            : COLLECTION_SEARCH_DEFAULT_PAGE_SIZE,
        ordering: foundOrdering?.value ?? COLLECTION_SEARCH_DEFAULT_ORDERING,
    };
}

function deleteCollectionSearchRequestParams(params: URLSearchParams) {
    for (const key of COLLECTION_SEARCH_REQUEST_PARAM_KEYS) {
        params.delete(key);
    }
}

export function collectionSearchRequestToSearchParams(
    prev: URLSearchParams,
    request: CollectionSearchRequest
): URLSearchParams {
    const next = new URLSearchParams(prev);
    deleteCollectionSearchRequestParams(next);

    if (request.search) next.set(COLLECTION_SEARCH_REQUEST_PARAMS.search, request.search);
    if (request.datatype) next.set(COLLECTION_SEARCH_REQUEST_PARAMS.datatype, request.datatype);
    if (request.page > 1) next.set(COLLECTION_SEARCH_REQUEST_PARAMS.page, String(request.page));
    if (request.pageSize !== COLLECTION_SEARCH_DEFAULT_PAGE_SIZE) {
        next.set(COLLECTION_SEARCH_REQUEST_PARAMS.pageSize, String(request.pageSize));
    }
    if (request.ordering !== COLLECTION_SEARCH_DEFAULT_ORDERING) {
        next.set(COLLECTION_SEARCH_REQUEST_PARAMS.ordering, request.ordering);
    }

    return next;
}
