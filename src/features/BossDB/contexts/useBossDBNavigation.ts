import { useContext } from 'react';
import { BossDBNavigationContext, BossDBNavigationContextValue } from './BossDBNavigationContext.context';

export function useBossDBNavigation(): BossDBNavigationContextValue {
    const context = useContext(BossDBNavigationContext);
    if (!context) {
        throw new Error('useBossDBNavigation must be used within BossDBNavigationProvider');
    }
    return context;
}
