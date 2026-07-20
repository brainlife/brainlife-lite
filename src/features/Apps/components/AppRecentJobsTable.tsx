import RecentJobListItem from '@/components/RecentJobListItem';
import useAppRecentJobs from '@/features/Apps/hooks/useAppRecentJobs';
import { Box, Divider, List, Skeleton, Typography } from '@mui/material';

function AppRecentJobsTable({ github }: { github: string | undefined }) {
    const { tasks, isLoading } = useAppRecentJobs(github);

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
                const configProject = task.config?.project;

                return (
                    <Box key={task._id}>
                        {index > 0 && <Divider />}
                        <RecentJobListItem
                            status={task.status}
                            statusMsg={task.status_msg}
                            userId={task.user_id}
                            submittedAt={task.request_date || task.create_date}
                            project={
                                configProject?._id && configProject.name
                                    ? { id: configProject._id, name: configProject.name }
                                    : null
                            }
                        />
                    </Box>
                );
            })}
        </List>
    );
}

export default AppRecentJobsTable;
