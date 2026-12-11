import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import { appQueries } from '@/domains/app/appQueries';
import { projectQueries } from '@/domains/project/projectQueries';
import { IProjectInstanceStat } from '@/domains/project/Project.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { EMPTY_PROCESSES_TABLE_FILTERS, ProcessesTableFilterOptions } from '../processesTable.types';
import { ProcessesTableFiltersState } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';
import { buildDistinctFilterOptions } from './useProcessesTableFilters.helpers';
import { instanceQueries } from '@/domains/instance/instanceQueries';

export interface UseProcessesTableFiltersReturn {
    filters: ProcessesTableFiltersState;
    filterOptions: ProcessesTableFilterOptions;
    updateFilter: (updates: Partial<ProcessesTableFiltersState>) => void;
    clearFilters: () => void;
}

const INSTANCE_STATUS_KEYS: (keyof IProjectInstanceStat)[] = ['requested', 'running', 'failed', 'finished', 'stopped'];

export function useProcessesTableFilters(projectId: string): UseProcessesTableFiltersReturn {
    const { processesFilters, updateProcessesFilter, clearProcessesFilters } = useProjectProcessingNavigation();

    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { data: descriptions = [] } = useQuery(instanceQueries.project.descriptions(project?.group_id));
    const uniqueDescriptions = useMemo(
        () =>
            buildDistinctFilterOptions(
                descriptions.filter((description) => !!description.desc).map((description) => description.desc!),
                processesFilters.process
            ),
        [descriptions, processesFilters.process]
    );

    const statusOptions = useMemo(() => {
        const projectStatInstances: Partial<IProjectInstanceStat> = project?.stats?.instances ?? {};
        const selectedStatus = processesFilters.status;

        const options: ProcessesTableFilterOptions['statuses'] = INSTANCE_STATUS_KEYS.filter(
            (status) => (projectStatInstances?.[status] ?? 0) > 0
        ).map((status) => ({
            status,
            count: projectStatInstances?.[status] ?? 0,
        }));

        if (selectedStatus && !options.some((option) => option.status === selectedStatus)) {
            options.push({
                status: selectedStatus,
                count: projectStatInstances?.[selectedStatus as keyof IProjectInstanceStat] ?? 0,
            });
        }

        return options;
    }, [project?.stats?.instances, processesFilters.status]);

    const projectStatsGithubServices = useMemo(() => {
        return (project?.stats.resources ?? []).reduce((acc, curr) => {
            if (curr.services) {
                acc.push(...curr.services);
            } else if (curr.service) {
                acc.push(curr.service);
            }
            return acc;
        }, [] as string[]);
    }, [project?.stats.resources]);

    const { data: apps = [] } = useQuery(appQueries.byGithubServices.services(projectStatsGithubServices));

    const appOptions = useMemo(
        () =>
            buildDistinctFilterOptions(
                apps.map((app) => app.github).filter((github): github is string => !!github),
                processesFilters.app
            ),
        [apps, processesFilters.app]
    );

    const updateFilter = (updates: Partial<ProcessesTableFiltersState>) => {
        updateProcessesFilter(updates);
    };

    const clearFilters = () => {
        clearProcessesFilters();
    };

    return {
        filters: processesFilters,
        filterOptions: {
            statuses: statusOptions,
            apps: appOptions,
            names: uniqueDescriptions,
        },
        updateFilter,
        clearFilters,
    };
}

export { EMPTY_PROCESSES_TABLE_FILTERS };
