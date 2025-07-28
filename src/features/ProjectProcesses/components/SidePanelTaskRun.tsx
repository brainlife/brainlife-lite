import DisplayService from '@/components/DisplayService';
import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import TaskStatus from '@/components/TaskStatus';
import { Box } from '@mui/material';
import SidePanelRunConfigs from './SidePanelTaskRunConfigs';
import SidePanelTaskRunLogs from './SidePanelTaskRunLogs';

function SidePanelTaskRun({ appTask }: { appTask: IFlowchartTask }) {
    return (
        <Box>
            <Box sx={{ marginBottom: '1rem' }}>
                <DisplayService service={appTask.service} service_branch={appTask.service_branch} />
            </Box>

            <Box sx={{ marginBottom: '1rem' }}>
                <TaskStatus task={appTask} />
            </Box>

            <Box sx={{ marginBottom: '1rem' }}>
                <SidePanelRunConfigs appTask={appTask} />
                <SidePanelTaskRunLogs appTask={appTask} />
            </Box>
        </Box>
    );
}

export default SidePanelTaskRun;
