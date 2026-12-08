import { useContext } from 'react';
import {
    ProjectProcessingNavigationContext,
    ProjectProcessingNavigationContextValue,
} from './ProjectProcessingNavigationContext.context';

export function useProjectProcessingNavigation(): ProjectProcessingNavigationContextValue {
    const context = useContext(ProjectProcessingNavigationContext);
    if (!context) {
        throw new Error('useProjectProcessingNavigation must be used within ProjectProcessingNavigationProvider');
    }
    return context;
}
