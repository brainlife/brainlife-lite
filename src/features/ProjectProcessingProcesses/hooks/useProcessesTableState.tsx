import { getLogStatusGroupsForRuleLog } from '@/components/Flowchart/utils/utils';
import { filterDateFunction } from '@/components/Table/table.utils';
import {
    buildProcessesColumnFilters,
    hasProcessingScope,
    parseProcessingScope,
} from '@/features/ProjectProcessing/hooks/useProcessingScope.helpers';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { resourceQueries } from '@/hooks/resourceQueries';
import { IApp } from '@/models/App.model';
import { EBrainlifeServiceName, ETaskStatus, ITask } from '@/models/Instance.model';
import { isAutomation } from '@/utils/instance.helpers';
import { isSecondaryTaskServiceName } from '@/utils/Task.helpers';
import { useQuery } from '@tanstack/react-query';
import {
    ColumnFiltersState,
    createColumnHelper,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getGroupedRowModel,
    getSortedRowModel,
    GroupingState,
    RowSelectionState,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProcessesTableCell from '../components/ProcessesTableCell';
import ProcessesTableHeader from '../components/ProcessesTableHeader';
import { ProcessesTableSelectCell, ProcessesTableSelectHeader } from '../components/ProcessesTableSelect';
import useGetActiveRuleLogsForProject from './useGetActiveRuleLogsForProject';
import { ProcessesTableLocalStorage } from './useProcessesTableStateLocalStorage.utils';

const columnHelper = createColumnHelper<ITask>();
export const LOCAL_STORAGE_KEY_PREFIX_PROCESSES = 'project-processes-table-state-';

function useProcessesTableState(projectId: string | undefined, group_id: number | undefined) {
    const [searchParams] = useSearchParams();
    const { data: instancesTasks, isLoading: getAppTasksIsLoading } = useQuery(
        instanceTasksCompositeQueries.group.id(group_id)
    );
    const { data: ruleLogs, rules, isLoading: isLoadingRuleLogs } = useGetActiveRuleLogsForProject(projectId);

    const pipelineInstanceTasks = useMemo(() => {
        return instancesTasks?.filter((x) => isAutomation(x.instance)) ?? [];
    }, [instancesTasks]);

    const reducedTasks = pipelineInstanceTasks.reduce((acc, curr) => [...acc, ...curr.tasks], [] as ITask[]);
    const { data: resources, isLoading: getResourcesIsLoading } = useQuery(
        resourceQueries.resource.byIds(
            reducedTasks.map((task) => task.resource_id).filter((id) => id !== undefined && id !== null)
        )
    );

    const isLoading = getResourcesIsLoading || getAppTasksIsLoading || isLoadingRuleLogs;

    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [grouping, setGrouping] = useState<GroupingState>([]);

    const scope = useMemo(() => parseProcessingScope(searchParams), [searchParams]);
    const scopeKey = useMemo(() => JSON.stringify(scope), [scope]);

    useEffect(() => {
        if (!projectId) return;
        if (hasProcessingScope(scope)) {
            const filters = buildProcessesColumnFilters(scope);
            ProcessesTableLocalStorage.clear(projectId);
            ProcessesTableLocalStorage.updateColumnFilters(projectId, filters);
            setSorting([]);
            setColumnFilters(filters);
            return;
        }
        const localStorageState = ProcessesTableLocalStorage.getData(projectId);
        setSorting(localStorageState.sorting);
        setColumnFilters(localStorageState.columnFilters);
        // scopeKey tracks only shared processing scope params (not side-panel type/id).
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [projectId, scopeKey]);

    const data: ITask[] = useMemo(() => {
        if (isLoading) return [];
        const data = pipelineInstanceTasks.reduce((acc, curr) => [...acc, ...curr.tasks], [] as ITask[]);

        ruleLogs.forEach((ruleLog, index) => {
            if (!rules) return;
            const rule = rules[index];

            const groups = getLogStatusGroupsForRuleLog(ruleLog);
            groups.ambiguousGroups.forEach((group) => {
                const [subject, session] = group.subSesId.split('/');
                // add data rows for each ambiguous group. these are "fake" rows that are not real tasks
                data.push({
                    _id: `${subject}${session ? `/${session}` : ''}`,
                    service: (rule.app as IApp)?.github,
                    desc: 'Ambiguous: There are multiple datasets that match the criteria for this subject and session. Please select a dataset.',
                    name: (rule.app as IApp)?.name,
                    status: ETaskStatus.AMBIGUOUS,
                    config: {
                        _app: rule.app as IApp,
                        _rule: { id: rule._id, subject: subject, session: session },
                    },
                });
            });
        });
        return data;
    }, [isLoading, pipelineInstanceTasks, ruleLogs, rules]);

    const columns = useMemo(() => {
        return [
            columnHelper.display({
                id: 'select',
                cell: ProcessesTableSelectCell,
                header: ProcessesTableSelectHeader,
                size: 40,
                enableColumnFilter: false,
                enableSorting: false,
            }),
            columnHelper.accessor('status', {
                id: 'Status',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 40,
                enableColumnFilter: true,
                enableSorting: true,
            }),
            columnHelper.accessor(
                (task) => {
                    let subject: string | undefined | null = '';
                    let session: string | undefined | null = '';
                    if (task.config?._rule) {
                        // automatic pipeline rule
                        subject = task.config?._rule?.subject;
                        session = task.config?._rule?.session;
                    } else if (
                        task.service === EBrainlifeServiceName.BRAINLIFEAPPSTAGE ||
                        isSecondaryTaskServiceName(task.service || '')
                    ) {
                        // stager
                        subject = task.config?._outputs?.[0]?.meta?.subject as string;
                        session = task.config?._outputs?.[0]?.meta?.session as string;
                    } else if (
                        pipelineInstanceTasks.find((instanceTasks) => instanceTasks.instance._id === task.instance_id)
                    ) {
                        const instanceForTask = pipelineInstanceTasks.find(
                            (instanceTasks) => instanceTasks.instance._id === task.instance_id
                        );
                        subject = instanceForTask?.instance.config?.rule_subject;
                        session = instanceForTask?.instance.config?.rule_session;
                    }

                    return `${subject}${session ? ` / ${session}` : ``}`;
                },
                {
                    id: 'Subject / Session',
                    cell: ProcessesTableCell,
                    header: ProcessesTableHeader,
                    size: 400,
                    enableColumnFilter: true,
                    enableSorting: true,
                    enableGrouping: true,
                }
            ),
            columnHelper.accessor('name', {
                id: 'App',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 250,
                enableColumnFilter: true,
                enableSorting: true,
                filterFn: 'includesString',
            }),
            columnHelper.accessor(
                (task) => {
                    if (!resources) return '';
                    const foundResource = resources.resources.find((resource) => resource._id === task.resource_id);
                    return foundResource?.name ?? '';
                },
                {
                    id: 'Resource',
                    cell: ProcessesTableCell,
                    header: ProcessesTableHeader,
                    size: 250,
                    enableColumnFilter: true,
                    enableSorting: true,
                    filterFn: 'includesString',
                }
            ),
            columnHelper.accessor(
                (task) => {
                    return task.start_date;
                },
                {
                    id: 'Start Date',
                    cell: ProcessesTableCell,
                    header: ProcessesTableHeader,
                    size: 100,
                    enableColumnFilter: true,
                    enableSorting: true,
                    filterFn: filterDateFunction,
                }
            ),
            columnHelper.accessor(
                (task) => {
                    return task.update_date;
                },
                {
                    id: 'Last Updated',
                    cell: ProcessesTableCell,
                    header: ProcessesTableHeader,
                    size: 100,
                    enableColumnFilter: true,
                    enableSorting: true,
                    filterFn: filterDateFunction,
                }
            ),
            // columnHelper.accessor(
            //     (task) => {
            //         console.log({ task });
            //         return task.update_date;
            //     },
            //     {
            //         id: 'Date Updated',
            //         cell: ProcessesTableCell,
            //         header: ProcessesTableHeader,
            //         size: 250,
            //     }
            // ),
        ];
    }, [pipelineInstanceTasks, resources]);

    const table = useReactTable({
        data,
        columns: columns,
        onSortingChange: setSorting,
        onRowSelectionChange: setRowSelection,
        onColumnFiltersChange: setColumnFilters,
        onGroupingChange: setGrouping,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        getGroupedRowModel: getGroupedRowModel(),
        enableRowSelection: (row) => {
            return row.original.status !== ETaskStatus.AMBIGUOUS;
        },
        enableMultiRowSelection: true,
        enableSubRowSelection: false,
        groupedColumnMode: false,
        state: {
            columnFilters,
            sorting,
            rowSelection,
            grouping,
        },
        getRowId: (row, index) => row._id || index.toString(),
    });

    // useEffect(() => {
    //     localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX_PROCESSES}${projectId}`, JSON.stringify({ sorting }));
    // }, [sorting, projectId]);

    // useEffect(() => {
    //     localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX_PROCESSES}${projectId}`, JSON.stringify({ columnFilters }));
    // }, [columnFilters, projectId]);

    return {
        table,
        isLoading,
    };
}

export default useProcessesTableState;
