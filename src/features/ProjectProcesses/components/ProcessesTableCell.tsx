import TaskStatusIcon from '@/components/TaskStatusIcon';
import useGetProjectById from '@/hooks/useGetProjectById';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { Box, Typography } from '@mui/material';
import { CellContext } from '@tanstack/react-table';
import { useParams } from 'react-router-dom';
import useGetInstancesAndAppTasksFromGroupId from '../hooks/useGetInstancesAndAppTasksFromGroupId';
import ProcessesTableGroupedTasks from './ProcessesTableGroupedTasks';

function ProcessesTableCell({ getValue, column, cell }: CellContext<ITask, unknown>) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { data: instancesTasks } = useGetInstancesAndAppTasksFromGroupId(data?.group_id);

    const cellValue = getValue();
    const isGrouped = cell.row.getIsGrouped();

    if (column.id === 'Status') {
        if (isGrouped) {
            const foundInstance = instancesTasks?.pipeline.find(
                (instanceTasks) => instanceTasks.instance._id === cell.row.original.instance_id
            );
            if (!foundInstance) return null;

            return (
                <Box>
                    <TaskStatusIcon status={foundInstance.instance.status as ETaskStatus} />
                </Box>
            );
        }

        return (
            <Box>
                <TaskStatusIcon status={cellValue as ETaskStatus} />
            </Box>
        );
    }

    if (column.id === 'Start Date' || column.id === 'Last Updated') {
        if (isGrouped) {
            const foundInstance = instancesTasks?.pipeline.find(
                (instanceTasks) => instanceTasks.instance._id === cell.row.original.instance_id
            );
            if (!foundInstance) return null;
            const foundInstanceDate =
                column.id === 'Start Date' ? foundInstance.instance.create_date : foundInstance.instance.update_date;

            const formattedDate = new Date(foundInstanceDate as string).toLocaleString();
            return <Box sx={{ whiteSpace: 'nowrap' }}>{formattedDate}</Box>;
        } else {
            if (!cellValue) return null;

            const formattedDate = new Date(cellValue as string).toLocaleString();
            return <Box sx={{ whiteSpace: 'nowrap' }}>{formattedDate}</Box>;
        }
    }

    if (column.id === 'Subject / Session') {
        const foundInstance = instancesTasks?.pipeline.find(
            (instanceTasks) => instanceTasks.instance._id === cell.row.original.instance_id
        );

        if (isGrouped) {
            return (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography sx={{ marginRight: '8px' }} variant="body2">
                        {cellValue as string}
                    </Typography>
                    <Box>
                        <ProcessesTableGroupedTasks tasks={foundInstance?.tasks ?? []} />
                    </Box>
                </Box>
            );
        }
    }

    return <Box sx={{ whiteSpace: 'nowrap' }}>{cellValue as string}</Box>;
}

export default ProcessesTableCell;
