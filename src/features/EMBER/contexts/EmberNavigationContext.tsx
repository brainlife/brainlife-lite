import { createContext, PropsWithChildren, useCallback, useContext, useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
    buildDataPath,
    buildOverviewPath,
    emberFiltersStateToSearchParams,
    emberSearchRequestToSearchParams,
    parseEmberViewFromPathname,
    searchParamsToEmberFiltersState,
    searchParamsToEmberSearchRequest,
} from './EmberNavigationContext.helpers';
import {
    DEFAULT_EMBER_SEARCH_REQUEST,
    EmberSearchOptions,
    EmberSearchRequest,
    EmberTableFiltersState,
    EmberView,
    EMPTY_EMBER_TABLE_FILTERS,
} from './EmberNavigationContext.defs';

export type {
    EmberOrdering,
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

const EmberNavigationContext = createContext<EmberNavigationContextValue | null>(null);

export function EmberNavigationProvider({ children }: PropsWithChildren) {
    const { identifier } = useParams<{ identifier: string }>();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const currentView = useMemo(() => parseEmberViewFromPathname(pathname), [pathname]);
    const dataTableFilters = useMemo(() => searchParamsToEmberFiltersState(searchParams), [searchParams]);
    const searchRequest = useMemo(() => searchParamsToEmberSearchRequest(searchParams), [searchParams]);

    const updateDataTableFilter = useCallback(
        (updates: Partial<EmberTableFiltersState>, options?: { replace?: boolean }) => {
            setSearchParams(
                (prev) => {
                    const current = searchParamsToEmberFiltersState(prev);
                    const next = { ...current, ...updates };
                    const shouldResetPage =
                        updates.pageIndex === undefined &&
                        ((updates.version !== undefined && updates.version !== current.version) ||
                            (updates.searchTerm !== undefined && updates.searchTerm !== current.searchTerm) ||
                            (updates.fileType !== undefined && updates.fileType !== current.fileType) ||
                            (updates.pageSize !== undefined && updates.pageSize !== current.pageSize));
                    if (shouldResetPage) next.pageIndex = 0;
                    return emberFiltersStateToSearchParams(prev, next);
                },
                { replace: options?.replace ?? false }
            );
        },
        [setSearchParams]
    );

    const clearDataTableFilters = useCallback(() => {
        setSearchParams(
            (prev) =>
                emberFiltersStateToSearchParams(prev, {
                    ...searchParamsToEmberFiltersState(prev),
                    searchTerm: '',
                    fileType: '',
                    pageIndex: 0,
                    pageSize: EMPTY_EMBER_TABLE_FILTERS.pageSize,
                }),
            { replace: true }
        );
    }, [setSearchParams]);

    const updateSearchRequest = useCallback(
        (updates: Partial<EmberSearchRequest>, options?: { replace?: boolean }) => {
            setSearchParams(
                (prev) =>
                    emberSearchRequestToSearchParams(prev, {
                        ...searchParamsToEmberSearchRequest(prev),
                        ...updates,
                    }),
                { replace: options?.replace ?? false }
            );
        },
        [setSearchParams]
    );

    const clearSearchRequest = useCallback(() => {
        setSearchParams((prev) => emberSearchRequestToSearchParams(prev, DEFAULT_EMBER_SEARCH_REQUEST), {
            replace: true,
        });
    }, [setSearchParams]);

    const goToOverview = useCallback(
        (options?: EmberSearchOptions) => {
            if (!identifier) return;
            navigate(buildOverviewPath(identifier, options?.dataTableFilters ?? dataTableFilters));
        },
        [dataTableFilters, identifier, navigate]
    );

    const goToData = useCallback(
        (options?: EmberSearchOptions) => {
            if (!identifier) return;
            navigate(buildDataPath(identifier, options?.dataTableFilters ?? dataTableFilters));
        },
        [dataTableFilters, identifier, navigate]
    );

    const value: EmberNavigationContextValue = {
        identifier,
        currentView,
        dataTableFilters,
        searchRequest,
        updateDataTableFilter,
        clearDataTableFilters,
        updateSearchRequest,
        clearSearchRequest,
        goToOverview,
        goToData,
    };

    return <EmberNavigationContext.Provider value={value}>{children}</EmberNavigationContext.Provider>;
}

export function useEmberNavigation(): EmberNavigationContextValue {
    const context = useContext(EmberNavigationContext);
    if (!context) {
        throw new Error('useEmberNavigation must be used within EmberNavigationProvider');
    }
    return context;
}
