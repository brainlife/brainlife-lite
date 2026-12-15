import {
    COLLECTION_SEARCH_DEFAULT_ORDERING,
    COLLECTION_SEARCH_DEFAULT_PAGE_SIZE,
    COLLECTION_SEARCH_PAGE_SIZE_OPTIONS,
    COLLECTION_SEARCH_REQUEST_PARAMS,
    COLLECTION_SORT_OPTIONS,
    CollectionSearchRequest,
    DEFAULT_COLLECTION_SEARCH_REQUEST,
} from './CollectionsNavigationContext.defs';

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
