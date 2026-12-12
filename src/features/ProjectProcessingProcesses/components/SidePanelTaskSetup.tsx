import { ITask } from '@/domains/instance/Instance.model';
import { Box } from '@mui/material';
import SidePanelTaskSetupInputTask from './SidePanelTaskSetupInputTask';

function SidePanelTaskSetup({ inputTasks }: { inputTasks: ITask[] }) {
    return (
        <Box>
            {inputTasks.map((task) => (
                <Box sx={{ marginBottom: '1rem' }} key={task._id}>
                    <SidePanelTaskSetupInputTask task={task} />
                </Box>
            ))}
        </Box>
    );
}

export default SidePanelTaskSetup;
