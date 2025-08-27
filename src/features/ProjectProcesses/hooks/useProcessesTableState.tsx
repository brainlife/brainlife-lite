import useGetInstancesAndAppTasksFromGroupId from '@/features/ProjectProcesses/hooks/useGetInstancesAndAppTasksFromGroupId';
import { EDefaultBrainlifeServices } from '@/features/ProjectProcessingPlayground/ProjectProcessingPlayground.types';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { isSecondaryTaskServiceName } from '@/utils/Task.helpers';
import {
    ColumnFiltersState,
    createColumnHelper,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getSortedRowModel,
    RowSelectionState,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';
import { useEffect, useMemo, useState } from 'react';
import ProcessesTableCell from '../components/ProcessesTableCell';
import ProcessesTableCellResource from '../components/ProcessesTableCellResource';
import ProcessesTableCellStatus from '../components/ProcessesTableCellStatus';
import ProcessesTableHeader from '../components/ProcessesTableHeader';
import { ProcessesTableSelectCell, ProcessesTableSelectHeader } from '../components/ProcessesTableSelect';

const columnHelper = createColumnHelper<ITask>();
export const LOCAL_STORAGE_KEY_PREFIX_PROCESSES = 'project-processes-table-state-';

function useProcessesTableState(projectId: string | undefined, group_id: number | undefined) {
    const { data: instancesTasks, isLoading } = useGetInstancesAndAppTasksFromGroupId(group_id);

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
        return (instancesTasks?.pipeline ?? [])
            .reduce((acc, curr) => [...acc, ...curr.tasks], [] as ITask[])
            .filter(
                (task) =>
                    task.status !== ETaskStatus.REMOVED &&
                    task.service !== EDefaultBrainlifeServices.APPSTAGE &&
                    !isSecondaryTaskServiceName(task.service || '')
            );
    }, [instancesTasks, isLoading]);

    const columns = useMemo(() => {
        return [
            columnHelper.display({
                id: 'select',
                cell: ProcessesTableSelectCell,
                header: ProcessesTableSelectHeader,
                size: 60,
                enableColumnFilter: false,
                enableSorting: false,
            }),
            columnHelper.accessor('status', {
                id: 'Status',
                cell: ProcessesTableCellStatus,
                header: ProcessesTableHeader,
                size: 60,
                enableColumnFilter: false,
                enableSorting: false,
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
                    size: 250,
                    enableColumnFilter: false,
                    enableSorting: false,
                }
            ),
            columnHelper.accessor('name', {
                id: 'App',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 250,
                enableColumnFilter: true,
                enableSorting: false,
                filterFn: 'includesString',
            }),
            columnHelper.accessor('resource_id', {
                id: 'Resource',
                cell: ProcessesTableCellResource,
                header: ProcessesTableHeader,
                size: 250,
                enableColumnFilter: false,
                enableSorting: false,
            }),
            columnHelper.accessor(
                (task) => {
                    if (!task.start_date) return '';
                    const formattedDate = new Date(task.start_date).toLocaleString();
                    return formattedDate;
                },
                {
                    id: 'Start Date',
                    cell: ProcessesTableCell,
                    header: ProcessesTableHeader,
                    size: 250,
                    enableColumnFilter: false,
                    enableSorting: false,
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
    }, [instancesTasks]);

    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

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
        enableRowSelection: true,
        enableMultiRowSelection: true,
        state: {
            columnFilters,
            sorting,
            rowSelection,
        },
        getRowId: (row, index) => row._id || index.toString(),
    });

    return {
        table,
        isLoading,
    };
}

export default useProcessesTableState;
