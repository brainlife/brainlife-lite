import { useContext } from 'react';
import { CollectionNavigationContext, CollectionNavigationContextValue } from './CollectionNavigationContext.context';

export function useCollectionNavigation(): CollectionNavigationContextValue {
    const context = useContext(CollectionNavigationContext);
    if (!context) {
        throw new Error('useCollectionNavigation must be used within CollectionNavigationProvider');
    }
    return context;
}
