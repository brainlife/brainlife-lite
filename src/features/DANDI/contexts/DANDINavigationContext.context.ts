import { createContext } from 'react';
import {
    DANDISearchOptions,
    DANDISearchRequest,
    DANDITableFiltersState,
    DANDIView,
} from './DANDINavigationContext.defs';

export interface DANDINavigationContextValue {
    identifier: string | undefined;
    currentView: DANDIView;
    dataTableFilters: DANDITableFiltersState;
    searchRequest: DANDISearchRequest;

    updateDataTableFilter: (updates: Partial<DANDITableFiltersState>, options?: { replace?: boolean }) => void;
    clearDataTableFilters: () => void;

    updateSearchRequest: (updates: Partial<DANDISearchRequest>, options?: { replace?: boolean }) => void;
    clearSearchRequest: () => void;

    goToOverview: (options?: DANDISearchOptions) => void;
    goToData: (options?: DANDISearchOptions) => void;
}

export const DANDINavigationContext = createContext<DANDINavigationContextValue | null>(null);
