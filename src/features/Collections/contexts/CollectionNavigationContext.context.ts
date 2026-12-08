import { createContext } from 'react';
import {
    CollectionSearchOptions,
    CollectionSearchRequest,
    CollectionTableFiltersState,
    CollectionView,
} from './CollectionNavigationContext.defs';

export interface CollectionNavigationContextValue {
    collectionId: string | undefined;
    currentView: CollectionView;
    dataTableFilters: CollectionTableFiltersState;
    searchRequest: CollectionSearchRequest;

    updateDataTableFilter: (updates: Partial<CollectionTableFiltersState>, options?: { replace?: boolean }) => void;
    clearDataTableFilters: () => void;

    updateSearchRequest: (updates: Partial<CollectionSearchRequest>, options?: { replace?: boolean }) => void;
    clearSearchRequest: () => void;

    openCollection: (collectionId: string) => void;
    goToLibrary: () => void;
    goToVersion: (collectionId: string) => void;
    goToOverview: (options?: CollectionSearchOptions) => void;
    goToData: (options?: CollectionSearchOptions) => void;
}

export const CollectionNavigationContext = createContext<CollectionNavigationContextValue | null>(null);
