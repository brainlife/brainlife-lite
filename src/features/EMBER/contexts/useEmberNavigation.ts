import { useContext } from 'react';
import { EmberNavigationContext, EmberNavigationContextValue } from './EmberNavigationContext.context';

export function useEmberNavigation(): EmberNavigationContextValue {
    const context = useContext(EmberNavigationContext);
    if (!context) {
        throw new Error('useEmberNavigation must be used within EmberNavigationProvider');
    }
    return context;
}
