import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import TaskStatusIcon from '@/components/TaskStatusIcon';
import { IAppRecentJobProject } from '@/features/Apps/hooks/useAppRecentJobs';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { Box, Divider, Link, List, ListItem, Skeleton, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

function formatSubmittedDate(task: ITask) {
    const dateStr = task.request_date || task.create_date;
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString();
}

function formatStatusLabel(status: ETaskStatus | undefined) {
    if (!status) return 'Unknown';
    return status.replace(/_/g, ' ');
}

function AppRecentJobsTable({
    tasks,
    getProjectForTask,
    isLoading,
}: {
    tasks: ITask[] | undefined;
    getProjectForTask: (task: ITask) => IAppRecentJobProject | undefined;
    isLoading: boolean;
}) {
    if (isLoading) {
        return <Skeleton variant="rectangular" height={200} />;
    }

    if (!tasks || tasks.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No recent jobs
            </Typography>
        );
    }

    return (
        <List disablePadding>
            {tasks.map((task, index) => {
                const project = getProjectForTask(task);

                return (
                    <Box key={task._id}>
                        {index > 0 && <Divider />}
                        <ListItem disableGutters sx={{ display: 'block', py: 1.5 }}>
                            <Stack spacing={0.5}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <TaskStatusIcon
                                        status={task.status}
                                        iconContainerBoxProps={{
                                            sx: { display: 'inline-flex', flexShrink: 0 },
                                        }}
                                    />
                                    <Typography variant="body2" sx={{ textTransform: 'capitalize', fontWeight: 500 }}>
                                        {formatStatusLabel(task.status)}
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ ml: 'auto', whiteSpace: 'nowrap' }}
                                    >
                                        {formatSubmittedDate(task)}
                                    </Typography>
                                </Box>

                                <Typography variant="body2" color="text.secondary">
                                    Project:{' '}
                                    {project ? (
                                        <Link
                                            component={RouterLink}
                                            to={`/projects/${project._id}/overview`}
                                            variant="body2"
                                        >
                                            {project.name}
                                        </Link>
                                    ) : (
                                        '—'
                                    )}
                                </Typography>

                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        User:
                                    </Typography>
                                    {task.user_id ? (
                                        <AvatarProfileProjectUser userId={task.user_id} showUsername variant="dense" />
                                    ) : (
                                        <Typography variant="body2" color="text.secondary">
                                            —
                                        </Typography>
                                    )}
                                </Box>

                                {task.status_msg ? (
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        title={task.status_msg}
                                        sx={{
                                            fontFamily: 'monospace',
                                            display: '-webkit-box',
                                            WebkitLineClamp: 2,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden',
                                        }}
                                    >
                                        {task.status_msg}
                                    </Typography>
                                ) : (
                                    <Typography
                                        variant="caption"
                                        color="text.disabled"
                                        sx={{ fontFamily: 'monospace' }}
                                    >
                                        No status message
                                    </Typography>
                                )}
                            </Stack>
                        </ListItem>
                    </Box>
                );
            })}
        </List>
    );
}

export default AppRecentJobsTable;
