import DisplayService from '@/components/DisplayService';
import AwsBatchTask from '@/components/AwsBatchTask';
import TaskStatus from '@/components/TaskStatus';
import { ITask } from '@/models/Instance.model';
import { Box } from '@mui/material';
import SidePanelRunConfigs from './SidePanelTaskRunConfigs';
import SidePanelTaskRunHistory from './SidePanelTaskRunHistory';
import SidePanelTaskRunLogs from './SidePanelTaskRunLogs';
import SidePanelTaskEffectiveConfig from './SidePanelTaskEffectiveConfig';
import TaskDiagnostics from './TaskDiagnostics';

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
                {appTask.aws_job_id && <SidePanelTaskEffectiveConfig task={appTask} />}
                {appTask.aws_job_id && <TaskDiagnostics task={appTask} />}
                {appTask.aws_job_id ? <AwsBatchTask task={appTask} /> : <SidePanelTaskRunLogs task={appTask} />}
                <SidePanelTaskRunHistory task={appTask} />
            </Box>
        </Box>
    );
}

export default SidePanelTaskRun;
