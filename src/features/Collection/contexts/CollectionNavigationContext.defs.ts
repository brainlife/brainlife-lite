import type { CollectionTableFiltersState } from '@/domains/collection/Collection.helpers';

export type CollectionView = 'overview' | 'data';

export type CollectionSearchOptions = {
    dataTableFilters?: CollectionTableFiltersState;
};
