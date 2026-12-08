import { useContext } from 'react';
import {
    ProjectDataNavigationContext,
    ProjectDataNavigationContextValue,
} from './ProjectDataNavigationContext.context';

export function useProjectDataNavigation(): ProjectDataNavigationContextValue {
    const context = useContext(ProjectDataNavigationContext);
    if (!context) {
        throw new Error('useProjectDataNavigation must be used within ProjectDataNavigationProvider');
    }
    return context;
}
