import { createContext } from 'react';
import {
    EmberSearchOptions,
    EmberSearchRequest,
    EmberTableFiltersState,
    EmberView,
} from './EmberNavigationContext.defs';

export interface EmberNavigationContextValue {
    identifier: string | undefined;
    currentView: EmberView;
    dataTableFilters: EmberTableFiltersState;
    searchRequest: EmberSearchRequest;

    updateDataTableFilter: (updates: Partial<EmberTableFiltersState>, options?: { replace?: boolean }) => void;
    clearDataTableFilters: () => void;

    updateSearchRequest: (updates: Partial<EmberSearchRequest>, options?: { replace?: boolean }) => void;
    clearSearchRequest: () => void;

    goToOverview: (options?: EmberSearchOptions) => void;
    goToData: (options?: EmberSearchOptions) => void;
}

export const EmberNavigationContext = createContext<EmberNavigationContextValue | null>(null);
