import { useContext } from 'react';
import { DANDINavigationContext, DANDINavigationContextValue } from './DANDINavigationContext.context';

export function useDANDINavigation(): DANDINavigationContextValue {
    const context = useContext(DANDINavigationContext);
    if (!context) {
        throw new Error('useDANDINavigation must be used within DANDINavigationProvider');
    }
    return context;
}
