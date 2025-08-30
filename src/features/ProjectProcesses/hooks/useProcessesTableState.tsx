import useGetInstancesAndAppTasksFromGroupId from '@/features/ProjectProcesses/hooks/useGetInstancesAndAppTasksFromGroupId';
import { EDefaultBrainlifeServices } from '@/features/ProjectProcessingPlayground/ProjectProcessingPlayground.types';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { isSecondaryTaskServiceName } from '@/utils/Task.helpers';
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
import useGetResourcesByIds from '@/hooks/useGetResourcesByIds';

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
    const { data: instancesTasks, isLoading: getAppTasksIsLoading } = useGetInstancesAndAppTasksFromGroupId(group_id);
    const reducedTasks = (instancesTasks?.pipeline ?? []).map((instance) => instance.tasks).flat();
    const { data: resources, isLoading: getResourcesIsLoading } = useGetResourcesByIds(
        reducedTasks.map((task) => task.resource_id as string)
    );

    const isLoading = getResourcesIsLoading || getAppTasksIsLoading;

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
        const data = (instancesTasks?.pipeline ?? [])
            .reduce((acc, curr) => [...acc, ...curr.tasks], [] as ITask[])
            .filter(
                (task) =>
                    task.status !== ETaskStatus.REMOVED &&
                    task.service !== EDefaultBrainlifeServices.APPSTAGE &&
                    !isSecondaryTaskServiceName(task.service || '')
            );

        return data;
    }, [instancesTasks, isLoading]);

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
                        (instancesTasks?.pipeline ?? []).find(
                            (instanceTasks) => instanceTasks.instance._id === task.instance_id
                        )
                    ) {
                        const instanceForTask = instancesTasks?.pipeline.find(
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
    }, [instancesTasks, resources]);

    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [grouping, setGrouping] = useState<GroupingState>([]);
    const [expanded, setExpanded] = useState<ExpandedState>({});

    console.log({ rowSelection });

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
        enableRowSelection: true,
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

    return {
        table,
        isLoading,
    };
}

export default useProcessesTableState;
