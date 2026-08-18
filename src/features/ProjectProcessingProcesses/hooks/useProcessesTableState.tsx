import {
    applyProcessesFiltersToSearchParams,
    parseProcessesFiltersFromSearchParams,
} from '@/features/ProjectProcessing/hooks/useProjectProcessingNavigation';
import { datasetQueries } from '@/hooks/datasetQueries';
import { instanceQueries } from '@/hooks/instanceQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { resourceQueries } from '@/hooks/resourceQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { PRIMARY_SERVICES_ONLY_QUERY_FILTER, taskQueries } from '@/hooks/taskQueries';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { useQuery } from '@tanstack/react-query';
import {
    createColumnHelper,
    getCoreRowModel,
    getGroupedRowModel,
    GroupingState,
    PaginationState,
    RowSelectionState,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import ProcessesTableCell from '../components/ProcessesTableCell';
import ProcessesTableHeader from '../components/ProcessesTableHeader';
import { ProcessesTableSelectCell, ProcessesTableSelectHeader } from '../components/ProcessesTableSelect';
import {
    buildProcessesInstanceFind,
    buildProcessesTableRow,
    buildDistinctFilterOptions,
    buildProcessesTaskInstanceIdFind,
    PROCESSES_TASK_INSTANCE_ID_QUERY,
    processesTableNeedsTaskInstanceIdQuery,
    processesTableSortToAmaretti,
    statusOptionsFromProjectStats,
    uniqueInstanceIdsFromTasks,
} from '../processesTable.query';
import { EMPTY_PROCESSES_TABLE_FILTERS, ProcessesTableFiltersState, ProcessesTableRow } from '../processesTable.types';
import { ProcessesTableLocalStorage } from './useProcessesTableStateLocalStorage.utils';

const columnHelper = createColumnHelper<ProcessesTableRow>();
const DEFAULT_GROUPING: GroupingState = ['Subject / Session'];

const DEFAULT_PAGE_SIZE = 1000;
const DEFAULT_SORTING: SortingState = [{ id: 'Last Updated', desc: true }];

function useProcessesTableState(projectId: string | undefined, group_id: number | undefined) {
    const { projectId: routeProjectId } = useParams<{ projectId: string }>();
    const resolvedProjectId = projectId ?? routeProjectId;
    const [searchParams, setSearchParams] = useSearchParams();

    const { data: project } = useQuery(projectQueries.detail(resolvedProjectId));
    const { data: rules = [], isLoading: isLoadingRules } = useQuery(ruleQueries.projects.id(resolvedProjectId));
    const { data: datasetSubjects = [] } = useQuery(datasetQueries.project.distinct(resolvedProjectId, 'meta.subject'));
    const { data: datasetSessions = [] } = useQuery(datasetQueries.project.distinct(resolvedProjectId, 'meta.session'));

    const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING);
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [grouping] = useState<GroupingState>(DEFAULT_GROUPING);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: DEFAULT_PAGE_SIZE,
    });

    const filters = useMemo(() => parseProcessesFiltersFromSearchParams(searchParams), [searchParams]);
    const filtersKey = useMemo(() => JSON.stringify(filters), [filters]);

    useEffect(() => {
        if (!resolvedProjectId) return;
        const localStorageState = ProcessesTableLocalStorage.getData(resolvedProjectId);
        setSorting(localStorageState.sorting);
    }, [resolvedProjectId]);

    useEffect(() => {
        setPagination((prev) => ({ ...prev, pageIndex: 0 }));
        setRowSelection({});
    }, [filtersKey, sorting]);

    const resourceIdForFilter = useMemo(() => {
        if (!filters.resource) return undefined;
        const match = (project?.stats?.resources ?? []).find((resource) => resource.name === filters.resource);
        return match?.resource_id ?? match?._id;
    }, [filters.resource, project?.stats?.resources]);

    const needsTaskInstanceIdQuery = processesTableNeedsTaskInstanceIdQuery(filters);
    const resourceFilterUnresolved = Boolean(filters.resource && !resourceIdForFilter);
    const subjectOptions = useMemo(
        () => buildDistinctFilterOptions(datasetSubjects, filters.subject),
        [datasetSubjects, filters.subject]
    );
    const sessionOptions = useMemo(
        () => buildDistinctFilterOptions(datasetSessions, filters.session),
        [datasetSessions, filters.session]
    );

    const { data: matchingTasks = [], isLoading: matchingTasksLoading } = useQuery(
        taskQueries.filter(
            {
                find:
                    group_id != null
                        ? buildProcessesTaskInstanceIdFind(group_id, filters, resourceIdForFilter)
                        : undefined,
                ...PROCESSES_TASK_INSTANCE_ID_QUERY,
            },
            group_id != null && needsTaskInstanceIdQuery && !resourceFilterUnresolved
        )
    );

    const instanceIdsFromTasks = useMemo(() => uniqueInstanceIdsFromTasks(matchingTasks), [matchingTasks]);
    const skipInstanceQuery =
        group_id == null || (needsTaskInstanceIdQuery && matchingTasksLoading) || resourceFilterUnresolved;

    const sort = processesTableSortToAmaretti(sorting);
    const skip = pagination.pageIndex * pagination.pageSize;

    const {
        data: instancesPage,
        isLoading: instancesLoading,
        isPlaceholderData,
    } = useQuery({
        ...instanceQueries.project.paginated(group_id, {
            skip,
            limit: pagination.pageSize,
            sort,
            find: buildProcessesInstanceFind(
                filters,
                needsTaskInstanceIdQuery ? instanceIdsFromTasks : undefined,
                datasetSubjects,
                datasetSessions
            ),
        }),
        enabled: !skipInstanceQuery,
    });

    const instances = resourceFilterUnresolved ? [] : instancesPage?.instances ?? [];
    const pageInstanceIds = useMemo(
        () => instances.map((instance) => instance._id).filter((id): id is string => !!id),
        [instances]
    );

    const { data: pageTasks = [], isLoading: pageTasksLoading } = useQuery(
        taskQueries.filter(
            {
                find: {
                    instance_id: { $in: pageInstanceIds },
                    status: { $ne: ETaskStatus.REMOVED },
                    service: { ...PRIMARY_SERVICES_ONLY_QUERY_FILTER },
                },
                populate: 'resource',
                sort: 'create_date',
                limit: PROCESSES_TASK_INSTANCE_ID_QUERY.limit,
            },
            pageInstanceIds.length > 0
        )
    );

    const tasksByInstanceId = useMemo(() => {
        const map = new Map<string, ITask[]>();
        for (const task of pageTasks) {
            if (!task.instance_id) continue;
            const tasks = map.get(task.instance_id) ?? [];
            tasks.push(task);
            map.set(task.instance_id, tasks);
        }
        return map;
    }, [pageTasks]);

    const taskResourceIds = useMemo(() => {
        const ids = new Set<string>();
        for (const task of pageTasks) {
            if (task.resource_id) ids.add(task.resource_id);
        }
        return Array.from(ids);
    }, [pageTasks]);

    const { data: resources, isLoading: getResourcesIsLoading } = useQuery(
        resourceQueries.resource.byIds(taskResourceIds)
    );

    const isLoading =
        isLoadingRules ||
        (needsTaskInstanceIdQuery && matchingTasksLoading) ||
        instancesLoading ||
        (pageInstanceIds.length > 0 && pageTasksLoading) ||
        (taskResourceIds.length > 0 && getResourcesIsLoading);

    const rulesById = useMemo(() => {
        const map = new Map<string, string>();
        for (const rule of rules) {
            if (!rule._id) continue;
            map.set(rule._id, rule.name || rule.app?.name || rule._id);
        }
        return map;
    }, [rules]);

    const resourceNameById = useMemo(() => {
        const map = new Map<string, string>();
        for (const resource of resources?.resources ?? []) {
            if (resource._id) map.set(resource._id, resource.name ?? resource._id);
        }
        return map;
    }, [resources]);

    const rows: ProcessesTableRow[] = useMemo(() => {
        if (isLoading && !isPlaceholderData) return [];

        return instances.map((instance) =>
            buildProcessesTableRow(
                instance,
                tasksByInstanceId.get(instance._id ?? '') ?? [],
                rulesById,
                resourceNameById
            )
        );
    }, [instances, isLoading, isPlaceholderData, resourceNameById, rulesById, tasksByInstanceId]);

    const filterOptions = useMemo(() => {
        const resourceNames = (project?.stats?.resources ?? [])
            .map((resource) => resource.name)
            .filter((name): name is string => !!name);

        const statuses = statusOptionsFromProjectStats(project?.stats?.instances, filters.status);

        // Extract unique service names from instances' config.summary
        const appServices = new Set<string>();
        instances.forEach((instance) => {
            (instance.config?.summary ?? []).forEach((summary) => {
                if (summary.service) {
                    appServices.add(summary.service);
                }
            });
        });
        if (filters.app) appServices.add(filters.app);

        const resourceOptions = new Set<string>(resourceNames);
        if (filters.resource) resourceOptions.add(filters.resource);

        return {
            statuses,
            subjects: subjectOptions,
            sessions: sessionOptions,
            apps: Array.from(appServices).sort(),
            resources: Array.from(resourceOptions).sort(),
        };
    }, [
        filters.app,
        filters.resource,
        filters.status,
        instances,
        project?.stats?.instances,
        project?.stats?.resources,
        sessionOptions,
        subjectOptions,
    ]);

    const columns = useMemo(() => {
        return [
            columnHelper.display({
                id: 'select',
                cell: ProcessesTableSelectCell,
                header: ProcessesTableSelectHeader,
                size: 40,
                enableSorting: false,
            }),
            columnHelper.display({
                id: 'automation',
                cell: ProcessesTableCell,
                header: () => null,
                size: 32,
                enableSorting: false,
            }),
            columnHelper.accessor((row) => row.instance.status, {
                id: 'Status',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 40,
                enableSorting: true,
            }),
            columnHelper.accessor('subjectSession', {
                id: 'Subject / Session',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 200,
                enableSorting: true,
                enableGrouping: true,
            }),
            columnHelper.accessor((row) => row.appNames.join(', '), {
                id: 'App',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 220,
                enableSorting: false,
            }),
            columnHelper.accessor((row) => row.ruleLabels.join(', '), {
                id: 'Rule',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 200,
                enableSorting: false,
            }),
            columnHelper.accessor((row) => row.resourceNames.join(', '), {
                id: 'Resource',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 200,
                enableSorting: false,
            }),
            columnHelper.accessor((row) => row.instance.create_date, {
                id: 'Start Date',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 140,
                enableSorting: true,
            }),
            columnHelper.accessor((row) => row.instance.update_date, {
                id: 'Last Updated',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 140,
                enableSorting: true,
            }),
        ];
    }, []);

    const hasNextPage = instances.length === pagination.pageSize;
    const filteredCount = resourceFilterUnresolved ? 0 : skip + instances.length + (hasNextPage ? 1 : 0);

    const table = useReactTable({
        data: rows,
        columns,
        onSortingChange: setSorting,
        onRowSelectionChange: setRowSelection,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        enableRowSelection: true,
        enableMultiRowSelection: true,
        enableSubRowSelection: false,
        groupedColumnMode: false,
        manualFiltering: true,
        manualPagination: true,
        manualSorting: true,
        rowCount: filteredCount,
        state: {
            sorting,
            rowSelection,
            pagination,
            grouping,
        },
        getRowId: (row) => row.instance._id ?? '',
    });

    const handleFiltersChange = (next: ProcessesTableFiltersState) => {
        setSearchParams((prev) => applyProcessesFiltersToSearchParams(prev, next), { replace: true });
    };

    const handleClearFilters = () => {
        handleFiltersChange(EMPTY_PROCESSES_TABLE_FILTERS);
    };

    return {
        table,
        isLoading: isLoading && !isPlaceholderData,
        filters,
        filterOptions,
        onFiltersChange: handleFiltersChange,
        onClearFilters: handleClearFilters,
        totalCount: filteredCount,
        filteredCount,
    };
}

export default useProcessesTableState;
