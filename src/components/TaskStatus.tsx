import { appQueries } from '@/hooks/appQueries';
import useShowTaskActions from '@/hooks/useShowTaskActions';
import useTaskStatusColor from '@/hooks/useTaskStatusColor';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { Alert, AlertProps, AlertTitle, Box, LinearProgress, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import ButtonRemoveTask from './ButtonRemoveTask';
import ButtonRerunTask from './ButtonRerunTask';
import ButtonStopTask from './ButtonStopTask';
import { calculateRemain } from './TaskStatusChakra';
import TaskStatusIcon from './TaskStatusIcon';

function TaskStatus({ task }: { task: ITask }) {
    const { shouldShowRemoveButton, shouldShowRerunButton, shouldShowStopButton } = useShowTaskActions(task.status);
    const { muiPaletteColor } = useTaskStatusColor(task.status);
    const { data: app } = useQuery(appQueries.detail(task.config?._app));
    const remaining = calculateRemain(task, app || undefined);

    return (
        <Alert
            severity={muiPaletteColor as AlertProps['severity']}
            slots={{
                icon: () => (
                    <TaskStatusIcon
                        status={task.status}
                        iconContainerBoxProps={{ sx: { padding: '7px 0', marginRight: '12px' } }}
                    />
                ),
            }}
            slotProps={{
                message: {
                    sx: {
                        flexGrow: 1,
                        paddingY: '4px',
                    },
                },
            }}
            sx={{ padding: '4px 8px' }}
            action={
                <Box sx={{ display: 'flex', marginRight: '8px' }}>
                    {shouldShowRerunButton && <ButtonRerunTask taskId={task._id} />}
                    {shouldShowStopButton && <ButtonStopTask taskId={task._id} />}
                    {shouldShowRemoveButton && (
                        <ButtonRemoveTask
                            taskId={task._id}
                            instanceId={task.instance_id}
                            groupId={task._group_id}
                            sx={{ marginLeft: '4px' }}
                        />
                    )}
                </Box>
            }
        >
            <AlertTitle style={{ textTransform: 'uppercase' }} sx={{ marginBottom: '0px' }}>
                <Typography variant="body2" sx={{ fontWeight: 'bold', fontSize: '12px' }}>
                    {task.status}
                </Typography>
            </AlertTitle>
            {(task.status === ETaskStatus.RUNNING || task.status === ETaskStatus.RUNNING_SYNC) && (
                <LinearProgress sx={{ marginBottom: '6px' }} value={remaining} variant="determinate" />
            )}
            <Typography variant="body2" sx={{ lineHeight: 'normal', fontSize: '12px', wordBreak: 'break-word' }}>
                {task.status_msg}
            </Typography>
        </Alert>
    );
}

export default TaskStatus;
