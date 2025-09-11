import { getLogStatusGroupsForRuleLog } from '@/components/Flowchart/utils/utils';
import { EDefaultBrainlifeServices } from '@/features/ProjectProcessingPlayground/ProjectProcessingPlayground.types';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import useGetResourcesByIds from '@/hooks/useGetResourcesByIds';
import { IApp } from '@/models/App.model';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { isSecondaryTaskServiceName } from '@/utils/Task.helpers';
import { useQuery } from '@tanstack/react-query';
import {
    ColumnFiltersState,
    createColumnHelper,
    ExpandedState,
    getCoreRowModel,
    getExpandedRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getGroupedRowModel,
    getSortedRowModel,
    GroupingState,
    Row,
    RowSelectionState,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';
import ProcessesTableCell from '../components/ProcessesTableCell';
import ProcessesTableHeader from '../components/ProcessesTableHeader';
import { ProcessesTableSelectCell, ProcessesTableSelectHeader } from '../components/ProcessesTableSelect';
import useGetRuleLogsForProject from './useGetRuleLogsForProject';
import { isPipeline } from '@/utils/instance.helpers';
import { v4 as uuid } from 'uuid';

const columnHelper = createColumnHelper<ITask>();
export const LOCAL_STORAGE_KEY_PREFIX_PROCESSES = 'project-processes-table-state-';

const filterDateFunction = (
    row: Row<ITask>,
    colId: string,
    filter: [string | undefined, string | undefined] | undefined
) => {
    const value = row.getValue<string | undefined>(colId);
    const from = filter?.[0];
    const to = filter?.[1];
    if (!value) return true;
    if (!from && !to) return true;

    const valueDate = new Date(value);
    const fromDate = from ? new Date(`${from}T00:00:00Z`) : null;
    const toDate = to ? new Date(`${to}T23:59:59.999Z`) : null;

    return (!fromDate || valueDate >= fromDate) && (!toDate || valueDate <= toDate);
};

function useProcessesTableState(projectId: string | undefined, group_id: number | undefined) {
    const { data: instancesTasks, isLoading: getAppTasksIsLoading } = useQuery(
        instanceTasksCompositeQueries.group.id(group_id)
    );
    const { data: ruleLogs, rules, isLoading: isLoadingRuleLogs } = useGetRuleLogsForProject(projectId);

    const pipelineInstanceTasks = useMemo(() => {
        return instancesTasks?.filter((x) => isPipeline(x.instance)) ?? [];
    }, [instancesTasks]);

    const reducedTasks = pipelineInstanceTasks.map((instance) => instance.tasks).flat();
    const { data: resources, isLoading: getResourcesIsLoading } = useGetResourcesByIds(
        reducedTasks.map((task) => task.resource_id as string)
    );

    const isLoading = getResourcesIsLoading || getAppTasksIsLoading || isLoadingRuleLogs;

    useEffect(() => {
        if (!projectId) return;
        let state: { columnFilters: ColumnFiltersState; sorting: SortingState };
        try {
            const localStorageState = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX_PROCESSES}${projectId}`);
            if (!localStorageState) throw new Error('no local storage state');
            state = JSON.parse(localStorageState);
            if (!state.columnFilters || !state.sorting) throw new Error('invalid table schema');
        } catch (e) {
            state = {
                columnFilters: [],
                sorting: [],
            };
        }

        setSorting(state.sorting);
        setColumnFilters(state.columnFilters);
    }, [projectId]);

    const data: ITask[] = useMemo(() => {
        if (isLoading) return [];
        const data = pipelineInstanceTasks
            .reduce((acc, curr) => [...acc, ...curr.tasks], [] as ITask[])
            .filter(
                (task) =>
                    task.status !== ETaskStatus.REMOVED &&
                    task.service !== EDefaultBrainlifeServices.APPSTAGE &&
                    !isSecondaryTaskServiceName(task.service || '')
            );

        ruleLogs.forEach((ruleLog, index) => {
            if (!rules) return;
            const rule = rules[index];

            const groups = getLogStatusGroupsForRuleLog(ruleLog);
            groups.ambiguousGroups.forEach((group) => {
                const [subject, session] = group.groupId.split('/');
                // add data rows for each ambiguous group. these are "fake" rows that are not real tasks
                data.push({
                    _id: uuid(),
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
                        task.service === EDefaultBrainlifeServices.APPSTAGE ||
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

    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [grouping, setGrouping] = useState<GroupingState>([]);
    const [expanded, setExpanded] = useState<ExpandedState>({});

    const table = useReactTable({
        data,
        columns: columns,
        onSortingChange: setSorting,
        onRowSelectionChange: setRowSelection,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        getGroupedRowModel: getGroupedRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        onGroupingChange: setGrouping,
        onExpandedChange: setExpanded,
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
            expanded,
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
