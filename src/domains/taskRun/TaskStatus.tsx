import { appQueries } from '@/domains/app/appQueries';
import useShowTaskActions from '@/domains/taskRun/useShowTaskActions';
import useTaskStatusColor from '@/domains/task/useTaskStatusColor';
import { IApp } from '@/domains/app/App.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import { ITask } from '@/domains/instance/Instance.model';
import { Alert, AlertProps, AlertTitle, Box, LinearProgress, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import ButtonDeleteTask from './ButtonDeleteTask';
import ButtonRerunTask from './ButtonRerunTask';
import ButtonStopTask from './ButtonStopTask';
import TaskStatusIcon from './TaskStatusIcon';
import { getTaskDependencyFailure } from '@/domains/task/Task.helpers';

const calculateRemain = (task?: ITask, app?: IApp) => {
    const runtimeMean = app?.stats?.runtime_mean || 1;
    const runtimeSTD = app?.stats?.runtime_std || 1;
    const runtime = new Date().getTime() - new Date(task?.start_date || '').getTime();
    const newRemain = runtime / (runtimeMean + runtimeSTD / 3);
    const roundedRemain = Math.round(newRemain * 100);
    return Math.min(100, Math.max(0, roundedRemain));
};

// Replaces MUI's icon wrapper, so only the children (the `icon` prop) are rendered.
function TaskStatusAlertIconSlot({ children }: { children?: ReactNode }) {
    return <Box sx={{ padding: '8px 0', marginRight: '12px' }}>{children}</Box>;
}

function TaskStatus({ task }: { task: ITask }) {
    const { shouldShowRemoveButton, shouldShowRerunButton, shouldShowStopButton } = useShowTaskActions(task.status);
    const { muiPaletteColor } = useTaskStatusColor(task.status);
    const { data: app } = useQuery(appQueries.detail(task.config?._app));
    const remaining = calculateRemain(task, app || undefined);
    const dependencyFailure = getTaskDependencyFailure(task);
    const statusMessage =
        dependencyFailure === 'removed'
            ? 'An input task was removed.'
            : dependencyFailure === 'failed'
              ? 'An input task failed.'
              : task.status_msg;

    return (
        <Alert
            severity={muiPaletteColor as AlertProps['severity']}
            icon={<TaskStatusIcon status={task.status} />}
            slots={{ icon: TaskStatusAlertIconSlot }}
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
                    {shouldShowRemoveButton && <ButtonDeleteTask taskId={task._id} sx={{ marginLeft: '4px' }} />}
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
                {statusMessage}
            </Typography>
            {dependencyFailure && (
                <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                    {dependencyFailure === 'removed'
                        ? 'Recreate the missing input task, then rerun this task.'
                        : 'Rerun or replace the failed input task before retrying this task.'}
                </Typography>
            )}
        </Alert>
    );
}

export default TaskStatus;
