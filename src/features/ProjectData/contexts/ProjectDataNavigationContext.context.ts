import { createContext } from 'react';
import { DataTableFiltersState } from '@/features/ProjectData/contexts/ProjectDataNavigationContext.helpers';

export type ProjectDataSearchOptions = {
    filters?: DataTableFiltersState;
    datasetId?: string | null;
};

export interface ProjectDataNavigationContextValue {
    filters: DataTableFiltersState;
    selectedDatasetId: string | null;

    updateFilter: (updates: Partial<DataTableFiltersState>) => void;
    clearFilters: () => void;

    openDataset: (datasetId: string) => void;
    closeDataset: () => void;

    goToData: (options?: ProjectDataSearchOptions) => void;
}

export const ProjectDataNavigationContext = createContext<ProjectDataNavigationContextValue | null>(null);
