import { createContext, PropsWithChildren, useCallback, useContext, useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
    bossdbFiltersStateToSearchParams,
    bossdbSearchRequestToSearchParams,
    buildDataPath,
    buildOverviewPath,
    parseBossDBViewFromPathname,
    searchParamsToBossDBFiltersState,
    searchParamsToBossDBSearchRequest,
} from './BossDBNavigationContext.helpers';
import {
    BossDBSearchOptions,
    BossDBSearchRequest,
    BossDBTableFiltersState,
    BossDBView,
    DEFAULT_BOSSDB_SEARCH_REQUEST,
    EMPTY_BOSSDB_TABLE_FILTERS,
} from './BossDBNavigationContext.defs';

export type {
    BossDBOrdering,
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

const BossDBNavigationContext = createContext<BossDBNavigationContextValue | null>(null);

export function BossDBNavigationProvider({ children }: PropsWithChildren) {
    const { identifier } = useParams<{ identifier: string }>();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const currentView = useMemo(() => parseBossDBViewFromPathname(pathname), [pathname]);
    const dataTableFilters = useMemo(() => searchParamsToBossDBFiltersState(searchParams), [searchParams]);
    const searchRequest = useMemo(() => searchParamsToBossDBSearchRequest(searchParams), [searchParams]);

    const updateDataTableFilter = useCallback(
        (updates: Partial<BossDBTableFiltersState>, options?: { replace?: boolean }) => {
            setSearchParams(
                (prev) => {
                    const current = searchParamsToBossDBFiltersState(prev);
                    const next = { ...current, ...updates };
                    const shouldResetPage =
                        updates.pageIndex === undefined &&
                        ((updates.collection !== undefined && updates.collection !== current.collection) ||
                            (updates.searchTerm !== undefined && updates.searchTerm !== current.searchTerm) ||
                            (updates.pageSize !== undefined && updates.pageSize !== current.pageSize));
                    if (shouldResetPage) next.pageIndex = 0;
                    return bossdbFiltersStateToSearchParams(prev, next);
                },
                { replace: options?.replace ?? false }
            );
        },
        [setSearchParams]
    );

    const clearDataTableFilters = useCallback(() => {
        setSearchParams(
            (prev) =>
                bossdbFiltersStateToSearchParams(prev, {
                    ...searchParamsToBossDBFiltersState(prev),
                    collection: '',
                    searchTerm: '',
                    pageIndex: 0,
                    pageSize: EMPTY_BOSSDB_TABLE_FILTERS.pageSize,
                }),
            { replace: true }
        );
    }, [setSearchParams]);

    const updateSearchRequest = useCallback(
        (updates: Partial<BossDBSearchRequest>, options?: { replace?: boolean }) => {
            setSearchParams(
                (prev) =>
                    bossdbSearchRequestToSearchParams(prev, {
                        ...searchParamsToBossDBSearchRequest(prev),
                        ...updates,
                    }),
                { replace: options?.replace ?? false }
            );
        },
        [setSearchParams]
    );

    const clearSearchRequest = useCallback(() => {
        setSearchParams((prev) => bossdbSearchRequestToSearchParams(prev, DEFAULT_BOSSDB_SEARCH_REQUEST), {
            replace: true,
        });
    }, [setSearchParams]);

    const goToOverview = useCallback(
        (options?: BossDBSearchOptions) => {
            if (!identifier) return;
            navigate(buildOverviewPath(identifier, options?.dataTableFilters ?? dataTableFilters));
        },
        [dataTableFilters, identifier, navigate]
    );

    const goToData = useCallback(
        (options?: BossDBSearchOptions) => {
            if (!identifier) return;
            navigate(buildDataPath(identifier, options?.dataTableFilters ?? dataTableFilters));
        },
        [dataTableFilters, identifier, navigate]
    );

    const value: BossDBNavigationContextValue = {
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

    return <BossDBNavigationContext.Provider value={value}>{children}</BossDBNavigationContext.Provider>;
}

export function useBossDBNavigation(): BossDBNavigationContextValue {
    const context = useContext(BossDBNavigationContext);
    if (!context) {
        throw new Error('useBossDBNavigation must be used within BossDBNavigationProvider');
    }
    return context;
}
