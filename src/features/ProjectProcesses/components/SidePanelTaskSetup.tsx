import { ITask } from '@/models/Instance.model';
import { Box } from '@mui/material';
import SidePanelTaskSetupStagingTask from './SidePanelTaskSetupStagingTask';

function SidePanelTaskSetup({ tasks }: { tasks: ITask[] }) {
    return (
        <Box>
            {tasks.map((task) => {
                return <SidePanelTaskSetupStagingTask key={task._id} task={task} />;
            })}
        </Box>
    );
}

export default SidePanelTaskSetup;
