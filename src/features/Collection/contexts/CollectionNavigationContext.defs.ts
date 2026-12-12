import type { CollectionTableFiltersState } from '@/domains/collection/Collection.helpers';

export const COLLECTION_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

export type CollectionView = 'overview' | 'data';

export type CollectionSearchOptions = {
    dataTableFilters?: CollectionTableFiltersState;
};
