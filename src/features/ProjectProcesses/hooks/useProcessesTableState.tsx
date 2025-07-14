import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import useGetInstancesAndTasksFromGroupId from '@/features/ProjectProcessingPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import { createColumnHelper, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useMemo } from 'react';
import { ProcessesTableSelectCell, ProcessesTableSelectHeader } from '../components/ProcessesTableSelect';
import ProcessesTableCell from '../components/ProcessesTableCell';
import ProcessesTableHeader from '../components/ProcessesTableHeader';
import { ETaskStatus } from '@/models/Instance.model';
import { isSecondaryTaskServiceName } from '@/utils/Task.helpers';
import { EDefaultBrainlifeServices } from '@/features/ProjectProcessingPlayground/ProjectProcessingPlayground.types';
import ProcessesTableCellStatus from '../components/ProcessesTableCellStatus';
import ProcessesTableCellResource from '../components/ProcessesTableCellResource';

const columnHelper = createColumnHelper<IFlowchartTask>();

function useProcessesTableState(group_id: number | undefined) {
    const { data: instancesTasks, isLoading } = useGetInstancesAndTasksFromGroupId(group_id, 'pipeline');
    const data = useMemo(() => {
        if (isLoading) return [] as IFlowchartTask[];
        return (instancesTasks || [])
            .reduce((acc, curr) => [...acc, ...curr.tasks], [] as IFlowchartTask[])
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
            }),
            columnHelper.accessor('status', {
                id: 'Status',
                cell: ProcessesTableCellStatus,
                header: ProcessesTableHeader,
                size: 60,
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
                    } else {
                        console.log(task);
                    }

                    return `${subject}${session ? ` / ${session}` : ``}`;
                },
                {
                    id: 'Subject / Session',
                    cell: ProcessesTableCell,
                    header: ProcessesTableHeader,
                    size: 250,
                }
            ),
            columnHelper.accessor('name', {
                id: 'App',
                cell: ProcessesTableCell,
                header: ProcessesTableHeader,
                size: 250,
            }),
            columnHelper.accessor('resource_id', {
                id: 'Resource',
                cell: ProcessesTableCellResource,
                header: ProcessesTableHeader,
                size: 250,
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
    }, []);

    const table = useReactTable({
        data,
        columns: columns,
        getCoreRowModel: getCoreRowModel(),
        getRowId: (row, index) => row._id || index.toString(),
    });

    return {
        table,
        isLoading,
    };
}

export default useProcessesTableState;
