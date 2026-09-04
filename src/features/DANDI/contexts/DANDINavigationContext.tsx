import { createContext, PropsWithChildren, useCallback, useContext, useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
    buildDataPath,
    buildOverviewPath,
    dandiFiltersStateToSearchParams,
    DANDISearchOptions,
    DANDITableFiltersState,
    DANDIView,
    EMPTY_DANDI_TABLE_FILTERS,
    parseDANDIViewFromPathname,
    searchParamsToDANDIFiltersState,
} from './DANDINavigationContext.helpers';

export type { DANDISearchOptions, DANDITableFiltersState, DANDIView } from './DANDINavigationContext.helpers';

export interface DANDINavigationContextValue {
    identifier: string | undefined;
    currentView: DANDIView;
    filters: DANDITableFiltersState;

    updateFilter: (updates: Partial<DANDITableFiltersState>, options?: { replace?: boolean }) => void;
    clearFilters: () => void;

    goToOverview: (options?: DANDISearchOptions) => void;
    goToData: (options?: DANDISearchOptions) => void;
}

const DANDINavigationContext = createContext<DANDINavigationContextValue | null>(null);

export function DANDINavigationProvider({ children }: PropsWithChildren) {
    const { identifier } = useParams<{ identifier: string }>();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const currentView = useMemo(() => parseDANDIViewFromPathname(pathname), [pathname]);
    const filters = useMemo(() => searchParamsToDANDIFiltersState(searchParams), [searchParams]);

    const updateFilter = useCallback(
        (updates: Partial<DANDITableFiltersState>, options?: { replace?: boolean }) => {
            setSearchParams(
                (prev) => {
                    const current = searchParamsToDANDIFiltersState(prev);
                    const next = { ...current, ...updates };
                    const shouldResetPage =
                        updates.pageIndex === undefined &&
                        ((updates.version !== undefined && updates.version !== current.version) ||
                            (updates.searchTerm !== undefined && updates.searchTerm !== current.searchTerm) ||
                            (updates.fileType !== undefined && updates.fileType !== current.fileType) ||
                            (updates.pageSize !== undefined && updates.pageSize !== current.pageSize));
                    if (shouldResetPage) next.pageIndex = 0;
                    return dandiFiltersStateToSearchParams(prev, next);
                },
                { replace: options?.replace ?? false }
            );
        },
        [setSearchParams]
    );

    const clearFilters = useCallback(() => {
        setSearchParams(
            (prev) =>
                dandiFiltersStateToSearchParams(prev, {
                    ...searchParamsToDANDIFiltersState(prev),
                    searchTerm: '',
                    fileType: '',
                    pageIndex: 0,
                    pageSize: EMPTY_DANDI_TABLE_FILTERS.pageSize,
                }),
            { replace: true }
        );
    }, [setSearchParams]);

    const goToOverview = useCallback(
        (options?: DANDISearchOptions) => {
            if (!identifier) return;
            navigate(buildOverviewPath(identifier, options?.filters ?? filters));
        },
        [filters, identifier, navigate]
    );

    const goToData = useCallback(
        (options?: DANDISearchOptions) => {
            if (!identifier) return;
            navigate(buildDataPath(identifier, options?.filters ?? filters));
        },
        [filters, identifier, navigate]
    );

    const value: DANDINavigationContextValue = {
        identifier,
        currentView,
        filters,
        updateFilter,
        clearFilters,
        goToOverview,
        goToData,
    };

    return <DANDINavigationContext.Provider value={value}>{children}</DANDINavigationContext.Provider>;
}

export function useDANDINavigation(): DANDINavigationContextValue {
    const context = useContext(DANDINavigationContext);
    if (!context) {
        throw new Error('useDANDINavigation must be used within DANDINavigationProvider');
    }
    return context;
}
