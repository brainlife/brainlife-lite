import { ITask } from '@/models/Instance.model';
import { Box } from '@mui/material';
import SidePanelTaskSetupInputTask from './SidePanelTaskSetupInputTask';

function SidePanelTaskSetup({ tasks }: { tasks: ITask[] }) {
    return (
        <Box>
            {tasks.map((task) => {
                return <SidePanelTaskSetupInputTask key={task._id} task={task} />;
            })}
        </Box>
    );
}

export default SidePanelTaskSetup;
