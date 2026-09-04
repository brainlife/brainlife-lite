import DisplayService from '@/components/DisplayService';
import TaskStatus from '@/components/TaskStatus';
import { ITask } from '@/models/Instance.model';
import { Box } from '@mui/material';
import SidePanelRunConfigs from './SidePanelTaskRunConfigs';
import SidePanelTaskRunHistory from './SidePanelTaskRunHistory';
import SidePanelTaskRunLogs from './SidePanelTaskRunLogs';

function SidePanelTaskRun({ appTask }: { appTask: ITask }) {
    return (
        <Box>
            <Box sx={{ marginBottom: '1rem' }}>
                <DisplayService service={appTask.service} service_branch={appTask.service_branch} />
            </Box>

            <Box sx={{ marginBottom: '1rem' }}>
                <TaskStatus task={appTask} />
            </Box>

            <Box sx={{ marginBottom: '1rem' }}>
                <SidePanelRunConfigs task={appTask} />
                <SidePanelTaskRunLogs task={appTask} />
                <SidePanelTaskRunHistory task={appTask} />
            </Box>
        </Box>
    );
}

export default SidePanelTaskRun;
