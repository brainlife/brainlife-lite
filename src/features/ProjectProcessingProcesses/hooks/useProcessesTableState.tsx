import {
    applyProcessesFiltersToSearchParams,
    parseProcessesFiltersFromSearchParams,
} from '@/features/ProjectProcessing/hooks/useProjectProcessingNavigation';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { resourceQueries } from '@/hooks/resourceQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { ETaskStatus } from '@/models/Instance.model';
import { isAutomation } from '@/utils/instance.helpers';
import { useQuery } from '@tanstack/react-query';
import {
    createColumnHelper,
    getCoreRowModel,
    getFilteredRowModel,
    getGroupedRowModel,
    getPaginationRowModel,
    getSortedRowModel,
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
import { EMPTY_PROCESSES_TABLE_FILTERS, ProcessesTableFiltersState, ProcessesTableRow } from '../processesTable.types';
import { ProcessesTableLocalStorage } from './useProcessesTableStateLocalStorage.utils';

const columnHelper = createColumnHelper<ProcessesTableRow>();
const DEFAULT_GROUPING: GroupingState = ['Subject / Session'];

function applyProcessesFilters(rows: ProcessesTableRow[], filters: ProcessesTableFiltersState): ProcessesTableRow[] {
    return rows.filter((row) => {
        if (filters.status && row.instance.status !== filters.status) return false;
        if (filters.subjectSession && row.subjectSession !== filters.subjectSession) return false;
        if (filters.app && !row.appNames.includes(filters.app)) return false;
        if (filters.ruleId && !row.ruleIds.includes(filters.ruleId)) return false;
        if (filters.resource && !row.resourceNames.includes(filters.resource)) return false;
        return true;
    });
}

function useProcessesTableState(projectId: string | undefined, group_id: number | undefined) {
    const { projectId: routeProjectId } = useParams<{ projectId: string }>();
    const resolvedProjectId = projectId ?? routeProjectId;
    const [searchParams, setSearchParams] = useSearchParams();

    const { data: instancesTasks, isLoading: getAppTasksIsLoading } = useQuery(
        instanceTasksCompositeQueries.group.id(group_id)
    );
    const { data: rules = [], isLoading: isLoadingRules } = useQuery(ruleQueries.projects.id(resolvedProjectId));

    const pipelineInstanceTasks = useMemo(() => {
        return instancesTasks?.filter((x) => isAutomation(x.instance)) ?? [];
    }, [instancesTasks]);

    const taskResourceIds = useMemo(() => {
        const ids: string[] = [];
        for (const { tasks } of pipelineInstanceTasks) {
            for (const task of tasks) {
                if (task.resource_id) ids.push(task.resource_id);
            }
        }
        return ids;
    }, [pipelineInstanceTasks]);

    const { data: resources, isLoading: getResourcesIsLoading } = useQuery(
        resourceQueries.resource.byIds(taskResourceIds)
    );

    const isLoading = getResourcesIsLoading || getAppTasksIsLoading || isLoadingRules;

    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [grouping] = useState<GroupingState>(DEFAULT_GROUPING);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 50,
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
    }, [filtersKey]);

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

    const allRows: ProcessesTableRow[] = useMemo(() => {
        if (isLoading) return [];

        return pipelineInstanceTasks.map(({ instance, tasks }) => {
            const subject = instance.config?.rule_subject ?? '';
            const session = instance.config?.rule_session;
            const subjectSession = `${subject}${session ? ` / ${session}` : ''}`;

            const apps = tasks
                .filter((task) => !!task.name)
                .map((task) => ({
                    name: task.name as string,
                    status: (task.status as ETaskStatus | undefined) ?? ETaskStatus.UNKNOWN,
                }));
            const appNames = uniqueNonEmpty(apps.map((app) => app.name));
            const ruleIds = uniqueNonEmpty(tasks.map((task) => task.config?._rule?.id));
            const ruleLabels = ruleIds.map((ruleId) => rulesById.get(ruleId) ?? ruleId);
            const resourceIds = uniqueNonEmpty(tasks.map((task) => task.resource_id));
            const resourceNames = resourceIds.map((resourceId) => resourceNameById.get(resourceId) ?? resourceId);

            return {
                instance,
                subjectSession,
                apps,
                appNames,
                ruleIds,
                ruleLabels,
                resourceIds,
                resourceNames,
            };
        });
    }, [isLoading, pipelineInstanceTasks, resourceNameById, rulesById]);

    const filteredRows = useMemo(() => applyProcessesFilters(allRows, filters), [allRows, filters]);

    const filterOptions = useMemo(() => {
        const statuses = new Set<string>();
        const subjectSessions = new Set<string>();
        const apps = new Set<string>();
        const rulesOptions = new Map<string, string>();
        const resourceOptions = new Set<string>();

        for (const row of allRows) {
            if (row.instance.status) statuses.add(row.instance.status);
            if (row.subjectSession) subjectSessions.add(row.subjectSession);
            row.appNames.forEach((name) => apps.add(name));
            row.ruleIds.forEach((ruleId, index) => {
                rulesOptions.set(ruleId, row.ruleLabels[index] ?? ruleId);
            });
            row.resourceNames.forEach((name) => resourceOptions.add(name));
        }

        return {
            statuses: Array.from(statuses).sort(),
            subjectSessions: Array.from(subjectSessions).sort(),
            apps: Array.from(apps).sort(),
            rules: Array.from(rulesOptions.entries()).map(([id, label]) => ({ id, label })),
            resources: Array.from(resourceOptions).sort(),
        };
    }, [allRows]);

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
                enableSorting: true,
            }),
            columnHelper.accessor((row) => row.ruleLabels.join(', '), {
                id: 'Rule',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 200,
                enableSorting: true,
            }),
            columnHelper.accessor((row) => row.resourceNames.join(', '), {
                id: 'Resource',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 200,
                enableSorting: true,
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

    const table = useReactTable({
        data: filteredRows,
        columns,
        onSortingChange: setSorting,
        onRowSelectionChange: setRowSelection,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        enableRowSelection: true,
        enableMultiRowSelection: true,
        enableSubRowSelection: false,
        groupedColumnMode: false,
        // Filters are applied outside the table so we can later swap this for HTTP queries.
        manualFiltering: true,
        state: {
            sorting,
            rowSelection,
            pagination,
            grouping,
        },
        getRowId: (row) => row.instance._id ?? '',
    });

    const handleFiltersChange = (next: ProcessesTableFiltersState) => {
        setSearchParams(
            (prev) => applyProcessesFiltersToSearchParams(prev, next),
            { replace: true }
        );
    };

    const handleClearFilters = () => {
        handleFiltersChange(EMPTY_PROCESSES_TABLE_FILTERS);
    };

    return {
        table,
        isLoading,
        filters,
        filterOptions,
        onFiltersChange: handleFiltersChange,
        onClearFilters: handleClearFilters,
        totalCount: allRows.length,
        filteredCount: filteredRows.length,
    };
}

function uniqueNonEmpty(values: Array<string | undefined | null>): string[] {
    return Array.from(new Set(values.filter((value): value is string => !!value)));
}

export default useProcessesTableState;
