import {
    EMPTY_COLLECTION_TABLE_FILTERS,
    buildDataPath,
    buildOverviewPath,
    collectionFiltersStateToSearchParams,
    CollectionTableFiltersState,
} from '@/domains/collection/Collection.helpers';
import { createContext, PropsWithChildren, useCallback, useContext, useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CollectionSearchOptions, CollectionView } from './CollectionNavigationContext.defs';
import {
    parseCollectionViewFromPathname,
    searchParamsToCollectionFiltersState,
} from './CollectionNavigationContext.helpers';

export interface CollectionNavigationContextValue {
    collectionId: string | undefined;
    currentView: CollectionView;
    dataTableFilters: CollectionTableFiltersState;

    updateDataTableFilter: (updates: Partial<CollectionTableFiltersState>, options?: { replace?: boolean }) => void;
    clearDataTableFilters: () => void;

    goToLibrary: () => void;
    goToVersion: (collectionId: string) => void;
    goToOverview: (options?: CollectionSearchOptions) => void;
    goToData: (options?: CollectionSearchOptions) => void;
}

const CollectionNavigationContext = createContext<CollectionNavigationContextValue | null>(null);

export function CollectionNavigationProvider({ children }: PropsWithChildren) {
    const { collectionId } = useParams<{ collectionId: string }>();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const currentView = useMemo(() => parseCollectionViewFromPathname(pathname), [pathname]);
    const dataTableFilters = useMemo(() => searchParamsToCollectionFiltersState(searchParams), [searchParams]);

    const updateDataTableFilter = useCallback(
        (updates: Partial<CollectionTableFiltersState>, options?: { replace?: boolean }) => {
            setSearchParams(
                (prev) => {
                    const current = searchParamsToCollectionFiltersState(prev);
                    const next = { ...current, ...updates };
                    const shouldResetPage =
                        updates.pageIndex === undefined &&
                        ((updates.searchTerm !== undefined && updates.searchTerm !== current.searchTerm) ||
                            (updates.datatype !== undefined && updates.datatype !== current.datatype) ||
                            (updates.pageSize !== undefined && updates.pageSize !== current.pageSize));
                    if (shouldResetPage) next.pageIndex = 0;
                    return collectionFiltersStateToSearchParams(prev, next);
                },
                { replace: options?.replace ?? false }
            );
        },
        [setSearchParams]
    );

    const clearDataTableFilters = useCallback(() => {
        setSearchParams(
            (prev) =>
                collectionFiltersStateToSearchParams(prev, {
                    ...searchParamsToCollectionFiltersState(prev),
                    searchTerm: '',
                    datatype: '',
                    pageIndex: 0,
                    pageSize: EMPTY_COLLECTION_TABLE_FILTERS.pageSize,
                }),
            { replace: true }
        );
    }, [setSearchParams]);

    const goToLibrary = useCallback(() => {
        navigate('/public-datasets/library');
    }, [navigate]);

    const goToVersion = useCallback(
        (nextCollectionId: string) => {
            if (!nextCollectionId || nextCollectionId === collectionId) return;
            const path = currentView === 'data' ? buildDataPath(nextCollectionId) : buildOverviewPath(nextCollectionId);
            navigate(path);
        },
        [collectionId, currentView, navigate]
    );

    const goToOverview = useCallback(
        (options?: CollectionSearchOptions) => {
            if (!collectionId) return;
            navigate(buildOverviewPath(collectionId, options?.dataTableFilters ?? dataTableFilters));
        },
        [collectionId, dataTableFilters, navigate]
    );

    const goToData = useCallback(
        (options?: CollectionSearchOptions) => {
            if (!collectionId) return;
            navigate(buildDataPath(collectionId, options?.dataTableFilters ?? dataTableFilters));
        },
        [collectionId, dataTableFilters, navigate]
    );

    const value: CollectionNavigationContextValue = {
        collectionId,
        currentView,
        dataTableFilters,
        updateDataTableFilter,
        clearDataTableFilters,
        goToLibrary,
        goToVersion,
        goToOverview,
        goToData,
    };

    return <CollectionNavigationContext.Provider value={value}>{children}</CollectionNavigationContext.Provider>;
}

export function useCollectionNavigation(): CollectionNavigationContextValue {
    const context = useContext(CollectionNavigationContext);
    if (!context) {
        throw new Error('useCollectionNavigation must be used within CollectionNavigationProvider');
    }
    return context;
}
