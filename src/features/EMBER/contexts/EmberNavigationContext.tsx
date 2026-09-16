import { createContext, PropsWithChildren, useCallback, useContext, useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
    buildDataPath,
    buildOverviewPath,
    emberFiltersStateToSearchParams,
    EmberSearchOptions,
    EmberTableFiltersState,
    EmberView,
    EMPTY_EMBER_TABLE_FILTERS,
    parseEmberViewFromPathname,
    searchParamsToEmberFiltersState,
} from './EmberNavigationContext.helpers';

export type { EmberSearchOptions, EmberTableFiltersState, EmberView } from './EmberNavigationContext.helpers';

export interface EmberNavigationContextValue {
    identifier: string | undefined;
    currentView: EmberView;
    filters: EmberTableFiltersState;

    updateFilter: (updates: Partial<EmberTableFiltersState>, options?: { replace?: boolean }) => void;
    clearFilters: () => void;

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
    const filters = useMemo(() => searchParamsToEmberFiltersState(searchParams), [searchParams]);

    const updateFilter = useCallback(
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

    const clearFilters = useCallback(() => {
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

    const goToOverview = useCallback(
        (options?: EmberSearchOptions) => {
            if (!identifier) return;
            navigate(buildOverviewPath(identifier, options?.filters ?? filters));
        },
        [filters, identifier, navigate]
    );

    const goToData = useCallback(
        (options?: EmberSearchOptions) => {
            if (!identifier) return;
            navigate(buildDataPath(identifier, options?.filters ?? filters));
        },
        [filters, identifier, navigate]
    );

    const value: EmberNavigationContextValue = {
        identifier,
        currentView,
        filters,
        updateFilter,
        clearFilters,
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
