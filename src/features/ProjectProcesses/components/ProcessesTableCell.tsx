import TaskStatusIcon from '@/components/TaskStatusIcon';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { isPipeline } from '@/utils/instance.helpers';
import { Box, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { CellContext } from '@tanstack/react-table';
import { useParams } from 'react-router-dom';
import ProcessesTableGroupedTasks from './ProcessesTableGroupedTasks';

function ProcessesTableCell({ getValue, column, cell }: CellContext<ITask, unknown>) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { data: instancesTasks } = useQuery(instanceTasksCompositeQueries.group.id(data?.group_id));

    const pipelineInstanceTasks = instancesTasks?.filter((x) => isPipeline(x.instance)) ?? [];

    const cellValue = getValue();
    const isGrouped = cell.row.getIsGrouped();

    if (column.id === 'Status') {
        if (isGrouped) {
            const foundInstance = pipelineInstanceTasks.find(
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
            const foundInstance = pipelineInstanceTasks.find(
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
        const foundInstance = pipelineInstanceTasks.find(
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
