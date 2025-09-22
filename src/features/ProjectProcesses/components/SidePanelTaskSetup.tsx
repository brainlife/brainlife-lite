import { ITask } from '@/models/Instance.model';
import { Box } from '@mui/material';
import SidePanelTaskSetupInputTask from './SidePanelTaskSetupInputTask';

function SidePanelTaskSetup({
    inputTasks,
    defaultExpanded = false,
}: {
    inputTasks: ITask[];
    defaultExpanded?: boolean;
}) {
    return (
        <Box>
            {inputTasks.map((task) => (
                <Box sx={{ marginBottom: '1rem' }} key={task._id}>
                    <SidePanelTaskSetupInputTask task={task} defaultExpanded={defaultExpanded} />
                </Box>
            ))}
        </Box>
    );
}

export default SidePanelTaskSetup;
