import { ITask } from '@/domains/instance/Instance.model';
import { Box, Typography } from '@mui/material';
import SidePanelTaskSetupInputTask from './SidePanelTaskSetupInputTask';

function SidePanelNoAppTasks({ stagingTasks }: { stagingTasks: ITask[] }) {
    if (stagingTasks.length === 0) {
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
