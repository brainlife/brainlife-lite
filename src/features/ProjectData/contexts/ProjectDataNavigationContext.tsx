import {
    buildDataPath,
    dataTableFiltersStateToSearchParams,
    DataTableFiltersState,
    parseSelectedDatasetIdFromPathname,
    searchParamsToDataTableFiltersState,
} from '@/features/ProjectData/contexts/ProjectDataNavigationContext.helpers';
import { PropsWithChildren, useCallback, useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
    ProjectDataNavigationContext,
    ProjectDataNavigationContextValue,
    ProjectDataSearchOptions,
} from './ProjectDataNavigationContext.context';

export type {
    ProjectDataNavigationContextValue,
    ProjectDataSearchOptions,
} from './ProjectDataNavigationContext.context';

export type { DataTableFiltersState } from '@/features/ProjectData/contexts/ProjectDataNavigationContext.helpers';

export function ProjectDataNavigationProvider({ children }: PropsWithChildren) {
    const { projectId } = useParams<{ projectId: string }>();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const filters = useMemo(() => searchParamsToDataTableFiltersState(searchParams), [searchParams]);
    const selectedDatasetId = useMemo(() => parseSelectedDatasetIdFromPathname(pathname), [pathname]);

    const updateFilter = useCallback(
        (updates: Partial<DataTableFiltersState>) => {
            setSearchParams((prev) =>
                dataTableFiltersStateToSearchParams(prev, {
                    ...searchParamsToDataTableFiltersState(prev),
                    ...updates,
                })
            );
        },
        [setSearchParams]
    );

    const clearFilters = useCallback(() => {
        setSearchParams((prev) => dataTableFiltersStateToSearchParams(prev, {}), { replace: true });
    }, [setSearchParams]);

    const openDataset = useCallback(
        (datasetId: string) => {
            if (!projectId) return;
            navigate(buildDataPath(projectId, filters, datasetId));
        },
        [filters, navigate, projectId]
    );

    const closeDataset = useCallback(() => {
        if (!projectId || !selectedDatasetId) return;
        navigate(buildDataPath(projectId, filters), { replace: true });
    }, [filters, navigate, projectId, selectedDatasetId]);

    const goToData = useCallback(
        (options?: ProjectDataSearchOptions) => {
            if (!projectId) return;
            const nextDatasetId = options?.datasetId === undefined ? selectedDatasetId : options.datasetId;
            navigate(buildDataPath(projectId, options?.filters ?? filters, nextDatasetId));
        },
        [filters, navigate, projectId, selectedDatasetId]
    );

    const value: ProjectDataNavigationContextValue = {
        filters,
        selectedDatasetId,
        updateFilter,
        clearFilters,
        openDataset,
        closeDataset,
        goToData,
    };

    return <ProjectDataNavigationContext.Provider value={value}>{children}</ProjectDataNavigationContext.Provider>;
}
