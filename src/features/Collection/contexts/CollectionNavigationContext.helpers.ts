import {
    COLLECTION_DEFAULT_PAGE_SIZE,
    COLLECTION_FILTER_PARAMS,
    COLLECTION_PAGE_SIZE_OPTIONS,
    CollectionTableFiltersState,
} from '@/domains/collection/Collection.helpers';
import { matchPath } from 'react-router-dom';
import { CollectionView } from './CollectionNavigationContext.defs';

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
