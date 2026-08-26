import { taskQueries } from '@/hooks/taskQueries';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import SidePanelTaskSetupInputTask from './SidePanelTaskSetupInputTask';

function SidePanelNoAppTasks({ instanceId }: { instanceId: string | undefined }) {
    const { data: stagingTasks, isLoading: stagingTasksLoading } = useQuery(
        taskQueries.byInstanceId.stagingTasks(instanceId)
    );

    console.log({ stagingTasks });

    if (!stagingTasks || stagingTasksLoading) {
        return <CircularProgress />;
    }

    if ((stagingTasks?.length ?? 0) === 0) {
        return (
            <Typography variant="body1" color="warning">
                No app tasks
            </Typography>
        );
    }

    return (
        <Box>
            {stagingTasks.map((task) => (
                <Box key={task._id} mb={1}>
                    <SidePanelTaskSetupInputTask task={task} />
                </Box>
            ))}
        </Box>
    );
}

export default SidePanelNoAppTasks;
