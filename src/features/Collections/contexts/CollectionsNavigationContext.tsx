import { buildOverviewPath } from '@/domains/collection/Collection.helpers';
import { createContext, PropsWithChildren, useCallback, useContext, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CollectionSearchRequest, DEFAULT_COLLECTION_SEARCH_REQUEST } from './CollectionsNavigationContext.defs';
import {
    collectionSearchRequestToSearchParams,
    searchParamsToCollectionSearchRequest,
} from './CollectionsNavigationContext.helpers';

export type { CollectionOrdering, CollectionSearchRequest } from './CollectionsNavigationContext.defs';

export interface CollectionsNavigationContextValue {
    searchRequest: CollectionSearchRequest;
    updateSearchRequest: (updates: Partial<CollectionSearchRequest>, options?: { replace?: boolean }) => void;
    clearSearchRequest: () => void;
    openCollection: (collectionId: string) => void;
}

const CollectionsNavigationContext = createContext<CollectionsNavigationContextValue | null>(null);

export function CollectionsNavigationProvider({ children }: PropsWithChildren) {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const searchRequest = useMemo(() => searchParamsToCollectionSearchRequest(searchParams), [searchParams]);

    const updateSearchRequest = useCallback(
        (updates: Partial<CollectionSearchRequest>, options?: { replace?: boolean }) => {
            setSearchParams(
                (prev) =>
                    collectionSearchRequestToSearchParams(prev, {
                        ...searchParamsToCollectionSearchRequest(prev),
                        ...updates,
                    }),
                { replace: options?.replace ?? false }
            );
        },
        [setSearchParams]
    );

    const clearSearchRequest = useCallback(() => {
        setSearchParams((prev) => collectionSearchRequestToSearchParams(prev, DEFAULT_COLLECTION_SEARCH_REQUEST), {
            replace: true,
        });
    }, [setSearchParams]);

    const openCollection = useCallback(
        (nextCollectionId: string) => {
            navigate(buildOverviewPath(nextCollectionId));
        },
        [navigate]
    );

    const value: CollectionsNavigationContextValue = {
        searchRequest,
        updateSearchRequest,
        clearSearchRequest,
        openCollection,
    };

    return <CollectionsNavigationContext.Provider value={value}>{children}</CollectionsNavigationContext.Provider>;
}

export function useCollectionsNavigation(): CollectionsNavigationContextValue {
    const context = useContext(CollectionsNavigationContext);
    if (!context) {
        throw new Error('useCollectionsNavigation must be used within CollectionsNavigationProvider');
    }
    return context;
}
