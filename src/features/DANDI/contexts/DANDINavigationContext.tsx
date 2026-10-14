import { createContext, PropsWithChildren, useCallback, useContext, useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
    buildDataPath,
    buildOverviewPath,
    dandiFiltersStateToSearchParams,
    dandiSearchRequestToSearchParams,
    parseDANDIViewFromPathname,
    searchParamsToDANDIFiltersState,
    searchParamsToDANDISearchRequest,
} from './DANDINavigationContext.helpers';
import {
    DANDISearchOptions,
    DANDISearchRequest,
    DANDITableFiltersState,
    DANDIView,
    DEFAULT_DANDI_SEARCH_REQUEST,
    EMPTY_DANDI_TABLE_FILTERS,
} from './DANDINavigationContext.defs';

export type {
    DANDIOrdering,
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

const DANDINavigationContext = createContext<DANDINavigationContextValue | null>(null);

export function DANDINavigationProvider({ children }: PropsWithChildren) {
    const { identifier } = useParams<{ identifier: string }>();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const currentView = useMemo(() => parseDANDIViewFromPathname(pathname), [pathname]);
    const dataTableFilters = useMemo(() => searchParamsToDANDIFiltersState(searchParams), [searchParams]);
    const searchRequest = useMemo(() => searchParamsToDANDISearchRequest(searchParams), [searchParams]);

    const updateDataTableFilter = useCallback(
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

    const clearDataTableFilters = useCallback(() => {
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

    const updateSearchRequest = useCallback(
        (updates: Partial<DANDISearchRequest>, options?: { replace?: boolean }) => {
            setSearchParams(
                (prev) =>
                    dandiSearchRequestToSearchParams(prev, {
                        ...searchParamsToDANDISearchRequest(prev),
                        ...updates,
                    }),
                { replace: options?.replace ?? false }
            );
        },
        [setSearchParams]
    );

    const clearSearchRequest = useCallback(() => {
        setSearchParams((prev) => dandiSearchRequestToSearchParams(prev, DEFAULT_DANDI_SEARCH_REQUEST), {
            replace: true,
        });
    }, [setSearchParams]);

    const goToOverview = useCallback(
        (options?: DANDISearchOptions) => {
            if (!identifier) return;
            navigate(buildOverviewPath(identifier, options?.dataTableFilters ?? dataTableFilters));
        },
        [dataTableFilters, identifier, navigate]
    );

    const goToData = useCallback(
        (options?: DANDISearchOptions) => {
            if (!identifier) return;
            navigate(buildDataPath(identifier, options?.dataTableFilters ?? dataTableFilters));
        },
        [dataTableFilters, identifier, navigate]
    );

    const value: DANDINavigationContextValue = {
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

    return <DANDINavigationContext.Provider value={value}>{children}</DANDINavigationContext.Provider>;
}

export function useDANDINavigation(): DANDINavigationContextValue {
    const context = useContext(DANDINavigationContext);
    if (!context) {
        throw new Error('useDANDINavigation must be used within DANDINavigationProvider');
    }
    return context;
}
