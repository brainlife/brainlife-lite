import { createContext } from 'react';
import {
    BossDBSearchOptions,
    BossDBSearchRequest,
    BossDBTableFiltersState,
    BossDBView,
} from './BossDBNavigationContext.defs';

export interface BossDBNavigationContextValue {
    identifier: string | undefined;
    currentView: BossDBView;
    dataTableFilters: BossDBTableFiltersState;
    searchRequest: BossDBSearchRequest;

    updateDataTableFilter: (updates: Partial<BossDBTableFiltersState>, options?: { replace?: boolean }) => void;
    clearDataTableFilters: () => void;

    updateSearchRequest: (updates: Partial<BossDBSearchRequest>, options?: { replace?: boolean }) => void;
    clearSearchRequest: () => void;

    goToOverview: (options?: BossDBSearchOptions) => void;
    goToData: (options?: BossDBSearchOptions) => void;
}

export const BossDBNavigationContext = createContext<BossDBNavigationContextValue | null>(null);
